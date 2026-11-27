'use strict';
let batchDraft = null;
function normalizeBatch(raw) {
  if (!isObject(raw) || !Number.isFinite(raw.yield) || raw.yield <= 0 || raw.yield > 1000) return null;
  const parts = list(raw.parts).flatMap((p) => {
    if (
      !validId(p?.source) ||
      !p.source.startsWith('fdc-') ||
      !clean(p.name, 300) ||
      !(Number.isFinite(p.grams) && p.grams > 0 && p.grams <= 100000)
    )
      return [];
    return [
      {
        source: p.source,
        name: clean(p.name, 300),
        grams: p.grams,
        nutrition: normalizeNutrition(p.nutrition)
      }
    ];
  });
  return parts.length ? { yield: raw.yield, parts } : null;
}
function batchValues(batch) {
  if (!batch?.parts.length || !batch.yield || batch.parts.some((p) => !(p.grams > 0)))
    return nutrients.map(() => null);
  return nutrients.map((_, i) =>
    batch.parts.some((p) => p.nutrition[i] === null)
      ? null
      : Number(
          (batch.parts.reduce((sum, p) => sum + (p.grams * p.nutrition[i]) / 100, 0) / batch.yield).toFixed(3)
        )
  );
}
function builderPanel(existing) {
  batchDraft = existing ? structuredClone(existing) : { parts: [], yield: null };
  return `${radios('Nutrition', 'nutrition-mode', ['Enter per serving', 'Calculate from foods'], existing ? 'Calculate from foods' : 'Enter per serving')}
 <div id="batch-panel" class="stack" ${existing ? '' : 'hidden'}><label class="field-label">Servings the whole recipe makes<input class="input" name="yield" type="number" min="0.01" max="1000" step="any" value="${existing?.yield ?? ''}"></label><label class="field-label">Find an ingredient<input class="input" type="search" name="ingredient-search" placeholder="Search USDA foods…"></label><div id="ingredient-hits"></div><div id="ingredients"></div><div id="recipe-totals" aria-live="polite"></div></div>`;
}
function showIngredients() {
  const box = dialog.querySelector('#ingredients');
  if (!box) return;
  box.innerHTML = batchDraft.parts
    .map(
      (p, i) =>
        `<div class="ingredient-row"><label class="field-label">${esc(p.name)} <span class="micro">Grams in whole recipe</span><input class="input" type="number" name="ingredient-grams" data-index="${i}" min="0.01" max="100000" step="any" value="${p.grams ?? ''}"></label>${button('Remove', 'ingredient-remove', String(i), 'small')}</div>`
    )
    .join('');
  previewRecipe();
}
function previewRecipe() {
  const box = dialog.querySelector('#recipe-totals');
  if (box)
    box.innerHTML = batchDraft.parts.length
      ? `<h3>Per serving</h3>${foodMetricLine(batchValues(batchDraft)) || '<p class="micro">Enter grams for each ingredient and the recipe yield.</p>'}`
      : '';
}
function ingredientHits(value) {
  const box = dialog.querySelector('#ingredient-hits');
  const terms = value.toLowerCase().trim().split(/\s+/);
  if (!value.trim()) {
    box.innerHTML = '';
    return;
  }
  if (foodStatus !== 'ready') {
    box.textContent =
      foodStatus === 'loading'
        ? 'Loading USDA foods…'
        : 'Food database unavailable. Reopen the food database to retry.';
    return;
  }
  const matches = foodIndex
    .filter((e) => terms.every((t) => e.name.toLowerCase().includes(t)))
    .sort((a, b) => a.name.length - b.name.length)
    .slice(0, 8);
  box.innerHTML = matches.length
    ? matches
        .map(
          (e) =>
            `<button class="pick" data-action="ingredient-add" data-id="${e.id}" type="button">${esc(e.name)} <span>+</span></button>`
        )
        .join('')
    : empty('No matching foods.');
}
function switchNutritionMode(calculated) {
  dialog.querySelector('#batch-panel').hidden = !calculated;
  dialog.querySelector('#manual-macros').hidden = calculated;
  dialog.querySelector('#manual-macros fieldset').disabled = calculated;
  dialog
    .querySelector('#batch-panel')
    .querySelectorAll('input')
    .forEach((el) => (el.disabled = !calculated));
}
