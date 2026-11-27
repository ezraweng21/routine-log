'use strict';

const KEY = 'routine-log.v2';
const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dayCodes = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
const mealSlots = ['Anytime', 'Breakfast', 'Lunch', 'Snack', 'Dinner'];
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const longDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const main = document.querySelector('#content');
const dialog = document.querySelector('#editor');
const toast = document.querySelector('#toast');
const customGroup = 'Other';
const defaultHabits = [
  { id: 'breakfast', name: 'Eat breakfast', scope: 'all' },
  { id: 'snack', name: 'Eat an afternoon snack', scope: 'all' },
  { id: 'wind-down', name: 'Start wind-down', scope: 'all' },
  { id: 'club-pack', name: 'Bring a snack to the club', scope: 'club' }
];
const defaultReminders = [
  { id: 'rem-pack', name: 'Pack tomorrow’s snack', time: '19:30', days: [0, 1, 2, 3, 6], on: true },
  {
    id: 'rem-bed',
    name: 'Close schoolwork and start winding down',
    time: '20:30',
    days: [0, 1, 2, 3, 6],
    on: true
  },
  { id: 'rem-lift', name: 'Home workout', time: '17:00', days: [0, 2], on: false },
  { id: 'rem-mobility', name: 'Take a mobility break', time: '16:30', days: [1, 3], on: false }
];
const blankDay = () => ({
  type: null,
  checks: [],
  workout: [],
  meals: {},
  mobility: [],
  mobilityDone: false,
  sleep: { bed: '', wake: '' },
  checkIn: emptyCheckIn(),
  foodLog: [],
  sessions: []
});
const defaults = () => ({
  version: 2,
  days: {},
  habits: [],
  skills: {},
  splitChoices: {},
  reminders: [],
  custom: [],
  recipes: [],
  saved: [],
  routines: [],
  references: [],
  checkInUnit: 'lb',
  unit: 'lb',
  archive: {}
});
let storageIssue = false,
  toastTimer;
let state;
let focusDate = dateId(new Date());
let view = 'library',
  logTab = 'overview';
function isObject(v) {
  return v && typeof v === 'object' && !Array.isArray(v);
}
function list(v) {
  return Array.isArray(v) ? v : [];
}
function clean(v, n = 90) {
  return typeof v === 'string' ? v.trim().slice(0, n) : '';
}
function validId(v) {
  return typeof v === 'string' && /^[a-z0-9][a-z0-9-]{0,64}$/.test(v);
}
function newId() {
  return (
    'x' +
    (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2))
  );
}
function safeType(v) {
  return ['school', 'club', 'off'].includes(v);
}
function validTime(v) {
  return typeof v === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
}
function timeOrBlank(v) {
  return validTime(v) ? v : '';
}

function normalize(raw) {
  if (!isObject(raw) || ![1, 2].includes(raw.version) || !isObject(raw.days))
    throw new Error('Unrecognized Routine Log backup.');
  const base = defaults();
  const seen = new Set();
  function unique(entries, mapper, limit) {
    seen.clear();
    return list(entries)
      .slice(0, limit)
      .flatMap((v) => {
        const entry = mapper(v);
        if (!entry || seen.has(entry.id)) return [];
        seen.add(entry.id);
        return [entry];
      });
  }
  base.unit = raw.unit === 'kg' ? 'kg' : 'lb';
  base.skills = normalizeSkills(raw.skills);
  base.splitChoices = normalizeSplitChoices(raw.splitChoices);
  base.checkInUnit = raw.checkInUnit === 'kg' ? 'kg' : 'lb';
  base.recipes = normalizeRecipes(raw.recipes);
  const availableRecipes = recipes(base.recipes);
  if (Array.isArray(raw.habits))
    base.habits = unique(
      raw.habits,
      (h) => {
        if (!validId(h?.id) || !clean(h.name)) return null;
        return { id: h.id, name: clean(h.name), scope: safeType(h.scope) ? h.scope : 'all' };
      },
      10000
    );
  if (Array.isArray(raw.reminders))
    base.reminders = unique(
      raw.reminders,
      (r) => {
        if (!validId(r?.id) || !clean(r.name) || (r.time && !validTime(r.time))) return null;
        const days = [...new Set(list(r.days).filter((d) => Number.isInteger(d) && d >= 0 && d < 7))];
        return !r.time || days.length
          ? {
              id: r.id,
              name: clean(r.name),
              time: r.time || '',
              days: r.time ? days : [],
              on: r.on === true,
              done: r.done === true
            }
          : null;
      },
      10000
    );
  base.custom = unique(
    raw.custom,
    (e) => {
      if (!validId(e?.id) || !e.id.startsWith('x') || !clean(e.name)) return null;
      return {
        id: e.id,
        name: clean(e.name),
        group: DATA.groups.includes(e.group) ? e.group : customGroup,
        loaded: e.loaded === true,
        cue: clean(e.cue, 500)
      };
    },
    10000
  );
  base.references = unique(
    raw.references,
    (r) => {
      if (
        !validId(r?.id) ||
        !r.id.startsWith('x') ||
        !['mobility', 'sleep', 'checkin'].includes(r.subject) ||
        !clean(r.name)
      )
        return null;
      return {
        id: r.id,
        subject: r.subject,
        name: clean(r.name),
        group: clean(r.group) || 'My entries',
        text: clean(r.text, 700)
      };
    },
    10000
  );
  base.saved = [...new Set(list(raw.saved).filter(validId))];
  base.routines = unique(raw.routines, normalizeRoutine, 1000);
  base.archive =
    raw.version === 1
      ? { week: raw.week, sleepPlan: raw.sleepPlan, habits: raw.habits, reminders: raw.reminders }
      : isObject(raw.archive)
        ? raw.archive
        : {};
  if (raw.version === 1) {
    base.reminders = base.reminders.filter(
      (r) =>
        !defaultReminders.some(
          (old) =>
            old.id === r.id &&
            old.name === r.name &&
            old.time === r.time &&
            old.on === r.on &&
            String([...old.days].sort()) === String([...r.days].sort())
        )
    );
    base.habits = base.habits.filter(
      (h) => !defaultHabits.some((old) => old.id === h.id && old.name === h.name && old.scope === h.scope)
    );
    if (base.habits.length)
      base.routines.push({
        id: 'imported-checklist',
        name: 'My earlier checklist',
        note: '',
        steps: base.habits.map((h) => ({ id: h.id, name: h.name, ref: '' }))
      });
  }
  const exerciseIds = new Set([...DATA.exercises.map((e) => e[0]), ...base.custom.map((e) => e.id)]);
  const mobilityIds = new Set([
    ...DATA.moves.map((m) => m[0]),
    ...base.references.filter((r) => r.subject === 'mobility').map((r) => r.id)
  ]);
  for (const [date, data] of Object.entries(raw.days)) {
    if (!validDate(date) || !isObject(data)) continue;
    const next = blankDay();
    next.type = safeType(data.type) ? data.type : null;
    next.checks = [...new Set(list(data.checks).filter(validId))].slice(0, 120);
    next.workout = unique(
      data.workout,
      (ex) => {
        if (!exerciseIds.has(ex?.id)) return null;
        const metric = setMetric(ex.id);
        const setIds = new Set();
        const sets = list(ex.sets)
          .filter((s) => {
            if (
              !validId(s?.id) ||
              setIds.has(s.id) ||
              !validSetAmount(metric, s[metric]) ||
              !isWeight(s.weight)
            )
              return false;
            setIds.add(s.id);
            return true;
          })
          .map((s) => ({
            id: s.id,
            [metric]: s[metric],
            weight: s.weight,
            unit: s.unit === 'kg' ? 'kg' : 'lb'
          }));
        return { id: ex.id, sets };
      },
      10000
    );
    for (const slot of mealSlots) {
      const choice = availableRecipes.find((m) => m[0] === data.meals?.[slot] && m[1] === slot);
      if (choice) next.meals[slot] = choice[0];
    }
    next.mobility = [...new Set(list(data.mobility).filter((m) => mobilityIds.has(m)))];
    next.mobilityDone = data.mobilityDone === true && next.mobility.length > 0;
    next.sleep = { bed: timeOrBlank(data.sleep?.bed), wake: timeOrBlank(data.sleep?.wake) };
    next.checkIn = normalizeCheckIn(data.checkIn);
    next.foodLog = normalizeFoodLog(data.foodLog);
    next.sessions = unique(data.sessions, normalizeSession, 1000);
    base.days[date] = next;
  }
  return base;
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem('routine-log.v1');
    return raw ? normalize(JSON.parse(raw)) : defaults();
  } catch {
    storageIssue = true;
    return defaults();
  }
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    storageIssue = false;
  } catch {
    storageIssue = true;
    announce('Browser storage is unavailable. Download a backup from History.');
  }
}

function dateId(d) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0')
  ].join('-');
}
function fromId(id) {
  return new Date(id + 'T12:00:00');
}
function validDate(id) {
  return typeof id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(id) && dateId(fromId(id)) === id;
}
function plusDays(id, n) {
  const d = fromId(id);
  d.setDate(d.getDate() + n);
  return dateId(d);
}
function todayId() {
  return dateId(new Date());
}
function weekday(id) {
  return (fromId(id).getDay() + 6) % 7;
}
function localClock(v) {
  if (!validTime(v)) return '—';
  const [h, m] = v.split(':').map(Number);
  return timeFormat.format(new Date(2000, 0, 1, h, m));
}
function timeMinutes(v) {
  const [h, m] = v.split(':').map(Number);
  return h * 60 + m;
}
function bedWindow(a, b) {
  if (!validTime(a) || !validTime(b)) return '';
  const mins = (timeMinutes(b) - timeMinutes(a) + 1440) % 1440;
  return mins ? `${Math.floor(mins / 60)} hr ${String(mins % 60).padStart(2, '0')} min` : '';
}
function day(id = focusDate) {
  return state.days[id] || blankDay();
}
function changeDay() {
  return (state.days[focusDate] ??= blankDay());
}
function countSets(d) {
  return d.workout.reduce((n, e) => n + e.sets.length, 0);
}
function setMetric(id) {
  return timedDrills.has(id) ? 'seconds' : 'reps';
}
function validSetAmount(metric, value) {
  return Number.isInteger(value) && value >= 1 && value <= (metric === 'seconds' ? 3600 : 250);
}
function setAmountField(id, previous) {
  const metric = setMetric(id),
    hold = metric === 'seconds';
  return `<label class="field-label">${hold ? 'Hold (seconds)' : 'Reps'}<input class="input" name="${metric}" type="number" required min="1" max="${hold ? 3600 : 250}" step="1" inputmode="numeric" value="${previous?.[metric] ?? ''}"></label>`;
}
function isWeight(n) {
  return n === null || (typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 2000);
}
function catalog() {
  return [
    ...DATA.exercises.map(([id, name, group, range, cue, loaded]) => ({
      id,
      name,
      group,
      range,
      cue,
      loaded: !!loaded
    })),
    ...state.custom.map((e) => ({ ...e, range: '', cue: e.cue || '' }))
  ];
}
function exercise(id) {
  return catalog().find((e) => e.id === id);
}
function meal(id) {
  return recipes().find((m) => m[0] === id);
}
function pastSets(id) {
  for (const d of Object.keys(state.days)
    .filter((d) => d < focusDate)
    .sort()
    .reverse()) {
    const sets = day(d).workout.find((e) => e.id === id)?.sets;
    if (sets?.length) return { date: d, sets };
  }
  return null;
}

function esc(v) {
  return String(v ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x]
  );
}
function button(label, action, id = '', extra = '') {
  return `<button type="button" class="btn ${extra}" ${action === 'move-date' ? 'aria-label="' + (id === '-1' ? 'Previous date' : 'Next date') + '"' : ''} data-action="${action}"${id ? ` data-id="${esc(id)}"` : ''}>${esc(label)}</button>`;
}
function announce(message) {
  clearTimeout(toastTimer);
  toast.hidden = false;
  toast.textContent = message;
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}
function saveAndRender(message) {
  persist();
  render();
  if (message && !storageIssue) announce(message);
}

function setDescription(s) {
  return `${s.seconds != null ? s.seconds + ' sec' : s.reps + (s.reps === 1 ? ' rep' : ' reps')} · ${s.weight === null ? 'bodyweight' : `${s.weight} ${s.unit}`}`;
}

function workoutEntry(entry) {
  const e = exercise(entry.id);
  if (!e) return '';
  const prev = pastSets(e.id);
  const latest = entry.sets.at(-1) || prev?.sets.at(-1);
  const grouped = entry.sets
    .map(
      (s, i) =>
        `<div class="set-row"><span class="micro">#${i + 1}</span><span>${esc(setDescription(s))}</span>${button('Edit', 'set-edit', e.id + '/' + s.id, 'small')}</div>`
    )
    .join('');
  return `<article class="exercise">
    <div class="card-head"><div><p class="micro">${esc(e.group)}</p><h3>${esc(e.name)}</h3></div>${button('Remove', 'remove-exercise', e.id, 'small')}</div>
    <p class="micro cue">${esc(e.cue)}</p>
    ${prev ? `<p class="note">Last logged ${esc(longDate.format(fromId(prev.date)))} · ${esc(prev.sets.map(setDescription).join(' / '))}</p>` : ''}
    ${grouped ? `<div class="entries" aria-label="Logged sets">${grouped}</div>` : ''}
    <form class="set-form" data-form="add-set" data-id="${e.id}" aria-label="Log a set for ${esc(e.name)}">
      ${setAmountField(e.id, latest)}
      <label class="field-label">Weight (${state.unit})<input class="input" name="weight" type="number" min="0" max="2000" step="any" inputmode="decimal" placeholder="Bodyweight" value="${latest?.unit === state.unit ? (latest.weight ?? '') : ''}"></label>
      <button class="btn primary" type="submit">Log set</button>
    </form></article>`;
}

function timeField(label, name, value, required = false) {
  return `<label class="field-label">${esc(label)}<input type="time" class="input" name="${esc(name)}" value="${esc(value)}" ${required ? 'required' : ''}></label>`;
}
function nextReminder(r, now = new Date()) {
  for (let diff = 0; diff <= 7; diff++) {
    const date = plusDays(dateId(now), diff);
    if (!r.days.includes(weekday(date))) continue;
    const d = new Date(date + 'T' + r.time + ':00');
    if (d > now) return d;
  }
  return null;
}
function dialogButtons(primary, extra = '') {
  return `<div class="buttons">${extra}${button('Cancel', 'close-dialog', '', 'small')}<button class="btn primary" type="submit">${esc(primary)}</button></div>`;
}
function openDialog(title, content) {
  dialog.innerHTML = `<button type="button" class="xclose" data-action="close-dialog" aria-label="Close dialog">×</button><h2 id="dialog-title">${esc(title)}</h2><div class="stack">${content}</div>`;
  if (!dialog.open) dialog.showModal();
}
function textField(label, name, value = '', hint = '') {
  return `<label class="field-label">${esc(label)}<input type="text" class="input" name="${esc(name)}" value="${esc(value)}" ${hint ? `placeholder="${esc(hint)}"` : ''} required maxlength="90"></label>`;
}
function openSet(id) {
  const [exId, setId] = id.split('/');
  const ex = day().workout.find((e) => e.id === exId),
    s = ex?.sets.find((s) => s.id === setId);
  if (!s) return;
  openDialog(
    'Edit set',
    `<p class="muted">${esc(exercise(exId)?.name)}</p><form data-form="edit-set" data-id="${esc(id)}" class="stack">
  <div class="form-grid">${setAmountField(exId, s)}
  <label class="field-label">Weight<input class="input" name="weight" type="number" min="0" max="2000" step="any" placeholder="Bodyweight" value="${s.weight ?? ''}"></label></div>
  ${radios('Unit', 'unit', ['lb', 'kg'], s.unit)}
  ${dialogButtons('Save set', button('Remove set', 'delete-set', id, 'small danger'))}</form>`
  );
}
function toggleItem(arr, item, checked) {
  return checked ? [...new Set([...arr, item])] : arr.filter((v) => v !== item);
}
function confirmAction(title, description, action, id = '') {
  openDialog(
    title,
    `<p class="muted">${esc(description)}</p><div class="buttons">${button('Cancel', 'close-dialog')}${button(title, action, id, 'danger')}</div>`
  );
}

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function csvCell(value) {
  let s = String(value ?? '');
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
function exportSets() {
  const rows = [['Date', 'Day type', 'Muscle group', 'Exercise', 'Set', 'Reps', 'Weight', 'Unit', 'Seconds']];
  for (const id of Object.keys(state.days).sort()) {
    for (const e of day(id).workout) {
      const ex = exercise(e.id);
      if (ex)
        e.sets.forEach((s, i) =>
          rows.push([
            id,
            day(id).type || '',
            ex.group,
            ex.name,
            i + 1,
            s.reps,
            s.weight,
            s.weight === null ? 'bodyweight' : s.unit,
            s.seconds
          ])
        );
    }
  }
  download(
    'routine-log-sets.csv',
    '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n'),
    'text/csv;charset=utf-8'
  );
}
function icsText(v) {
  return String(v).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}
function foldLine(line) {
  const encoder = new TextEncoder();
  const parts = [];
  let current = '',
    size = 0;
  for (const c of line) {
    const width = encoder.encode(c).length;
    if (size + width > 75) {
      parts.push(current);
      current = ' ';
      size = 1;
    }
    current += c;
    size += width;
  }
  parts.push(current);
  return parts.join('\r\n');
}
function isoStamp(d) {
  return d.toISOString().replace(/[-:]|\.\d{3}/g, '');
}
function exportCalendar() {
  const now = new Date(),
    stamp = isoStamp(now);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Routine Log//Recurring Reminders//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Routine Log'
  ];
  for (const r of state.reminders.filter((r) => r.on && r.time)) {
    const next = nextReminder(r, now);
    if (!next) continue;
    const start = dateId(next).replaceAll('-', '') + 'T' + r.time.replace(':', '') + '00';
    lines.push(
      'BEGIN:VEVENT',
      `UID:${r.id}@routine-log.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${start}`,
      'DURATION:PT5M',
      `RRULE:FREQ=WEEKLY;BYDAY=${r.days
        .slice()
        .sort((a, b) => a - b)
        .map((d) => dayCodes[d])
        .join(',')}`,
      `SUMMARY:${icsText(r.name)}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'TRIGGER:PT0M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsText(r.name)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  }
  lines.push('END:VCALENDAR');
  download(
    'routine-log-reminders.ics',
    lines.map(foldLine).join('\r\n') + '\r\n',
    'text/calendar;charset=utf-8'
  );
  announce('Calendar file downloaded. Import it on the device that should alert you.');
}

const notified = new Set();
function checkDue() {
  const now = new Date(),
    date = dateId(now);
  const minute = now.getHours() * 60 + now.getMinutes();
  const due = state.reminders.filter((r) => {
    const elapsed = minute - timeMinutes(r.time);
    return (
      r.time &&
      r.on &&
      r.days.includes(weekday(date)) &&
      elapsed >= 0 &&
      elapsed < 2 &&
      !notified.has(r.id + date)
    );
  });
  if (due.length) {
    due.forEach((r) => notified.add(r.id + date));
    announce(due.map((r) => r.name).join(' · '));
  }
}
