import "./kitchen.js";
import {prepareCover} from "./cover.js";

const base = "/mc-recipes";

const words = {
  planner: ["Weekly planner", "Wochenplan"], own: ["Own recipe", "Eigenes Rezept"],
  found: ["Results", "Treffer"], planEmpty: ["No planned recipes in the next 30 days.", "Keine geplanten Rezepte in den nächsten 30 Tagen."],
  planner_unavailable: ["Weekly planner unavailable", "Wochenplan nicht verfügbar"],
  photo: ["Cover image (at least 1560 × 945)", "Titelbild (mindestens 1560 × 945)"],
  crop: ["Crop position", "Bildausschnitt"], ai: ["AI-generated image", "KI-generiertes Bild"],
  privateSave: ["Save privately with image", "Privat mit Bild speichern"],
  privateDone: ["Private recipe verified", "Privates Rezept geprüft"],
  editRecipe: ["Recipe data (JSON)", "Rezeptdaten (JSON)"], recheck: ["Review changes", "Änderungen prüfen"],
  invalid_cover: ["Choose a photo of at least 1560 × 945 pixels, up to 16 MB.", "Wähle ein Foto mit mindestens 1560 × 945 Pixeln und höchstens 16 MB."],
  web: ["View recipe online", "Rezept im Web ansehen"],
  favoritesFailed: ["Your favourites could not be loaded.", "Deine Favoriten konnten nicht geladen werden."],
  official: ["MC Official", "MC Original"], community: ["Community", "Community"], catalog: ["Catalogue", "Katalog"],
  favorite: ["Favourite", "Favorit"], missing: ["Unavailable", "Nicht verfügbar"],
  shopping: ["Shopping list", "Einkaufsliste"], categories: ["By category", "Nach Kategorie"],
  recipes: ["By recipe", "Nach Rezept"], other: ["Other", "Sonstiges"],
  bought: ["Bought", "Gekauft"], needed: ["Still needed", "Noch offen"],
  listEmpty: ["Your shopping list is empty.", "Deine Einkaufsliste ist leer."],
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
  recipe_times_required: ["Add a preparation time and a total time of at least 1 minute (prepTime, totalTime) to the recipe data, then review the changes again.", "Bitte in den Rezeptdaten eine Vorbereitungszeit und eine Gesamtzeit von mindestens 1 Minute ergänzen (prepTime, totalTime) und die Änderungen erneut prüfen."],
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
        :host{display:block;color:var(--primary-text-color);background:var(--primary-background-color);min-height:100%;font-size:16px;line-height:1.4}
        header{display:flex;align-items:center;gap:12px;padding:8px;background:var(--app-header-background-color);color:var(--app-header-text-color)}
        main{max-width:46rem;margin:auto;padding:16px} h1{font-size:1.4rem} h2{font-size:1.15rem}
        fieldset{margin:0;padding:0;border:0;min-width:0} section{padding:16px;margin:12px 0;background:var(--card-background-color);border-radius:12px}
        label,pre,output{display:block;margin:8px 0} select,input:not([type=checkbox]),button{box-sizing:border-box;max-width:100%;min-height:44px;font:inherit;padding:6px 10px}
        select,input:not([type=checkbox]),button{border-radius:8px;border:1px solid color-mix(in srgb,var(--primary-text-color,CanvasText) 55%,transparent);background:var(--card-background-color,Canvas);color:var(--primary-text-color,CanvasText)}
        button{background:color-mix(in srgb,var(--primary-text-color,CanvasText) 20%,var(--card-background-color,Canvas))}
        input:not([type=checkbox]){width:100%} button{cursor:pointer;margin:3px} button:disabled{cursor:default;opacity:.5}
        label:has(>select){display:grid;gap:4px;justify-items:start;margin-block:12px}
        select{appearance:none;padding-inline-end:2.4rem;min-height:44px;
          background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);
          background-position:calc(100% - 17px) center,calc(100% - 12px) center;background-size:5px 5px;background-repeat:no-repeat}
        #actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:0 3px 8px}
        #actions a{display:inline-flex;align-items:center;min-height:44px;color:var(--primary-text-color)}
        #actions output:empty{display:none}
        #controls:disabled{cursor:progress}
        button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--primary-text-color,CanvasText);outline-offset:2px}
        #open:enabled,#save:enabled,#privateSave:enabled,#views [aria-current=page]{border:2px solid color-mix(in srgb,var(--primary-color,Highlight) 60%,var(--primary-text-color,CanvasText));
          background:color-mix(in srgb,var(--primary-color,Highlight) 40%,var(--card-background-color,Canvas))}
        #photoTools:has(#privateSave:enabled)~#save:enabled{border:1px solid color-mix(in srgb,var(--primary-text-color,CanvasText) 55%,transparent);
          background:color-mix(in srgb,var(--primary-text-color,CanvasText) 20%,var(--card-background-color,Canvas))}
        #items{display:grid;gap:6px;margin:12px 0} #items button{display:flex;align-items:center;gap:12px;text-align:start}
        #items [aria-pressed=true]{outline:2px solid var(--primary-color);background:color-mix(in srgb,var(--primary-color,Highlight) 28%,var(--card-background-color,Canvas))} img{width:68px;height:52px;object-fit:cover;border-radius:6px;flex:none}
        pre{white-space:pre-wrap;font:inherit} [hidden]{display:none!important} output{overflow-wrap:anywhere}
        main{max-width:64rem} fieldset{max-width:100%}
        #find,#import{display:flex;align-items:end;gap:8px;flex-wrap:wrap}
        #find label,#import label{flex:1 1 14rem;margin:0}
        #find button,#import button{margin:0}
        #query,#url{display:block;margin-top:4px}
        label:has(#switch),label:has(#ai){display:flex;align-items:center;gap:8px;min-height:44px}
        textarea{font:inherit;padding:8px 10px;border-radius:8px}
        summary{cursor:pointer;padding-block:12px;min-height:44px;box-sizing:border-box;
          line-height:1.4;overflow-wrap:anywhere}
        summary:focus-visible,textarea:focus-visible{outline:2px solid var(--primary-text-color,CanvasText);outline-offset:2px}
        #shopping>summary{font-size:1.15rem;font-weight:600}
        #group{margin:4px 0 12px}
        #groups details{border-top:1px solid var(--divider-color,#888)}
        #groups summary{font-weight:600}
        #groups ul{list-style:none;margin:0 0 8px;padding:0}
        #groups li{display:flex;align-items:baseline;gap:10px;padding:6px 0;overflow-wrap:anywhere}
        #groups li::before{content:"";border:1px solid currentColor;inline-size:0.65rem;
          block-size:0.65rem;border-radius:50%;flex:none}
        #groups li.done::before{background:currentColor}
        #groups li.done span{text-decoration:line-through}
        .sr{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%)}
        #views{display:flex;flex-wrap:wrap;gap:4px}
        #views [aria-current=page]{font-weight:600}
        #views button{margin:0;flex:1 1 auto;padding-inline:6px;white-space:nowrap}
        #items small{display:block;color:color-mix(in srgb,var(--primary-text-color,CanvasText) 80%,transparent);margin-top:4px;font-size:15px}
        #message:not(:empty){position:sticky;bottom:12px;z-index:1;margin:12px 0 0;padding:12px 14px;border-radius:8px;
          border:1px solid color-mix(in srgb,var(--primary-text-color,CanvasText) 55%,transparent);
          background:color-mix(in srgb,var(--primary-text-color,CanvasText) 20%,var(--card-background-color,Canvas))}
        #content[data-view]:not([data-view="title"]){display:block}
        #content[data-view="title"]>#shoppingPane,#content[data-view="title"]>#planPane,
        #content[data-view="shopping"]>:not(#shoppingPane),#content[data-view="planner"]>:not(#planPane){display:none}
        @media(min-width:800px){#content{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);
          gap:0 16px;align-items:start}#content>section:first-child{grid-column:1;grid-row:1}
          #content>section:nth-child(2){grid-column:1;grid-row:2}
          #content>section:has(#shopping){grid-column:2;grid-row:1}
          mc-kitchen-view{grid-column:2;grid-row:1}}
        @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
      </style>
      <header><ha-menu-button id="menu"></ha-menu-button><h1>Monsieur Cuisine</h1></header>
      <main><fieldset id="controls"><label>${this.t("account")} <select id="account"></select></label>
      <nav id="views" hidden>${["title","shopping","planner"].map(key => `<button type="button" data-page="${key}">${this.t(key)}</button>`).join("")}</nav>
      <div><button id="return" type="button" hidden>‹ ${this.t("back")}</button></div>
      <div id="content" data-view="title" hidden><section><h2>${this.t("title")}</h2><label>${this.t("device")} <select id="device"></select></label>
      <label><input id="switch" type="checkbox"> ${this.t("switch")}</label>
      <form id="find"><label>${this.t("query")}<input id="query" maxlength="200" type="search"></label><button>${this.t("search")}</button></form>
      <output id="count" aria-live="polite"></output><div id="items"></div><button id="back">${this.t("back")}</button><button id="more">${this.t("more")}</button>
      <div id="actions" hidden><button id="open">${this.t("open")}</button><a id="web" target="_blank" rel="noopener noreferrer">${this.t("web")} ↗</a><output id="status" aria-live="polite"></output></div></section>
      <section><form id="import"><label>${this.t("link")}<input type="url" required id="url"></label><button>${this.t("preview")}</button></form>
      <details id="edit"><summary>${this.t("editRecipe")}</summary><textarea id="json" aria-label="${this.t("editRecipe")}" rows="8" style="box-sizing:border-box;width:100%"></textarea><button id="recheck">${this.t("recheck")}</button></details>
      <pre id="preview"></pre><div id="photoTools" hidden><label>${this.t("photo")}<input id="photo" type="file" accept="image/*"></label>
      <label>${this.t("crop")}<input id="crop" type="range" min="0" max="100" value="50"></label>
      <img id="coverPreview" alt="" hidden style="width:min(100%,280px);height:auto">
      <label><input id="ai" type="checkbox"> ${this.t("ai")}</label>
      <button id="privateSave" disabled>${this.t("privateSave")}</button></div><button id="save" hidden>${this.t("save")}</button><p id="pending"></p>
      <button id="compare" hidden>${this.t("compare")}</button><button id="reviewed" hidden>${this.t("reviewed")}</button></section><section id="shoppingPane"><details id="shopping"><summary>${this.t("shopping")}</summary>
      <select id="group" aria-label="${this.t("shopping")}"><option value="categories">${this.t("categories")}</option><option value="recipes">${this.t("recipes")}</option></select>
      <div id="groups"></div></details></section><section id="planPane"><h2>${this.t("planner")}</h2><div id="days" aria-live="polite"></div></section><mc-kitchen-view id="kitchen"></mc-kitchen-view></div></fieldset><output id="message" aria-live="polite"></output></main>`;
    this.el("menu").hass = this.ha;
    this.el("account").onchange = () => this.run(() => this.changeAccount());
    this.el("device").onchange = () => { this.attempt = null;
      try { localStorage.setItem(this.preferenceKey(), this.el("device").value); } catch {}
      this.el("switch").checked = false;
      this.status(); };
    this.el("views").querySelectorAll("[data-page]").forEach(button => {
      button.onclick = () => this.go(button.dataset.page);
    });
    this.el("return").onclick = () => this.go("title");
    this.el("shopping").ontoggle = () => this.updateShopping();
    this.el("group").onchange = () => this.updateShopping();
    this.el("find").onsubmit = e => { e.preventDefault(); this.run(() => this.search(1)); };
    this.el("back").onclick = () => this.run(() => this.search(this.page - 1));
    this.el("more").onclick = () => this.run(() => this.search(this.page + 1));
    this.el("open").onclick = () => this.run(() => this.open());
    this.el("json").oninput = () => this.clearPreview();
    this.el("recheck").onclick = () => this.run(() => this.preview(JSON.parse(this.el("json").value)));
    this.el("photo").onchange = this.el("crop").onchange = () => this.run(async () => {
      this.cover = null;
      this.el("privateSave").disabled = true;
      this.el("coverPreview").hidden = true;
      this.cover = await prepareCover(this.el("photo").files[0], Number(this.el("crop").value) / 100);
      this.el("coverPreview").src = "data:image/jpeg;base64," + this.cover.thumbnail;
      this.el("coverPreview").hidden = false;
      this.el("privateSave").disabled = false;
    });
    this.el("privateSave").onclick = () => this.run(() => this.save(true));
    this.el("url").oninput = () => this.clearPreview();
    this.el("import").onsubmit = e => { e.preventDefault(); this.run(() => this.preview()); };
    this.el("save").onclick = () => this.run(() => this.save());
    this.el("compare").onclick = () => this.run(async () => {
      this.el("query").value = this.pending.title;
      await this.search(1, false);
    });
    this.el("reviewed").onclick = () => this.run(async () => {
      this.clearPreview();
      await this.ws("recover", {account:this.account.id, token:this.pending.token});
      await this.search(1);
    });
  }
  // The address selects the view: /mc-recipes, /mc-recipes/shopping, /mc-recipes/planner.
  view() {
    const path = location.pathname;
    if (path !== base && !path.startsWith(base + "/")) return null;
    const page = path.slice(base.length + 1).replace(/\/+$/, "");
    return ["shopping","planner"].includes(page) ? page : "title";
  }
  go(page) {
    const path = page === "title" ? base : base + "/" + page;
    if (location.pathname !== path) {
      history.pushState(null, "", path);
      window.dispatchEvent(new CustomEvent("location-changed", {detail:{replace:false}}));
    }
    this.show(page);
  }
  show(page, reload = false) {
    const content = this.el("content"), previous = content.dataset.view;
    if (previous === page && !reload) return;
    const scroll = this.scrollContainer();
    if (previous !== page) this.positions[previous] = scroll.scrollTop;
    content.dataset.view = page;
    for (const button of this.el("views").querySelectorAll("[data-page]")) {
      if (button.dataset.page === page) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
    this.el("return").hidden = page === "title";
    const list = this.el("shopping"), listed = list.open;
    list.open = page === "shopping";
    if (listed && list.open) this.updateShopping();
    if (page === "planner") this.loadPlanner();
    scroll.scrollTop = this.positions[page] || 0;
  }
  scrollContainer() {
    for (let el = this; el; el = el.parentElement || el.getRootNode().host) {
      if (["scroll","auto"].includes(getComputedStyle(el).overflowY)) return el;
    }
    return document.scrollingElement;
  }
  async loadPlanner() {
    const account = this.account.id, request = this.planRequest = Symbol();
    const days = this.el("days");
    days.replaceChildren();
    try {
      const rows = await this.ws("planner", {account});
      if (this.planRequest !== request || this.account?.id !== account) return;
      if (!rows.length) days.textContent = this.t("planEmpty");
      for (const row of rows) {
        const line = document.createElement("p");
        const date = new Date(row.day + "T12:00:00");
        line.textContent = date.toLocaleDateString(this.ha.language, {weekday:"short", month:"short", day:"numeric"}) + " · " + row.title;
        days.append(line);
      }
    } catch {
      if (this.planRequest === request && this.account?.id === account) days.textContent = this.t("planner_unavailable");
    }
  }
  clearPreview() {
    this.cover = null;
    this.el("photo").value = "";
    this.el("coverPreview").removeAttribute("src");
    this.el("coverPreview").hidden = true;
    this.el("privateSave").disabled = this.el("photoTools").hidden = true;
    this.el("ai").checked = false;
    this.previewToken = null; this.el("preview").textContent = ""; this.el("save").hidden = true;
  }
  preferenceKey() {
    return "mc.preferredSmart." + this.ha.user.id + "." + this.account.id;
  }
  async changeAccount() {
    this.account = this.accounts.find(a => a.id === this.el("account").value);
    this.pending = this.selected = this.attempt = null;
    this.positions = {};
    this.el("views").hidden = !this.account;
    if (!this.account) this.el("return").hidden = true;
    this.el("days").replaceChildren();
    this.shoppingSnapshot = null;
    this.el("groups").replaceChildren();
    if (this.account) this.show(this.view() || "title", true);
    this.clearPreview();
    this.el("items").after(this.el("actions"));
    this.el("actions").hidden = true;
    for (const id of ["items","status","pending"]) this.el(id).replaceChildren();
    this.el("compare").hidden = this.el("reviewed").hidden = true;
    this.el("json").value = this.el("url").value = this.el("query").value = "";
    this.el("edit").hidden = !this.account?.write;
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
  async search(page, catalog = page === 1 || this.catalog) {
    this.catalog = catalog;
    const result = await this.ws("search", {account:this.account.id, query:this.el("query").value.trim(), include_catalog:catalog, page});
    this.page = page;
    this.selected = null;
    this.el("back").hidden = page === 1;
    this.el("more").hidden = !(result.has_more ?? (page * 30 < result.total));
    const items = this.el("items");
    const actions = this.el("actions");
    items.after(actions);
    actions.hidden = true;
    items.replaceChildren();
    const notes = (result.incomplete || []).map(source => source === "favorite"
      ? this.t("favoritesFailed") : this.t("missing") + ": " + this.t(source));
    this.el("count").textContent = [this.t("found") + ": " + result.items.length, ...notes].join(" · ");
    if (!result.items.length) items.textContent = this.t("empty");
    this.pending = result.pending;
    for (const recipe of result.items) {
      const button = document.createElement("button");
      if (recipe.image?.startsWith("https://")) {
        const img = document.createElement("img");
        img.loading = "lazy"; img.alt = ""; img.referrerPolicy = "no-referrer"; img.src = recipe.image;
        button.append(img);
      }
      const details = document.createElement("span"), title = document.createElement("strong"), meta = document.createElement("small");
      title.textContent = recipe.title;
      const fields = [this.t(recipe.source || "own")];
      if (recipe.catalog_source && recipe.catalog_source !== recipe.source) fields.push(this.t(recipe.catalog_source));
      if (recipe.favorite && recipe.source !== "favorite") fields.push(this.t("favorite"));
      if (recipe.duration) fields.push(recipe.duration + " min");
      if (recipe.serving) fields.push([recipe.serving, typeof recipe.unit === "string" ? recipe.unit : ""].join(" ").trim());
      if (recipe.status === "draft") fields.push(this.t("draft"));
      if (result.items.some(other => other !== recipe && other.title === recipe.title)) fields.push("#" + recipe.id);
      meta.textContent = fields.join(" · ");
      details.append(title, meta);
      button.append(details);
      if (this.pending && recipe.status === "draft") button.append(" · #" + recipe.id);
      button.setAttribute("aria-pressed", "false");
      button.onclick = () => {
        items.querySelector('[aria-pressed=true]')?.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-pressed", "true");
        this.selected = recipe;
        const lang = this.account.region === "DE" ? "de" : "en";
        const ownUrl = recipe.source === "own" && /^\d+$/.test(String(recipe.id))
          ? `https://www.monsieur-cuisine.com/${lang}/preview-recipe?recipe-id=${recipe.id}` : "";
        const url = ownUrl || recipe.web_url;
        const link = this.el("web");
        link.hidden = !(typeof url === "string" && /^https:\/\/www\.monsieur-cuisine\.com\//.test(url) && !/\/null\/?$/.test(url));
        if (link.hidden) link.removeAttribute("href");
        else link.href = url;
        button.after(actions);
        actions.hidden = false;
        this.status();
      };
      items.append(button);
    }
    this.el("compare").hidden = !this.pending;
    this.el("pending").textContent = this.pending ? this.t("check") + ". " + this.pending.title : "";
    this.el("reviewed").hidden = !this.pending?.token || !this.account.write;
    this.el("save").hidden = !this.previewToken || !!this.pending || !this.account.write;
    this.status();
  }
  connectedCallback() {
    if (this.view() === "title" && location.pathname !== base) history.replaceState(history.state, "", base);
    this.located = () => { const page = this.view(); if (page && this.account) this.show(page); };
    window.addEventListener("popstate", this.located);
    window.addEventListener("location-changed", this.located);
  }
  disconnectedCallback() {
    clearTimeout(this.shoppingTimer);
    window.removeEventListener("popstate", this.located);
    window.removeEventListener("location-changed", this.located);
  }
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
      const groups = this.el("groups");
      const previous = new Map(Array.from(groups.children, el => [el.dataset.key, el.open]));
      const focused = this.shadowRoot.activeElement?.closest("#groups details")?.dataset.key;
      const repeats = new Map();
      const sections = data[mode].map(group => {
        const section = document.createElement("details");
        const occurrence = repeats.get(group.name) || 0;
        repeats.set(group.name, occurrence + 1);
        const key = JSON.stringify([mode, group.name, occurrence]);
        section.dataset.key = key;
        section.open = previous.get(key) ?? true;
        const title = document.createElement("summary");
        title.textContent = group.name || this.t("other");
        section.append(title);
        const list = document.createElement("ul");
        section.append(list);
        for (const item of group.items) {
          const row = document.createElement("li");
          row.classList.toggle("done", item.done);
          const status = document.createElement("small");
          status.className = "sr";
          status.textContent = this.t(item.done ? "bought" : "needed") + " · ";
          const label = document.createElement("span");
          label.textContent = item.text;
          row.append(status, label);
          list.append(row);
        }
        return section;
      });
      groups.replaceChildren(...sections);
      if (!sections.length) groups.textContent = this.t("listEmpty");
      if (focused) sections.find(s => s.dataset.key === focused)?.firstElementChild.focus({preventScroll:true});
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
  async preview(recipe) {
    this.clearPreview();
    const result = await this.ws("preview", {account:this.account.id, ...(recipe ? {recipe} : {url:this.el("url").value})});
    this.el("json").value = JSON.stringify(result.recipe, null, 2) || "";
    this.el("photoTools").hidden = !this.account.write || !!this.pending;
    this.previewToken = result.token;
    this.el("preview").textContent = result.preview;
    this.el("save").hidden = !this.account.write || !!this.pending;
  }
  async save(privately = false) {
    const extra = privately ? {private_cover:{...this.cover,ai_generated:this.el("ai").checked}} : {};
    const generation = this.generation;
    const token = this.previewToken;
    this.clearPreview();
    try {
      const result = await this.ws("save", {account:this.account.id, token,...extra});
      if (privately) this.message(this.t("privateDone") + " · #" + result.recipe_id);
      else this.message(this.t("saved") + " · " + result.recipe_id + ". " + this.t("editor"));
    } finally { if (generation === this.generation) await this.search(1); }
  }
}
customElements.define("mc-recipe-panel", McRecipePanel);
