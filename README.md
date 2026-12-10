# Routine Log

A searchable field guide and an optional personal logbook. The six collections cover strength, recipes, USDA foods, mobility, sleep and check-ins. A fresh browser starts with an empty logbook, routine collection and reminder list.

**[Open Routine Log](https://ezraweng21.github.io/routine-log/)**

Start with a guide, save an exercise or recipe, or set up a routine to use again. Your entries are stored in your browser, and **History & backup** lets you export a copy.

## Why I built this

I built Routine Log because I wanted to take my routines seriously and stay consistent. Keeping my routines and logs in one place makes it easier to see what I actually did and pick up where I left off.

## Using the app

- Search across the field guide or browse one subject. Each collection has its own guide. Bookmark any entry or add it to a reusable routine alongside your own checklist steps.
- Start a routine on a date you choose. Each use saves a separate checklist. You can also record sets, food portions, mobility, sleep or check-ins directly in the logbook.
- Log USDA foods in grams. Enter a recipe's nutrition from a label or calculate it from ingredient weights and batch yield. Logged portions retain their nutrition when you edit the recipe later.
- Keep an untimed reminder or choose weekdays and a time for an alert. Timed alerts appear while the page is open. To receive calendar alerts on a phone, import the exported calendar and enable notifications there.
- Use History & backup for a JSON backup, restore or workout CSV. Browser print is available in the footer.

## Run locally

From the repository root, run the command below and open [the local site](http://localhost:8000/). The project uses plain HTML, CSS, and JavaScript.

```sh
python -m http.server 8000
```

## Hosting and storage

GitHub Pages publishes the root of `main` as a static project site. The site ships its reference data, fonts, and cover images with relative paths. Personal entries live in browser local storage for the site's origin. Export a backup to transfer them to another browser or device.

On first use with older data, the app reads the original `routine-log.v1` key. Changes save under `routine-log.v2`. Existing logs and custom records carry over. Original scheduling settings are archived in the backup. Unedited built-in schedules are retired. Previously created checklists become on-demand routines.

## Food data

The reference database contains all 7,793 food descriptions from the USDA FoodData Central SR Legacy April 2018 CSV release. The index stores FDC ID, description, category and four nutrient amounts per 100 g of edible food. Nutrient IDs are 1008 (kcal), 1003 (protein), 1005 (carbohydrate) and 1004 (total fat). Missing values are stored as null. Each food links to its original FDC record. Recipe estimates are identified separately in the interface.

[USDA data downloads](https://fdc.nal.usda.gov/download-datasets/) · [USDA data documentation](https://fdc.nal.usda.gov/data-documentation/)

Instrument Serif and DM Sans are provided under the accompanying SIL Open Font Licenses in `assets`.

## Cookbooks and strength splits

The Bulking kitchen and Learn to cook each include nine illustrated recipes with ingredients, directions, batch yield and estimated per-serving nutrition. The recipe calculation uses ingredient weights and the site's USDA SR Legacy data. New personal recipes can be filed in either cookbook. Earlier meal ideas remain in All recipes.

Strength includes full-body A/B, upper/lower, push/pull/legs and an adapted Arnold split. Every session has a Gym version and a Home version. Home uses bodyweight, pull-up and dip bars, dumbbells and an adjustable barbell. Swap a home movement, add the session to a date or save a copy as a routine. Six calisthenics paths support optional focus and achievement markers. Practice sets use reps or hold seconds. JSON backups include these choices and logs. The workout CSV includes a Seconds column. Coverage counts use dated, logged sets and distinguish primary from supporting involvement. The visual highlights show broad regions rather than measured muscle activation.

Movement illustrations by Greg Priday / [Everkinetic](https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png) are distributed unchanged under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Their license is in assets/exercises/LICENSE.txt. Front and back body-model geometry is adapted from [react-body-highlighter](https://github.com/giavinh79/react-body-highlighter/tree/28035c2c11d49038026e5c7e038c623f331edb60) under the MIT license in assets/body-model-license.txt. The cookbook and subject photographs are generated serving and subject illustrations.
