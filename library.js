'use strict';
const icons = {
  strength: 'M4 8v8m3-10v12m10-12v12m3-10v8M7 12h10M2 10v4m20-4v4',
  recipes: 'M5 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3V6a2 2 0 0 1 1-2Zm0 12h14M8 8h7m-7 3h5',
  foods: 'M5 9c-3 6 1 12 5 12l2-1 2 1c4 0 8-6 5-12-2-3-5-2-7-1-3-1-5-2-7 1Zm7-2c0-3 2-5 5-5-1 3-2 4-5 5Z',
  mobility: 'M12 5a2 2 0 1 0 0-.01M5 10l7-2 6 3 3-2m-9 0-2 6-5 5m5-5 5 1 3 5',
  sleep: 'M19.5 15.5A8.5 8.5 0 0 1 9 4a8.8 8.8 0 1 0 10.5 11.5Z',
  checkin: 'M5 4h14v16H5zM8 9l2 2 4-4m-6 8h8',
  saved: 'M6 3h12v18l-6-4-6 4z',
  search: 'M15.5 15.5 21 21M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6'
};
function icon(id, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
}
let foodIndex = [],
  foodStatus = 'loading',
  subject = '',
  facet = '',
  query = '',
  limit = 30;
let foodById = new Map();
const foodFamilies = {
  1: 'Dairy & eggs',
  2: 'Pantry',
  3: 'Other',
  4: 'Pantry',
  5: 'Meat & seafood',
  6: 'Meals & snacks',
  7: 'Meat & seafood',
  8: 'Grains & bread',
  9: 'Fruit & vegetables',
  10: 'Meat & seafood',
  11: 'Fruit & vegetables',
  12: 'Legumes & nuts',
  13: 'Meat & seafood',
  14: 'Drinks',
  15: 'Meat & seafood',
  16: 'Legumes & nuts',
  17: 'Meat & seafood',
  18: 'Grains & bread',
  19: 'Meals & snacks',
  20: 'Grains & bread',
  21: 'Meals & snacks',
  22: 'Meals & snacks',
  23: 'Meals & snacks',
  28: 'Drinks'
};

async function loadFoods() {
  foodStatus = 'loading';
  try {
    const response = await fetch('assets/foods.json?v=1');
    if (!response.ok) throw Error('Food file unavailable');
    const { foods, categories } = await response.json();
    foodIndex = foods.map(([fdc, name, group, nutrition]) => ({
      id: 'fdc-' + fdc,
      subject: 'foods',
      name,
      group: foodFamilies[group] || 'Other',
      tag: categories[group],
      nutrition,
      fdc
    }));
    foodById = new Map(foodIndex.map((e) => [e.id, e]));
    foodStatus = 'ready';
  } catch {
    foodStatus = 'error';
  }
  if (view === 'library') updateLibrary();
}
function indexEntries() {
  return [
    ...catalog().map((e) => ({
      id: e.id,
      name: e.name,
      subject: 'strength',
      group: muscleWork[e.id] ? regionText(muscleWork[e.id].primary) : e.group,
      text: e.cue,
      tag: equipment[e.id] || (e.id.startsWith('x') ? 'Custom' : 'Bodyweight')
    })),
    ...recipes().map(([id, group, name, text, nutrition, batch, book]) => ({
      id,
      group,
      book,
      tag: cookbooks[book]?.name,
      name,
      text,
      nutrition: normalizeNutrition(nutrition),
      batch,
      subject: 'recipes'
    })),
    ...DATA.moves.map(([id, name, , text]) => ({
      id,
      name,
      text,
      group: moveRegions[id],
      subject: 'mobility'
    })),
    ...state.references,
    ...practices.map(([id, subject, name, group, text]) => ({ id, subject, name, group, text }))
  ];
}
function entryFor(id) {
  return foodById.get(id) || indexEntries().find((e) => e.id === id);
}
function subjectLink(key, label) {
  return `<a class="btn" href="#library/${key}">${esc(label)}</a>`;
}
function searchBox(compact = false) {
  return `<label class="search ${compact ? 'compact-search' : ''}">${icon('search', 19)}<input type="search" id="library-search" name="search" autocomplete="off" value="${esc(query)}" placeholder="${subject ? 'Search this collection…' : 'Search exercises, foods, recipes…'}" aria-label="Search the field guide"></label>`;
}
function libraryHome() {
  return `<div class="cover"><div class="cover-copy"><h1>The field guide<span>.</span></h1><p>Find an exercise, a recipe, or an idea to try. Keep the ones you like and build a routine of your own.</p>${searchBox()}</div><img src="assets/field-guide.webp" width="1240" height="827" alt="" fetchpriority="high"></div>
 <section id="browse-home" ${query ? 'hidden' : ''}><div class="section-head"><h2>Browse by subject</h2><a href="#library/saved" class="text-link">${icon('saved', 16)} Saved entries <span>${state.saved.length}</span></a></div>
 <div class="subject-grid">${Object.entries(subjects)
   .map(
     ([key, v]) =>
       `<a class="subject ${key}" href="#library/${key}"><img class="subject-photo" src="assets/subjects/${key}.webp" width="150" height="110" loading="lazy" alt=""><div><h3>${v.name}</h3><p>${v.intro}</p></div><span class="row-end">${icon('arrow', 19)}</span></a>`
   )
   .join('')}</div></section>
 <div id="results"></div>`;
}
function sectionGuide(key) {
  const s = subjects[key];
  return `<div class="guide-content">${s.guide.map(([title, body]) => `<section><h3>${esc(title)}</h3><p>${esc(body)}</p></section>`).join('')}
 <a class="text-link" target="_blank" rel="noopener" href="${s.source[1]}">${esc(s.source[0])} ↗</a></div>`;
}
function renderLibrary() {
  if (!subject) return libraryHome();
  if (subject === 'strength' || subject === 'recipes') return collectionPage();
  const s = subjects[subject],
    saved = subject === 'saved';
  return `<a class="back" href="#library">← Field guide</a><div class="page-head"><div><h1>${saved ? 'Saved entries' : s.name}</h1><p class="sub">${saved ? 'Your bookmarks from across the field guide.' : s.intro}</p></div><div class="buttons">${s ? button('Read the guide', 'guide', subject) : ''}${subject === 'recipes' ? button('Add recipe', 'recipe-edit', '', 'primary') : subject === 'strength' ? button('New exercise', 'custom-exercise', '', 'primary') : s && subject !== 'foods' ? button('Add entry', 'custom-reference', subject, 'primary') : ''}</div></div>
 ${searchBox(true)}<div id="facets"></div><div id="results"></div>`;
}
function filters(values, active, action) {
  return `<div class="filters">${values.map((v) => `<button class="chip" type="button" data-action="${action}" data-id="${esc(v)}" aria-pressed="${v === active}">${esc(v)}</button>`).join('')}</div>`;
}
function indexRows(entries) {
  return `<div class="index-list">${entries.map((e) => `<div class="index-row"><button class="entry-link" data-action="entry" data-id="${esc(e.id)}">${e.subject === 'strength' && muscleWork[e.id] ? `<span class="lift-thumb">${mapImage(muscleWork[e.id].primary, muscleWork[e.id].secondary, e.id)}</span>` : e.subject === 'recipes' && foodPictures[e.id] ? `<span class="row-dish">${dishPhoto(e.id)}</span>` : `<span class="mini-ink ${e.subject}">${icon(e.subject, 17)}</span>`}<span><b>${esc(e.name)}</b><small>${esc([subjects[e.subject].name, e.group, e.tag].filter(Boolean).join(' · '))}</small></span></button><button class="bookmark" data-action="bookmark" data-id="${esc(e.id)}" aria-label="${state.saved.includes(e.id) ? 'Unsave' : 'Save'} ${esc(e.name)}" aria-pressed="${state.saved.includes(e.id)}">${icon('saved', 18)}</button></div>`).join('')}</div>`;
}
function updateLibrary() {
  if (view !== 'library') return;
  const results = document.querySelector('#results');
  if (!results) return;
  const all = indexEntries(),
    search = query.trim().toLowerCase();
  const home = document.querySelector('#browse-home');
  if (home) home.hidden = !!search;
  if (!subject && !search) {
    results.innerHTML = '';
    return;
  }
  const collectionHome = document.querySelector('#collection-home');
  if (collectionHome) {
    collectionHome.hidden = !!search;
    if (!search) {
      results.innerHTML = '';
      document.querySelector('#facets').innerHTML = '';
      return;
    }
  }
  const pool =
    subject === 'foods'
      ? foodIndex
      : subject === 'saved'
        ? state.saved.map(entryFor).filter(Boolean)
        : subject
          ? all.filter(
              (e) =>
                e.subject === subject &&
                (subject !== 'recipes' || !Object.hasOwn(cookbooks, collection) || e.book === collection)
            )
          : all.concat(foodIndex);
  const facetBox = document.querySelector('#facets');
  if (facetBox) {
    const groups =
      subject === 'saved'
        ? [...new Set(pool.map((e) => subjects[e.subject].name))]
        : subject === 'strength'
          ? [
              ...new Set(
                pool.flatMap((e) =>
                  muscleWork[e.id] ? muscleWork[e.id].primary.map((k) => regionNames[k]) : [e.group]
                )
              )
            ]
          : [...new Set(pool.map((e) => e.group))];
    const mine = pool.some((e) => e.id.startsWith('x')) && subject !== 'saved' ? ['My entries'] : [];
    facetBox.innerHTML = filters([...new Set(['All', ...mine, ...groups.sort()])], facet || 'All', 'facet');
  }
  const terms = search.split(/\s+/).filter(Boolean);
  const matches = pool.filter((e) => {
    if (facet === 'My entries' && !e.id.startsWith('x')) return false;
    if (
      facet &&
      facet !== 'My entries' &&
      !(subject === 'strength' && muscleWork[e.id]
        ? muscleWork[e.id].primary.map((k) => regionNames[k]).includes(facet)
        : facet === (subject === 'saved' ? subjects[e.subject].name : e.group))
    )
      return false;
    const dish = curatedDishes.get(e.id),
      muscles = muscleWork[e.id];
    const hay = [
      e.name,
      e.text,
      e.tag,
      e.group,
      subjects[e.subject].name,
      dish?.skill,
      dish?.ingredients.map((a) => a[0]).join(' '),
      muscles ? regionText([...muscles.primary, ...muscles.secondary]) : ''
    ]
      .join(' ')
      .toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
  if (search) {
    const rank = (e) => {
      const n = e.name.toLowerCase();
      return n === search ? 0 : n.startsWith(search) ? 1 : terms.every((t) => n.includes(t)) ? 2 : 3;
    };
    matches.sort(
      (a, b) => rank(a) - rank(b) || a.name.length - b.name.length || a.name.localeCompare(b.name)
    );
  }
  const foodMsg =
    ['', 'foods', 'saved'].includes(subject) && foodStatus !== 'ready'
      ? foodStatus === 'error'
        ? `<p class="note">Food database could not load. ${button('Retry', 'retry-foods')}</p>`
        : '<p class="note">Loading USDA foods…</p>'
      : '';
  results.innerHTML = `<div class="section-head"><h2>${subject === 'recipes' ? 'Recipes' : subject === 'strength' ? 'Exercises' : subject ? 'Entries' : 'Search results'}</h2><span class="count" role="status">${matches.length.toLocaleString()} ${matches.length === 1 ? 'entry' : 'entries'}</span></div>${foodMsg}${matches.length ? (subject === 'recipes' ? recipeGrid : indexRows)(matches.slice(0, limit)) : `<p class="empty">${subject === 'saved' && !search ? 'Use the bookmark beside an entry to save it here.' : 'No matches. Try a shorter search or a different filter.'}</p>`}${matches.length > limit ? button('Show more entries', 'more', '', 'gap') : ''}`;
}
function entryDetail(id) {
  const e = entryFor(id);
  if (!e) return;
  const isFood = e.subject === 'foods',
    isRecipe = e.subject === 'recipes';
  const actions = {
    strength: 'Add to workout',
    recipes: 'Log serving',
    foods: 'Log a portion',
    mobility: 'Log movement',
    sleep: 'Open sleep log',
    checkin: 'Open check-in'
  };
  const nutrition =
    isFood || isRecipe
      ? `<div><h3>${isFood ? 'Per 100 g' : 'Estimated per serving'}</h3>${foodMetricLine(e.nutrition) || '<p class="note">Nutrition can be added when you log this recipe.</p>'}</div>`
      : '';
  const source = isFood
    ? `<a target="_blank" rel="noopener" href="https://fdc.nal.usda.gov/food-details/${e.fdc}/nutrients">USDA record ${e.fdc} ↗</a>`
    : '';
  openDialog(
    e.name,
    `<p class="micro">${esc([subjects[e.subject].name, e.group, e.tag].filter(Boolean).join(' · '))}</p>${isRecipe ? recipeBody(e) : (e.subject === 'strength' ? figureFor(id) : '') + (e.text ? `<p class="entry-text">${esc(e.text)}</p>` : '')}${e.batch ? `<div><h3>Ingredients · ${formatAmount(e.batch.yield)} servings per batch</h3>${e.batch.parts.map((p) => `<p>${formatAmount(p.grams)} g · ${esc(p.name)}</p>`).join('')}</div>` : ''}${nutrition}${curatedDishes.has(id) ? '<p class="micro">Estimates use ingredient weights and batch yield. <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">USDA food data ↗</a></p>' : ''}${source}
 <div class="buttons">${button(actions[e.subject], 'use-entry', id, 'primary')}${button('Add to routine', 'routine-pick', id)}${button(state.saved.includes(id) ? 'Unsave' : 'Save entry', 'bookmark', id)}${isRecipe && id.startsWith('x') ? button('Edit recipe', 'recipe-edit', id) : state.references.some((r) => r.id === id) ? button('Edit entry', 'custom-reference', id) : ''}</div>`
  );
}
function portionEditor(id, existing) {
  const e = foodById.get(id);
  if (!e) return;
  openDialog(
    'Log a portion',
    `<p><b>${esc(e.name)}</b></p><p class="micro">Food log for ${esc(checkInDateLabel(focusDate))}</p><form data-form="portion" data-id="${id}" data-existing="${existing?.id || ''}" class="stack"><label class="field-label">Amount (grams)<input name="grams" type="number" inputmode="decimal" min="0.01" max="10000" step="any" required class="input" value="${existing ? formatNumberInput(existing.servings * 100) : ''}" autofocus></label><div id="portion-preview" aria-live="polite"></div>${dialogButtons(existing ? 'Save portion' : 'Log food', existing ? button('Remove entry', 'food-remove-entry', existing.id, 'danger') : '')}</form>`
  );
}

function formatNumberInput(n) {
  return String(Math.round(n * 10000) / 10000);
}
