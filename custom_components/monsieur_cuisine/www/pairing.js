import "./jsQR-1.4.0.js";

const copy = {
  en: {
    title: "Pair your Monsieur Cuisine Smart",
    help: "On the Smart, open Settings → Connections. Photograph the current QR code before it changes.",
    camera: "Scan the QR code", working: "Checking the QR code…",
    success: "Your Smart is paired with Home Assistant.",
    bad: "The QR code could not be read. Fill the frame with the current code and try again.",
    rejected: "The Smart did not accept this code. Check the account and take a photo of a fresh code.",
    uncertain: "Home Assistant could not confirm pairing. Check the device before trying again.",
    unavailable: "Open Monsieur Cuisine in Settings → Devices & services and select Configure.",
    back: "Back to the integration",
  },
  de: {
    title: "Monsieur Cuisine Smart koppeln",
    help: "Öffne am Smart Einstellungen → Verbindungen. Fotografiere den aktuellen QR-Code, bevor er wechselt.",
    camera: "QR-Code scannen", working: "QR-Code wird geprüft…",
    success: "Dein Smart ist mit Home Assistant gekoppelt.",
    bad: "Der QR-Code war nicht lesbar. Fotografiere den aktuellen Code so, dass er das Bild ausfüllt.",
    rejected: "Der Smart hat den Code abgelehnt. Prüfe das Konto und fotografiere einen frischen Code.",
    uncertain: "Home Assistant konnte die Kopplung nicht bestätigen. Prüfe das Gerät vor einem neuen Versuch.",
    unavailable: "Öffne Monsieur Cuisine unter Einstellungen → Geräte & Dienste und wähle Konfigurieren.",
    back: "Zur Integration",
  },
};

async function readCode(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const ratio = Math.min(1, 1920 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    return globalThis.jsQR(pixels.data, pixels.width, pixels.height)?.data;
  } finally {
    URL.revokeObjectURL(url);
  }
}

class SmartPairingPanel extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
    if (this.shadowRoot || !this.isConnected) return;
    this.render();
  }

  connectedCallback() {
    if (this._hass && !this.shadowRoot) this.render();
  }

  render() {
    const lang = (this._hass.language || "").split("-")[0];
    this.text = copy[lang] || copy.en;
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        :host { display:block; min-height:100%; color:var(--primary-text-color); }
        main { margin:auto; max-width:32rem; padding:32px 20px; font:inherit; }
        h1 { font-size:1.5rem; } p { line-height:1.5; }
        button { font:inherit; padding:12px 20px; border:0; border-radius:8px;
                 background:var(--primary-color); color:var(--text-primary-color, white); cursor:pointer; }
        button:disabled { opacity:.6; } a { color:var(--primary-color); }
      </style>
      <main><h1></h1><p class="help"></p><input hidden type="file" accept="image/*" capture="environment">
      <button type="button" disabled></button><p role="status" aria-live="polite"></p>
      <a href="/config/integrations/integration/monsieur_cuisine"></a></main>`;
    root.querySelector("h1").textContent = this.text.title;
    root.querySelector(".help").textContent = this.text.help;
    root.querySelector("a").textContent = this.text.back;
    this.message = root.querySelector("[role=status]");
    this.button = root.querySelector("button");
    this.button.textContent = this.text.camera;
    const input = root.querySelector("input");
    this.button.onclick = () => input.click();
    input.onchange = async () => {
      const file = input.files[0];
      input.value = "";
      if (file) await this.scan(file);
    };
    this.prepare();
  }

  async prepare() {
    try {
      const entries = await this._hass.callWS({ type: "config_entries/get", domain: "monsieur_cuisine" });
      const id = new URLSearchParams(location.search).get("flow_id");
      let flow;
      if (id && /^[a-z0-9-]{20,64}$/i.test(id)) {
        flow = await this._hass.callApi("GET", "config/config_entries/options/flow/" + id);
      } else if (!id && entries.length === 1) {
        flow = await this._hass.callApi("POST", "config/config_entries/options/flow", { handler: entries[0].entry_id });
      }
      if (flow?.type !== "form" || flow.step_id !== "init" ||
          !entries.some((entry) => entry.entry_id === flow.handler) ||
          !flow.data_schema?.some((field) => field.name === "smart_pairing_qr")) {
        throw new Error("No matching pairing dialog");
      }
      this.resource = "config/config_entries/options/flow/" + flow.flow_id;
      this.button.disabled = false;
    } catch {
      this.message.textContent = this.text.unavailable;
    }
  }

  async scan(file) {
    this.button.disabled = true;
    this.message.textContent = this.text.working;
    let sent = false;
    try {
      const code = await readCode(file);
      if (!code) throw new Error("Unreadable QR code");
      sent = true;
      const result = await this._hass.callApi("POST", this.resource, { smart_pairing_qr: code });
      if (result.type === "create_entry") {
        this.message.textContent = this.text.success;
        return;
      }
      const error = result.errors?.base;
      this.message.textContent = error === "invalid_qr" ? this.text.bad :
        error === "pair_rejected" ? this.text.rejected : this.text.uncertain;
    } catch {
      this.message.textContent = sent ? this.text.uncertain : this.text.bad;
    }
    this.button.disabled = false;
  }
}

customElements.define("mc-smart-pairing", SmartPairingPanel);
