# Personal recipes in the manufacturer editor

This field map was exercised in the English website with a Cyprus account and an MC Smart on 29 November 2026. For a German account, identify each field from its meaning in the current German UI. Bind automation to the visible label, section, ingredient row and current step. The form assigns new input IDs as it renders.

## Enter or resume

In the account menu, open **My recipes** and look under **All**, **Draft** and **Private** for the intended title. Open an existing item and choose **Edit**. For a new recipe, the narrow layout puts **Create recipe** in the navigation menu. Select **MC smart** and **Create now**. The wizard has four pages. [English My Recipes](https://www.monsieur-cuisine.com/en/my-recipes/)

| Page | Fields and controls | Read back before continuing |
| --- | --- | --- |
| **1. Recipe Info** | **Recipe Title** (86 characters), **Description** (240), **Difficulty level**, **Serving Size** with amount and unit, optional nutrients per serving, **Category**, **Cover photo** | Check number and unit of servings, title, category and image. Use **Browse and select a file** for JPG or PNG. The site asks for at least 1560 × 945 px and a centred subject. In the crop dialog check the framing, set **This image was generated using AI** when applicable, then **Save**. |
| **2. Time** | **Preparation** and **Ready In**, each with hours and minutes | **Ready In** includes preparation and cooking. Identify an estimated preparation time as an estimate. |
| **3. Ingredients** | **General Ingredients** or a named group, then **Add Ingredients**. Each row has name, amount and unit. | Finish the names, fill the amounts and then set the units. Open **Steps** or **Preview** and compare every name, amount and unit. In the observed run, numbers typed alongside a new name appeared in the input but some disappeared on the next page. Entering quantities after the names were committed preserved them. |
| **4. Steps** | **Add a step**, **Step Title** (80 characters), **Instructions** (240), **Enable Mode / Scale / Turbo** and **Add** | Use a text step for adding ingredients, checking doneness or conditional extra time. When a device setting is needed, select the mode before writing instructions. Enabling a mode after typing instructions asks to discard them. Put necessary preparation in the preceding text step or in the machine-step title. |

The tested English unit menu offered grams, tablespoons, teaspoons, pinches and punnets. For a unit missing from the current menu, keep the quantity numeric and add the unit to the ingredient name, such as `vegetable stock (ml)` with amount `500`. The saved recipe preserved `0.5 tbsp`, `0.5 tsp` and `0.125 tsp`. Leave quantities such as parsley to taste unquantified when the recipe specifies them that way.

## Machine steps

**Adapted cooking** exposes a temperature slider, separate minute and second fields, a speed slider, and **Turn Left** / **Turn Right**. Read the value printed next to each slider and the active direction. After **Add**, the step summary displays temperature, time, speed and direction. Zero degrees on a chopping step means no heating was requested.

**Roast** exposes temperature and time. The Smart's browning programme controls rotation and speed. Separate the ingredient addition from the programme when the cook needs to fit the lid or change the measuring cup. The soup test produced 4 minutes and 3 minutes at 130 °C in two independent **Roast** steps. Use settings from the particular recipe. [Smart manual, section 12.3](https://manuals.sit-connect.com/public/articlemanual/ac8d0352-2f6c-49dc-80fa-4c7c69527033.pdf#page=69)

## Preview and save privately

1. Open **Preview**. Compare the title, cover, appliance, portions, category, times, ingredients and every machine step with the source. Check any optional extra time remains a decision for the cook.
2. In the narrow preview layout the checkmark at the top right opens **Complete Recipe**. The adjacent icon saves a draft. Select **Save to Private**, verify that this card alone is selected, then click **Confirm and Save** once. Public submission uses the separate **Submit for Approval** card.
3. Wait for **My Recipes** and the **Private** badge. Open the saved card in a fresh page view. Check the title, image, times, ingredient quantities and settings again. The English private detail page exposed a numeric `recipe-id` query parameter. Match the HA result to that same recipe before treating an opening request as successful.
