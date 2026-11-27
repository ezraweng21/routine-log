'use strict';
function closeEditor() {
  if (dialog.open) dialog.close();
}
function render() {
  const panes = {
    library: renderLibrary,
    routines: renderRoutines,
    log: renderLog,
    reminders: renderReminders,
    history: renderHistory
  };
  main.innerHTML =
    (storageIssue
      ? '<p class="empty" role="alert">Browser storage is unavailable. Download a backup from History to keep this session.</p>'
      : '') + panes[view]();
  for (const a of document.querySelectorAll('#nav a')) {
    if (a.hash === '#' + (view === 'history' ? 'log' : view)) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (view === 'library') updateLibrary();
  document.title = (main.querySelector('h1')?.textContent || 'Field guide') + ' · Routine Log';
}
function route() {
  if (location.hash === '#content') {
    main.focus();
    return;
  }
  const [tab, part, sub, detail] = location.hash.slice(1).split('/');
  collection =
    tab === 'library' &&
    ((part === 'strength' &&
      (sub === 'exercises' || sub === 'calisthenics' || Object.hasOwn(splitPlans, sub))) ||
      (part === 'recipes' && (sub === 'all' || Object.hasOwn(cookbooks, sub))))
      ? sub
      : '';
  trainingDetail =
    (collection === 'calisthenics' && Object.hasOwn(skillPaths, detail)) ||
    (Object.hasOwn(splitPlans, collection) && Object.hasOwn(trainingPlaces, detail))
      ? detail
      : '';
  view = ['routines', 'log', 'reminders', 'history'].includes(tab) ? tab : 'library';
  subject = view === 'library' && (Object.hasOwn(subjects, part) || part === 'saved') ? part : '';
  logTab = view === 'log' && Object.hasOwn(logSections, part) ? part : 'overview';
  query = '';
  facet = '';
  limit = 30;
  closeEditor();
  render();
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function go(path) {
  if (location.hash === '#' + path) route();
  else location.hash = path;
}
function savedGo(path, msg) {
  persist();
  closeEditor();
  go(path);
  if (!storageIssue) announce(msg);
}
function useEntry(id) {
  const e = entryFor(id);
  if (!e) return;
  if (e.subject === 'recipes') {
    openFoodLog(id);
    return;
  }
  if (e.subject === 'foods') {
    portionEditor(id);
    return;
  }
  if (e.subject === 'strength') {
    const d = changeDay();
    if (!d.workout.some((ex) => ex.id === id)) d.workout.push({ id, sets: [] });
    savedGo('log/strength', 'Exercise ready for ' + checkInDateLabel(focusDate) + '.');
    return;
  }
  if (e.subject === 'mobility') {
    const d = changeDay();
    if (!d.mobility.includes(id)) {
      d.mobility.push(id);
      d.mobilityDone = false;
    }
    savedGo('log/mobility', 'Movement recorded for ' + checkInDateLabel(focusDate) + '.');
    return;
  }
  closeEditor();
  go('log/' + (e.subject === 'sleep' && ['interrupt', 'caffeine'].includes(e.id) ? 'checkin' : e.subject));
}
function openWorkoutDate(title, kind, id) {
  const single = kind === 'skill-date';
  openDialog(
    title,
    `<form class="stack" data-form="${kind}" data-id="${esc(id)}"><label class="field-label">Workout date<input class="input" type="date" name="date" value="${focusDate}" required></label><p class="note">Record your sets in the workout log as you complete them.</p>${dialogButtons(single ? 'Add drill to workout' : 'Add exercises')}</form>`
  );
}
function setDate(id) {
  if (validDate(id)) {
    focusDate = id;
    render();
  }
}
function updatePortion(input) {
  const e = foodById.get(input.form.dataset.id),
    box = document.querySelector('#portion-preview');
  if (box && e)
    box.innerHTML =
      input.value && input.validity.valid ? foodMetricLine(e.nutrition, Number(input.value) / 100) : '';
}
function formError(form, msg) {
  let node = form.querySelector('.form-error');
  if (!node) {
    node = document.createElement('p');
    node.className = 'form-error';
    node.setAttribute('role', 'alert');
    form.prepend(node);
  }
  node.textContent = msg;
}
document.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-action]');
  if (!btn || btn.disabled) return;
  const action = btn.dataset.action,
    id = btn.dataset.id || '';
  const d = day();
  switch (action) {
    case 'close-dialog':
      closeEditor();
      break;
    case 'quick-entry':
      openDialog(
        'Log an entry',
        `<div class="quick-list">${[
          ['log/checkin', 'Weight or check-in'],
          ['library/foods', 'Look up a food'],
          ['food-manual', 'Food from a label'],
          ['library/recipes', 'Recipe serving'],
          ['library/strength', 'Workout set'],
          ['library/mobility', 'Mobility move'],
          ['log/sleep', 'Sleep']
        ]
          .map(([path, label]) => button(label, 'quick-go', path))
          .join('')}</div>`
      );
      break;
    case 'quick-go':
      if (id === 'food-manual') openFoodLog();
      else {
        closeEditor();
        go(id);
      }
      break;
    case 'ingredient-add': {
      const e = foodById.get(id);
      if (!e) return;
      batchDraft.parts.push({ source: id, name: e.name, grams: null, nutrition: e.nutrition });
      dialog.querySelector('[name="ingredient-search"]').value = '';
      ingredientHits('');
      showIngredients();
      [...dialog.querySelectorAll('[name="ingredient-grams"]')].at(-1)?.focus();
      break;
    }
    case 'ingredient-remove':
      batchDraft.parts.splice(Number(id), 1);
      showIngredients();
      break;
    case 'entry':
      entryDetail(id);
      break;
    case 'guide':
      openDialog(subjects[id].name + ' guide', sectionGuide(id));
      break;
    case 'split-swap':
      openSwap(id);
      break;
    case 'choose-swap': {
      const [key, place, index, position, choice] = id.split('/');
      const session = splitSession(key, place, index),
        slot = session?.slots[position];
      if (!slot?.options.includes(choice) || (choice !== slot.id && session.ids.includes(choice))) return;
      if (choice === slot.base) delete state.splitChoices[slot.slotKey];
      else state.splitChoices[slot.slotKey] = choice;
      closeEditor();
      saveAndRender('Movement updated.');
      document
        .querySelector(`[data-action="split-swap"][data-id="${slot.slotKey}"]`)
        ?.focus({ preventScroll: true });
      break;
    }
    case 'skill-focus':
    case 'skill-achieve': {
      const [key, ref] = id.split('/');
      changeSkill(key, ref, action);
      break;
    }
    case 'skill-practice': {
      const [key, ref] = id.split('/');
      if (!skillEntry(key, ref)) return;
      openWorkoutDate(exercise(ref).name, 'skill-date', id);
      break;
    }
    case 'use-split':
    case 'draft-split': {
      const [key, place, index] = id.split('/'),
        session = splitSession(key, place, index);
      if (!session) return;
      const { title, ids } = session;
      if (action === 'draft-split') {
        buildDraft('', '', {
          name: splitPlans[key].name + ' · ' + trainingPlaces[place] + ' · ' + title,
          ids
        });
        break;
      }
      openWorkoutDate(title + ' · ' + trainingPlaces[place], 'split-date', id);
      break;
    }
    case 'use-entry':
      useEntry(id);
      break;
    case 'retry-foods':
      loadFoods();
      break;
    case 'bookmark': {
      const added = !state.saved.includes(id);
      state.saved = toggleItem(state.saved, id, added);
      persist();
      if (dialog.open) entryDetail(id);
      updateLibrary();
      if (!dialog.open) document.querySelector(`.bookmark[data-id="${id}"]`)?.focus({ preventScroll: true });
      if (!storageIssue) announce(added ? 'Saved to your entries.' : 'Bookmark removed.');
      break;
    }
    case 'more':
      limit += 30;
      updateLibrary();
      break;
    case 'facet':
      facet = id === 'All' ? '' : id;
      limit = 30;
      updateLibrary();
      document.querySelector('#facets [aria-pressed="true"]')?.focus({ preventScroll: true });
      break;
    case 'routine-edit':
      buildDraft(id);
      break;
    case 'routine-from':
      buildDraft('', id);
      break;
    case 'routine-pick':
      routinePick(id);
      break;
    case 'add-to-existing': {
      const [rid, ref] = id.split('/'),
        r = state.routines.find((x) => x.id === rid),
        e = entryFor(ref);
      if (!r || !e) return;
      if (!r.steps.some((s) => s.ref === ref)) r.steps.push({ id: newId(), name: e.name, ref });
      closeEditor();
      saveAndRender('Saved in ' + r.name + '.');
      break;
    }
    case 'draft-add': {
      const input = dialog.querySelector('[name="new-step"]'),
        name = clean(input.value, 220);
      if (!name) {
        input.focus();
        return;
      }
      draft.steps.push({ id: newId(), name, ref: '' });
      input.value = '';
      refreshSteps();
      input.focus();
      break;
    }
    case 'draft-ref': {
      const e = entryFor(id);
      if (e) {
        draft.steps.push({ id: newId(), name: e.name, ref: id });
        refreshSteps();
        const input = dialog.querySelector('[name="draft-search"]');
        input.value = '';
        draftResults('');
        input.focus();
      }
      break;
    }
    case 'draft-up':
    case 'draft-down':
    case 'draft-remove': {
      const pos = draft.steps.findIndex((s) => s.id === id);
      if (pos < 0) return;
      const [step] = draft.steps.splice(pos, 1);
      if (action !== 'draft-remove')
        draft.steps.splice(action === 'draft-up' ? Math.max(0, pos - 1) : pos + 1, 0, step);
      refreshSteps();
      break;
    }
    case 'routine-start':
      startRoutine(id);
      break;
    case 'routine-delete':
      confirmAction('Delete routine', 'Past checklists stay in the logbook.', 'confirm-routine-delete', id);
      break;
    case 'confirm-routine-delete':
      state.routines = state.routines.filter((r) => r.id !== id);
      closeEditor();
      saveAndRender('Routine deleted.');
      break;
    case 'session-remove':
      confirmAction(
        'Remove checklist',
        'Remove this use of the routine from the selected date?',
        'confirm-session-remove',
        id
      );
      break;
    case 'confirm-session-remove':
      changeDay().sessions = d.sessions.filter((s) => s.id !== id);
      closeEditor();
      saveAndRender('Checklist removed.');
      break;
    case 'pick-date':
      setDate(id);
      break;
    case 'move-date':
      setDate(plusDays(focusDate, Number(id)));
      break;
    case 'today-date':
      setDate(todayId());
      break;
    case 'history-date':
      focusDate = id;
      go('log');
      break;
    case 'reminder-edit':
      openReminder(id);
      break;
    case 'delete-reminder':
      confirmAction(
        'Delete reminder',
        'Remove this reminder from Routine Log? If you imported it into a calendar, update that calendar separately.',
        'confirm-reminder-delete',
        id
      );
      break;
    case 'confirm-reminder-delete':
      state.reminders = state.reminders.filter((r) => r.id !== id);
      closeEditor();
      saveAndRender('Reminder deleted.');
      break;
    case 'toggle-reminder': {
      const r = state.reminders.find((r) => r.id === id);
      if (r) {
        r.on = !r.on;
        saveAndRender();
      }
      break;
    }
    case 'export-calendar':
      exportCalendar();
      break;
    case 'unit':
      openDialog(
        'Workout units',
        `<form data-form="unit" class="stack">${radios('Record new sets in', 'unit', ['lb', 'kg'], state.unit)}${dialogButtons('Save unit')}</form>`
      );
      break;
    case 'custom-reference': {
      const r = state.references.find((x) => x.id === id),
        key = r?.subject || id;
      if (!['mobility', 'sleep', 'checkin'].includes(key)) return;
      openDialog(
        r ? 'Edit entry' : 'Add to ' + subjects[key].name,
        `<form data-form="reference" data-id="${r?.id || ''}" data-subject="${key}" class="stack">${textField('Entry name', 'name', r?.name)}<label class="field-label">Category (optional)<input class="input" name="group" maxlength="90" value="${esc(r?.group)}"></label>${notesField('How to use it', 'text', r?.text, 700)}${dialogButtons('Save entry')}</form>`
      );
      break;
    }
    case 'custom-exercise':
      openDialog(
        'New exercise',
        `<form data-form="custom" class="stack">${textField('Exercise name', 'name')}${radios('Muscle group', 'group', DATA.groups, '')}${notesField('Movement cue (optional)', 'cue', '', 500, 2)}${dialogButtons('Save exercise')}</form>`
      );
      break;
    case 'remove-exercise':
      confirmAction(
        'Remove exercise',
        'Remove this exercise and its sets from the selected date?',
        'confirm-remove-exercise',
        id
      );
      break;
    case 'confirm-remove-exercise':
      changeDay().workout = d.workout.filter((e) => e.id !== id);
      closeEditor();
      saveAndRender('Exercise removed.');
      break;
    case 'set-edit':
      openSet(id);
      break;
    case 'delete-set': {
      const [exId, setId] = id.split('/'),
        ex = d.workout.find((e) => e.id === exId);
      if (ex) ex.sets = ex.sets.filter((s) => s.id !== setId);
      closeEditor();
      saveAndRender('Set removed.');
      break;
    }
    case 'remove-move':
      changeDay().mobility = d.mobility.filter((x) => x !== id);
      changeDay().mobilityDone = false;
      saveAndRender('Movement removed.');
      break;
    case 'finish-mobility':
      if (d.mobility.length) {
        changeDay().mobilityDone = !d.mobilityDone;
        saveAndRender();
      }
      break;
    case 'food-add-log':
      openFoodLog();
      break;
    case 'food-log-recipe':
      openFoodLog(id);
      break;
    case 'food-edit-log': {
      const e = d.foodLog.find((x) => x.id === id);
      if (e?.source && foodById.has(e.source)) {
        portionEditor(e.source, e);
        updatePortion(dialog.querySelector('[name="grams"]'));
      } else openFoodLog('', id);
      break;
    }
    case 'food-remove-entry':
      changeDay().foodLog = d.foodLog.filter((e) => e.id !== id);
      closeEditor();
      saveAndRender('Food entry removed.');
      break;
    case 'clear-meal':
      delete changeDay().meals[id];
      saveAndRender('Meal choice cleared.');
      break;
    case 'recipe-edit':
      openRecipeEditor(id);
      break;
    case 'recipe-remove':
      confirmAction(
        'Delete recipe',
        'Previously logged meals keep their nutrition values.',
        'confirm-recipe-remove',
        id
      );
      break;
    case 'confirm-recipe-remove': {
      state.recipes = state.recipes.filter((m) => m[0] !== id);
      state.saved = state.saved.filter((v) => v !== id);
      for (const r of state.routines) for (const s of r.steps) if (s.ref === id) s.ref = '';
      for (const day of Object.values(state.days)) {
        for (const slot of mealSlots) if (day.meals[slot] === id) delete day.meals[slot];
        for (const r of day.sessions) for (const s of r.steps) if (s.ref === id) s.ref = '';
      }
      closeEditor();
      saveAndRender('Recipe deleted.');
      break;
    }
    case 'clear-sleep':
      changeDay().sleep = { bed: '', wake: '' };
      saveAndRender('Night cleared.');
      break;
    case 'clear-check-in':
      confirmAction(
        'Clear check-in',
        'Clear the weight, ratings and note for this date?',
        'confirm-clear-check-in'
      );
      break;
    case 'confirm-clear-check-in':
      changeDay().checkIn = emptyCheckIn();
      closeEditor();
      saveAndRender('Check-in cleared.');
      break;
    case 'export-json':
      download('routine-log-backup.json', JSON.stringify(state, null, 2), 'application/json');
      break;
    case 'export-csv':
      exportSets();
      break;
    case 'import-json':
      document.querySelector('#backup-file').click();
      break;
    case 'confirm-backup':
      if (pendingBackup) {
        state = pendingBackup;
        closeEditor();
        saveAndRender('Backup restored.');
      }
      break;
  }
});
document.addEventListener('input', ({ target }) => {
  if (target.id === 'library-search') {
    query = target.value;
    limit = 30;
    updateLibrary();
  }
  if (target.name === 'draft-search') draftResults(target.value);
  if (target.name === 'grams') updatePortion(target);
  if (target.name === 'ingredient-search') ingredientHits(target.value);
  if (target.name === 'ingredient-grams') {
    batchDraft.parts[Number(target.dataset.index)].grams = Number(target.value);
    previewRecipe();
  }
  if (target.name === 'yield') {
    batchDraft.yield = Number(target.value);
    previewRecipe();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.name === 'new-step') {
    e.preventDefault();
    dialog.querySelector('[data-action="draft-add"]').click();
  }
  if (e.key === 'Enter' && e.target.name === 'draft-search') {
    e.preventDefault();
    dialog.querySelector('[data-action="draft-ref"]')?.focus();
  }
});
document.addEventListener('change', async ({ target }) => {
  if (target.id === 'date-picker') {
    setDate(target.value);
    return;
  }
  if (target.name === 'nutrition-mode') {
    switchNutritionMode(target.value === 'Calculate from foods');
    return;
  }
  if (target.name === 'delivery') {
    editingReminderTimed = target.value === 'Timed alert';
    dialog.querySelector('#alert-fields').hidden = !editingReminderTimed;
    return;
  }
  if (target.dataset.remDone) {
    const r = state.reminders.find((r) => r.id === target.dataset.remDone);
    if (r) {
      r.done = target.checked;
      persist();
    }
    return;
  }
  if (target.dataset.step) {
    const [rid, sid] = target.dataset.step.split('/'),
      r = day().sessions.find((s) => s.id === rid);
    if (r) {
      r.done = toggleItem(r.done, sid, target.checked);
      saveAndRender();
      document.querySelector(`[data-step="${rid}/${sid}"]`)?.focus({ preventScroll: true });
    }
    return;
  }
  if (target.id === 'backup-file' && target.files[0]) {
    const file = target.files[0];
    target.value = '';
    try {
      if (file.size > 15000000) throw Error();
      pendingBackup = normalize(JSON.parse(await file.text()));
      confirmAction(
        'Replace local data',
        `Replace the records in this browser with this backup of ${Object.keys(pendingBackup.days).length} saved dates?`,
        'confirm-backup'
      );
    } catch {
      pendingBackup = null;
      announce('This file could not be read as a Routine Log backup.');
    }
  }
});
document.addEventListener('submit', (event) => {
  const f = event.target.closest('form[data-form]');
  if (!f) return;
  event.preventDefault();
  const data = new FormData(f),
    kind = f.dataset.form,
    id = f.dataset.id || '',
    name = clean(data.get('name'));
  let message = '';
  switch (kind) {
    case 'routine': {
      if (!name) {
        formError(f, 'Give the routine a name.');
        return;
      }
      const typed = clean(data.get('new-step'), 220);
      if (typed) draft.steps.push({ id: newId(), name: typed, ref: '' });
      if (!draft.steps.length) {
        formError(f, 'Add a step or choose a guide entry.');
        return;
      }
      draft.name = name;
      draft.note = clean(data.get('note'), 700);
      const pos = state.routines.findIndex((r) => r.id === draft.id);
      if (pos < 0) state.routines.push(draft);
      else state.routines[pos] = draft;
      savedGo('routines', 'Routine saved.');
      return;
    }
    case 'start': {
      const r = state.routines.find((r) => r.id === id);
      if (!r || !validDate(data.get('date'))) return;
      focusDate = data.get('date');
      const active = changeDay().sessions;
      active.push({ ...structuredClone(r), id: newId(), origin: r.id, done: [] });
      savedGo('log/overview', 'Checklist started.');
      return;
    }
    case 'reminder': {
      const time = editingReminderTimed ? data.get('time') : '',
        days = time ? data.getAll('days').map(Number) : [];
      if (!name || (editingReminderTimed && (!validTime(time) || !days.length))) {
        formError(f, 'Enter a reminder, a time and at least one weekday for a timed alert.');
        return;
      }
      const idx = state.reminders.findIndex((r) => r.id === id),
        r = {
          id: id || newId(),
          name,
          time,
          days,
          on: time ? (state.reminders[idx]?.time ? state.reminders[idx].on : true) : false,
          done: state.reminders[idx]?.done || false
        };
      if (idx < 0) state.reminders.push(r);
      else state.reminders[idx] = r;
      message = 'Reminder saved.';
      break;
    }
    case 'reference': {
      if (!name) return;
      const r = {
        id: id || newId(),
        name,
        subject: f.dataset.subject,
        group: clean(data.get('group')) || 'My entries',
        text: clean(data.get('text'), 700)
      };
      const idx = state.references.findIndex((e) => e.id === id);
      if (idx < 0) state.references.push(r);
      else state.references[idx] = r;
      query = name;
      facet = '';
      message = 'Entry saved.';
      break;
    }
    case 'custom': {
      if (!name) return;
      if (catalog().some((e) => e.name.toLowerCase() === name.toLowerCase())) {
        formError(f, 'An exercise with this name already exists.');
        return;
      }
      state.custom.push({
        id: newId(),
        name,
        group: DATA.groups.includes(data.get('group')) ? data.get('group') : 'Other',
        cue: clean(data.get('cue'), 500)
      });
      query = name;
      facet = '';
      message = 'Exercise saved.';
      break;
    }
    case 'skill-date':
    case 'split-date': {
      const [key, part, index] = id.split('/'),
        date = data.get('date');
      const ids =
        kind === 'skill-date' ? (skillEntry(key, part) ? [part] : null) : splitSession(key, part, index)?.ids;
      if (!ids || !validDate(date)) return;
      focusDate = date;
      const workouts = changeDay().workout;
      for (const exerciseId of ids)
        if (!workouts.some((e) => e.id === exerciseId)) workouts.push({ id: exerciseId, sets: [] });
      savedGo('log/strength', 'Workout ready for ' + checkInDateLabel(date) + '.');
      return;
    }
    case 'unit':
      state.unit = data.get('unit') === 'kg' ? 'kg' : 'lb';
      message = 'Workout unit saved.';
      break;
    case 'add-set':
    case 'edit-set': {
      const [eid, sid] = id.split('/'),
        ex = day().workout.find((e) => e.id === eid),
        prev = ex?.sets.find((s) => s.id === sid);
      const metric = setMetric(eid),
        amount = Number(data.get(metric)),
        weight = data.get('weight') === '' ? null : Number(data.get('weight'));
      if (!ex || !validSetAmount(metric, amount) || !isWeight(weight) || (kind === 'edit-set' && !prev))
        return;
      const set = {
        id: sid || newId(),
        [metric]: amount,
        weight,
        unit: prev ? (data.get('unit') === 'kg' ? 'kg' : 'lb') : state.unit
      };
      if (prev) Object.assign(prev, set);
      else ex.sets.push(set);
      message = 'Set saved.';
      break;
    }
    case 'portion': {
      const e = foodById.get(id),
        grams = Number(data.get('grams'));
      if (!e || !(grams > 0 && grams <= 10000)) return;
      const record = {
        id: f.dataset.existing || newId(),
        slot: 'Anytime',
        name: e.name,
        source: id,
        servings: grams / 100,
        nutrition: e.nutrition
      };
      const entries = changeDay().foodLog,
        prev = entries.findIndex((x) => x.id === record.id);
      if (prev < 0) entries.push(record);
      else entries[prev] = record;
      savedGo('log/food', 'Food logged.');
      return;
    }
    case 'edit-recipe':
      message = saveRecipe(data, id);
      if (!message) return;
      query = name;
      facet = '';
      break;
    case 'log-food':
      message = saveFoodEntry(data, id);
      if (!message) return;
      savedGo('log/food', message);
      return;
    case 'check-in':
      message = saveCheckIn(data);
      if (!message) return;
      break;
    case 'log-sleep': {
      const bed = timeOrBlank(data.get('bed')),
        wake = timeOrBlank(data.get('wake'));
      if ((!bed && !wake) || (bed && bed === wake)) {
        formError(f, 'Enter at least one time. If you enter both, choose different times.');
        return;
      }
      changeDay().sleep = { bed, wake };
      message = 'Night saved.';
      break;
    }
    default:
      return;
  }
  closeEditor();
  saveAndRender(message);
});
dialog.addEventListener('close', () => {
  if (!dialog.open) {
    draft = null;
    pendingBackup = null;
  }
});
window.addEventListener('hashchange', route);
window.addEventListener('storage', (e) => {
  if (e.key === KEY) {
    state = loadState();
    if (!dialog.open) render();
  }
});
state = loadState();
route();
loadFoods();
checkDue();
setInterval(checkDue, 30000);
