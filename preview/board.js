'use strict';
const one = (id) => document.getElementById(id);
const ideas = { atlas: 'Muscle atlas', form: 'Movement cards', log: 'Set logger', kitchen: 'Recipe shelf' };
const pickKey = 'routine-log.design-board.v1';
const preferences = { kept: [], note: '', layout: 'photos' };
try {
  const saved = JSON.parse(localStorage.getItem(pickKey) || '{}');
  preferences.layout = saved?.layout === 'list' ? 'list' : 'photos';
  preferences.kept = Object.keys(ideas).filter(
    (key) => Array.isArray(saved?.kept) && saved.kept.includes(key)
  );
  preferences.note = typeof saved?.note === 'string' ? saved.note.slice(0, 1800) : '';
} catch {
  /* A preview can run in memory. */
}
const muscles = {
  chest: {
    name: 'Chest',
    zones: ['chest'],
    move: 'Push-up',
    art: '0077',
    gear: 'Bodyweight',
    cue: 'Set your hands just outside shoulder width. Lower your chest and hips together, then press back up.'
  },
  back: {
    name: 'Back',
    zones: ['upper-back', 'trapezius'],
    move: 'Pull-up',
    art: '0087',
    gear: 'Pull-up bar',
    cue: 'Start from a steady hang on a secure bar. Pull your elbows down and lower smoothly.'
  },
  arms: {
    name: 'Biceps',
    zones: ['biceps'],
    move: 'Dumbbell curl',
    art: '0224',
    gear: 'Dumbbells',
    cue: 'Keep your elbows beside your ribs. Bend them to raise the weights, then lower with control.'
  },
  hips: {
    name: 'Glutes',
    zones: ['gluteal'],
    move: 'Glute bridge',
    art: '0109',
    gear: 'Bodyweight',
    cue: 'Lie on your back with your knees bent. Press through your feet, lift your hips, then lower smoothly.'
  }
};
const poseNotes = [
  {
    name: 'Top position',
    file: 'tension',
    cue: 'Make one line from shoulders to heels. Press the floor away.'
  },
  {
    name: 'Lowered position',
    file: 'relaxation',
    cue: 'Bend your elbows and lower chest and hips together. Press back to the top.'
  }
];
const shelves = {
  bulking: ['chicken-pesto', 'beef-rice', 'chocolate-shake'],
  cooking: ['tomato-garlic', 'crispy-tofu', 'egg-fried-rice']
};
let region = 'chest',
  formMode = 'rep',
  pose = 0,
  rung = 0,
  book = 'bulking',
  reps = 8;
const sampleSets = [];
const art = (id, file) => `../assets/exercises/${id}-${file}.png`;
const photo = (id) => `../assets/dishes/${foodPictures[id].sheet}-${foodPictures[id].i}.webp`;
function pressed(selected) {
  return `aria-pressed="${selected}"`;
}
function chip(action, id, text, active) {
  return `<button type="button" class="chip" data-${action}="${id}" ${pressed(active)}>${text}</button>`;
}
function anatomy() {
  const owner = Object.fromEntries(
    Object.entries(muscles).flatMap(([id, m]) => m.zones.map((zone) => [zone, id]))
  );
  return `<svg class="body-view" viewBox="0 0 2080 2000" aria-hidden="true">${bodyGeometry
    .map(
      (side, i) =>
        `<g transform="translate(${i * 1080},0)">${Object.entries(side)
          .map(([zone, paths]) =>
            paths
              .map(
                (points) =>
                  `<polygon points="${points}" ${owner[zone] ? `data-region="${owner[zone]}" class="${owner[zone] === region ? 'active-region' : ''}"` : ''}/>`
              )
              .join('')
          )
          .join('')}</g>`
    )
    .join('')}</svg>`;
}
function showAtlas() {
  const m = muscles[region];
  one('atlas-demo').innerHTML =
    `<div class="atlas-body">${anatomy()}<div><h3>Explore by muscle</h3><div class="segments" role="group" aria-label="Muscle group">${Object.entries(
      muscles
    )
      .map(([key, entry]) => chip('region', key, entry.name, key === region))
      .join(
        ''
      )}</div><button type="button" class="atlas-result" data-move="${region}">${m.move} ↗</button><small>${m.gear}</small></div></div>`;
}
function showForm() {
  const rep = formMode === 'rep',
    path = skillPaths['pull-up'];
  const options = rep
    ? `<div class="poses">${poseNotes.map((n, i) => `<button class="pose" data-pose="${i}" ${pressed(i === pose)}><img src="${art('0077', n.file)}" alt="Push-up, ${n.name.toLowerCase()}"><span>${n.name}</span></button>`).join('')}</div><p class="form-note">${poseNotes[pose].cue}</p>`
    : `<div class="ladder" role="group" aria-label="Pull-up progression">${['Active hang', 'Scapular pull', 'Partial pull', 'Full pull-up'].map((s, i) => `<button type="button" data-rung="${i}" ${pressed(rung === i)}>${i + 1}. ${s}</button>`).join('')}</div><div class="skill-panel"><img src="${art('0087', 'tension')}" alt="Goal move, a full pull-up"><p><b>Step ${rung + 1} of ${path.steps.length}</b>${path.steps[rung][1]}</p></div>`;
  one('form-demo').innerHTML =
    `<div class="pose-header"><h3>${rep ? 'Push-up' : 'First pull-up'}</h3><div class="segments" role="group" aria-label="Movement guide format">${chip('mode', 'rep', 'One rep', rep)}${chip('mode', 'path', 'Skill path', !rep)}</div></div>${options}`;
}
function showLog() {
  one('log-demo').innerHTML =
    `<div class="log-lift"><img src="${art('0224', 'tension')}" alt=""><div><h3>Dumbbell curl</h3><small>Previous sample · 15 lb × 8 reps</small></div></div><div class="logger"><div class="stepper" role="group" aria-label="Sample reps"><button data-delta="-1" aria-label="Decrease reps" ${reps <= 1 ? 'disabled' : ''}>−</button><span>${reps} reps</span><button data-delta="1" aria-label="Increase reps" ${reps >= 250 ? 'disabled' : ''}>＋</button></div><button type="button" class="cta" data-log>Log sample set</button></div><p class="history-line" role="status">${sampleSets.length ? `Set ${sampleSets.length} · 15 lb × ${sampleSets.at(-1)} reps <button type="button" data-undo>Undo last</button>` : 'Demo only · No sets logged.'}</p>`;
}
function showKitchen() {
  one('kitchen-demo').innerHTML =
    `<div class="kitchen-controls"><div class="segments" role="group" aria-label="Cookbooks">${chip('book', 'bulking', 'Bulking kitchen', book === 'bulking')}${chip('book', 'cooking', 'Learn to cook', book === 'cooking')}</div><button type="button" class="layout-choice" data-layout aria-label="Switch recipe layout">Try ${preferences.layout === 'photos' ? 'list' : 'photo'} view</button></div><div class="recipes ${preferences.layout}">${shelves[
      book
    ]
      .map((id) => {
        const d = curatedDishes.get(id);
        return `<button type="button" class="dish" data-dish="${id}"><img src="${photo(id)}" alt=""><b>${d.name}</b><small>${d.minutes} min · ${book === 'bulking' ? Math.round(dishNutrition(d)[1]) + ' g protein/serving' : d.skill}</small></button>`;
      })
      .join('')}</div>`;
}
function details(title, content) {
  one('detail-content').innerHTML = `<h2 id="dialog-title">${title}</h2>${content}`;
  one('detail').showModal();
}
function showDish(id) {
  const d = curatedDishes.get(id),
    [kcal, protein, carbs, fat] = dishNutrition(d);
  details(
    d.name,
    `<img class="dish-cover" src="${photo(id)}" alt="${d.name}"><p>${d.minutes} min · Makes ${d.yieldCount} ${d.yieldCount === 1 ? 'serving' : 'servings'}</p><p>Per serving, estimated · ${kcal} kcal · ${protein} g protein · ${carbs} g carbs · ${fat} g fat</p><h3>Ingredients</h3><ul>${d.ingredients.map(([ingredient]) => `<li>${ingredient}</li>`).join('')}</ul><h3>Cooking steps</h3><ol>${d.steps.map((step) => `<li>${step}</li>`).join('')}</ol>`
  );
}
function storePicks() {
  one('copy-manual').hidden = true;
  try {
    localStorage.setItem(pickKey, JSON.stringify(preferences));
    one('feedback-status').textContent = 'Picks saved on this device.';
  } catch {
    one('feedback-status').textContent = 'Copy your picks to keep them after closing.';
  }
}
function pickLabel(key) {
  return key === 'kitchen'
    ? ideas[key] + (preferences.layout === 'photos' ? ' (photo view)' : ' (compact list)')
    : ideas[key];
}
function showPicks() {
  for (const b of document.querySelectorAll('[data-keep]')) {
    const yes = preferences.kept.includes(b.dataset.keep);
    b.setAttribute('aria-pressed', String(yes));
    b.textContent = yes ? '✓ Kept' : '＋ Keep';
  }
  one('pick-link').textContent = `Your picks (${preferences.kept.length}) ↓`;
  one('pick-summary').textContent = preferences.kept.map(pickLabel).join(' · ') || 'Keep any ideas above.';
  one('copy').disabled = !preferences.kept.length && !preferences.note.trim();
}
async function copyPicks() {
  const message = [
    'My Routine Log design picks',
    ...preferences.kept.map((key) => `• ${pickLabel(key)}`),
    preferences.note.trim()
  ]
    .filter(Boolean)
    .join('\n');
  try {
    await navigator.clipboard.writeText(message);
    one('feedback-status').textContent = 'Copied. Paste your picks in chat.';
  } catch {
    const manual = one('copy-manual');
    manual.hidden = false;
    manual.value = message;
    manual.focus();
    manual.select();
    one('feedback-status').textContent = 'Copy the selected feedback and paste it in chat.';
  }
}
document.addEventListener('click', (event) => {
  const target = event.target.closest('button,[data-region]');
  if (!target) return;
  const data = target.dataset;
  if (data.keep) {
    preferences.kept = preferences.kept.includes(data.keep)
      ? preferences.kept.filter((key) => key !== data.keep)
      : [...preferences.kept, data.keep];
    storePicks();
    showPicks();
    return;
  }
  if (data.move) {
    const m = muscles[data.move];
    details(
      m.move,
      `<p>${m.name} · ${m.gear}</p><div class="exercise-poses">${['relaxation', 'tension'].map((part, i) => `<img src="${art(m.art, part)}" alt="${m.move}, position ${i + 1}">`).join('')}</div><p>${m.cue}</p>`
    );
    return;
  }
  if (data.dish) {
    showDish(data.dish);
    return;
  }
  const retainFocus = document.activeElement === target;
  if (data.region) {
    region = data.region;
    showAtlas();
  } else if (data.mode) {
    formMode = data.mode;
    showForm();
  } else if (data.pose !== undefined) {
    pose = Number(data.pose);
    showForm();
  } else if (data.rung !== undefined) {
    rung = Number(data.rung);
    showForm();
  } else if (data.delta) {
    reps = Math.max(1, Math.min(250, reps + Number(data.delta)));
    showLog();
  } else if (data.log !== undefined) {
    sampleSets.push(reps);
    showLog();
  } else if (data.undo !== undefined) {
    sampleSets.pop();
    showLog();
    if (!sampleSets.length && retainFocus)
      document.querySelector('[data-log]').focus({ preventScroll: true });
  } else if (data.layout !== undefined) {
    preferences.layout = preferences.layout === 'photos' ? 'list' : 'photos';
    storePicks();
    showPicks();
    showKitchen();
  } else if (data.book) {
    book = data.book;
    showKitchen();
  } else return;
  if (retainFocus) {
    const [k, v] = Object.entries(data)[0];
    const replacement = document.querySelector(`button[data-${k}="${v}"]`);
    if (replacement && !replacement.disabled) replacement.focus({ preventScroll: true });
    else if (data.delta) document.querySelector('.stepper button:enabled')?.focus({ preventScroll: true });
  }
});
one('comments').value = preferences.note;
one('comments').addEventListener('input', (event) => {
  preferences.note = event.target.value;
  storePicks();
  showPicks();
});
one('copy').addEventListener('click', copyPicks);
showAtlas();
showForm();
showLog();
showKitchen();
showPicks();
