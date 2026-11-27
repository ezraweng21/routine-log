'use strict';
let collection = '',
  trainingDetail = '';
function dishPhoto(id) {
  const p = foodPictures[id];
  return p
    ? `<img class="dish-photo" src="assets/dishes/${p.sheet}-${p.i}.webp" alt="" loading="lazy" width="340" height="340">`
    : '';
}
function bookIndex() {
  return `<div class="book-grid">${Object.entries(cookbooks)
    .map(
      ([id, b]) =>
        `<a class="book-card" href="#library/recipes/${id}">${dishPhoto(b.cover)}<div><h2>${b.name} <span aria-hidden="true">↗</span></h2><p>${b.intro}</p></div></a>`
    )
    .join(
      ''
    )}</div><a class="text-link more-recipes" href="#library/recipes/all">Browse all recipes, meal ideas and your own recipes →</a>`;
}
function booksNav() {
  return `<nav class="tabs" aria-label="Recipe collections">${[...Object.entries(cookbooks).map(([id, b]) => [id, b.name]), ['all', 'All recipes & ideas']].map(([id, name]) => `<a href="#library/recipes/${id}" ${collection === id ? 'aria-current="page"' : ''}>${esc(name)}</a>`).join('')}</nav>`;
}
function recipeGrid(entries) {
  return `<div class="dish-grid">${entries
    .map((e) => {
      const d = curatedDishes.get(e.id),
        values = e.nutrition,
        meta = d
          ? `${d.minutes} min · ${d.yieldCount} ${d.yieldCount === 1 ? 'serving' : 'servings'}`
          : e.group;
      return `<article class="dish-card"><button class="dish-open" data-action="entry" data-id="${esc(e.id)}">${dishPhoto(e.id) || `<span class="own-recipe">${icon('recipes', 36)}</span>`}<span class="dish-copy"><small>${esc(meta)}</small><b>${esc(e.name)}</b><span>${d?.book === 'cooking' ? esc(d.skill) : values?.[0] != null && values?.[1] != null ? `${formatAmount(values[0], 0)} kcal · ${formatAmount(values[1])} g protein per serving` : esc(e.tag || e.group)}</span></span></button><button class="dish-save bookmark" data-action="bookmark" data-id="${esc(e.id)}" aria-label="${state.saved.includes(e.id) ? 'Unsave' : 'Save'} ${esc(e.name)}" aria-pressed="${state.saved.includes(e.id)}">${icon('saved', 17)}</button></article>`;
    })
    .join('')}</div>`;
}
function recipeBody(e) {
  const d = curatedDishes.get(e.id),
    img = dishPhoto(e.id);
  if (!d)
    return `${img ? `<div class="dish-hero">${img}</div>` : ''}${e.text ? `<p class="entry-text">${esc(e.text)}</p>` : ''}`;
  return `<div class="dish-hero">${img}</div><p class="recipe-byline">${cookbooks[d.book].name} · ${d.minutes} minutes · Makes ${d.yieldCount} ${d.yieldCount === 1 ? 'serving' : 'servings'}</p>
 <div><h3>${esc(d.skill)}</h3><p>${esc(d.intro)}</p></div>
 <div><h3>Ingredients for ${d.yieldCount === 1 ? 'one serving' : d.yieldCount + ' servings'}</h3><ul class="ingredients">${d.ingredients.map(([label, g]) => `<li><span>${esc(label)}</span><small>${g} g</small></li>`).join('')}</ul></div>
 <div><h3>Method</h3><ol class="method">${d.steps.map((step) => `<li>${esc(step)}</li>`).join('')}</ol></div>
 <p class="kitchen-note">${esc(d.tip)}</p>`;
}
function collectionPage() {
  if (subject === 'strength' && collection === 'calisthenics') return renderSkills(trainingDetail);
  const strength = subject === 'strength',
    plan = strength ? splitPlans[collection] : null,
    book = !strength ? cookbooks[collection] : null;
  const title =
    plan?.name ||
    book?.name ||
    (!collection ? subjects[subject].name : strength ? 'Exercise library' : 'All recipes & ideas');
  const intro =
    plan?.desc ||
    book?.intro ||
    (strength
      ? collection
        ? 'Search by movement, muscle group or equipment.'
        : 'Choose a split and open a session to see its exercises and muscle coverage.'
      : collection
        ? 'Search the cookbooks, earlier meal ideas and recipes you saved.'
        : 'Choose a cookbook, or search all recipes by name or ingredient.');
  const parentLink = collection ? `#library/${subject}` : '#library';
  return `<a class="back" href="${parentLink}">← ${collection ? subjects[subject].name : 'Field guide'}</a>${pageTitle(title, intro, subject === 'recipes' ? button('Add recipe', 'recipe-edit') : collection === 'exercises' ? button('New exercise', 'custom-exercise') : '')}${strength ? splitNavigation() : collection ? booksNav() : ''}
 ${plan ? splitDetail(collection, trainingDetail === 'home' ? 'home' : 'gym') : `${!collection ? `<div class="collection-home" id="collection-home">${strength ? splitIndex() : bookIndex()}</div>` : ''}${strength && !collection ? `<div class="section-head"><h2>Find an exercise</h2></div>` : ''}${searchBox(true)}<div id="facets"></div><div id="results"></div>`}`;
}
