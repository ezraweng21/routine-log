'use strict';

const nutrients = [
  { name: 'Calories', unit: 'kcal', max: 10000 },
  { name: 'Protein', unit: 'g', max: 1000 },
  { name: 'Carbs', unit: 'g', max: 2000 },
  { name: 'Fat', unit: 'g', max: 1000 }
];
const checkInRatings = ['Low', 'Okay', 'Good'];
const extraRecipes = [
  [
    'b6',
    'Breakfast',
    'Bagel breakfast',
    'Have a bagel with peanut butter, milk, and fruit. For a savory option, use egg and cheese.'
  ],
  [
    'b7',
    'Breakfast',
    'Frozen waffles and yogurt',
    'Heat waffles and top with Greek yogurt and sliced banana. Add peanut butter if you like it.'
  ],
  [
    'b8',
    'Breakfast',
    'Greek yogurt bowl',
    'Combine Greek yogurt, banana or berries, granola, and nut or seed butter.'
  ],
  [
    'b9',
    'Breakfast',
    'Savory breakfast leftovers',
    'Reheat a portion of chicken and rice or a bean-and-cheese burrito.'
  ],
  [
    'l5',
    'Lunch',
    'Burger or chicken sandwich',
    'Have the sandwich and a side. Add milk, fruit, or yogurt if the lunch leaves you hungry.'
  ],
  [
    'l6',
    'Lunch',
    'Soup and sandwich',
    'Pair soup with a sandwich or serve it with bread, cheddar, and fruit.'
  ],
  [
    'l7',
    'Lunch',
    'Salad and a side',
    'Include chicken or beans. Add bread, a wrap, or yogurt if you want a larger lunch.'
  ],
  ['l8', 'Lunch', 'Bean wrap from home', 'Fill a tortilla with beans, rice, salsa, and shredded cheese.'],
  [
    'l9',
    'Lunch',
    'Lunch leftovers',
    'Pack chicken and rice, pasta, or chili in an insulated lunch bag with cold packs. Reheat if a microwave is available.'
  ],
  ['s6', 'Snack', 'Cheese, crackers, and fruit', 'Pack cheese sticks, crackers, and an apple or orange.'],
  [
    's7',
    'Snack',
    'Pita and hummus',
    'Have pita with hummus and carrots or bell peppers. Add yogurt if you want more.'
  ],
  [
    's8',
    'Snack',
    'Quick quesadilla',
    'Heat a tortilla with beans and shredded cheese until the filling is hot.'
  ],
  [
    's9',
    'Snack',
    'Yogurt and mashed banana',
    'Mash a banana into smooth yogurt. Have milk alongside if you like it.'
  ],
  ['s10', 'Snack', 'Bagel and milk', 'Pick up a bagel and a carton of milk as a portable snack.'],
  [
    'd6',
    'Dinner',
    'Chili bowl',
    'Serve turkey or bean chili with rice, bread, or a baked potato. Add cheese if you like it.'
  ],
  [
    'd7',
    'Dinner',
    'Eggs and potatoes',
    'Pair scrambled eggs with roasted potatoes or toast, fruit, and milk.'
  ],
  [
    'd8',
    'Dinner',
    'Tofu or chicken stir-fry',
    'Cook tofu or chicken with frozen vegetables and your preferred sauce. Serve over rice or noodles.'
  ],
  [
    'd9',
    'Dinner',
    'Loaded baked potato',
    'Split a baked potato and top it with beans, cheddar, salsa, and plain Greek yogurt.'
  ],
  [
    'd10',
    'Dinner',
    'Taco plate',
    'Fill tortillas with meat or beans, cheese, and salsa. Add a vegetable or fruit on the side.'
  ],
  [
    'd11',
    'Dinner',
    'Family dinner',
    'Use the main meal you have at home. Add an easy side such as rice, bread, yogurt, or fruit as needed.'
  ]
];
const standardRecipes = cookbookRows([...DATA.meals, ...extraRecipes]);

function emptyCheckIn() {
  return { weight: null, unit: null, energy: '', appetite: '', note: '' };
}

function normalizeCheckIn(raw) {
  const value = isObject(raw) ? raw : {};
  const unit = value.unit === 'kg' ? 'kg' : 'lb';
  return {
    weight: validBodyWeight(value.weight, unit) ? value.weight : null,
    unit: validBodyWeight(value.weight, unit) ? unit : null,
    energy: checkInRatings.includes(value.energy) ? value.energy : '',
    appetite: checkInRatings.includes(value.appetite) ? value.appetite : '',
    note: clean(value.note, 500)
  };
}

function validBodyWeight(value, unit) {
  return Number.isFinite(value) && value > 0 && value <= (unit === 'kg' ? 455 : 1000);
}

function hasCheckIn(check) {
  return !!(check.weight !== null || check.energy || check.appetite || check.note);
}

function normalizeNutrition(values) {
  return nutrients.map(({ max }, i) => {
    const value = Array.isArray(values) ? values[i] : null;
    return Number.isFinite(value) && value >= 0 && value <= max ? value : null;
  });
}

function validServings(value) {
  return Number.isFinite(value) && value > 0 && value <= 100;
}

function normalizeRecipes(raw) {
  const seen = new Set();
  return list(raw).flatMap((recipe) => {
    if (!Array.isArray(recipe)) return [];
    const [id, slot, name, description, values] = recipe;
    if (!validId(id) || !id.startsWith('x') || seen.has(id) || !mealSlots.includes(slot) || !clean(name))
      return [];
    seen.add(id);
    return [
      [
        id,
        slot,
        clean(name),
        clean(description, 700),
        normalizeNutrition(values),
        normalizeBatch(recipe[5]),
        Object.hasOwn(cookbooks, recipe[6]) ? recipe[6] : null
      ]
    ];
  });
}

function normalizeFoodLog(raw) {
  const seen = new Set();
  return list(raw).flatMap((entry) => {
    if (
      !validId(entry?.id) ||
      seen.has(entry.id) ||
      !mealSlots.includes(entry.slot) ||
      !clean(entry.name) ||
      !validServings(entry.servings)
    )
      return [];
    seen.add(entry.id);
    return [
      {
        id: entry.id,
        slot: entry.slot,
        name: clean(entry.name, 300),
        servings: entry.servings,
        ...(validId(entry.source) && entry.source.startsWith('fdc-') ? { source: entry.source } : {}),
        nutrition: normalizeNutrition(entry.nutrition)
      }
    ];
  });
}

function recipes(saved = state.recipes) {
  return [...standardRecipes, ...saved];
}

function formatAmount(number, digits = 1) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: digits }).format(number);
}
function checkInDateLabel(id) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(
    fromId(id)
  );
}
function convertWeight(value, from, to) {
  if (from === to) return value;
  return to === 'kg' ? value * 0.45359237 : value / 0.45359237;
}

function weightStats(id) {
  const cutoff = plusDays(id, -6);
  const samples = Object.keys(state.days)
    .filter((date) => date >= cutoff && date <= id)
    .map((date) => day(date).checkIn)
    .filter((c) => c.weight !== null);
  const total = samples.reduce((sum, c) => sum + convertWeight(c.weight, c.unit, state.checkInUnit), 0);
  return { count: samples.length, average: samples.length ? total / samples.length : null };
}
function notesField(label, name, value, max = 500, rows = 3) {
  return `<label class="field-label">${esc(label)}<textarea class="input" name="${name}" rows="${rows}" maxlength="${max}">${esc(value)}</textarea></label>`;
}

function nutritionSummary(entries) {
  const summary = nutrients.map(() => ({ sum: 0, known: 0 }));
  for (const entry of entries) {
    entry.nutrition.forEach((amount, i) => {
      if (amount === null) return;
      summary[i].sum += amount * entry.servings;
      summary[i].known++;
    });
  }
  return summary;
}

function foodMetricLine(values, servings = 1) {
  const chips = nutrients.flatMap(({ name, unit }, i) => {
    if (values[i] === null) return [];
    const num = formatAmount(values[i] * servings, i === 0 ? 0 : 1);
    return [`<span>${num} ${i === 0 ? unit : `g ${name.toLowerCase()}`}</span>`];
  });
  return chips.length ? `<div class="macro">${chips.join('')}</div>` : '';
}
function foodMacroSummary(log) {
  const values = nutritionSummary(log);
  return `<div class="macro-grid">${nutrients
    .map(({ name, unit }, i) => {
      const { known, sum } = values[i];
      const missing = log.length - known;
      return `<div class="metric"><span>${name}</span><strong>${known ? `${formatAmount(sum, i === 0 ? 0 : 1)} <small>${unit}</small>` : '—'}</strong>
      ${missing ? `<small class="micro">${missing} ${missing === 1 ? 'entry' : 'entries'} without a value</small>` : ''}</div>`;
    })
    .join('')}</div>`;
}
function renderFoodLog(d) {
  return mealSlots
    .map((slot) => {
      const entries = d.foodLog.filter((e) => e.slot === slot);
      if (!entries.length) return '';
      return `<div class="food-slot"><h3>${slot}</h3>${entries
        .map(
          (entry) => `<div class="list-row"><div><b>${esc(entry.name)}</b>
      <p class="micro">${entry.source ? formatAmount(entry.servings * 100, 2) + ' g' : formatAmount(entry.servings, 3) + (entry.servings === 1 ? ' serving' : ' servings')}</p>
      ${foodMetricLine(entry.nutrition, entry.servings) || '<p class="micro">Nutrition unentered</p>'}
      </div>${button('Edit', 'food-edit-log', entry.id, 'small')}</div>`
        )
        .join('')}</div>`;
    })
    .join('');
}
function nutritionFields(values) {
  return `<fieldset class="form-grid nutrition-fields"><legend>Per serving <span class="micro"> (optional)</span></legend>
    ${nutrients.map(({ name, unit, max }, i) => `<label class="field-label">${name} (${unit})<input name="nutrient${i}" class="input" type="number" inputmode="decimal" min="0" max="${max}" step="any" value="${values[i] ?? ''}"></label>`).join('')}
    </fieldset>`;
}
function openFoodLog(recipeId = '', entryId = '') {
  const entry = day().foodLog.find((e) => e.id === entryId);
  if (entryId && !entry) return;
  const m = meal(recipeId);
  if (recipeId && !m) return;
  const name = entry?.name ?? m?.[2] ?? '';
  const slot = entry?.slot ?? m?.[1] ?? 'Anytime';
  const servings = entry?.servings ?? 1;
  const remove = entry ? button('Remove entry', 'food-remove-entry', entry.id, 'small danger') : '';
  openDialog(
    entry ? 'Edit food entry' : 'Log food',
    `<p class="micro">Food log for ${esc(checkInDateLabel(focusDate))}</p><form data-form="log-food" data-id="${entry?.id ?? ''}" class="stack">
    ${textField('Food or recipe', 'name', name, 'Chicken rice bowl')}
    <div class="form-grid">${foodSlotField(slot)}
      <label class="field-label">Servings<input name="servings" class="input" type="number" inputmode="decimal" min="0.01" max="100" step="any" required value="${servings}"></label></div>
    ${nutritionFields(entry?.nutrition ?? normalizeNutrition(m?.[4]))}
    <p class="micro">Use the amounts for one serving. Leave unknown values blank.</p>
    ${dialogButtons(entry ? 'Save entry' : 'Log food', remove)}
    </form>`
  );
}
function openRecipeEditor(id = '') {
  const m = state.recipes.find((recipe) => recipe[0] === id);
  if (id && !m) return;
  openDialog(
    m ? 'Edit recipe' : 'Add a recipe',
    `<form data-form="edit-recipe" data-id="${m?.[0] ?? ''}" class="stack">
    ${textField('Recipe name', 'name', m?.[2] ?? '', 'My chicken bowl')}${foodSlotField(m?.[1] ?? 'Anytime')}
    ${radios('Cookbook', 'book', ['Unfiled', ...Object.values(cookbooks).map((b) => b.name)], cookbooks[m?.[6] || (id ? '' : collection)]?.name || 'Unfiled')}
    ${notesField('Ingredients and directions', 'description', m?.[3] ?? '', 700, 3)}
    ${builderPanel(m?.[5])}
    <div id="manual-macros">${nutritionFields(normalizeNutrition(m?.[4]))}</div>
    ${dialogButtons('Save recipe', m ? button('Remove recipe', 'recipe-remove', m[0], 'small danger') : '')}
    </form>`
  );
  showIngredients();
  switchNutritionMode(!!m?.[5]);
}
function formNutrition(data) {
  return normalizeNutrition(
    nutrients.map((_, i) => {
      const value = data.get('nutrient' + i);
      return value === null || value === '' ? null : Number(value);
    })
  );
}

function saveCheckIn(data) {
  const raw = data.get('body-weight');
  const unit = data.get('body-unit') === 'kg' ? 'kg' : 'lb';
  const weight = raw === null || raw === '' ? null : Number(raw);
  if (weight !== null && !validBodyWeight(weight, unit)) {
    announce(`Enter a weight between 0 and ${unit === 'kg' ? 455 : 1000} ${unit}, or leave it blank.`);
    return null;
  }
  const previous = day().checkIn;
  const check = normalizeCheckIn({
    weight,
    unit,
    energy: data.get('energy'),
    appetite: data.get('appetite'),
    note: data.get('note')
  });
  if (!hasCheckIn(check) && !hasCheckIn(previous)) {
    announce('Enter a weight, pick a rating, or add a note.');
    return null;
  }
  state.checkInUnit = unit;
  changeDay().checkIn = check;
  return hasCheckIn(check) ? 'Check-in saved.' : 'Check-in cleared.';
}
function saveFoodEntry(data, id) {
  const name = clean(data.get('name')),
    slot = data.get('slot'),
    servings = Number(data.get('servings'));
  if (!name || !mealSlots.includes(slot) || !validServings(servings)) {
    announce('Enter a food name, meal, and a serving amount between 0 and 100.');
    return null;
  }
  const entries = changeDay().foodLog;
  const index = entries.findIndex((e) => e.id === id);
  if (id && index < 0) return null;
  const entry = { id: id || newId(), slot, name, servings, nutrition: formNutrition(data) };
  if (index < 0) entries.push(entry);
  else entries[index] = entry;
  return index < 0 ? 'Food logged.' : 'Food entry updated.';
}
function saveRecipe(data, id) {
  const name = clean(data.get('name')),
    slot = data.get('slot');
  if (!name || !mealSlots.includes(slot)) {
    announce('Enter a recipe name and choose a meal.');
    return null;
  }
  const index = state.recipes.findIndex((m) => m[0] === id);
  if (id && index < 0) return null;
  const calculated = data.get('nutrition-mode') === 'Calculate from foods';
  const batch = calculated ? normalizeBatch(batchDraft) : null;
  if (calculated && (!batch || batch.parts.length !== batchDraft.parts.length)) {
    formError(
      dialog.querySelector('form'),
      'Enter the recipe yield and a positive gram amount for every ingredient.'
    );
    return null;
  }
  const recipe = [
    id || newId(),
    slot,
    name,
    clean(data.get('description'), 700),
    batch ? batchValues(batch) : formNutrition(data),
    batch,
    Object.keys(cookbooks).find((key) => cookbooks[key].name === data.get('book')) || null
  ];
  if (index < 0) state.recipes.push(recipe);
  else {
    const oldSlot = state.recipes[index][1];
    state.recipes[index] = recipe;
    if (oldSlot !== slot)
      for (const d of Object.values(state.days)) {
        if (d.meals[oldSlot] === id) {
          delete d.meals[oldSlot];
          if (!d.meals[slot]) d.meals[slot] = id;
        }
      }
  }

  return index < 0 ? 'Recipe saved.' : 'Recipe updated.';
}
