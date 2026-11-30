// Run with Playwright available to Node and CHROME_FOR_TESTING pointing to its binary.
const assert = require("node:assert/strict");
const path = require("node:path");
const { test } = require("node:test");
const { chromium } = require("playwright");

for (const language of ["en", "de"]) {
  test("recipe panel account, device and generation binding: " + language, async t => {
    const browser = await chromium.launch({executablePath:process.env.CHROME_FOR_TESTING});
    t.after(() => browser.close());
    const page = await browser.newPage({viewport:{width:language === "de" ? 390 : 1280,height:800}});
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.host !== "panel.test") return route.abort();
      if (["/recipes.js", "/kitchen.js", "/cover.js"].includes(url.pathname)) {
        return route.fulfill({path:path.join(__dirname, "../custom_components/monsieur_cuisine/www", url.pathname),
          contentType:"text/javascript"});
      }
      if (!url.pathname.startsWith("/mc-recipes")) return route.fulfill({contentType:"text/html",body:"<p>Overview</p>"});
      return route.fulfill({contentType:"text/html",body:'<mc-recipe-panel></mc-recipe-panel><script type="module" src="/recipes.js"></script>'});
    });
    const boot = async () => {
    await page.evaluate(() => customElements.whenDefined("mc-recipe-panel"));
    await page.evaluate(lang => {
      history.back = history.go = () => { throw new Error("The panel must not rely on the browser history"); };
      const smart = id => ({id, name:id, sensor:"sensor." + id, kitchen:"sensor.cook_" + id, diagnostic:"binary_sensor.cloud_" + id});
      window.calls = [];
      window.panel = document.querySelector("mc-recipe-panel");
      window.ha = {language:lang,user:{id:"user1"}, states:{
        "sensor.cook_one":{state:"running",attributes:{step:3,steps:7,remaining_seconds:65}},
        "sensor.one":{state:"accepted", attributes:{recipe_id:3, title:"Soup",started:1}},
        "sensor.two":{state:"idle",attributes:{}}},
        callWS:async req => {
          calls.push(req);
          if (req.action === "accounts") return [
            {id:"A",name:"CY",write:true,devices:[smart("one"),smart("two")]},
            {id:"B",name:"DE",write:true,devices:[smart("two")]}];
          if (req.action === "planner") return [{day:"2026-11-30",title:"Weekly soup"}];
          if (req.action === "shopping") return {
            categories:[{name:"Vegetables",items:[{text:"540 g onions",done:false}]}],
            recipes:[{name:"Classic lángos",items:[{text:"100 g milk",done:false}]}]};
          if (req.action === "search" && window.unfinished) return {items:[], total:0, pending:{title:"Brot", token:"t"}};
          if (req.action === "search") return {items:[...(req.account === "A" ? [{id:2,title:"Pumpkin soup",source:"shopping",web_url:"https://www.monsieur-cuisine.com/en/recipe/pumpkin-soup",duration:35}] : []),{id:3,title:req.account === "A" ? "Soup" : "Brot",
            status:"private-publish",image:"https://fixture.invalid/photo"}],total:req.account === "A" ? 2 : 1};
          if (req.action === "preview") return {preview:"Soup: mix", token:"frozen"};
          if (req.type === "call_service") return new Promise(resolve => {
            window.sent = () => resolve({response:{started:2,status:"awaiting_confirmation"}});
          });
          throw new Error("Unexpected request");
        }};
      panel.hass = ha;
    }, language);
    };
    const el = id => page.locator("#" + id);
    const at = () => new URL(page.url()).pathname;
    const current = () => page.locator("[data-page][aria-current=page]").getAttribute("data-page");
    const recipes = async () => {
      await el("return").click();
      assert.equal(page.url(), "https://panel.test/mc-recipes");
      assert.equal(await current(), "title");
      assert.equal(await el("return").isVisible(), false);
      assert.equal(await el("find").isVisible(), true);
      assert.equal(await el("groups").isVisible(), false);
      assert.equal(await el("days").isVisible(), false);
    };
    // A direct visit and a reload of either sub-view, each reached from an unrelated page.
    for (const view of ["shopping", "planner"]) {
      await page.goto("https://panel.test/overview");
      await page.goto("https://panel.test/mc-recipes/" + view);
      await boot();
      await el("account").selectOption("A");
      assert.equal(await current(), view);
      assert.equal(await el("find").isVisible(), false);
      await page.reload();
      await boot();
      await el("account").selectOption("A");
      assert.equal(at(), "/mc-recipes/" + view);
      assert.equal(await current(), view);
      await recipes();
      assert.equal(await el("items").getByRole("button").count(), 2);
      await page.goBack();
      await page.locator(`[data-page=${view}][aria-current=page]`).waitFor();
      assert.equal(at(), "/mc-recipes/" + view);
      await page.goBack();
      assert.equal(at(), "/overview");
    }
    await page.goto("https://panel.test/mc-recipes/unknown");
    await boot();
    assert.equal(page.url(), "https://panel.test/mc-recipes");
    assert.equal(await el("content").isVisible(), false);
    await el("account").selectOption("A");
    assert.equal(await el("items").locator("img").getAttribute("src"), "https://fixture.invalid/photo");
    assert.match(await el("items").locator("small").first().textContent(), /35 min/);
    await el("query").fill("soup");
    await el("find").getByRole("button").click();
    await el("items").locator("button[aria-pressed]").first().click();
    assert.equal(await el("web").getAttribute("target"), "_blank");
    assert.equal(await el("web").getAttribute("href"), "https://www.monsieur-cuisine.com/en/recipe/pumpkin-soup");
    assert.equal(await page.locator("[aria-pressed=true] + #actions").isVisible(), true);
    await el("items").locator("button[aria-pressed]").nth(1).click();
    assert.equal(await el("open").isDisabled(), true);
    await page.locator("[data-page=shopping]").click();
    await el("groups").getByText("540 g onions", {exact:false}).waitFor();
    await el("group").selectOption("recipes");
    await el("groups").getByText("Classic lángos").waitFor();
    assert.equal(at(), "/mc-recipes/shopping");
    await page.locator("[data-page=planner]").click();
    await el("days").getByText(/Weekly soup/).waitFor();
    assert.equal(at(), "/mc-recipes/planner");
    await recipes();
    assert.equal(await el("query").inputValue(), "soup");
    assert.equal(await el("items").locator("[aria-pressed=true] strong").textContent(), "Soup");
    // The browser's own Back button walks the visited views. The panel's Back leads to the recipes.
    await page.goBack();
    await el("days").getByText(/Weekly soup/).waitFor();
    assert.equal(await current(), "planner");
    await page.goBack();
    await el("groups").getByText("Classic lángos").waitFor();
    assert.equal(at(), "/mc-recipes/shopping");
    assert.equal(await el("group").inputValue(), "recipes");
    await recipes();
    assert.equal(await el("query").inputValue(), "soup");
    assert.equal(await el("items").locator("[aria-pressed=true] strong").textContent(), "Soup");
    for (const width of [360,390,768,1280,1440]) {
      await page.setViewportSize({width,height:800});
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    }
    await el("device").selectOption("one");
    assert.equal(await el("kitchen").locator("#step").textContent(), language === "de" ? "Schritt 3 von 7" : "Step 3 of 7");
    assert.match(await el("kitchen").locator("#timer").textContent(), /1:05/);
    await page.evaluate(() => {
      ha.states["sensor.cook_one"] = {state:"running",attributes:{elapsed_seconds:12}};
      panel.hass = ha;
    });
    assert.equal(await el("kitchen").locator("#timer").textContent(), language === "de" ? "Verstrichen 0:12" : "Elapsed 0:12");
    await page.evaluate(() => {
      ha.states["sensor.cook_one"] = {state:"unavailable",attributes:{}};
      ha.states["binary_sensor.cloud_one"] = {state:"off",attributes:{last_usable_at:"2026-08-15T11:30:00Z"}};
      panel.hass = ha;
    });
    assert.equal(await el("kitchen").locator("#timer").isVisible(), false);
    assert.match(await el("kitchen").locator("#last").textContent(), /Letzte Gerätemeldung|Last device update/);
    const previous = language === "de" ? "Frühere Anfrage" : "Previous request";
    assert.match(await el("status").textContent(), new RegExp(previous));
    await el("open").click();
    assert.equal(await el("open").isDisabled(), true);
    assert.doesNotMatch(await el("status").textContent(), /accepted|bestätigt/i);
    await page.evaluate(() => sent());
    await page.waitForFunction(() => !panel.busy);
    assert.match(await el("status").textContent(), /confirm|bestätigen/i);
    assert.equal(await el("open").isDisabled(), true);
    await page.evaluate(() => {
      ha.states["sensor.one"] = {state:"accepted",attributes:{recipe_id:3,title:"Soup",started:2}};
      panel.hass = ha;
    });
    assert.match(await el("status").textContent(), /accepted|bestätigt/i);
    await el("device").selectOption("two");
    assert.equal(await el("kitchen").locator("#timer").isVisible(), false);
    assert.equal(await el("status").textContent(), "");
    await el("url").fill("https://fixture.invalid/soup");
    await el("import").getByRole("button").click();
    assert.equal(await el("save").isVisible(), true);
    await el("account").selectOption("B");
    assert.equal(await el("device").inputValue(), "two");
    assert.equal(await el("save").isVisible(), false);
    assert.equal(await el("url").inputValue(), "");
    assert.equal(await el("preview").textContent(), "");
    assert.equal(await el("items").locator("strong").textContent(), "Brot");
    // Comparing drafts after an unconfirmed save lists the account's own recipes without the catalogue.
    await page.evaluate(() => { window.unfinished = true; });
    await el("find").getByRole("button").click();
    await el("compare").click();
    await page.waitForFunction(() => !panel.busy);
    const searches = await page.evaluate(() => calls.filter(req => req.action === "search").slice(-2));
    assert.deepEqual(searches.map(req => [req.query, req.include_catalog]), [["", true], ["Brot", false]]);
    // The tab row stays on one line and Back keeps its own line below it.
    for (const width of [360, 390]) {
      await page.setViewportSize({width,height:800});
      await page.locator("[data-page=planner]").click();
      const rows = await page.evaluate(() => new Set(Array.from(
        panel.shadowRoot.querySelectorAll("#views button"), b => Math.round(b.getBoundingClientRect().top))).size);
      assert.equal(rows, 1);
      assert.equal(await page.evaluate(() => {
        const nav = panel.shadowRoot.getElementById("views").getBoundingClientRect();
        return panel.shadowRoot.getElementById("return").getBoundingClientRect().top >= nav.bottom;
      }), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
      await el("return").click();
    }
    const sends = await page.evaluate(() => calls.filter(req => req.type === "call_service"));
    assert.deepEqual(sends.map(s => s.service_data), [
      {config_entry_id:"A",device_id:"one",recipe_id:3,connect_if_needed:false}]);
  });
}
