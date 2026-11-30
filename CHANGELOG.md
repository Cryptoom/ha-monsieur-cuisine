# Changelog

## 0.9.23

- A gateway error page during the session refresh (HTML or another non-JSON reply) is now a temporary error like any other outage, not an unhandled exception. The refresh error no longer repeats its status in the message.
- Documentation: the shopping list is no longer described as read-only; the service example uses a public catalogue recipe.

## 0.9.22

- The panel files are served under a path with the integration version, so browsers load the new panel after an update without a manual cache reload.

## 0.9.21

- Today's dish: the duration sits under the title, the ready-time choice stands beside its label with the start time next to it. Today's day card shows picture, title and time like the others and, in place of the buttons, when to start. Buttons of all day cards line up at the bottom.

## 0.9.20

- Recipe links reach only public websites: addresses in the home network are refused, also after a redirect (at most three, each checked) and in the connection's own name resolution. Recipe pages are parsed outside Home Assistant's event loop and limited to 300 ingredients and 300 steps; unreadable recipe data and an incomplete private save give a clear message instead of an error trace.
- A refused session refresh now starts Home Assistant's reauthentication; a temporary outage of the service does not. The sign-in callback compares its token in constant time and error messages no longer contain response bodies.
- The recipe search reads at most ten pages of own recipes, the weekly planner calendar at most 400 days per request. A failed setup stops the live connection again. Two copies of the shopping list into the same to-do list run one after the other. More error messages are translated.

## 0.9.19

- The Monsieur Cuisine shopping list can be edited from Home Assistant through the companion app's routes (Android app 1.4.3): ticking a line in the to-do list or on the panel's shopping tab writes it back (a summed line ticks all its rows), free items can be deleted, a recipe can be removed from the list in the **By recipe** view, and **Clear shopping list** empties it. Removing and clearing need a second tap. A single recipe ingredient cannot be deleted on its own, as in the app; Home Assistant says so, and "Clear completed" in the to-do card therefore works only when all ticked lines are free items. Clearing applies only to the list as shown; a newer list is reloaded instead.

## 0.9.18

- New action **Copy shopping list to a to-do list** (`monsieur_cuisine.copy_shopping_list`) and a matching control on the shopping tab. It copies the open lines, with the panel's totals, into a to-do list that stores descriptions (for example Local To-do). A repeated copy adds nothing twice: only a changed quantity updates and reopens the same item, while names changed and ticks set in that list are kept; the same ingredient under two categories becomes one item, and lines without an ingredient name are reported. Staples are left out unless requested. `dry_run` reports the result without changing the list.
- The supermarket aisles are now assigned by the integration and shared by the panel and the copy.
- Recipe skill: carrying the weekly shopping into the household's own list, in Home Assistant or another list.

## 0.9.17

- The ready time is chosen from a list in 15-minute steps that uses the same clock format as the start time (Home Assistant's 12/24-hour setting). The native time field showed the browser's or the operating system's format, which differed between Safari and Chrome.

## 0.9.16

- Checked in Safari and Chrome, dark and light theme, at 390, 768 and 1280 px. Fixed: the "Today" label and the idle kitchen status were below 15 px (Home Assistant's root font is 14 px, so rem values shrink); main actions (Open on Smart, Save, Select for the Smart) now change colour on hover and keep their accent; day-card buttons use the full card width instead of wrapping; the start time uses the same clock format as the time field beside it; today's picture stays at the top next to a long ingredient list.
- Today's dish appears in full only in the large card; its day card keeps title and time (further dishes of the day stay complete). The note about refused favourites appears once per account. Result rows have a lighter fill, which reads better in the light theme.

## 0.9.15

- Recipe pictures keep the manufacturer's 1560 × 945 ratio everywhere (search results, today's dish, day cards) instead of being cut to a fixed height; today's picture is at most 26rem wide.

## 0.9.14

- Shopping list: tinned or puréed goods, stock and sauces go to Pantry and spice forms such as "paprika, sweet" to "Probably at home", even when the manufacturer files them under vegetables. The start view shows only the weekday for planned dishes.

## 0.9.13

- Recipe tab start view: without a search word it shows this week's planned dishes ("This week", with weekday) above your own recipes ("My recipes"), each ready to select for the Smart. The search field shows example words.

## 0.9.12

- Weekly planner uses more width so the day cards stay side by side. "View recipe online" is a filled button next to "Select for the Smart". Ingredient lists, shopping list groups and the "Own recipe" section open from filled headers with a hover state. The start time follows the Home Assistant 12/24-hour setting.

## 0.9.11

- Recipe panel: one column with a compact kitchen status bar on top, no separate Back button, the tabs navigate. Recipe ids no longer appear on screen. Catalogue copies with the same title and duration are shown once ("2 versions"), titles containing the search words come first, the rest follows under "Similar recipes". Link import and recipe data sit under "Own recipe"; the phone takeover option appears with the selected recipe.
- Shopping list: grouped by supermarket aisle, same-named ingredients add up to one line (4 tsp + 5 tsp salt = 9 tsp salt), staples such as salt, oil and dried herbs fold into "Probably at home", bought items into "Done".
- Weekly planner: today's dish large with picture, start time for an adjustable ready time and ingredients from the shopping list; the week as day cards with empty days, and a summary of dishes, cooking time and items still to buy. "Select for the Smart" opens the dish on the recipe tab.
- Favourites: the companion app route now carries the two headers the Android app 1.4.3 adds to every request (`Device-Type: android`, `AppMinorVersion: 10040315`). On 30 November 2026 this route answered HA with code 90002 "Invalid request header" without them.

## 0.9.10

- Show Smart and website actions beside the selected recipe, clarify favourite loading errors and improve select field spacing.

## 0.9.9

- Show photo scanning progress separately from the pending Smart pairing response.

## 0.9.8

- Pairing photos are searched in overlapping full-detail regions. Compatible secure browsers can scan directly from the rear camera.

## 0.9.7

- A browning instruction with one time and one temperature becomes a **Roast** step, for example “use the browning programme for 3 minutes at 130 °C”. The step uses the form the manufacturer editor stores (up to 14 minutes, up to 130 °C). A conditional or incomplete instruction stays text and the preview says why.
- English recipes keep tablespoons, teaspoons, pinches and punnets as units, as the manufacturer editor does.
- Favourites try the route of the manufacturer's favourites page first and the companion app's route second. The Home Assistant log records why a route was unavailable, and the next attempt waits ten minutes. In a Cyprus account on 30 November 2026 both routes refused this client (HTTP 500, and HTTP 400 with code 90002 "Invalid request header"), so search results still show favourites as unavailable.
- Recipe panel: the keyboard focus ring, the accent border and the result details keep their contrast in the default light and dark themes.
- First private save through Home Assistant confirmed on 30 November 2026: one request created recipe 10459674 as private with matching ingredients and steps.

## 0.9.6

- **Save privately with image** now saves a new recipe twice, as the manufacturer editor does. The service keeps a new recipe as a draft; the second save makes it private. On 30 November 2026 a first save alone left the recipe as a draft.
- German recipes accept `recipeCategory` with a category name of the German manufacturer editor, for example `Suppen & Eintöpfe`. The preview states the difficulty used.
- Recipe panel: buttons have a visible fill, the active tab and the main action use the accent colour, and a disabled button looks disabled. Text fields use 16 px so a phone does not zoom on focus. The tab row stays on one line at 360 px, with **Back** on its own line below it. Status and error messages stay visible at the bottom of the window.
- **Find drafts with this title** lists your own recipes without catalogue results.

## 0.9.5

- English recipes use the difficulty identifiers of the English catalogue. The previous identifier belonged to the German catalogue and the manufacturer answered a private save with HTTP 403, code 40009 "Invalid complexity" (30 November 2026). Imports use Medium and say so in the preview.
- `recipeCategory` in the recipe data selects a category of the English manufacturer editor, for example `Soups & stews`. The preview reports an unknown or missing category.

## 0.9.4

- The manufacturer refuses a private recipe whose preparation time is below 1 minute (HTTP 400, code 40004, observed on 30 November 2026). The preview now reports a missing preparation time, and **Save privately with image** stops before any image upload until the recipe data has `prepTime` and `totalTime`.
- When a source gives `totalTime` and `cookTime` without `prepTime`, the preparation time is their difference.

## 0.9.3

- An imported recipe keeps the step names of its source. When one named instruction becomes several steps, the name titles its single machine setting, otherwise its first part.
- When the manufacturer's service declines a Smart connection or recipe request, the Home Assistant log records its short reason next to the HTTP status and code. Pairing credentials and device identifiers are withheld.

## 0.9.2

- **Back** in the shopping list and the weekly planner opens the recipe search at `/mc-recipes` with the Recipes tab active. The query and the selected recipe stay in place.
- The shopping list and weekly planner have their own addresses (`/mc-recipes/shopping`, `/mc-recipes/planner`). A direct visit or a reload shows the same view, and the browser's Back button walks the views you visited.

## 0.9.1

- Read recipe favourites through the website route.

## 0.9.0

- Search the localized catalogue and account bookmarks alongside household recipes. Distinguish official and community sources and display favourites.
- Preview and edit structured recipes, review ingredient coverage, select and crop a photo and request a new private recipe. Verify the saved recipe and both image IDs.
- Compare account counts across languages without changing the login country.

## 0.8.1

- Navigate between recipes, the grouped shopping list and the weekly planner. Back restores the previous panel view and its selection.
- Search across accessible account sources with accent-insensitive matching, distinct results and serving or duration information when available.
- Display combined fractional quantities as mixed numbers and omit missing quantities from unmeasured ingredients.


All notable changes to this integration. Format based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Unofficial – not
affiliated with Lidl, SilverCrest or Tecpal.

## 0.7.0

- Choose an account and Smart in the Monsieur Cuisine sidebar, find a personal recipe by title, and follow the device confirmation in Home Assistant.
- Preview a recipe link, check the translated steps, and save the reviewed version as a draft.
- Follow the current recipe, instruction and timer in the kitchen view. The selected Smart reports its last usable update. Alerts distinguish a completed step from the end of cooking and support English and German.
- Query the weekly planner across local day boundaries and daylight-saving changes. Shopping items retain their checked state when the account refreshes.
- Preserve volume instructions during recipe translation. Explicit masses such as half a kilogram can become scale steps.

## 0.6.5

- Open a privately saved recipe by its original ID through its owner's account. In a Cyprus kitchen test, the paired Smart displayed the recipe title and cover after local confirmation.

## 0.6.4 (Recipe confirmation window)

- Home Assistant waits up to 5 minutes and 30 seconds for the Smart to report **Open** or **Deny**. This covers a decision near the end of the on-device countdown and gives its reply time to arrive.

## 0.6.3 (Active Smart connection before recipe requests)

- The recipe action checks that the paired Smart has an active connection to this Home Assistant. The optional **Connect to Home Assistant if needed** switch hands the active connection from a phone to HA. The action waits for a status update identifying the selected Smart and HA before sending the recipe.

## 0.6.2 (Smart recipe request format)

- Correct the JSON encoding of the recipe display request. When the cloud declines the request, Home Assistant reports the HTTP status and a numeric service code when available.

## 0.6.1 (Phone pairing scanner)

- Read dense QR codes in camera photos at their original centre resolution. The scanner also accepts locally copied QR text and distinguishes a photo without a readable code from an unrecognised pairing format.

## 0.6.0 (Open a recipe on the Smart)

- Pair Home Assistant with a Smart by scanning its current QR code in the integration's Configure dialog.
- Request an existing catalogue recipe with `monsieur_cuisine.open_recipe_on_smart` and confirm on the appliance. The Recipe request sensor reports the matching response or a timeout.

## 0.5.2 (Sign-in confirmation)

- Show the Home Assistant sign-in result in the language selected for the Lidl account, including when the browser prefers a different language.

## 0.5.1 (Cyprus sign-in)

- Request the English Lidl sign-in page for Cyprus using `country_code=CY` and `language=en-CY`. The previous parameters opened the German account page.

## 0.5.0 (Cyprus / English fork)

- Add Cyprus / English and Germany / German account profiles for setup and reconfiguration.
- Use the account locale for shopping lists, weekly plans, recipe details and imported drafts.
- Import English machine instructions and fractional ingredients from schema.org pages and JSON.
- Select the recipe destination explicitly when multiple accounts are loaded.
- Respect local calendar dates at midnight and daylight-saving transitions.
- Browser helper 0.3.0 requires a trusted Home Assistant origin. Reload the unpacked copy in Chrome after updating it.

## [0.4.13] – 2026-10-14
### Added
- **Debug dump of the raw live frame.** With debug logging enabled, every live
  message is logged once as `MC-Live Rohframe: model=… extraInfo=… hexCommand=…`,
  **before** the model gate. This lets testers with other models
  (MC Compact/Connect/Plus) capture their raw data for decoding without owning a
  packet sniffer. Debug-level only; may contain device ID / recipe data, so
  anonymize before sharing.

## [0.4.12] – 2026-10-14
### Changed
- **Notification blueprint now alerts only on device-initiated events** – a step
  that ran out on its own, the whole process finishing, or the target temperature
  being reached. Step changes/cancels *you* trigger no longer notify (you're
  standing at the device anyway); detected via the previous state
  (`from_state == 'running'`). Adds a "target temperature reached" message and
  fixes a stray "None" when a step has no text. Verified against the real device.
  (Built by Code, integrated here.)

### Docs
- **Repo moved to English** for its public face: README wording, issue templates
  and the Changelog headings. The integration's in-app texts are now **English by
  default** (`strings.json`); **German ships as a translation** (`translations/de.json`).
- No core functionality change; 172 tests green.

## [0.4.11] – 2026-10-14
### Presentation
- **Eigenes Icon** (`custom_components/monsieur_cuisine/brand/icon.png` +
  `icon@2x.png`, eigenes Design, kein Hersteller-Logo) – erscheint in HACS und
  deckt zugleich den HACS-brands-Rückfallpfad ab.
- **README** mit Logo, Badges (Tests, hassfest, HACS, Release, Lizenz) und
  **„In HACS öffnen"-Button** (My-Home-Assistant, 1-Klick-Repo).
- **Issue-Vorlagen** (Fehler/Wunsch) mit Hinweis „keine Zugangsdaten/Tokens/
  Geräte-IDs posten".
- **Workflows aufgeteilt** in `tests`, `hassfest`, `hacs` – damit jeder Check
  ein eigenes (grünes) Badge hat.
- Keine Funktionsänderung; 172 Tests grün.

## [0.4.10] – 2026-10-14
### Fixed – getting CI/validation green
- **hassfest:** Übersetzungstexte dürfen **keine URLs** enthalten. Der
  Browser-Helfer-Link im Schritt `user` steht jetzt als Platzhalter
  `{helper_link}` in `strings.json`/`translations` und wird im Config-Flow über
  `description_placeholders` gefüllt (Link bleibt klickbar).
- **hassfest-Warnung** behoben: `CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)`
  in `__init__.py` (Integration hat keine YAML-Konfiguration).
- **Test-Workflow:** installiert jetzt `aiohttp` (für den Koordinator-Test
  nötig; vorher nur `pytest`).

### Note
- **HACS-Validierung** bleibt rot, bis die GitHub-**Topics** gesetzt sind und ein
  **brands**-Icon vorliegt (`brand/icon.png` oder PR an `home-assistant/brands`).
  Vermerkt in `hacs-default-checkliste.md`. Keine Funktionsänderung; **172 Tests** grün.

## [0.4.9] – 2026-10-14
### Added
- **Schritt-Text und Gesamtzahl.** Der Schritt-Sensor zeigt weiterhin die
  Nummer als Zustand, bekommt aber Attribute dazu: `text`, `schritte_gesamt`,
  `titel` und `schritt_modus`. Damit lässt sich „Schritt 8 von 8: Dampfgaren"
  anzeigen, ohne am Gerät zu stehen.
- `McClient.get_recipe(id)` holt das Rezept über **`api/v2/recipes/{id}`**.
  Der v1-Pfad liefert `servingSizes` nur mit `amount` und `id`, also ohne
  Schritte – im APK ist `UrlConstant.Recipe.RECIPES_ID` zwar auf v1 deklariert,
  wird dort aber nirgends benutzt (toter Code, der in die Irre führt).
- Der Live-Coordinator lädt das Rezept **einmal bei Rezeptwechsel** nachträglich
  und hält es im Speicher – nicht pro Frame, der Strom pusht im Sekundentakt.
  Scheitert der Abruf, bleibt es bei der blanken Schrittnummer.
- Neu: `mcbridge/steps.py` mit der reinen Auswahllogik (kein Netz, kein HA).

### Wichtig dabei – drei Stolperfallen, am echten Rezept geprüft
- **Die Gesamtzahl hängt an der Portionsgröße.** Bei „Kartoffeln kochen"
  (ID 57325) hat die 6-Portionen-Größe **7** Schritte, die anderen **8**. Blind
  `servingSizes[0]` zu nehmen zeigt irgendwann „Schritt 7 von 8". Gewählt wird
  daher nach `currentServingSizeId` aus dem Strom, sonst
  `defaultServingSizeId`, sonst die erste.
- `currentServingSizeId` passt auf `servingSizes[].id` (kleine Ordnungszahlen
  1, 2, 3) – **nicht** auf `amount` (4, 2, 6).
- `description` kann **leer** sein; dann trägt `name` den Text (Schritt
  „Dampfgaren"). Die Anzeige fällt entsprechend zurück.
- `stepIndex` aus dem Strom ist **1-basiert** und bildet direkt auf `step` ab
  (am Gerät geprüft: Dampfgar-Schritt meldete 8, `step` war 8). Rückfälle über
  `order` und die Listenposition sind eingebaut.

### Nicht übernommen
- `deviceSetting` aus dem Rezept wird **nicht** als Zustand ausgegeben, nur
  `mode` als Attribut. Es ist kein verlässliches Abbild: Beim Dampfgar-Schritt
  steht dort `temperature: 0` und `speed: null`, während das Gerät 120 °C und
  Stufe 1 fuhr. Nur `time: 900` stimmte. Ist-Werte kommen weiter aus dem Strom.

### Tests
- Neu: `tests/test_steps.py` mit 26 Fällen – Portionsgrößen-Auswahl samt
  Rückfällen, unterschiedliche Schrittzahlen je Größe, leeres `description`,
  1-basierte Zuordnung und die Attribute für den Sensor. Der Prüfstand bildet
  die Eigenheiten des echten Rezepts nach; die Logik wurde zusätzlich gegen die
  echte API-Antwort gegengeprüft. Gesamt **172 Tests**.

## [0.4.8] – 2026-10-13
### Fixed
- **„verstrichen"-Attribut der Restzeit.** Beim Countdown zeigte es die Restzeit
  statt der verstrichenen Zeit. Jetzt wird es aus **Gesamt − Rest** abgeleitet,
  wenn der Dienst keine verstrichene Zeit mitschickt (MC3.0 und MC0.5).

### Changed
- **Diagnose-Logzeilen (`MC-…`) auf `debug` gesenkt**, soweit sie Routine sind
  (Callback-Ablauf, „Einloesung erfolgreich"). Echte Fehler bleiben `warning`.
  Das Log ist im Normalbetrieb damit ruhig.

### HACS preparation
- **`hacs.json`** im Repo-Root (Anzeigename, README-Anzeige).
- **GitHub-Workflows** `.github/workflows/`: HACS-Action + hassfest (Validierung)
  und eine Test-CI (pytest).

### Added
- **Blueprint** `blueprints/automation/monsieur_cuisine/koch_benachrichtigung.yaml`:
  Push-Mitteilung bei fertigem Schritt (`step_done`) und/oder fertigem Rezept/
  Vorgang (`done`/`recipe_done`), Ziel-Dienst und Umfang wählbar.

### Tests
- `tests/test_status_frame.py` + `tests/test_live_status.py`: „verstrichen"-
  Ableitung für TLV und MC3.0. Gesamt **146 Tests**.

## [0.4.7] – 2026-10-13
### Docs
- **README und `FUNKTIONSWEISE.md` an die v0.4.6-Entitäten angepasst.** Die
  Beschreibungen nannten noch die entfernten Entitäten (Ist-Temperatur, Deckel,
  Fehlercode) und keine der neuen.
  - README: Status v0.4.7; „Live cooking status" und die Entitätenliste neu
    (Kochzustand, Betriebsart, Ziel-Temperatur, Stufe, Restzeit, Rezept, Schritt;
    Binärsensoren Vorheizen/Waage/Cloud-Verbindung). Hinweis ergänzt, dass der
    MC3.0 ein Befehls-Echo schickt – keine Messwerte (Ist-Temp/Deckel/Fehlercode).
  - `FUNKTIONSWEISE.md`: `hexCommand` beim MC3.0 als Befehls-Echo beschrieben;
    Modellunterschiede und Grenzen auf „Messwerte über die Cloud nicht verfügbar"
    aktualisiert; neue Entitätenliste und der `DONE`/`RECIPE_DONE`-Hinweis für
    Benachrichtigungen; Schritttext/Gesamtzahl als offener Punkt.
- Keine Code-Änderung; **145 Tests** unverändert grün.

## [0.4.6] – 2026-10-13
### Removed – values the cloud doesn't expose
Am Testabend mit dem echten Gerät gemessen (vier Mitschnitte, 150 Frames):
- **Ist-Temperatur**: 2 Minuten Heizen von kalt auf 100 °C – kein Byte wandert
  mit, kein Feld in `extraInfo`. Auch der Griff „Ziel 130 → 65 °C bei kochendem
  Topf" (Heizung zwangsweise aus) änderte nichts.
- **Deckel**: nicht übertragen. Selbst PAUSE und STOP stehen nicht im Rahmen.
- **Fehlercode**: „Topf zu heiß" stand auf dem Display, das Gerät kochte weiter,
  `commandType` blieb `RUNNING` – kein Feld, kein Byte.

Die drei Entitäten standen dauerhaft auf „unbekannt" und sind raus.

### Added
- **Betriebsart** (`sensor`): aus **Byte 19** des Rahmens, das der
  Geräte-Nummerierung folgt (`DeviceConstants.CookModeConstants`). Live belegt:
  1 manuell, 3 dämpfen, 5 kneten. Hier ist der Rahmen die **bessere** Quelle –
  beim Kneten schickte der Dienst `extraInfo.cookMode = 124`, einen Wert ohne
  Tabelle, während Byte 19 klar „kneten" sagte. Bei Rezepten wechselt die
  Betriebsart pro Schritt.
- **Rezept** (`sensor`): Name des laufenden Rezepts, mit Rezept-ID, Bild-URL und
  Portionsgröße als Attribute. Diese Felder schickt der Dienst nur im
  Rezeptbetrieb (`type == 1`).
- **Schritt** (`sensor`): Nummer des laufenden Rezeptschritts.
- **Vorheizen** (`binary_sensor`): aus `isPreHeat`. Der Wechsel von an auf aus
  **ist** das Signal „Zieltemperatur erreicht" – erst danach läuft der
  Schritt-Timer. Es gibt nur im Rezeptbetrieb eine Vorheizphase.
- **Waage** (`binary_sensor`): `cookMode == 17`. Das Gewicht überträgt der
  Dienst nicht, nur die Tatsache, dass gewogen wird.
- **Drehrichtung** als Attribut der Betriebsart, aus Byte 17 (im Knetprogramm
  wechselt es – Deutung als Linkslauf noch zu bestätigen).

### Notee für Automatisierungen
- Fertig-Meldung: auf `done` oder `recipe_done` hören, **nicht** auf
  `step_done` – sonst meldet es jeden Zwischenschritt. Beobachtet wurden
  `PREPARE`, `START`, `RUNNING`, `PAUSE`, `RESUME`, `STOP`, `DONE`,
  `STEP_DONE`, `STEP_STOP`, `RECIPE_DONE`.
- Zustandswechsel kommen in 1–2 s als Ereignis, dazwischen alle 10 s ein
  Herzschlag. Nach `DONE` endet der Strom.
- „Vorheizen" bleibt bei Zielen über dem Siedepunkt dauerhaft an (Dampfgaren
  mit 120 °C: der Fühler sieht nie mehr als 100 °C). Das ist korrekt.
- Im Knetprogramm schwankt die Stufe im Intervall zwischen 0 und 4.

### Tests
- 19 neue Fälle: Betriebsart aus Byte 19 (inkl. unbekannter Wert), Drehrichtung,
  der gemessene Knetschritt, Rezeptfelder, manueller Betrieb ohne Rezeptfelder,
  alle beobachteten Zustände, und dass Byte 19 den unbrauchbaren
  `cookMode = 124` schlägt. Gesamt **145 Tests**.

## [0.4.5] – 2026-10-13
### Fixed
- **Live-Status erholt sich nach langer Geräte-Pause von allein.** Beim
  Live-Test am 13.10. standen die Sensoren still: Werte eingefroren seit Stunden,
  Cloud-Verbindung „off", und erst ein Neuladen der Integration brachte sie
  zurück. Ursache war **nicht** das Gerät (es war tagelang aus und wurde erst zum
  Test eingeschaltet), sondern der Live-Strom:
  * **Kein Keepalive am gRPC-Kanal.** Liegt der Strom lange still (Gerät aus),
    kann die TCP-Verbindung unbemerkt sterben (NAT-/Idle-Timeout). Der Client
    merkte das nie – `async for` hing für immer, der Reconnect lief nie wieder an.
    Jetzt sendet der Kanal Keepalive-Pings; eine tote Verbindung fällt als Fehler
    auf und wird neu aufgebaut.
  * **Reconnect holte keinen frischen JWT.** `token()` erneuerte nur, wenn der
    Token fehlt, nicht wenn er abgelaufen ist – ein Neuaufbau wäre mit totem
    Token ins Leere gelaufen. Vor jedem Neuaufbau wird jetzt ein frischer Token
    erzwungen (der allererste Verbindungsaufbau nutzt den gespeicherten weiter).
  * **Watchdog.** Kommt über `LIVE_WATCHDOG` (15 min) keine Meldung, wird der
    Strom mit frischem Token neu aufgebaut – Sicherheitsnetz zusätzlich zum
    Keepalive. Ein sauberes Strom-Ende zieht die Wartezeit nicht hoch; nur echte
    Fehler laufen in die wachsende Backoff-Zeit.

### Tests
- Neu: `tests/test_live_reconnect.py` – Keepalive-Optionen am Kanal, Watchdog
  baut neu auf und erzwingt dabei einen frischen Token, normale Meldung wird
  verarbeitet. Gesamt **126 Tests**.

## [0.4.4] – 2026-10-13
### Added
- **Erneute Anmeldung (Reauth) ohne Löschen.** Wird die gespeicherte Sitzung
  ungültig (z. B. Passwortwechsel bei Lidl oder längere Pause), wirft der Abruf
  `ConfigEntryAuthFailed` – HA bietet jetzt einen **„Erneut anmelden"**-Knopf.
  Der Flow (`async_step_reauth` → `reauth_confirm` → Browser-Helfer-Login)
  **frischt den bestehenden Eintrag auf** statt einen zweiten anzulegen; Gerät
  und Einstellungen bleiben. Meldet sich ein **anderes** Konto an, bricht er mit
  `reauth_account_mismatch` ab. Neue Texte in `strings.json` + de/en.
- **Config-Entry-Migration (`async_migrate_entry`).** Hebt einen Eintrag beim
  Versionssprung aufs aktuelle Format, **ohne neue Anmeldung** – die Tokens
  bleiben erhalten, nur Felder ziehen um. Erster Schritt v1 → v2: `refresh_token`
  → `lidl_refresh_token`. Die reine Umzugslogik steht HA-frei in `migration.py`
  (`migrate_data`); ein Downgrade (Eintrag neuer als der Code) wird abgelehnt.

### Background
- Damit ist beantwortet, was bis dahin ungetestet war: **Ein Update der
  Integration erzwingt keine neue Anmeldung.** Die Anmeldung liegt im
  Config-Eintrag (`.storage`), den ein HACS-Update nicht anfasst; der JWT wird
  ohnehin automatisch erneuert. Die beiden neuen Bausteine sichern die zwei
  Restfälle ab: Format-Änderung (Migration) und serverseitig entzogene Sitzung
  (Reauth).

### Rule
- `McConfigFlow.VERSION` nie anheben, ohne in `migration.migrate_data` einen
  Umzug **und** einen Test zu ergänzen. Ein Test wacht darüber, dass
  `VERSION == migration.CURRENT_VERSION`.

### Tests
- Neu: `tests/test_migration.py` (v1→v2-Umzug, keine Seiteneffekte, Versions-
  Gleichheit) und `tests/test_reauth.py` (Hinweis zuerst, External Step,
  Eintrag-Auffrischung + reload, Konto-Mismatch). Gesamt **123 Tests**.

## [0.4.3] – 2026-10-13
### Docs
- **Nutzer-Doku von erledigten Entwicklungsthemen bereinigt.** In `README.md`,
  `docs/EINRICHTUNG.md` und `docs/FUNKTIONSWEISE.md` standen noch Hinweise auf
  inzwischen gelöste Probleme und entfernte Anmeldewege. Wer über HACS neu
  installiert, bekommt immer die aktuelle Version; solche Versions-Notizen
  gehören in diesen Änderungsverlauf, nicht in die Anleitung.
  - `EINRICHTUNG.md`: die beiden historischen Login-Fehler (Dialog-Hänger bis
    v0.3.2/0.3.3, Doppel-Einlösung `invalid_grant` v0.3.3) aus „Problemlösung"
    entfernt – die vier aktuellen Symptom-Punkte bleiben. „In Arbeit: Live-Status"
    entfernt (ist deployt). „Was du bekommst" um **Live-Status** (Kochzustand,
    Temperaturen, Stufe, Restzeit, Fehlercode, Deckel), **Einkaufsliste** (To-do)
    und **Wochenplaner** (Kalender) ergänzt. Verweis auf die bis 0.3.9 entfernten
    Anmeldewege gestrichen.
  - `README.md`: Status auf v0.4.3; Satz über die in 0.4.0 entfernten Wege
    (Lesezeichen/manuell) gestrichen – die Begründung für den einen Weg bleibt.
  - `FUNKTIONSWEISE.md`: „Drei Anmeldewege" → der eine Weg über den Browser-Helfer.
- Keine Code-Änderung; **114 Tests** unverändert grün.

## [0.4.2] – 2026-10-13
### Fixed
- **Die Lidl-Anmeldung öffnete sich beim Hinzufügen sofort**, ohne Vorab-Hinweis
  (Folge des Umbaus in 0.4.0: `async_step_user` gab direkt den External Step
  zurück). Wer nicht wusste, dass dafür der Browser-Helfer laufen muss, stand
  vor einer Lidl-Seite, die nichts zurückmeldet.

  Jetzt kommt zuerst ein **einzelner Hinweis-Schritt** ohne Eingabefeld:
  „Browser-Helfer bereit?" samt Installationslink. Erst nach **Absenden** folgt
  der External Step mit der Lidl-Anmeldung. Kein Menü – nur dieser eine Hinweis.

### Changed
- Der External Step heißt jetzt `login` (`async_step_login`), der Hinweis bleibt
  `user`. Die Empfangs-Adresse findet den Schritt über die `step_id`, also ohne
  Änderung am Callback.
- Texte für beide Schritte in `strings.json` und den Übersetzungen (de + en);
  der Installationslink des Helfers sitzt jetzt im Hinweis-Schritt, wo er vor
  der Anmeldung gelesen wird.

### Unchanged
- Die Doppel-Treiber-Logik aus 0.4.1 (`DATA_FLOW_FINISHING`, `_redeem_once`,
  Vortritt für den Dialog, `already_configured` als Erfolg) und die
  Empfangs-Adresse selbst: nicht angetastet.

### Tests
- Neu in `tests/test_redeem_once.py`: der erste Aufruf muss ein **Formular**
  liefern und dabei weder einen `state` anlegen noch eine Adresse öffnen; nach
  dem Absenden kommt der External Step mit `step_id="login"`; der Code läuft
  über `async_step_login` herein. Gegen 0.4.1 scheitern sie mit
  `assert 'external' == 'form'`. Gesamt **114 Tests**.

## [0.4.1] – 2026-10-13
### Fixed
- **Ersteinrichtung zeigte zwei Fehlerdialoge, obwohl sie klappte.** Der Eintrag
  wurde angelegt, danach erschienen „Invalid flow specified" auf der
  Integrationsseite und „Anmeldung nicht abgeschlossen (already_configured)" auf
  der Callback-Seite.

  Ursache war **nicht**, dass die „ein Treiber"-Logik gefehlt hätte – sie war da,
  aber ihr Signal war unzuverlässig. Die Empfangs-Adresse fragte „steht der Flow
  noch in HAs `async_progress`?". HA entfernt ihn dort aber erst, **nachdem** der
  Eintrag angelegt **und eingerichtet** ist (erster Coordinator-Abruf übers Netz
  inklusive). Das dauert länger als die zwei Sekunden Vortritt – die
  Empfangs-Adresse hielt den Dialog für untätig und lief ein zweites Mal los.
  Der zweite Durchlauf brach mit `already_configured` ab (Fehlerseite) und
  entfernte dabei den Flow, worauf der noch laufende Aufruf der Oberfläche in
  `UnknownFlow` lief („Invalid flow specified").

  Zwei Änderungen:
  * `async_step_finish` **beansprucht** den Abschluss jetzt synchron beim
    Betreten (`DATA_FLOW_FINISHING` in `hass.data`). Die Empfangs-Adresse wartet
    auf diese Markierung statt auf `async_progress` und hält sich heraus, sobald
    der Dialog angetreten ist – im Normalfall nach Millisekunden.
  * `already_configured` gilt auf der Callback-Seite als **Erfolg**, nicht als
    Fehler. Es bedeutet genau das: jemand anderes war schneller. Echte Abbrüche
    (`invalid_auth`, `cannot_connect`) bleiben Fehler.
- `McConfigFlow.async_remove()` räumt Token und Beanspruchung auf, wenn HA den
  Flow verwirft – etwa wenn der Nutzer den Dialog abbricht.

### Tests
- `tests/test_callback_flow.py`: vier neue Fälle, darunter die Reproduktion
  (Dialog hat beansprucht, Flow steht aber noch in `async_progress` → kein
  zweiter Aufruf, keine Fehlerseite) und die Beanspruchung mitten in der
  Vortrittszeit. Gegen v0.4.0 scheitern sie mit `assert 400 == 200`.
- `tests/test_redeem_once.py`: Doppel-Aufruf von `finish` ergibt **genau einen**
  Eintrag (Unique-ID-Schutz von HA im Testdoppel nachgebildet), die
  Beanspruchung wird gesetzt, `async_remove` räumt auf. Gesamt **111 Tests**.

### Known limitation
- Träte die Oberfläche erst **nach** Ablauf der Vortrittszeit an (also später als
  zwei Sekunden), könnte sie weiterhin als Zweite in den Abschluss laufen und
  einen Hinweis zeigen. Im Normalfall meldet sie sich nach Millisekunden; diese
  Lücke lässt sich ohne Eingriff in HAs Flow-Verwaltung nicht ganz schließen.

## [0.4.0] – 2026-10-13
### Changed – user-facing
- **Nur noch ein Anmeldeweg: der Browser-Helfer.** Das Auswahlmenü beim
  Hinzufügen ist weg; die Einrichtung geht direkt in den Login. Die Wege
  „Ohne Zusatzprogramm (Lesezeichen)" und „Manuell (Quelltext einfügen)" sind
  **vollständig entfernt** – sie waren in Chrome nicht zuverlässig: die
  Weiterleitung auf die App-Adresse wird dort stillschweigend verworfen, und die
  `form_post`-Seite mit dem Code ist flüchtig (Chrome unterbricht sie mit der
  „nicht sicher"-Warnung).
- `async_step_user` ist jetzt der Login-Schritt selbst (vorher `async_step_auto`
  hinter einem Menü). Wer die Integration erneut hinzufügt, landet sofort im
  gewohnten „Website öffnen".

### Removed
- Flow-Schritte `async_step_bookmark` und `async_step_manual`.
- `McLoginView` samt Lesezeichen-Hilfsseite, `LOGIN_PATH`, Eingabefeld
  `redirect_url`.
- In `mcbridge/auth.py`: der Parameter `response_mode` von `authorize_url`
  (Weg A braucht den Query-Modus, und der ist die Vorgabe) sowie `extract_code`
  und `code_from_redirect` – beide gab es nur für die entfernten Wege.
- Alle zugehörigen Texte in `strings.json` und den Übersetzungen (de + en),
  einschließlich des nun gegenstandslosen `error`-Blocks.

### Unchanged
- `McCallbackView` und `ensure_views` bleiben – Weg A braucht die
  Empfangs-Adresse, und sie muss schon während des Dialogs registriert sein.
- Einmal-Einlösung (`_redeem_once`), Vortritt für den offenen Dialog,
  Live-Status, Einkaufsliste und Wochenplaner: nicht angetastet.

### Tests
- `tests/test_auth_code.py` → `tests/test_authorize_url.py`, neu geschrieben für
  den einen Weg (Rückleit-Adresse, state, PKCE, Pflichtparameter, kein
  `response_mode`). `tests/test_redeem_once.py` prüft jetzt `async_step_user`.
  Gesamt **105 Tests**.

### Doku
- README und `docs/EINRICHTUNG.md` beschreiben nur noch den Helfer-Weg, mit der
  Begründung, warum ein Zusatzprogramm nötig ist.

## [0.3.9] – 2026-10-13
### Docs
- README aktualisiert: Live-Status-Sensoren sowie Einkaufsliste/Wochenplaner
  sind **erledigt** (vorher „geplant"); Entitätenliste und Tabelle der
  unterstützten Modelle ergänzt; Hinweis, dass die Integration nur liest und
  keine Steuerbefehle sendet.
- Neu: `docs/FUNKTIONSWEISE.md` – wie die Integration arbeitet (Modell-Abdeckung,
  Live-Status über gRPC, Einkaufsliste/Kalender, Anmeldung, Rezepte, Grenzen),
  ohne interne Details des dekompilierten App-Codes.

## [0.3.8] – 2026-10-13
### Fixed
- **`extraInfo` wurde beim MC3.0 nicht ausgewertet.** Seit 0.3.5 las
  `decode_extra_info` die Feldnamen des **MC0.5** (`temperatureValue`,
  `speedLevel`). Der MC3.0 benutzt laut App-Quellcode aber `ExtraInfoEntity`
  mit `temperature` und `speed` – beide Werte blieben deshalb leer. Jetzt
  greifen **beide** Namenssätze; `-1` gilt als „nicht vorhanden".
- **Stufe aus `extraInfo` wird nicht mehr halbiert.** Die App gibt sie
  unverändert an die Anzeige weiter (`fe/b.java`, `fe/c.java`); nur der Rohwert
  aus dem Hex-Rahmen ist ein Doppelwert. Die Halbierung bleibt dort.
- `extraInfo` mit `command != 1` wird vermerkt (die App wertet nur `1` aus),
  aber nicht verworfen.

### Docs
- Modell-Abdeckung aus dem APK geklärt: **MC3.0** (Smart) und **MC0.5**
  (Compact) sind IoT-/live-fähig, **MC2.0** und **MC1.1** nicht. Die App
  klassifiziert über die **Geräte-ID** (`MC30` ist die Vorgabe). Ein Parser mit
  zwei Zweigen deckt beide Formate ab – genau so ist `status.py` gebaut.
- Negativbefund: die App enthält **keinen** Bild-Upload und **kein** Anlegen
  von Rezepten – dieser Weg liegt in der Website-API, nicht im APK.
- Der Steuerbefehl-Katalog (`iot/v1/sendCommand`) ist als reine Referenz
  festgehalten; diese Integration sendet nichts davon.
- Die ausführlichen Befunde liegen in den (privaten) Projektunterlagen; eine
  bereinigte öffentliche Fassung folgt erst nach Freigabe.

### Security
- Georgs echte `user_id` durch einen Dummy ersetzt (`tools/grpc_status.py`
  sowie `tests/test_live_status.py`). **Hinweis:** in der bereits
  veröffentlichten Historie (Commit `31c1f1f`) steht sie noch.

### Tests
- `tests/test_live_status.py` um die MC3.0-Feldnamen erweitert (eigener
  Namenssatz, `-1` als „fehlt", fehlende Ist-Temperatur und Fehlercode,
  `command`-Vermerk). Gesamt **114 Tests**.

## [0.3.7] – 2026-10-13
### Changed
- Einkaufsliste und Wochenplaner hängen jetzt am Monsieur-Cuisine-Gerät statt
  frei zu stehen. Dadurch heißen sie eindeutig „Monsieur Cuisine Einkaufsliste"
  bzw. „… Wochenplaner" (vorher bloß „Einkaufsliste"/„Wochenplaner", was mit
  anderen Listen kollidierte) und erscheinen auf der Gerätekarte.

## [0.3.6] – 2026-10-13
### Added
- **Einkaufsliste als Aufgabenliste (`todo`).** Zeigt die Konto-Einkaufsliste in
  Home Assistant – Rezept-Zutaten und freie Einträge in einer Liste, mit Menge
  und Einheit als Text (Unicode-Brüche ½/¼ bleiben erhalten), inklusive
  abgehakt/offen. Vorerst **nur lesend**; das Abhaken im HA folgt, sobald der
  Schreib-Endpunkt am echten Konto bestätigt ist.
- **Wochenplaner als Kalender (`calendar`).** Geplante Rezepte erscheinen als
  **Ganztagstermine** (der Planer kennt nur Tagesfächer; `date` statt `datetime`,
  sonst verschiebt die Zeitzone den Eintrag auf den Vortag). Rezeptname als Titel,
  URL und Dauer in der Beschreibung. Beliebige Zeiträume werden in
  ≤1-Monats-Scheiben geholt (API-Grenze).
- `McAccountCoordinator`: ruhiger Abruf (30 min) von Einkaufsliste und
  Planer-Vorschaufenster; ein Planer-Fehler reißt die Einkaufsliste nicht mit.

## [0.3.5] – 2026-10-13
### Added
- **Live-Status beim Kochen (Push über gRPC).** `McLiveCoordinator` abonniert
  `loginDeviceStatus` auf `mc-grpc.tecpal.com`, hält den Strom offen, verbindet
  mit wachsender Wartezeit neu (5 s → 5 min) und holt den JWT vor jedem Versuch
  frisch. Kein Abrufintervall – jede Meldung wird durchgeschoben. Nur Geräte des
  Modells **MC3.0** werden gedeutet; andere Modelle werden einmal gemeldet und
  übersprungen.
- **Neue Entitäten** am bekannten Gerät: Kochzustand, Ist-Temperatur,
  Ziel-Temperatur, Stufe, Restzeit (mit `zeitmodus` countdown/stoppuhr sowie
  Gesamt- und verstrichener Zeit als Attribute), Fehlercode (Diagnose) und
  Deckel (Binärsensor).
- `mcbridge/status.proto` liegt jetzt in der Integration; `grpcio` ist als
  Anforderung im Manifest eingetragen.

### Changed
- `mcbridge/status.py` versteht jetzt **beide** Statusformen: den TLV-Rahmen der
  MC05-Kette (unverändert) **und** den festen MC3.0-Rahmen aus dem Live-Strom,
  dazu `extraInfo` als strukturierte und bevorzugte Quelle. `decode_status`
  entscheidet anhand des Inhalts, verschmilzt beide Quellen und **wirft nie** –
  was schieflief, steht in `problems`, woher ein Wert kommt, in `sources`.
- Erkenntnis aus dem APK: Die Ziel-Temperatur des MC3.0 ist ein **Index**
  (0 = aus, 1 = 37 °C, ab 2 in Fünferschritten von 40 °C) – damit erklärt sich
  der Sonderfall 37 °C. Zeiten stehen in `extraInfo` in **Millisekunden**, im
  TLV-Rahmen in Sekunden.

### Open (to confirm with a live capture)
- Startkennung des MC3.0-Rahmens (`AA 00 …` statt `5A A5`) und ob die Stufe
  wirklich halbiert werden muss – der Rohwert steht als Attribut `rohwert` am
  Stufen-Sensor.
- Der Deckel kommt bisher nur aus dem TLV-Rahmen (Tag 0x0209); in `extraInfo`
  fehlt er, der Offset im MC3.0-Rahmen ist noch unbekannt. Bis dahin bleibt der
  Binärsensor unbestimmt.

### Tests
- Neu: `tests/test_live_status.py` – protobuf-Codec (gegen die offizielle
  Serialisierung geprüft: byte-identisch), MC3.0-Rahmen, Temperatur-Index,
  `extraInfo`, die Weiche und die Gesamtkette vom Draht bis zum Status.
  Gesamt **91 Tests**.

## [0.3.4] – 2026-10-13
### Fixed
- **Login schließt jetzt zuverlässig ab (kein `invalid_grant` mehr).** Nach dem
  Fix in 0.3.3 trieben zwei Stellen den Abschluss (der offene Einrichtungsdialog
  **und** die Empfangs-Adresse), wodurch der Einmal-Code **zweimal** eingelöst
  wurde – der zweite Tausch scheiterte mit `invalid_grant`, es entstand kein
  Gerät. Die Einlösung passiert jetzt über `_redeem_once` an einem gemeinsamen
  `asyncio.Task` – garantiert **genau einmal**, auch bei parallelen Aufrufen.
  `async_step_finish` legt nur noch den Eintrag an (kein Netzverkehr); die
  Empfangs-Adresse lässt dem Dialog Vortritt.
### Tests
- Neu: `tests/test_redeem_once.py` (Einmal-Einlösung bei zwei/parallelen
  Treibern). Gesamt 45 Tests.

## [0.3.3] – 2026-10-12
### Fixed
- **Dialog-Hänger nach dem Login behoben.** Home Assistant setzt einen
  Config-Flow nach einem External Step nicht von allein fort (die Schleife in
  `async_configure` läuft nur bei `SHOW_PROGRESS_DONE` weiter, nicht bei
  `EXTERNAL_STEP_DONE`). War der Einrichtungsdialog zu, wurde der Code zwar
  angenommen, aber kein Gerät angelegt. Die Empfangs-Adresse treibt den Flow
  jetzt selbst weiter und fängt `UnknownFlow` ab.
- Callback-Seite meldet das Ergebnis ehrlich (bei Abbruch nicht mehr
  „Angemeldet").
### Changed
- Menü/Doku nach Messlage: **Browser-Helfer = empfohlen** (in Chrome der einzig
  verlässliche Weg), Lesezeichen als fehleranfällig gekennzeichnet, Manuell als
  browserunabhängige Rückfallebene (zusätzlich DevTools-Netzwerkweg).

## [0.3.2] – 2026-10-12
### Changed
- Weg **Manuell** nutzt `response_mode=form_post`: Der Code steht danach im
  Seitenquelltext und ist in Chrome zuverlässig kopierbar (die `lidl-com…`-
  Adresse zeigt Chrome nicht in der Adressleiste).

## [0.3.1] – 2026-10-12
### Added
- Diagnose-Logging (`MC-`-Zeilen) für den Anmelde-Callback.

## [0.3.0] – 2026-10-12
### Added
- Dritter Login-Weg **„Ohne Zusatzprogramm"**: Home Assistant liefert eine
  Hilfsseite mit Lesezeichen aus; dank `form_post` steht der Code auf einer
  normalen Seite. `extract_code()` erkennt Weiterleitungs-Adresse,
  Seitenquelltext oder nackten Code.

## [0.2.1] – 2026-10-12
### Fixed
- 404 am Anmelde-Callback: Empfangs-Adresse (HTTP-View) wird schon im
  Config-Flow registriert, nicht erst in `async_setup`.

## [0.2.0] – 2026-10-12
### Added
- Automatischer Login über den **Browser-Helfer** (`browser-helper/`, MV3) +
  HA-Empfangsadresse (HAs `async_external_step`). Das Add-on fängt die
  Weiterleitung über `onHeadersReceived` (Location-Header) ab.

## [0.1.0] – 2026-10-11
### Added
- Erste Fassung: Aktion `send_recipe` (schema.org/JSON → Gerät-Rezept mit
  Maschinenschritten), Schritt-Übersetzer, Sensor „Eigene Rezepte",
  Diagnose „Cloud-Verbindung", Anmelde-Dialog. Installation über HACS.

[0.3.4]: https://github.com/MrVain74/ha-monsieur-cuisine/commits/main
[0.3.3]: https://github.com/MrVain74/ha-monsieur-cuisine/commits/main
[0.3.2]: https://github.com/MrVain74/ha-monsieur-cuisine/commits/main
[0.3.1]: https://github.com/MrVain74/ha-monsieur-cuisine/commits/main
[0.3.0]: https://github.com/MrVain74/ha-monsieur-cuisine/commits/main
[0.2.1]: https://github.com/MrVain74/ha-monsieur-cuisine/commits/main
[0.2.0]: https://github.com/MrVain74/ha-monsieur-cuisine/commits/main
[0.1.0]: https://github.com/MrVain74/ha-monsieur-cuisine/commits/main
