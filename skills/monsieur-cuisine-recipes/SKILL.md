---
name: monsieur-cuisine-recipes
description: Prepare a personal recipe for Monsieur Cuisine Smart, check its machine steps, save it privately with a cover photo, or request that a paired Smart open it through Home Assistant.
---

# Monsieur Cuisine recipes

Use the user's connected Monsieur Cuisine account and the kitchen device they selected. The Cyprus integration uses English recipe data (`en-US`) with an English Cyprus login (`en-CY`). The German integration uses `de-DE`. Preserve the source quantities, servings and cooking conditions in the requested language.

## Prepare and check

1. Use the user's recipe URL or prepare a schema.org `Recipe` with a title, yield, ingredients, instructions and known times. For a request to find a recipe, show the title and source before importing the chosen result. Reuse an existing cover photo when available.
2. In Home Assistant, select **Monsieur Cuisine: Send recipe** (`monsieur_cuisine.send_recipe`). Supply either `recipe` or `url`, select the account when needed and turn on `dry_run`. Read the returned title, steps, machine settings and warnings. A single source instruction can become several Smart steps. Check seconds versus minutes, speed, target temperature, left/right rotation and conditional cooking time against the original.
3. For a requested account import, use the same checked recipe and account. With an existing draft, pass its `recipe_id`. Without an ID, the action creates a draft. If the response is lost, look in **My Recipes** by title before repeating. Updating a previously private recipe through this action returns it to draft.

## Finish a private recipe

Open the existing draft in the manufacturer's signed-in **My Recipes**. Alternatively, create it in the web editor when the user wants to enter it there. Follow the [tested editor fields and checks](references/web-editor.md) for device selection, quantities, machine modes, cover cropping and private saving. If an account already contains a matching recipe, inspect its ID, status and contents before editing or creating another copy.

The standard user workflow uses Home Assistant's Actions screen and the manufacturer editor. A connected browser can fill the same form for the user. In an installation that has Jev, an authorized Jev browser or form-filling action may handle these fields in the user's signed-in session. Check which actions the installed adapter actually exposes. A review or health tool does not fill fields. Apply the same preview and saved-record checks to either browser path.

## Open the recipe on the Smart

1. In **My Recipes**, check the private status, cover and recipe title after reopening the saved item. Record its numeric ID from the saved detail page. Use the selected Smart's **Recipe request** sensor to read any existing request and last reported controller.
2. For a requested handoff, use **Open on Monsieur Cuisine Smart** (`monsieur_cuisine.open_recipe_on_smart`) with `recipe_id`. Select the intended device and account when there are several. **Connect to Home Assistant if needed** can replace an active phone connection. Account for that change before enabling it.
3. Make one opening request. The Smart asks the person present to choose **Open** or **Deny**. Match the recipe ID and title in the **Recipe request** sensor before reporting `awaiting_confirmation`, `accepted`, `declined` or `no_reply`. An earlier accepted request for another title is irrelevant. An ambiguous delivery calls for checking the sensor and the display before any retry.
4. Report what was saved in the account, what HA received from the Smart, and what the person saw on the display. Cooking starts at the appliance. Versions through 0.6.4 read the public catalogue when opening a recipe. In 0.6.5 the action can also look up a privately saved recipe through its owner's account. If the lookup fails, preserve the private recipe and check the selected account and the original `recipe-id` before another request.
