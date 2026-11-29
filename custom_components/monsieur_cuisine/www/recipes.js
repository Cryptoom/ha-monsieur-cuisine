import "./kitchen.js";

const words = {
  shopping: ["Shopping list", "Einkaufsliste"], categories: ["By category", "Nach Kategorie"],
  recipes: ["By recipe", "Nach Rezept"], other: ["Other", "Sonstiges"],
  shopping_unavailable: ["Shopping list unavailable", "Einkaufsliste nicht verfügbar"],
  account: ["Account", "Konto"], device: ["Smart", "Smart"], choose: ["Choose…", "Auswählen…"],
  title: ["Recipes", "Rezepte"], search: ["Search", "Suchen"], query: ["Recipe title", "Rezepttitel"],
  empty: ["No recipes found.", "Keine Rezepte gefunden."], more: ["Next", "Weiter"], back: ["Back", "Zurück"],
  open: ["Open on Smart", "Auf dem Smart öffnen"], draft: ["Draft", "Entwurf"],
  switch: ["Allow HA to take over an active phone connection", "HA darf eine aktive Handyverbindung übernehmen"],
  link: ["Recipe link", "Rezeptlink"], preview: ["Preview", "Vorschau"], save: ["Save as draft", "Als Entwurf speichern"],
  connecting: ["Checking the connection to the Smart…", "Verbindung zum Smart wird geprüft…"],
  awaiting_confirmation: ["Confirm on the Smart", "Bitte am Smart bestätigen"],
  accepted: ["Accepted on Smart", "Am Smart bestätigt"], declined: ["Declined on Smart", "Am Smart abgelehnt"],
  no_reply: ["No reply from Smart", "Keine Antwort vom Smart"], delivery_unknown: ["Delivery unknown", "Versand ungeklärt"],
  request_failed: ["Request failed", "Anfrage fehlgeschlagen"], stale: ["Previous request", "Frühere Anfrage"],
  unknown: ["Status unavailable", "Status unbekannt"], saved: ["Draft saved", "Entwurf gespeichert"],
  editor: ["Add a photo and finish privately in the recipe editor.", "Im Rezepteditor ein Foto ergänzen und privat fertigstellen."],
  check: ["Check your drafts before another save", "Vor erneutem Speichern deine Entwürfe prüfen"],
  compare: ["Find drafts with this title", "Entwürfe mit diesem Titel suchen"],
  reviewed: ["I checked my drafts", "Ich habe meine Entwürfe geprüft"],
  preview_expired: ["Preview the recipe again before saving.", "Bitte vor dem Speichern erneut die Vorschau öffnen."],
  recipe_list_unavailable: ["Your recipe list could not be loaded. Try searching again.", "Deine Rezeptliste konnte nicht geladen werden. Bitte suche erneut."],
  recipe_page_unavailable: ["The recipe page could not be loaded.", "Die Rezeptseite konnte nicht geladen werden."],
  recipe_page_too_large: ["The recipe page is too large to import.", "Die Rezeptseite ist zu groß für den Import."],
  draft_changed: ["Refresh your drafts.", "Bitte deine Entwürfe erneut abrufen."],
  draft_journal_unavailable: ["Draft recovery is unavailable.", "Der Entwurfsabgleich ist nicht verfügbar."],
  draft_unknown: ["Check the account for the draft.", "Bitte prüfe die Entwürfe im Konto."],
  none: ["No accessible account", "Kein zugängliches Konto"], failed: ["Action failed", "Aktion fehlgeschlagen"],
  current: ["Request on Smart", "Anfrage am Smart"], pair: ["Pair the Smart in the integration settings first.", "Den Smart zuerst in den Integrationseinstellungen koppeln."],
};

class McRecipePanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode: "open"});
    this.accounts = [];
    this.page = 1;
  }
  set hass(value) {
    const first = !this.ha || this.ha.user.id !== value.user.id || this.ha.language !== value.language;
    this.ha = value;
    if (first) {
      this.generation = (this.generation || 0) + 1;
      this.busy = false;
      this.accounts = [];
      this.account = this.attempt = this.selected = null;
      this.build();
      this.run(async () => {
        this.accounts = await this.ws("accounts");
        this.options("account", this.accounts);
        if (this.accounts.length === 1) this.el("account").value = this.accounts[0].id;
        await this.changeAccount();
        if (!this.accounts.length) this.message(this.t("none"));
      });
    } else {
      this.el("menu").hass = value;
      this.status();
    }
  }
  t(key) { return words[key][this.ha.language?.startsWith("de") ? 1 : 0]; }
  el(id) { return this.shadowRoot.getElementById(id); }
  message(text) { this.el("message").textContent = text; }
  ws(action, data = {}) {
    return this.call({type: "monsieur_cuisine/recipes", action, ...data});
  }
  async call(request) {
    const generation = this.generation;
    const response = await this.ha.callWS(request);
    if (generation !== this.generation) throw new Error("Session changed");
    return response;
  }
  options(id, values) {
    const labels = values.map(v => v.region ? v.name + " · " + v.region : v.name);
    const options = values.map((v, i) => {
      const label = labels.indexOf(labels[i]) === labels.lastIndexOf(labels[i]) ?
        labels[i] : labels[i] + " · " + v.id.slice(-8);
      return new Option(label, v.id);
    });
    this.el(id).replaceChildren(new Option(this.t("choose"), ""), ...options);
  }
  async run(fn) {
    if (this.busy) return;
    const generation = this.generation;
    this.busy = true;
    this.el("controls").disabled = true;
    this.message("");
    try { await fn(); }
    catch (err) {
      if (generation === this.generation) {
        const message = err.message || "";
        this.message(Object.hasOwn(words, message) ? this.t(message) : this.t("failed") + ". " + message);
      }
    } finally {
      if (generation === this.generation) {
        this.busy = false;
        this.el("controls").disabled = false;
        this.status();
      }
    }
  }
  build() {
    this.shadowRoot.innerHTML = `
      <style>
        :host{display:block;color:var(--primary-text-color);background:var(--primary-background-color);min-height:100%}
        header{display:flex;align-items:center;gap:12px;padding:8px;background:var(--app-header-background-color);color:var(--app-header-text-color)}
        main{max-width:46rem;margin:auto;padding:16px} h1{font-size:1.4rem} h2{font-size:1.15rem}
        fieldset{margin:0;padding:0;border:0;min-width:0} section{padding:16px;margin:12px 0;background:var(--card-background-color);border-radius:12px}
        label,pre,output{display:block;margin:8px 0} select,input:not([type=checkbox]),button{box-sizing:border-box;max-width:100%;min-height:44px;font:inherit;padding:6px 10px}
        select,input:not([type=checkbox]),button{border-radius:8px;border:1px solid var(--divider-color,#8a8a8a);background:var(--card-background-color,Canvas);color:var(--primary-text-color,CanvasText)}
        input:not([type=checkbox]){width:100%} button{cursor:pointer;margin:3px} button:disabled{cursor:default;color:var(--disabled-text-color,GrayText)}
        button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--primary-color,Highlight);outline-offset:2px}
        #open:enabled,#save:enabled{background:var(--primary-color,Highlight);color:var(--text-primary-color,HighlightText)}
        #items{display:grid;gap:6px;margin:12px 0} #items button{display:flex;align-items:center;gap:12px;text-align:start}
        #items [aria-pressed=true]{outline:2px solid var(--primary-color)} img{width:68px;height:52px;object-fit:cover}
        pre{white-space:pre-wrap;font:inherit} [hidden]{display:none!important} output{overflow-wrap:anywhere}
      </style>
      <header><ha-menu-button id="menu"></ha-menu-button><h1>Monsieur Cuisine</h1></header>
      <main><fieldset id="controls"><label>${this.t("account")} <select id="account"></select></label>
      <div id="content" hidden><section><h2>${this.t("title")}</h2><label>${this.t("device")} <select id="device"></select></label>
      <label><input id="switch" type="checkbox"> ${this.t("switch")}</label>
      <form id="find"><label>${this.t("query")}<input id="query" maxlength="200" type="search"></label><button>${this.t("search")}</button></form>
      <div id="items"></div><button id="back">${this.t("back")}</button><button id="more">${this.t("more")}</button>
      <div><button id="open">${this.t("open")}</button></div><output id="status" aria-live="polite"></output></section>
      <section><form id="import"><label>${this.t("link")}<input type="url" required id="url"></label><button>${this.t("preview")}</button></form>
      <pre id="preview"></pre><button id="save" hidden>${this.t("save")}</button><p id="pending"></p>
      <button id="compare" hidden>${this.t("compare")}</button><button id="reviewed" hidden>${this.t("reviewed")}</button></section><section><details id="shopping"><summary>${this.t("shopping")}</summary>
      <select id="group" aria-label="${this.t("shopping")}"><option value="categories">${this.t("categories")}</option><option value="recipes">${this.t("recipes")}</option></select>
      <div id="groups"></div></details></section><mc-kitchen-view id="kitchen"></mc-kitchen-view></div></fieldset><output id="message" aria-live="polite"></output></main>`;
    this.el("menu").hass = this.ha;
    this.el("account").onchange = () => this.run(() => this.changeAccount());
    this.el("device").onchange = () => { this.attempt = null;
      try { localStorage.setItem(this.preferenceKey(), this.el("device").value); } catch {}
      this.el("switch").checked = false;
      this.status(); };
    this.el("shopping").ontoggle = () => this.updateShopping();
    this.el("group").onchange = () => this.updateShopping();
    this.el("find").onsubmit = e => { e.preventDefault(); this.run(() => this.search(1)); };
    this.el("back").onclick = () => this.run(() => this.search(this.page - 1));
    this.el("more").onclick = () => this.run(() => this.search(this.page + 1));
    this.el("open").onclick = () => this.run(() => this.open());
    this.el("url").oninput = () => this.clearPreview();
    this.el("import").onsubmit = e => { e.preventDefault(); this.run(() => this.preview()); };
    this.el("save").onclick = () => this.run(() => this.save());
    this.el("compare").onclick = () => this.run(async () => {
      this.el("query").value = this.pending.title;
      await this.search(1);
    });
    this.el("reviewed").onclick = () => this.run(async () => {
      this.clearPreview();
      await this.ws("recover", {account:this.account.id, token:this.pending.token});
      await this.search(1);
    });
  }
  clearPreview() {
    this.previewToken = null; this.el("preview").textContent = ""; this.el("save").hidden = true;
  }
  preferenceKey() {
    return "mc.preferredSmart." + this.ha.user.id + "." + this.account.id;
  }
  async changeAccount() {
    this.account = this.accounts.find(a => a.id === this.el("account").value);
    this.pending = this.selected = this.attempt = null;
    this.el("shopping").open = false;
    this.shoppingSnapshot = null;
    this.el("groups").replaceChildren();
    this.clearPreview();
    for (const id of ["items","status","pending"]) this.el(id).replaceChildren();
    this.el("compare").hidden = this.el("reviewed").hidden = true;
    this.el("url").value = this.el("query").value = "";
    this.el("switch").checked = false;
    this.el("content").hidden = !this.account;
    this.el("import").hidden = !this.account?.write;
    if (!this.account) return;
    this.options("device", this.account.devices);
    let preferred;
    try { preferred = localStorage.getItem(this.preferenceKey()); } catch {}
    const target = this.account.devices.length === 1 ? this.account.devices[0] :
      this.account.devices.find(d => d.id === preferred);
    if (target) this.el("device").value = target.id;
    await this.search(1);
  }
  async search(page) {
    const result = await this.ws("search", {account:this.account.id, query:this.el("query").value.trim(), page});
    this.page = page;
    this.selected = null;
    this.el("back").hidden = page === 1;
    this.el("more").hidden = page * 30 >= result.total;
    const items = this.el("items");
    items.replaceChildren();
    if (!result.items.length) items.textContent = this.t("empty");
    this.pending = result.pending;
    for (const recipe of result.items) {
      const button = document.createElement("button");
      if (recipe.image?.startsWith("https://")) {
        const img = document.createElement("img");
        img.loading = "lazy"; img.alt = ""; img.referrerPolicy = "no-referrer"; img.src = recipe.image;
        button.append(img);
      }
      button.append(recipe.title + (recipe.status === "draft" ? " · " + this.t("draft") : ""));
      if (this.pending && recipe.status === "draft") button.append(" · #" + recipe.id);
      button.setAttribute("aria-pressed", "false");
      button.onclick = () => {
        items.querySelector('[aria-pressed=true]')?.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-pressed", "true"); this.selected = recipe; this.status();
      };
      items.append(button);
    }
    this.el("compare").hidden = !this.pending;
    this.el("pending").textContent = this.pending ? this.t("check") + ". " + this.pending.title : "";
    this.el("reviewed").hidden = !this.pending?.token || !this.account.write;
    this.el("save").hidden = !this.previewToken || !!this.pending || !this.account.write;
    this.status();
  }
  disconnectedCallback() { clearTimeout(this.shoppingTimer); }
  async updateShopping() {
    clearTimeout(this.shoppingTimer);
    const request = this.shoppingRequest = Symbol();
    const account = this.account?.id;
    if (!account || !this.el("shopping").open || !this.isConnected) return;
    try {
      const data = await this.ws("shopping", {account});
      if (request !== this.shoppingRequest || account !== this.account?.id) return;
      const mode = this.el("group").value;
      const snapshot = JSON.stringify([mode, data[mode]]);
      if (snapshot === this.shoppingSnapshot) return;
      this.shoppingSnapshot = snapshot;
      const sections = data[mode].map(group => {
        const section = document.createElement("details");
        section.open = true;
        const title = document.createElement("summary");
        title.textContent = group.name || this.t("other");
        section.append(title);
        for (const item of group.items) {
          const row = document.createElement("p");
          row.textContent = (item.done ? "☑ " : "☐ ") + item.text;
          section.append(row);
        }
        return section;
      });
      this.el("groups").replaceChildren(...sections);
    } catch {
      if (request === this.shoppingRequest && account === this.account?.id) {
        this.shoppingSnapshot = null;
        this.el("groups").textContent = this.t("shopping_unavailable");
      }
    } finally {
      if (request === this.shoppingRequest && this.isConnected && this.el("shopping").open)
        this.shoppingTimer = setTimeout(() => this.updateShopping(), 120000);
    }
  }
  device() { return this.account?.devices.find(d => d.id === this.el("device").value); }
  async open() {
    const d = this.device(), r = this.selected;
    const state = this.ha.states[d.sensor];
    const attempt = this.attempt = {device:d.id, id:r.id, previous:state?.attributes.started, waiting:true};
    this.status();
    try {
      const reply = await this.call({type:"call_service",domain:"monsieur_cuisine",service:"open_recipe_on_smart",
        return_response:true,service_data:{config_entry_id:this.account.id,device_id:d.id,
          recipe_id:r.id,connect_if_needed:this.el("switch").checked}});
      attempt.started = reply.response.started;
      attempt.result = reply.response.status;
    } finally { attempt.waiting = false; }
  }
  status() {
    const d = this.device(), r = this.selected, state = d && this.ha.states[d.sensor];
    this.el("kitchen").view = {hass:this.ha, entity:d?.kitchen, diagnostic:d?.diagnostic};
    const s = state?.attributes || {}, a = this.attempt;
    const pending = ["awaiting_confirmation","delivery_unknown"].includes(state?.state);
    let msg = "";
    if (d && r) {
      const same = String(r.id) === String(s.recipe_id);
      const active = a && a.device === d.id && a.id === r.id;
      if (active && same && s.started && a.started === s.started) msg = this.t(words[state.state] ? state.state : "unknown");
      else if (active && a.waiting) msg = this.t("connecting");
      else if (active && a.started && (!s.started || s.started === a.previous)) msg = this.t(a.result);
      else if (pending || (same && s.started)) msg = this.t(pending ? "current" : "stale") + ": " + s.title + " · " + this.t(words[state.state] ? state.state : "unknown");
    }
    this.el("status").textContent = d?.paired === false ? this.t("pair") : msg;
    this.el("open").disabled = !d || d.control === false || d.paired === false || !r || r.status === "draft" || !state || ["unknown","unavailable"].includes(state.state) || pending ||
      (a?.device === d.id && a.started && s.started === a.previous && a.result === "awaiting_confirmation");
  }
  async preview() {
    this.clearPreview();
    const result = await this.ws("preview", {account:this.account.id, url:this.el("url").value});
    this.previewToken = result.token;
    this.el("preview").textContent = result.preview;
    this.el("save").hidden = !this.account.write || !!this.pending;
  }
  async save() {
    const generation = this.generation;
    const token = this.previewToken;
    this.clearPreview();
    try {
      const result = await this.ws("save", {account:this.account.id, token});
      this.message(this.t("saved") + " · " + result.recipe_id + ". " + this.t("editor"));
    } finally { if (generation === this.generation) await this.search(1); }
  }
}
customElements.define("mc-recipe-panel", McRecipePanel);
