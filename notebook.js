'use strict';
let draft = null,
  editingReminderTimed = false,
  pendingBackup = null;
const logSections = {
  overview: 'Overview',
  strength: 'Workout',
  food: 'Food',
  mobility: 'Mobility',
  sleep: 'Sleep',
  checkin: 'Check-in'
};
function normalizeSteps(raw) {
  return list(raw)
    .filter((s) => validId(s?.id) && clean(s.name, 220))
    .map((s) => ({ id: s.id, name: clean(s.name, 220), ref: validId(s.ref) ? s.ref : '' }));
}
function normalizeRoutine(r) {
  if (!validId(r?.id) || !clean(r.name)) return null;
  return { id: r.id, name: clean(r.name), note: clean(r.note, 700), steps: normalizeSteps(r.steps) };
}
function normalizeSession(raw) {
  const r = normalizeRoutine(raw);
  if (!r) return null;
  return {
    ...r,
    origin: validId(raw.origin) ? raw.origin : '',
    done: [...new Set(list(raw.done).filter((id) => r.steps.some((s) => s.id === id)))]
  };
}
function pageTitle(title, body, actions = '') {
  return `<div class="page-head"><div><h1>${esc(title)}</h1>${body ? `<p class="sub">${esc(body)}</p>` : ''}</div><div class="buttons">${actions}</div></div>`;
}
function frame(title, body, action = '') {
  return `<section class="card"><div class="card-head"><h2>${esc(title)}</h2>${action}</div>${body}</section>`;
}
function empty(body) {
  return `<p class="empty">${esc(body)}</p>`;
}
function dateNav() {
  return `<div class="date-nav">${button('‹', 'move-date', '-1', 'arrow-btn')}<label><span class="sr">Log date</span><input id="date-picker" type="date" value="${focusDate}"></label>${button('›', 'move-date', '1', 'arrow-btn')}${focusDate !== todayId() ? button('Today', 'today-date', '', 'small') : ''}</div>`;
}
function radios(title, name, choices, active) {
  return `<fieldset class="choices"><legend>${esc(title)}</legend>${choices.map((v) => `<label><input type="radio" name="${name}" value="${esc(v)}" ${v === active ? 'checked' : ''}><span>${esc(v || 'Skip')}</span></label>`).join('')}</fieldset>`;
}
function foodSlotField(value) {
  return radios('Meal', 'slot', mealSlots, value);
}
function populated(d) {
  return !!(
    d.type ||
    d.checks.length ||
    d.workout.length ||
    Object.keys(d.meals).length ||
    d.mobility.length ||
    d.sleep.bed ||
    d.sleep.wake ||
    hasCheckIn(d.checkIn) ||
    d.foodLog.length ||
    d.sessions.length
  );
}
function checkinLog() {
  const c = day().checkIn,
    stats = weightStats(focusDate);
  const recent = Object.keys(state.days)
    .filter((d) => d <= focusDate && hasCheckIn(day(d).checkIn))
    .sort()
    .reverse()
    .slice(0, 14);
  return `<div class="grid"><div>${frame('Record a check-in', `<form data-form="check-in" class="stack"><div class="form-grid"><label class="field-label">Weight<input name="body-weight" class="input" type="number" min="0.01" max="1000" step="any" inputmode="decimal" value="${c.weight ?? ''}"></label>${radios('Unit', 'body-unit', ['lb', 'kg'], c.unit || state.checkInUnit)}</div>${radios('Energy', 'energy', ['', ...checkInRatings], c.energy)}${radios('Appetite', 'appetite', ['', ...checkInRatings], c.appetite)}${notesField('Notes', 'note', c.note)}<div class="buttons"><button class="btn primary">Save check-in</button>${hasCheckIn(c) ? button('Clear entry', 'clear-check-in') : ''}</div></form>`)}</div>
 <aside class="stack">${frame('Seven-day average', `<p class="big-reading">${stats.average === null ? '—' : formatAmount(stats.average) + ' ' + state.checkInUnit}</p><p class="micro">${stats.count} weight ${stats.count === 1 ? 'reading' : 'readings'} through ${esc(checkInDateLabel(focusDate))}</p>`)}${frame(
   'Recent check-ins',
   recent.length
     ? recent
         .map((id) => {
           const k = day(id).checkIn;
           return `<div class="list-row">${button(checkInDateLabel(id), 'pick-date', id, 'small')}<b>${k.weight !== null ? formatAmount(k.weight) + ' ' + k.unit : 'Note or rating'}</b></div>`;
         })
         .join('')
     : empty('Your saved check-ins appear here.')
 )}</aside></div>`;
}
function foodLog() {
  const d = day(),
    plans = Object.entries(d.meals).filter(([, id]) => meal(id));
  return `<div class="stack">${frame('Nutrition totals', foodMacroSummary(d.foodLog))}${frame('Food entries', d.foodLog.length ? renderFoodLog(d) : empty('Log a food by weight, choose a recipe or enter the numbers from a label.'), button('Manual entry', 'food-add-log') + subjectLink('foods', 'Find food') + subjectLink('recipes', 'Browse recipes'))}
 ${plans.length ? frame('Previously planned meals', plans.map(([slot, id]) => `<div class="list-row"><span>${esc(slot)} · ${esc(meal(id)[2])}</span>${button('Log serving', 'food-log-recipe', id)}${button('Clear', 'clear-meal', slot)}</div>`).join('')) : ''}</div>`;
}
function workoutLog() {
  const entries = day().workout;
  return (
    frame(
      'Workout sets',
      entries.length
        ? entries.map(workoutEntry).join('')
        : empty('Choose an exercise to start a session. Your logged sets will appear here.'),
      button('Unit · ' + state.unit, 'unit') +
        subjectLink('strength/exercises', 'Find exercise') +
        subjectLink('strength', 'Browse splits')
    ) + recentCoverage()
  );
}
function mobilityLog() {
  const d = day();
  return frame(
    'Movements',
    d.mobility.length
      ? `${d.mobility
          .map((id) => {
            const e = entryFor(id);
            return e
              ? `<div class="list-row"><div><b>${esc(e.name)}</b><small>${esc(e.text)}</small></div>${button('Remove', 'remove-move', id, 'small')}</div>`
              : '';
          })
          .join(
            ''
          )}<div class="buttons gap">${button(d.mobilityDone ? 'Undo completion' : 'Mark complete', 'finish-mobility', '', 'primary')}</div>`
      : empty('Choose any movements you want to record together.'),
    subjectLink('mobility', 'Find movement')
  );
}
function sleepLog() {
  const s = day().sleep,
    span = bedWindow(s.bed, s.wake);
  return frame(
    'Log a night',
    `<form data-form="log-sleep" class="stack"><p class="note">Use the date you went to bed. Wake time belongs to the following morning for an overnight sleep.</p><div class="form-grid">${timeField('Bedtime', 'bed', s.bed)}${timeField('Wake time', 'wake', s.wake)}</div>${span ? `<p><b>${span}</b> in bed</p>` : ''}<div class="buttons"><button class="btn primary">Save night</button>${s.bed || s.wake ? button('Clear night', 'clear-sleep') : ''}</div></form>`,
    subjectLink('sleep', 'Sleep guide')
  );
}
function sessionRows(s) {
  return `<article class="session"><div class="card-head"><h3>${esc(s.name)}</h3><div class="buttons"><span class="micro">${s.done.length} / ${s.steps.length} done</span>${button('Remove', 'session-remove', s.id, 'small')}</div></div>${s.note ? `<p>${esc(s.note)}</p>` : ''}${s.steps.map((step) => `<div class="list-row"><label class="check"><input type="checkbox" data-step="${s.id}/${step.id}" ${s.done.includes(step.id) ? 'checked' : ''}>${esc(step.name)}</label>${step.ref ? button('Open', 'entry', step.ref, 'small') : ''}</div>`).join('')}</article>`;
}
function overview() {
  const d = day(),
    groups = [
      ['strength', 'Workout', `${countSets(d)} sets`],
      ['food', 'Food', `${d.foodLog.length} entries`],
      ['mobility', 'Mobility', `${d.mobility.length} moves`],
      [
        'sleep',
        'Sleep',
        bedWindow(d.sleep.bed, d.sleep.wake) ||
          (d.sleep.bed || d.sleep.wake ? 'Time recorded' : 'Log a night')
      ],
      [
        'checkin',
        'Check-in',
        d.checkIn.weight !== null
          ? formatAmount(d.checkIn.weight) + ' ' + d.checkIn.unit
          : hasCheckIn(d.checkIn)
            ? 'Entry saved'
            : 'Add a reading or note'
      ]
    ];
  const oldLabels = [...state.habits, ...list(state.archive.habits)];
  return `<div class="grid"><div>${frame('Record an entry', groups.map(([key, name, n]) => `<a class="log-link" href="#log/${key}"><span>${icon(key === 'food' ? 'foods' : key, 20)} ${name}</span><small>${esc(n)}</small>${icon('arrow', 16)}</a>`).join(''))}</div><aside>${frame('Routines used', d.sessions.length ? d.sessions.map(sessionRows).join('') : empty('Start a routine when you want to use its checklist.'), '<a class="text-link" href="#routines">My routines →</a>')}${d.checks.length ? frame('Earlier checklist', d.checks.map((id) => `<p>✓ ${esc(oldLabels.find((h) => h?.id === id)?.name || id)}</p>`).join('')) : ''}</aside></div>`;
}
function renderLog() {
  return `${pageTitle('Logbook', 'Choose what you want to record.', dateNav())}<nav class="tabs" aria-label="Log sections">${Object.entries(
    logSections
  )
    .map(([id, label]) => `<a href="#log/${id}" ${logTab === id ? 'aria-current="page"' : ''}>${label}</a>`)
    .join(
      ''
    )}<a href="#history">History</a></nav>${{ overview, food: foodLog, strength: workoutLog, mobility: mobilityLog, sleep: sleepLog, checkin: checkinLog }[logTab]()}`;
}
function renderHistory() {
  const dates = Object.keys(state.days)
    .filter((id) => populated(day(id)))
    .sort()
    .reverse();
  return `<a class="back" href="#log">← Logbook</a>${pageTitle('History & backup', 'Your entries are stored in this browser.')}<div class="grid"><div>${frame(
    'Saved dates',
    dates.length
      ? dates
          .map((id) => {
            const d = day(id);
            const summary = [
              d.workout.length ? countSets(d) + ' sets' : '',
              d.foodLog.length ? d.foodLog.length + ' food entries' : '',
              d.mobility.length ? 'Mobility' : '',
              d.sleep.bed || d.sleep.wake ? 'Sleep' : '',
              hasCheckIn(d.checkIn) ? 'Check-in' : '',
              d.sessions.length ? 'Routine' : ''
            ].filter(Boolean);
            return `<button class="history-row" data-action="history-date" data-id="${id}"><b>${esc(checkInDateLabel(id))}</b><span>${esc(summary.join(' · ')) || 'Saved choices'}</span>${icon('arrow', 16)}</button>`;
          })
          .join('')
      : empty('Dates appear here as you save entries.')
  )}</div><aside>${frame('Your data', `<p>Download a JSON backup to move your entries, bookmarks and routines to another browser. Workout sets can also be exported to a spreadsheet.</p><div class="buttons gap">${button('Download backup', 'export-json')}${button('Export sets CSV', 'export-csv')}${button('Import backup', 'import-json')}</div><input id="backup-file" type="file" accept=".json,application/json" hidden>`)}</aside></div>`;
}
function renderRoutines() {
  return `${pageTitle('My routines', 'Reusable checklists you can start whenever you choose.', button('Create routine', 'routine-edit', '', 'primary'))}${state.routines.length ? `<div class="routine-grid">${state.routines.map((r) => `<article class="card"><h2>${esc(r.name)}</h2>${r.note ? `<p>${esc(r.note)}</p>` : ''}<ol>${r.steps.map((s) => `<li>${esc(s.name)}</li>`).join('')}</ol><div class="buttons">${button('Start routine', 'routine-start', r.id, 'primary')}${button('Edit', 'routine-edit', r.id)}</div></article>`).join('')}</div>` : `<div class="empty-page"><h2>Your first routine</h2><p>Give it a name, write your own steps or pick entries from the field guide. Start it on any day you like.</p>${button('Create a routine', 'routine-edit')}</div>`}`;
}
function buildDraft(id, ref = '', template = null) {
  const existing = state.routines.find((r) => r.id === id);
  draft = existing ? structuredClone(existing) : { id: newId(), name: '', note: '', steps: [] };
  if (template) {
    draft.name = template.name;
    draft.steps = template.ids.map((id) => ({ id: newId(), name: exercise(id).name, ref: id }));
  }
  const e = entryFor(ref);
  if (e && !draft.steps.some((s) => s.ref === ref)) draft.steps.push({ id: newId(), name: e.name, ref });
  openDialog(
    existing ? 'Edit routine' : 'Create routine',
    `<form data-form="routine" class="stack">${textField('Routine name', 'name', draft.name, 'Name your routine…')}${notesField('Notes (optional)', 'note', draft.note, 700, 2)}
 <div><h3>Steps</h3><div id="draft-steps"></div></div><label class="field-label">Write a step<div class="inline"><input class="input" name="new-step" maxlength="220" placeholder="Your own instruction…">${button('Add step', 'draft-add')}</div></label>
 <label class="field-label">Find a guide entry<input class="input" name="draft-search" type="search" placeholder="Search the field guide…"></label><div id="draft-results"></div>
 ${dialogButtons('Save routine', existing ? button('Delete routine', 'routine-delete', id, 'danger') : '')}</form>`
  );
  refreshSteps();
}
function refreshSteps() {
  const node = document.querySelector('#draft-steps');
  node.innerHTML = draft.steps.length
    ? draft.steps
        .map(
          (s, i) =>
            `<div class="list-row"><span>${i + 1}. ${esc(s.name)}</span><div class="buttons"><button type="button" class="btn small" data-action="draft-up" data-id="${s.id}" aria-label="Move ${esc(s.name)} up" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="btn small" data-action="draft-down" data-id="${s.id}" aria-label="Move ${esc(s.name)} down" ${i === draft.steps.length - 1 ? 'disabled' : ''}>↓</button>${button('Remove', 'draft-remove', s.id, 'small')}</div></div>`
        )
        .join('')
    : empty('Your steps will appear here.');
}
function draftResults(value) {
  const box = document.querySelector('#draft-results'),
    terms = value.trim().toLowerCase().split(/\s+/);
  if (!value.trim()) {
    box.innerHTML = '';
    return;
  }
  const hits = indexEntries()
    .concat(foodIndex)
    .filter((e) => terms.every((t) => e.name.toLowerCase().includes(t)))
    .slice(0, 10);
  box.innerHTML = hits.length
    ? hits
        .map(
          (e) =>
            `<button class="pick" type="button" data-action="draft-ref" data-id="${e.id}">${esc(e.name)} <small>${subjects[e.subject].name}</small></button>`
        )
        .join('')
    : empty('No matching entries.');
}
function routinePick(ref) {
  openDialog(
    'Add to a routine',
    `<p>${esc(entryFor(ref)?.name)}</p>${state.routines.map((r) => button(r.name, 'add-to-existing', r.id + '/' + ref)).join('')}${button('Create a routine', 'routine-from', ref, 'primary')}`
  );
}
function startRoutine(id) {
  const r = state.routines.find((r) => r.id === id);
  if (!r) return;
  openDialog(
    'Start ' + r.name,
    `<form class="stack" data-form="start" data-id="${id}"><label class="field-label">Log date<input name="date" class="input" type="date" value="${focusDate}" required></label>${dialogButtons('Start checklist')}</form>`
  );
}
function renderReminders() {
  const timed = state.reminders.filter((r) => r.time),
    notes = state.reminders.filter((r) => !r.time);
  return `${pageTitle('Reminders', 'Keep a prompt here, or choose when you want an alert.', button('Add reminder', 'reminder-edit', '', 'primary'))}<div class="grid"><div>${frame('Anytime', notes.length ? notes.map((r) => `<div class="list-row"><label class="check"><input type="checkbox" data-rem-done="${r.id}" ${r.done ? 'checked' : ''}>${esc(r.name)}</label>${button('Edit', 'reminder-edit', r.id, 'small')}</div>`).join('') : empty('Untimed reminders stay here until you check them off.'))}</div><aside>${frame('Timed alerts', timed.length ? timed.map((r) => `<div class="list-row"><div><b>${esc(r.name)}</b><small>${esc(localClock(r.time))} · ${r.days.map((i) => dayNames[i]).join(', ')}${r.on ? '' : ' · Paused'}</small></div><div class="buttons">${button(r.on ? 'Pause' : 'Enable', 'toggle-reminder', r.id, 'small')}${button('Edit', 'reminder-edit', r.id, 'small')}</div></div>`).join('') + `<p class="note">This page shows alerts while open. For phone alerts, import the calendar file and enable notifications in your calendar. Replace the import after making changes.</p>${timed.some((r) => r.on) ? button('Download calendar (.ics)', 'export-calendar') : ''}` : empty('Choose a time and weekdays when you create a timed alert.'))}</aside></div>`;
}
function openReminder(id = '') {
  const r = state.reminders.find((x) => x.id === id);
  editingReminderTimed = !!r?.time;
  openDialog(
    r ? 'Edit reminder' : 'Add reminder',
    `<form class="stack" data-form="reminder" data-id="${r?.id || ''}">${textField('Reminder', 'name', r?.name, 'What do you want to remember?')}${radios('Delivery', 'delivery', ['Anytime', 'Timed alert'], editingReminderTimed ? 'Timed alert' : 'Anytime')}
 <div id="alert-fields" class="stack" ${editingReminderTimed ? '' : 'hidden'}>${timeField('Time', 'time', r?.time || '')}<fieldset class="choices"><legend>Repeat on</legend>${dayNames.map((n, i) => `<label><input type="checkbox" name="days" value="${i}" ${r?.days.includes(i) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset></div>
 ${dialogButtons('Save reminder', r ? button('Delete reminder', 'delete-reminder', r.id, 'danger') : '')}</form>`
  );
}
