import "./jsQR-1.4.0.js";

const copy = {
  en: {
    title: "Pair your Monsieur Cuisine Smart",
    help: "On the Smart, open Settings → Connections. Centre the whole QR code in the photo, including its white border, and tap Use Photo.",
    camera: "Scan the QR code", working: "Checking the QR code…",
    success: "Your Smart is paired with Home Assistant.",
    bad: "No QR code was found in the photo. Move closer and keep the whole white border in view.",
    format: "The QR code was read, but Home Assistant could not recognise its pairing format.",
    textFormat: "Text format", fields: "Expected fields present",
    paste: "Enter QR text", textLabel: "Current QR code text", pair: "Pair with this code",
    rejected: "The Smart did not accept this code. Check the account and take a photo of a fresh code.",
    uncertain: "Home Assistant could not confirm pairing. Check the device before trying again.",
    unavailable: "Open Monsieur Cuisine in Settings → Devices & services and select Configure.",
    back: "Back to the integration",
  },
  de: {
    title: "Monsieur Cuisine Smart koppeln",
    help: "Öffne am Smart Einstellungen → Verbindungen. Fotografiere den ganzen QR-Code mittig mit seinem weißen Rand und tippe auf Foto verwenden.",
    camera: "QR-Code scannen", working: "QR-Code wird geprüft…",
    success: "Dein Smart ist mit Home Assistant gekoppelt.",
    bad: "Im Foto wurde kein QR-Code erkannt. Gehe näher heran und lass den ganzen weißen Rand im Bild.",
    format: "Der QR-Code wurde gelesen. Home Assistant konnte sein Kopplungsformat nicht erkennen.",
    textFormat: "Textformat", fields: "Erkannte Kopplungsfelder",
    paste: "QR-Text eingeben", textLabel: "Text des aktuellen QR-Codes", pair: "Mit diesem Code koppeln",
    rejected: "Der Smart hat den Code abgelehnt. Prüfe das Konto und fotografiere einen frischen Code.",
    uncertain: "Home Assistant konnte die Kopplung nicht bestätigen. Prüfe das Gerät vor einem neuen Versuch.",
    unavailable: "Öffne Monsieur Cuisine unter Einstellungen → Geräte & Dienste und wähle Konfigurieren.",
    back: "Zur Integration",
  },
};

function formatHint(value, text) {
  try {
    const data = JSON.parse(value);
    const count = ["deviceID", "aesKey", "iv", "cipherText"].filter(
      (key) => data && typeof data[key] === "string" && data[key].length
    ).length;
    return text.fields + " " + count + "/4.";
  } catch {
    return text.textFormat + ".";
  }
}

async function readCode(file) {
  const url = URL.createObjectURL(file);
  const canvas = document.createElement("canvas");
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (typeof globalThis.BarcodeDetector === "function") {
      try {
        const detector = new globalThis.BarcodeDetector({ formats: ["qr_code"] });
        const [code] = await detector.detect(image);
        if (code?.rawValue) return code.rawValue;
      } catch {
        // Some browsers expose the detector without supporting QR.
      }
    }
    const width = image.naturalWidth, height = image.naturalHeight;
    const centre = Math.min(width, height, 1600);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    // The centre crop preserves the modules of a small, dense code in a large phone photo.
    for (const [w, h] of [[width, height], [centre, centre]]) {
      const ratio = Math.min(1, 1600 / Math.max(w, h));
      canvas.width = Math.max(1, Math.round(w * ratio));
      canvas.height = Math.max(1, Math.round(h * ratio));
      context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const result = globalThis.jsQR(pixels.data, pixels.width, pixels.height);
      if (result?.data) return result.data;
    }
  } finally {
    canvas.width = canvas.height = 1;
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
        details { margin-top:1rem; } summary { cursor:pointer; }
        label { display:block; margin:1rem 0 .35rem; }
        input[type=password] { box-sizing:border-box; width:100%; padding:.5rem; font:inherit; }
        details button { margin-top:.6rem; }
      </style>
      <main><h1></h1><p class="help"></p><input hidden type="file" accept="image/*" capture="environment">
      <button type="button" class="camera" disabled></button>
      <details><summary></summary><form autocomplete="off">
      <label for="qr-text"></label><input id="qr-text" type="password" autocomplete="off"
        autocapitalize="off" spellcheck="false" maxlength="8192" required>
      <button type="submit" disabled></button></form></details>
      <p role="status" aria-live="polite"></p>
      <a href="/config/integrations/integration/monsieur_cuisine"></a></main>`;
    root.querySelector("h1").textContent = this.text.title;
    root.querySelector(".help").textContent = this.text.help;
    root.querySelector("a").textContent = this.text.back;
    this.message = root.querySelector("[role=status]");
    this.button = root.querySelector(".camera");
    this.submit = root.querySelector("[type=submit]");
    this.submit.textContent = this.text.pair;
    root.querySelector("summary").textContent = this.text.paste;
    root.querySelector("label").textContent = this.text.textLabel;
    const field = root.querySelector("#qr-text");
    root.querySelector("form").onsubmit = async (event) => {
      event.preventDefault();
      if (this.submit.disabled || !field.value.trim()) return;
      const code = field.value.trim();
      field.value = "";
      await this.scan(code);
    };
    this.button.textContent = this.text.camera;
    const input = root.querySelector("input[type=file]");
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
      this.button.disabled = this.submit.disabled = false;
    } catch {
      this.message.textContent = this.text.unavailable;
    }
  }

  async scan(source) {
    if (this.button.disabled) return;
    this.button.disabled = this.submit.disabled = true;
    this.message.textContent = this.text.working;
    let sent = false;
    try {
      const code = typeof source === "string" ? source : await readCode(source);
      if (!code) throw new Error("Unreadable QR code");
      sent = true;
      const result = await this._hass.callApi("POST", this.resource, { smart_pairing_qr: code });
      if (result.type === "create_entry") {
        this.message.textContent = this.text.success;
        return;
      }
      const error = result.errors?.base;
      this.message.textContent = error === "invalid_qr" ? this.text.format + " " + formatHint(code, this.text) :
        error === "pair_rejected" ? this.text.rejected : this.text.uncertain;
    } catch {
      this.message.textContent = sent ? this.text.uncertain : this.text.bad;
    }
    this.button.disabled = this.submit.disabled = false;
  }
}

customElements.define("mc-smart-pairing", SmartPairingPanel);
