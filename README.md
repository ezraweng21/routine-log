# Routine Log

A searchable field guide and an optional personal logbook. The six collections cover strength, recipes, USDA foods, mobility, sleep and check-ins. A fresh browser starts with an empty logbook, routine collection and reminder list.

## Using the app

- Search across the field guide or browse one subject. Each collection has its own guide. Bookmark any entry or add it to a reusable routine alongside your own checklist steps.
- Start a routine on a date you choose. Each use saves a separate checklist. You can also record sets, food portions, mobility, sleep or check-ins directly in the logbook.
- Log USDA foods in grams. Enter a recipe's nutrition from a label or calculate it from ingredient weights and batch yield. Logged portions retain their nutrition when you edit the recipe later.
- Keep an untimed reminder or choose weekdays and a time for an alert. Timed alerts appear while the page is open. To receive calendar alerts on a phone, import the exported calendar and enable notifications there.
- Use History & backup for a JSON backup, restore or workout CSV. Browser print is available in the footer.

## Hosting and storage

Serve the repository root over HTTP. GitHub Pages publishes it as a static project site, with relative asset URLs and no build step. Static reference files, fonts and cover photography are delivered with the site. Personal entries live in browser local storage on this origin. Export a backup to transfer them to another browser or device.

On first use with older data, the app reads the original `routine-log.v1` key. Changes save under `routine-log.v2`. Existing logs and custom records carry over. Original scheduling settings are archived in the backup. Unedited built-in schedules are retired. Previously created checklists become on-demand routines.

## Food data

The reference database contains all 7,793 food descriptions from the USDA FoodData Central SR Legacy April 2018 CSV release. The index stores FDC ID, description, category and four nutrient amounts per 100 g of edible food. Nutrient IDs are 1008 (kcal), 1003 (protein), 1005 (carbohydrate) and 1004 (total fat). Missing values are stored as null. Each food links to its original FDC record. Recipe estimates are identified separately in the interface.

[USDA data downloads](https://fdc.nal.usda.gov/download-datasets/) · [USDA data documentation](https://fdc.nal.usda.gov/data-documentation/)

Instrument Serif and DM Sans are provided under the accompanying SIL Open Font Licenses in `assets`.
