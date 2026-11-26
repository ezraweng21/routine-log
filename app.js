'use strict';

const KEY = 'routine-log.v1';
const dayNames = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const dayCodes = ['MO','TU','WE','TH','FR','SA','SU'];
const mealSlots = ['Breakfast','Lunch','Snack','Dinner'];
const views = ['today','workout','food','mobility','sleep','reminders','history'];
const timeFormat = new Intl.DateTimeFormat(undefined, {hour:'numeric',minute:'2-digit'});
const longDate = new Intl.DateTimeFormat(undefined, {weekday:'long',month:'long',day:'numeric'});
const main = document.querySelector('#content');
const dialog = document.querySelector('#editor');
const toast = document.querySelector('#toast');
const customGroup = 'Other';
const defaultHabits = [
  {id:'breakfast',name:'Eat breakfast',scope:'all'},
  {id:'snack',name:'Eat an afternoon snack',scope:'all'},
  {id:'wind-down',name:'Start wind-down',scope:'all'},
  {id:'club-pack',name:'Bring a snack to the club',scope:'club'}
];
const defaultReminders = [
  {id:'rem-pack',name:'Pack tomorrow’s snack',time:'19:30',days:[0,1,2,3,6],on:true},
  {id:'rem-bed',name:'Close schoolwork and start winding down',time:'20:30',days:[0,1,2,3,6],on:true},
  {id:'rem-lift',name:'Home workout',time:'17:00',days:[0,2],on:false},
  {id:'rem-mobility',name:'Take a mobility break',time:'16:30',days:[1,3],on:false}
];
const blankDay = () => ({type:null,checks:[],workout:[],meals:{},mobility:[],mobilityDone:false,sleep:{bed:'',wake:''}});
const defaults = () => ({version:1,week:['school','school','school','school','school','off','off'],days:{},
  habits:structuredClone(defaultHabits),reminders:structuredClone(defaultReminders),custom:[],
  upper:false,unit:'lb',sleepPlan:{...DATA.sleepPresets.middle}});

let storageIssue = false;
let state = loadState();
let focusDate = dateId(new Date());
let view = 'today';
let foodTab = 'Breakfast';
let groupFilter = 'All groups';
let toastTimer;

function isObject(v) { return v && typeof v === 'object' && !Array.isArray(v); }
function list(v) { return Array.isArray(v) ? v : []; }
function clean(v,n=90) { return typeof v === 'string' ? v.trim().slice(0,n) : ''; }
function validId(v) { return typeof v === 'string' && /^[a-z0-9][a-z0-9-]{0,64}$/.test(v); }
function newId() { return 'x' + (globalThis.crypto?.randomUUID?.() ?? (Date.now().toString(36) + '-' + Math.random().toString(36).slice(2))); }
function safeType(v) { return Object.hasOwn(DATA.types,v); }
function validTime(v) { return typeof v === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v); }
function timeOrBlank(v) { return validTime(v) ? v : ''; }

function normalize(raw) {
  if (!isObject(raw) || raw.version !== 1 || !isObject(raw.days)) throw new Error('Unrecognized Routine Log backup.');
  const base = defaults();
  const seen = new Set();
  function unique(entries,mapper,limit) {
    seen.clear();
    return list(entries).slice(0,limit).flatMap(v => {
      const entry = mapper(v);
      if (!entry || seen.has(entry.id)) return [];
      seen.add(entry.id);
      return [entry];
    });
  }
  base.week = base.week.map((t,i) => safeType(raw.week?.[i]) ? raw.week[i] : t);
  base.upper = raw.upper === true;
  base.unit = raw.unit === 'kg' ? 'kg' : 'lb';
  if (isObject(raw.sleepPlan)) {
    for (const field of ['shutdown','bed','wake']) if (validTime(raw.sleepPlan[field])) base.sleepPlan[field]=raw.sleepPlan[field];
  }
  if (Array.isArray(raw.habits)) base.habits = unique(raw.habits,h => {
    if (!validId(h?.id) || !clean(h.name)) return null;
    return {id:h.id,name:clean(h.name),scope:safeType(h.scope) ? h.scope : 'all'};
  },100);
  if (Array.isArray(raw.reminders)) base.reminders = unique(raw.reminders,r => {
    if (!validId(r?.id) || !clean(r.name) || !validTime(r.time)) return null;
    const days = [...new Set(list(r.days).filter(d => Number.isInteger(d) && d >= 0 && d < 7))];
    return days.length ? {id:r.id,name:clean(r.name),time:r.time,days,on:r.on === true} : null;
  },100);
  base.custom = unique(raw.custom,e => {
    if (!validId(e?.id) || !e.id.startsWith('x') || !clean(e.name)) return null;
    return {id:e.id,name:clean(e.name),group:DATA.groups.includes(e.group)?e.group:customGroup,loaded:e.loaded===true};
  },150);
  const exerciseIds = new Set([...DATA.exercises.map(e=>e[0]),...base.custom.map(e=>e.id)]);
  const mobilityIds = new Set(DATA.moves.map(m=>m[0]));
  for (const [date,data] of Object.entries(raw.days)) {
    if (!validDate(date) || !isObject(data)) continue;
    const next = blankDay();
    next.type = safeType(data.type) ? data.type : null;
    next.checks = [...new Set(list(data.checks).filter(validId))].slice(0,120);
    next.workout = unique(data.workout,ex => {
      if (!exerciseIds.has(ex?.id)) return null;
      const setIds = new Set();
      const sets = list(ex.sets).slice(0,100).filter(s => {
        if (!validId(s?.id) || setIds.has(s.id) || !isRep(s.reps) || !isWeight(s.weight)) return false;
        setIds.add(s.id);
        return true;
      }).map(s=>({id:s.id,reps:s.reps,weight:s.weight,unit:s.unit === 'kg' ? 'kg' : 'lb'}));
      return {id:ex.id,target:ex.target===1?1:2,sets};
    },150);
    for (const slot of mealSlots) {
      const choice=DATA.meals.find(m=>m[0]===data.meals?.[slot] && m[1]===slot);
      if (choice) next.meals[slot]=choice[0];
    }
    next.mobility = [...new Set(list(data.mobility).filter(m => mobilityIds.has(m)))];
    next.mobilityDone = data.mobilityDone === true && next.mobility.length > 0;
    next.sleep = {bed:timeOrBlank(data.sleep?.bed),wake:timeOrBlank(data.sleep?.wake)};
    base.days[date] = next;
  }
  return base;
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? normalize(JSON.parse(raw)) : defaults();
  } catch {
    storageIssue = true;
    return defaults();
  }
}

function persist() {
  try { localStorage.setItem(KEY,JSON.stringify(state)); storageIssue=false; }
  catch { storageIssue=true; announce('Browser storage is unavailable. Download a backup from History.'); }
}

function dateId(d) { return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); }
function fromId(id) { return new Date(id + 'T12:00:00'); }
function validDate(id) { return typeof id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(id) && dateId(fromId(id))===id; }
function plusDays(id,n) { const d=fromId(id); d.setDate(d.getDate()+n); return dateId(d); }
function todayId() { return dateId(new Date()); }
function weekday(id) { return (fromId(id).getDay()+6)%7; }
function localClock(v) {
  if (!validTime(v)) return '—';
  const [h,m]=v.split(':').map(Number);
  return timeFormat.format(new Date(2000,0,1,h,m));
}
function timeMinutes(v) { const [h,m]=v.split(':').map(Number); return h*60+m; }
function bedWindow(a,b) {
  if (!validTime(a) || !validTime(b)) return '';
  const mins=(timeMinutes(b)-timeMinutes(a)+1440)%1440;
  return mins ? `${Math.floor(mins/60)} hr ${String(mins%60).padStart(2,'0')} min` : '';
}
function day(id=focusDate) { return state.days[id] || blankDay(); }
function changeDay() { return state.days[focusDate] ??= blankDay(); }
function typeFor(id=focusDate) { return day(id).type ?? state.week[weekday(id)]; }
function habitsFor(id=focusDate) { const t=typeFor(id); return state.habits.filter(h=>h.scope==='all'||h.scope===t); }
function countSets(d) { return d.workout.reduce((n,e)=>n+e.sets.length,0); }
function isRep(n) { return Number.isInteger(n)&&n>=1&&n<=250; }
function isWeight(n) { return n===null || (typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=2000); }
function catalog() {
  return [...DATA.exercises.map(([id,name,group,range,cue,loaded])=>({id,name,group,range,cue,loaded:!!loaded})),
    ...state.custom.map(e=>({...e,range:'',cue:''}))];
}
function exercise(id) { return catalog().find(e=>e.id===id); }
function meal(id) { return DATA.meals.find(m=>m[0]===id); }
function pastSets(id) {
  for(const d of Object.keys(state.days).filter(d=>d<focusDate).sort().reverse()) {
    const sets=day(d).workout.find(e=>e.id===id)?.sets;
    if(sets?.length) return {date:d,sets};
  }
  return null;
}

function esc(v) { return String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])); }
function opt(v,name,active) { return `<option value="${esc(v)}" ${v===active?'selected':''}>${esc(name)}</option>`; }
function button(label,action,id='',extra='') {
  return `<button type="button" class="btn ${extra}" data-action="${action}"${id?` data-id="${esc(id)}"`:''}>${esc(label)}</button>`;
}
function jump(name,v) { return `<button type="button" class="btn" data-view="${v}">${esc(name)}</button>`; }
function links(...ids) {
  return `<p class="sources">${ids.map(id=>{const [name,url]=DATA.links[id];return `<a href="${url}" target="_blank" rel="noopener">${esc(name)}</a>`;}).join('')}</p>`;
}
function head(title,subtitle='',actions='',dated=true) {
  return `<header class="page-head"><div>${dated?`<p class="eyebrow">${esc(longDate.format(fromId(focusDate)))}</p>`:''}<h1>${esc(title)}</h1>${subtitle?`<p class="sub">${esc(subtitle)}</p>`:''}</div><div class="buttons">${actions}</div></header>`;
}
function dateNav() {
  return `<div class="date-nav">${button('Previous','move-date','-1','small')}<input id="date-picker" type="date" aria-label="Log date" value="${focusDate}">${button('Next','move-date','1','small')}${focusDate!==todayId()?button('Go to today','today-date','','small today-date'):''}</div>`;
}
function announce(message) {
  clearTimeout(toastTimer); toast.hidden=false; toast.textContent=message;
  toastTimer=setTimeout(()=>{toast.hidden=true;},3200);
}
function render() {
  document.querySelectorAll('#nav [data-view]').forEach(b=>{
    if(b.dataset.view===view) b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  });
  const warning = storageIssue ? '<p class="hint warm">Browser storage could not be read or written. Export a backup from History to keep this session.</p>':'';
  main.innerHTML=warning + ({today:renderToday,workout:renderWorkout,food:renderFood,mobility:renderMobility,sleep:renderSleep,reminders:renderReminders,history:renderHistory}[view]());
}
function switchView(next) {
  if (!views.includes(next)) return;
  view=next;
  render();
  main.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
}
function saveAndRender(message) { persist(); render(); if (message&&!storageIssue) announce(message); }

function reminderRows(id, confined=false) {
  const all = state.reminders.filter(r=>r.days.includes(weekday(id)) && (!confined||r.on))
    .sort((a,b)=>a.time.localeCompare(b.time));
  if(!all.length) return '<p class="empty">No reminders for this day.</p>';
  return all.map(r=>`<div class="list-row"><div><b>${esc(r.name)}</b><p class="micro">${esc(localClock(r.time))}</p></div>${confined?'':`<span class="pill ${r.on?'':'warn'}">${r.on?'Enabled':'Paused'}</span>`}</div>`).join('');
}

function renderToday() {
  const log=day(), t=typeFor(), active=habitsFor();
  const checked=active.filter(h=>log.checks.includes(h.id)).length;
  const monday=plusDays(focusDate,-weekday(focusDate));
  const week=dayNames.map((n,i)=>{
    const d=plusDays(monday,i), kind=DATA.types[typeFor(d)].name;
    return `<button type="button" class="day ${d===todayId()?'is-today':''}" data-action="pick-date" data-id="${d}" aria-pressed="${d===focusDate}" aria-label="${esc(longDate.format(fromId(d)))} · ${kind}"><span>${n}</span><strong>${fromId(d).getDate()}</strong><span>${kind}</span></button>`;
  }).join('');
  const tasks=active.map(h=>`<div class="check-row"><label><input type="checkbox" data-habit="${h.id}" ${log.checks.includes(h.id)?'checked':''}><span><span class="task-name">${esc(h.name)}</span>${h.scope==='all'?'':`<small class="tagline">${DATA.types[h.scope].name} days</small>`}</span></label></div>`).join('');
  const plannedMeals=Object.keys(log.meals).length;
  const routines=[
    ['Workout','workout',countSets(log)?`${countSets(log)} sets logged`:log.workout.length?'Session planned':'Pick a session'],
    ['Food','food',plannedMeals?`${plannedMeals} meal picks`:'Choose meals'],
    ['Mobility','mobility',log.mobilityDone?'Done':log.mobility.length?`${log.mobility.length} moves picked`:'Choose a short routine'],
    ['Sleep','sleep',log.sleep.bed||log.sleep.wake?'Night logged':`Target ${localClock(state.sleepPlan.bed)}`]
  ];
  return `${head(focusDate===todayId()?'Today':'Daily plan','Your day type, must-dos, and routine choices.',button('Set weekly pattern','week-editor'))}${dateNav()}
    <div class="week" aria-label="Week">${week}</div>
    <div class="grid"><div class="stack">
      <section class="card"><div class="card-head"><h2>Undeniables</h2><span class="pill">${checked} of ${active.length} done</span></div>
        ${tasks||'<p class="empty">No must-dos are set for this day type.</p>'}
        ${active.length?`<div class="progress" role="progressbar" aria-label="Must-dos complete" aria-valuemin="0" aria-valuemax="${active.length}" aria-valuenow="${checked}"><span style="width:${checked/active.length*100}%"></span></div>`:''}
        <div class="buttons gap">${button('Add a must-do','habit-edit','','small')}${button('Manage list','habits','','small')}</div>
      </section>
      <section class="card"><div class="card-head"><h2>Reminders for this day</h2>${jump('Manage reminders','reminders')}</div>${reminderRows(focusDate,true)}</section>
    </div><div class="stack">
      <section class="card"><div class="card-head"><h2>Day type</h2>${log.type?button('Use weekly default','reset-type','','small'):''}</div>
        <label class="field-label">For ${focusDate===todayId()?'today':'this date'}<select class="input" id="day-type">${Object.entries(DATA.types).map(([id,item])=>opt(id,item.name,t)).join('')}</select></label>
        <p class="sub compact">${esc(DATA.types[t].note)}</p>
      </section>
      <section class="card"><div class="card-head"><h2>Your routines</h2></div><div class="routines">${routines.map(([name,id,summary])=>`<button class="routine" type="button" data-view="${id}"><b>${name}</b><span>${esc(summary)}</span></button>`).join('')}</div></section>
    </div></div>`;
}

function setDescription(s) {
  return `${s.reps} ${s.reps===1?'rep':'reps'} · ${s.weight===null?'bodyweight':`${s.weight} ${s.unit}`}`;
}

function workoutEntry(entry) {
  const e=exercise(entry.id);
  if(!e) return '';
  const prev=pastSets(e.id);
  const latest=entry.sets.at(-1) || prev?.sets.at(-1);
  const grouped=entry.sets.map((s,i)=>`<div class="set-row"><span class="micro">#${i+1}</span><span>${esc(setDescription(s))}</span>${button('Edit','set-edit',e.id+'/'+s.id,'small')}</div>`).join('');
  return `<article class="exercise">
    <div class="card-head"><div><p class="micro">${esc(e.group)}</p><h3>${esc(e.name)}</h3></div>${button('Remove','remove-exercise',e.id,'small')}</div>
    <p class="micro cue">${e.range?`Suggested: ${entry.target} ${entry.target===1?'set':'sets'} × ${e.range} reps. `:''}${esc(e.cue)}</p>
    ${prev?`<p class="note">Last logged ${esc(longDate.format(fromId(prev.date)))} · ${esc(prev.sets.map(setDescription).join(' / '))}</p>`:''}
    ${grouped?`<div class="entries" aria-label="Logged sets">${grouped}</div>`:''}
    <form class="set-form" data-form="add-set" data-id="${e.id}" aria-label="Log a set for ${esc(e.name)}">
      <label class="field-label">Reps<input class="input" name="reps" type="number" required min="1" max="250" step="1" inputmode="numeric" value="${latest?.reps??''}"></label>
      <label class="field-label">Weight (${state.unit})<input class="input" name="weight" type="number" min="0" max="2000" step="any" inputmode="decimal" placeholder="Bodyweight" value="${latest?.unit===state.unit?(latest.weight??''):''}"></label>
      <button class="btn primary" type="submit">Log set</button>
    </form></article>`;
}

function renderWorkout() {
  const d=day(), exOptions=catalog().filter(e=>(state.upper||!e.loaded)&&(groupFilter==='All groups'||e.group===groupFilter));
  const done=countSets(d);
  return `${head('Workout','Pick exercises by muscle group. Log reps and optional weight for each set.',button('Workout reminder','routine-reminder','rem-lift')+button('Workout settings','workout-settings'))}${dateNav()}
    <div class="grid">
    <section class="card"><div class="card-head"><h2>Session</h2><span class="pill">${done} ${done===1?'set':'sets'} logged</span></div>
      ${d.workout.length?d.workout.map(workoutEntry).join(''):'<p class="empty">Pick a starter session or add your first exercise.</p>'}
    </section>
    <div class="stack"><section class="card"><div class="card-head"><h2>Session options</h2></div><div class="routines">
      ${Object.entries(DATA.templates).map(([id,t])=>`<button type="button" class="routine" data-action="apply-template" data-id="${id}" ${t.loaded&&!state.upper?'disabled':''}><b>${esc(t.name)}</b><span>${t.loaded&&!state.upper?'Requires wrist loading':`${t.ids.length} exercises · ${t.sets} ${t.sets===1?'set':'sets'} each`}</span></button>`).join('')}
      </div><p class="sub compact">Session options add exercises to this date. Existing sets stay saved.</p></section>
    <section class="card"><div class="card-head"><h2>Exercise library</h2>${button('New exercise','custom-exercise','','small')}</div>
      <form data-form="pick-exercise" class="stack">
      <label class="field-label">Muscle group<select id="group-filter" class="input">${['All groups',...DATA.groups].map(g=>opt(g,g,groupFilter)).join('')}</select></label>
      <label class="field-label">Exercise<select class="input" name="exercise" aria-label="Exercise" ${exOptions.length?'':'disabled'}>${exOptions.length?exOptions.map(e=>opt(e.id,e.name,'')).join(''):'<option>No available exercises</option>'}</select></label>
      <div class="buttons"><button type="submit" class="btn primary" ${exOptions.length?'':'disabled'}>Add exercise</button></div></form>
    </section>
    <section class="hint"><b>Training guidelines</b><p class="compact">Start with two nonconsecutive days. Warm up for five minutes, rest 60–90 seconds, and finish with two or three good reps left. On a rushed day, one set per exercise is enough to keep the session.</p>
    ${!state.upper?'<p class="compact gap">Options that need wrist loading are hidden. If pressure or gripping still hurts, get it assessed before returning to those exercises.</p>':''}
    ${links('strength','wrist')}</section></div></div>`;
}

function renderFood() {
  const d=day();
  const current=d.meals[foodTab];
  const picks=mealSlots.map(slot=>{
    const m=meal(d.meals[slot]);
    return `<div class="list-row"><div><span class="micro">${slot}</span><p><b>${m?esc(m[2]):'Choose a meal'}</b></p></div>${m?button('Clear','clear-meal',slot,'small'):button('Browse','food-tab',slot,'small')}</div>`;
  }).join('');
  const library=DATA.meals.filter(m=>m[1]===foodTab).map(m=>{
    const [id,,name,cue,n]=m;
    return `<article class="recipe ${current===id?'selected':''}"><h3>${esc(name)}</h3><p>${esc(cue)}</p>
    ${n?`<div class="macro"><span>~${n[0]} kcal</span><span>${n[1]} g protein</span><span>${n[2]} g carbs</span><span>${n[3]} g fat</span></div>`:''}
    <button type="button" class="btn small ${current===id?'':'primary'}" data-action="choose-meal" data-id="${id}" ${current===id?'disabled':''}>${current===id?'Selected':'Choose meal'}</button></article>`;
  }).join('');
  return `${head('Food','Save meal choices for this date. Use the recipes for ideas and portions.',button('Food reminder','routine-reminder','rem-pack'))}${dateNav()}
  <div class="grid"><section class="card"><div class="card-head"><h2>Meal library</h2></div>
    <div class="filters">${mealSlots.map(s=>`<button type="button" class="btn small" data-action="food-tab" data-id="${s}" aria-pressed="${s===foodTab}">${s}</button>`).join('')}</div>
    <div class="menu-grid">${library}</div><p class="note">Macros are estimates per serving. School lunch varies by portions and menu.</p>${links('food','macros')}</section>
    <div class="stack"><section class="card"><div class="card-head"><h2>Your picks</h2></div>${picks}</section>
    <section class="hint"><b>Food guidelines</b><p class="compact">Keep school lunch if it works. Pick an easy breakfast and a packable snack. On club days, eat it before the club. Use the smoothie or yogurt if soft food is still needed and follow your dental instructions.</p></section></div></div>`;
}

function renderMobility() {
  const d=day();
  return `${head('Mobility','Do it on its own whenever you want a short movement break.',button('Mobility reminder','routine-reminder','rem-mobility'))}${dateNav()}
  <div class="grid"><section class="card"><div class="card-head"><h2>Choose your moves</h2><span class="pill">${d.mobility.length} picked</span></div>
  <div class="filters">${Object.entries(DATA.mobilityPresets).map(([id,p])=>button(p.name,'mobility-preset',id,'small')).join('')}</div>
  <div class="move-list">${DATA.moves.map(([id,name,dose,cue])=>`<div class="check-row"><label><input type="checkbox" data-move="${id}" ${d.mobility.includes(id)?'checked':''}><span><b>${esc(name)}</b><small class="tagline">${esc(dose)} · ${esc(cue)}</small></span></label></div>`).join('')}</div>
  <div class="buttons gap"><button type="button" class="btn ${d.mobilityDone?'':'primary'}" data-action="finish-mobility" ${d.mobility.length?'':'disabled'}>${d.mobilityDone?'Undo completion':'Mark mobility done'}</button>${d.mobilityDone?'<span class="pill">Done</span>':''}</div>
  </section><section class="hint"><b>Mobility guidelines</b><p class="compact">Start with three moves. Warm up with a short walk if you feel stiff. Use gentle tension, breathe slowly, and keep pressure off a painful wrist. These movements help mobility and posture.</p>${links('mobility')}</section></div>`;
}

function timeField(label,name,value,required=false) {
  return `<label class="field-label">${esc(label)}<input type="time" class="input" name="${esc(name)}" value="${esc(value)}" ${required?'required':''}></label>`;
}
function renderSleep() {
  const {shutdown,bed,wake}=state.sleepPlan, s=day().sleep;
  const actual=bedWindow(s.bed,s.wake), target=bedWindow(bed,wake);
  return `${head('Sleep','Choose a recurring target and log individual nights if you want.')}${dateNav()}
  <div class="grid equal"><div class="stack">
  <section class="card"><div class="card-head"><h2>School-night plan</h2>${target?`<span class="pill">${target} in bed</span>`:''}</div>
    <div class="filters">${Object.entries(DATA.sleepPresets).map(([id,p])=>button(p.name+' · '+localClock(p.bed),'sleep-preset',id,'small')).join('')}</div>
    <form data-form="sleep-target" class="form-grid">
      ${timeField('Close schoolwork','shutdown',shutdown,true)}
      ${timeField('Lights out','bed',bed,true)}
      ${timeField('Wake up','wake',wake,true)}
      <div class="buttons"><button type="submit" class="btn primary">Save target</button></div>
    </form>
    <div class="buttons gap">${button('Use this shutdown for reminders','sleep-reminder','','small')}</div>
  </section>
  <section class="card"><div class="card-head"><h2>Log a night</h2>${actual?`<span class="pill">${actual} in bed</span>`:''}</div>
    <p class="note">The selected date is the evening you went to bed. Enter the next morning’s wake-up time.</p>
    <form data-form="log-sleep" class="form-grid">${timeField('Actual lights out','bed',s.bed)}${timeField('Actual wake-up','wake',s.wake)}
    <div class="buttons wide"><button type="submit" class="btn primary">Save night</button>${s.bed||s.wake?button('Clear night','clear-sleep','','small'):''}</div></form>
  </section></div>
  <section class="hint"><b>Sleep guidelines</b><p class="compact">Teens generally need 8–10 hours of actual sleep. Time in bed includes the time it takes to fall asleep. If midnight is still your baseline, try 11:30, then shift earlier about 30 minutes every few nights. Set a cutoff, write your next schoolwork task, and put your phone out of reach.</p>${links('sleep','shift')}</section></div>`;
}

function nextReminder(r,now=new Date()) {
  for(let diff=0;diff<=7;diff++){
    const date=plusDays(dateId(now),diff);
    if(!r.days.includes(weekday(date))) continue;
    const d=new Date(date+'T'+r.time+':00');
    if(d>now) return d;
  }
  return null;
}
function renderReminders() {
  const enabled=state.reminders.filter(r=>r.on);
  const upcoming=enabled.map(r=>({r,next:nextReminder(r)})).filter(v=>v.next).sort((a,b)=>a.next-b.next).slice(0,4);
  return `${head('Reminders','Choose a time and weekdays, then import your alerts into the calendar you use.',button('Add reminder','reminder-edit','','primary'),false)}
    <div class="grid"><section class="card"><div class="card-head"><h2>Reminder schedule</h2><span class="pill">${enabled.length} enabled</span></div>
    ${state.reminders.length?state.reminders.map(r=>`<div class="list-row"><div><b>${esc(r.name)}</b><p class="micro">${esc(localClock(r.time))} · ${r.days.slice().sort((a,b)=>a-b).map(d=>dayNames[d]).join(', ')}</p></div><div class="buttons">${button(r.on?'Pause':'Enable','toggle-reminder',r.id,'small')}${button('Edit','reminder-edit',r.id,'small')}</div></div>`).join(''):'<p class="empty">No reminders yet. Try “Pack tomorrow’s snack.”</p>'}
    </section><div class="stack">
    <section class="card"><div class="card-head"><h2>Next up</h2></div>${upcoming.length?upcoming.map(({r,next})=>`<div class="list-row"><div><b>${esc(r.name)}</b><p class="micro">${esc(longDate.format(next))} · ${esc(timeFormat.format(next))}</p></div></div>`).join(''):'<p class="empty">Enable a reminder to see the next time here.</p>'}</section>
    <section class="card"><div class="card-head"><h2>Phone calendar alerts</h2></div><p class="compact">Download the calendar file and import it on the device that should alert you. Check that alerts are enabled after import.</p>
    <div class="buttons gap"><button class="btn primary" data-action="export-calendar" ${enabled.length?'':'disabled'}>Download calendar (.ics)</button></div>
    <p class="note">Calendar events repeat on the weekdays listed, using your local clock time. Re-export after edits and replace the old calendar import. Browser logs don’t change imported events.</p>
    </section></div></div>`;
}

function populated(d) { return !!(d.type||d.checks.length||d.workout.length||Object.keys(d.meals).length||d.mobility.length||d.sleep.bed||d.sleep.wake); }
function renderHistory() {
  const dates=Object.keys(state.days).filter(id=>populated(day(id))).sort().reverse();
  const rows=dates.map(id=>{
    const d=day(id);
    const completion=d.checks.length;
    return `<tr><td><b>${esc(longDate.format(fromId(id)))}</b><br><span class="micro">${id} · ${DATA.types[typeFor(id)].name}</span></td><td>${completion} done</td><td>${countSets(d)} sets</td><td>${[d.mobilityDone?'Mobility done':'',d.sleep.bed||d.sleep.wake?'Sleep logged':'',Object.keys(d.meals).length?'Meals picked':''].filter(Boolean).join(' · ')||'—'}</td><td>${button('Open','open-history',id,'small')}</td></tr>`;
  }).join('');
  return `${head('History & backup','Review past dates, export your sets, or move a backup to another browser.','',false)}
  <div class="stack"><section class="card"><div class="card-head"><h2>Saved dates</h2></div>${rows?`<div class="table-wrap"><table class="history-table"><thead><tr><th>Date</th><th>Must-dos</th><th>Workout</th><th>Other logs</th><th><span aria-label="Open date"></span></th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p class="empty">Your dates appear here when you save a choice or log something.</p>'}</section>
  <section class="card"><div class="card-head"><h2>Your data</h2></div><p class="compact">This browser holds your entries. A JSON backup includes all routines; CSV opens your logged sets in a spreadsheet.</p><div class="buttons gap">
  ${button('Download backup','export-json')}${button('Export sets CSV','export-csv')}${button('Import backup','import-json')}
  <input id="backup-file" type="file" accept="application/json,.json" hidden></div></section></div>`;
}

function dialogButtons(primary,extra='') {
  return `<div class="buttons">${extra}${button('Cancel','close-dialog','','small')}<button class="btn primary" type="submit">${esc(primary)}</button></div>`;
}
function openDialog(title,content) {
  dialog.innerHTML=`<h2 id="dialog-title">${esc(title)}</h2><div class="stack">${content}</div>`;
  if(!dialog.open) dialog.showModal();
}
function textField(label,name,value='',hint='') {
  return `<label class="field-label">${esc(label)}<input type="text" class="input" name="${esc(name)}" value="${esc(value)}" ${hint?`placeholder="${esc(hint)}"`:''} required maxlength="90"></label>`;
}
function openHabit(id='') {
  const h=state.habits.find(x=>x.id===id);
  openDialog(h?'Edit a must-do':'Add a must-do',`<form data-form="habit" data-id="${h?.id??''}" class="stack">${textField('Must-do','name',h?.name,'Take a five-minute walk')}
    <label class="field-label">Show on<select class="input" name="scope">${[opt('all','Every day',h?.scope),...Object.entries(DATA.types).map(([t,v])=>opt(t,v.name+' days',h?.scope))].join('')}</select></label>
    ${dialogButtons('Save must-do',h?button('Remove','delete-habit',h.id,'small danger'):'')}</form>`);
}
function manageHabits() {
  openDialog('Manage your undeniables',`<div>${state.habits.map(h=>`<div class="list-row"><div><b>${esc(h.name)}</b><p class="micro">${h.scope==='all'?'Every day':DATA.types[h.scope].name+' days'}</p></div>
    ${button('Edit','habit-edit',h.id,'small')}</div>`).join('')||'<p class="empty">No must-dos added.</p>'}</div><div class="buttons">${button('Done','close-dialog')}${button('Add a must-do','habit-edit','','primary')}</div>`);
}
function openWeek() {
  openDialog('Weekly day types',`<p class="muted">Set the usual pattern. You can override any date on Today.</p><form data-form="week" class="stack"><div class="form-grid">
    ${dayNames.map((name,i)=>`<label class="field-label">${name}<select class="input" name="day${i}">${Object.entries(DATA.types).map(([t,v])=>opt(t,v.name,state.week[i])).join('')}</select></label>`).join('')}
    </div>${dialogButtons('Save pattern')}</form>`);
}
function openSettings() {
  openDialog('Workout settings',`<form data-form="workout-settings" class="stack">
  <label class="field-label">Weight unit<select class="input" name="unit">${opt('lb','Pounds (lb)',state.unit)}${opt('kg','Kilograms (kg)',state.unit)}</select></label>
  <div class="check-row"><label><input type="checkbox" name="upper" ${state.upper?'checked':''}><span>Show exercises that load the wrist</span></label></div>
  <p class="micro">Turn this on when wrist loading is safe for you. Previously logged weights retain their original units.</p>
  ${dialogButtons('Save settings')}</form>`);
}
function openCustom() {
  openDialog('New exercise',`<form data-form="custom" class="stack">${textField('Exercise name','name','','Split squat hold')}
  <label class="field-label">Muscle group<select class="input" name="group">${DATA.groups.map(g=>opt(g,g,groupFilter)).join('')}</select></label>
  <div class="check-row"><label><input type="checkbox" name="loaded"><span>This exercise loads the wrist or requires gripping</span></label></div>
  ${dialogButtons('Save exercise')}</form>`);
}
function openSet(id) {
  const [exId,setId]=id.split('/');
  const ex=day().workout.find(e=>e.id===exId), s=ex?.sets.find(s=>s.id===setId);
  if(!s) return;
  openDialog('Edit set',`<p class="muted">${esc(exercise(exId)?.name)}</p><form data-form="edit-set" data-id="${esc(id)}" class="stack">
  <div class="form-grid"><label class="field-label">Reps<input class="input" name="reps" type="number" min="1" max="250" step="1" required value="${s.reps}"></label>
  <label class="field-label">Weight (${s.unit})<input class="input" name="weight" type="number" min="0" max="2000" step="any" placeholder="Bodyweight" value="${s.weight??''}"></label></div>
  ${dialogButtons('Save set',button('Remove set','delete-set',id,'small danger'))}</form>`);
}
function openReminder(id='') {
  const saved=state.reminders.find(x=>x.id===id);
  const r=saved || defaultReminders.find(x=>x.id===id);
  openDialog(saved?'Edit reminder':'Add reminder',`<form data-form="reminder" data-id="${r?.id??''}" class="stack">${textField('What should it say?','name',r?.name,'Pack tomorrow’s snack')}
  ${timeField('Time','time',r?.time??state.sleepPlan.shutdown,true)}
  <div class="check-row"><label><input type="checkbox" name="on" ${r?.on!==false?'checked':''}><span>Enable reminder</span></label></div>
  <div><p class="field-label">Repeat on</p><div class="weekday-group">${dayNames.map((d,i)=>`<label><input type="checkbox" value="${i}" name="days" ${(r?.days??[0,1,2,3,4]).includes(i)?'checked':''}>${d}</label>`).join('')}</div></div>
  ${dialogButtons('Save reminder',saved?button('Remove','delete-reminder',r.id,'small danger'):'')}</form>`);
}
function addExercises(ids,target) {
  const valid=ids.filter(id=>{const e=exercise(id);return e&&(state.upper||!e.loaded);});
  if(!valid.length) return;
  const d=changeDay();
  let changed=0;
  for(const id of valid) {
    if(d.workout.some(e=>e.id===id)) continue;
    d.workout.push({id,target,sets:[]}); changed++;
  }
  saveAndRender(changed?`Added ${changed} ${changed===1?'exercise':'exercises'}.`:'These exercises are already on this date.');
}
function toggleItem(arr,item,checked) {
  return checked?[...new Set([...arr,item])]:arr.filter(v=>v!==item);
}
function confirmAction(title,description,action,id='') {
  openDialog(title,`<p class="muted">${esc(description)}</p><div class="buttons">${button('Cancel','close-dialog')}${button(title,action,id,'danger')}</div>`);
}

function download(name,text,type) {
  const url=URL.createObjectURL(new Blob([text],{type}));
  const a=document.createElement('a'); a.href=url; a.download=name; document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function csvCell(value) {
  let s=String(value??'');
  if(typeof value==='string' && /^[=+\-@\t\r]/.test(s)) s="'"+s;
  return '"'+s.replaceAll('"','""')+'"';
}
function exportSets() {
  const rows=[['Date','Day type','Muscle group','Exercise','Set','Reps','Weight','Unit']];
  for(const id of Object.keys(state.days).sort()){
    for(const e of day(id).workout){
      const ex=exercise(e.id);
      if(ex) e.sets.forEach((s,i)=>rows.push([id,DATA.types[typeFor(id)].name,ex.group,ex.name,i+1,s.reps,s.weight,s.weight===null?'bodyweight':s.unit]));
    }
  }
  download('routine-log-sets.csv','\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8');
}
function icsText(v) { return String(v).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;'); }
function foldLine(line) {
  const encoder=new TextEncoder();
  const parts=[]; let current='',size=0;
  for(const c of line) {
    const width=encoder.encode(c).length;
    if(size+width>75){parts.push(current); current=' '; size=1;}
    current+=c; size+=width;
  }
  parts.push(current);
  return parts.join('\r\n');
}
function isoStamp(d) { return d.toISOString().replace(/[-:]|\.\d{3}/g,''); }
function exportCalendar() {
  const now = new Date(), stamp=isoStamp(now);
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Routine Log//Recurring Reminders//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Routine Log'];
  for(const r of state.reminders.filter(r=>r.on)){
    const next=nextReminder(r,now);
    if(!next) continue;
    const start=dateId(next).replaceAll('-','')+'T'+r.time.replace(':','')+'00';
    lines.push('BEGIN:VEVENT',`UID:${r.id}@routine-log.local`,`DTSTAMP:${stamp}`,`DTSTART:${start}`,'DURATION:PT5M',
      `RRULE:FREQ=WEEKLY;BYDAY=${r.days.slice().sort((a,b)=>a-b).map(d=>dayCodes[d]).join(',')}`,
      `SUMMARY:${icsText(r.name)}`,'TRANSP:TRANSPARENT','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY',
      `DESCRIPTION:${icsText(r.name)}`,'END:VALARM','END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  download('routine-log-reminders.ics',lines.map(foldLine).join('\r\n')+'\r\n','text/calendar;charset=utf-8');
  announce('Calendar file downloaded. Import it on the device that should alert you.');
}

let pendingBackup=null;
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled) return;
  if(btn.dataset.view) { switchView(btn.dataset.view); return; }
  const action=btn.dataset.action, id=btn.dataset.id??'';
  switch(action){
    case 'close-dialog': pendingBackup=null; dialog.close(); break;
    case 'move-date': focusDate=plusDays(focusDate,Number(id)); render(); break;
    case 'pick-date': if(validDate(id)) {focusDate=id; render(); document.querySelector('.day[aria-pressed="true"]')?.focus({preventScroll:true});} break;
    case 'today-date': focusDate=todayId(); render(); break;
    case 'open-history': if(validDate(id)) {focusDate=id; switchView('today');} break;
    case 'reset-type': changeDay().type=null; saveAndRender('Weekly default restored.'); break;
    case 'week-editor': openWeek(); break;
    case 'habit-edit': openHabit(id); break;
    case 'habits': manageHabits(); break;
    case 'delete-habit': state.habits=state.habits.filter(h=>h.id!==id); dialog.close(); saveAndRender('Must-do removed from the recurring list.'); break;
    case 'workout-settings': openSettings(); break;
    case 'custom-exercise': openCustom(); break;
    case 'apply-template': {
      const t=DATA.templates[id]; if(t&&(!t.loaded||state.upper)) addExercises(t.ids,t.sets);
      break;
    }
    case 'remove-exercise': {
      const ex=day().workout.find(ex=>ex.id===id);
      if(!ex) break;
      if(ex.sets.length) confirmAction('Remove exercise',`Remove ${exercise(id)?.name} and its ${ex.sets.length} sets for this date?`,'confirm-remove-exercise',id);
      else { changeDay().workout=day().workout.filter(ex=>ex.id!==id); saveAndRender('Exercise removed.'); }
      break;
    }
    case 'confirm-remove-exercise': changeDay().workout=day().workout.filter(ex=>ex.id!==id); dialog.close(); saveAndRender('Exercise removed.'); break;
    case 'set-edit': openSet(id); break;
    case 'delete-set': {
      const [exId,setId]=id.split('/');
      const entry=day().workout.find(ex=>ex.id===exId);
      if(entry) entry.sets=entry.sets.filter(s=>s.id!==setId);
      dialog.close(); saveAndRender('Set removed.'); break;
    }
    case 'food-tab': if(mealSlots.includes(id)) {
      foodTab=id; render();
      document.querySelector('.filters [aria-pressed="true"]')?.focus({preventScroll:true});
    } break;
    case 'choose-meal': {
      const m=meal(id); if(m){changeDay().meals[m[1]]=id; saveAndRender('Meal saved.');} break;
    }
    case 'clear-meal': if(mealSlots.includes(id)) {delete changeDay().meals[id]; saveAndRender('Meal choice cleared.');} break;
    case 'mobility-preset': {
      const p=DATA.mobilityPresets[id]; if(p){const d=changeDay(); d.mobility=[...p.ids]; d.mobilityDone=false; saveAndRender('Mobility choices saved.');} break;
    }
    case 'finish-mobility': if(day().mobility.length){const d=changeDay(); d.mobilityDone=!d.mobilityDone; saveAndRender(d.mobilityDone?'Mobility marked done.':'Completion cleared.');} break;
    case 'sleep-preset': if(DATA.sleepPresets[id]){state.sleepPlan={...DATA.sleepPresets[id]}; saveAndRender('Sleep target saved.');} break;
    case 'clear-sleep': changeDay().sleep={bed:'',wake:''}; saveAndRender('Night cleared.'); break;
    case 'sleep-reminder': {
      let r=state.reminders.find(r=>r.id==='rem-bed');
      if(r){r.time=state.sleepPlan.shutdown; r.on=true;}
      else {r={id:'rem-bed',name:'Close schoolwork and start winding down',time:state.sleepPlan.shutdown,days:[0,1,2,3,6],on:true};state.reminders.push(r);}
      persist(); switchView('reminders'); if(!storageIssue) announce('Shutdown reminder saved. Download a new calendar file to update your phone.'); break;
    }
    case 'reminder-edit':
    case 'routine-reminder': openReminder(id); break;
    case 'delete-reminder': state.reminders=state.reminders.filter(r=>r.id!==id); dialog.close(); saveAndRender('Reminder removed. Update your calendar import if needed.'); break;
    case 'toggle-reminder': {
      const r=state.reminders.find(r=>r.id===id);
      if(r){r.on=!r.on; saveAndRender(r.on?'Reminder enabled.':'Reminder paused.');} break;
    }
    case 'export-calendar': exportCalendar(); break;
    case 'export-json': download('routine-log-backup.json',JSON.stringify(state,null,2),'application/json'); break;
    case 'export-csv': exportSets(); break;
    case 'import-json': document.querySelector('#backup-file').click(); break;
    case 'confirm-backup': if(pendingBackup) {
      state=pendingBackup; pendingBackup=null; groupFilter='All groups'; dialog.close(); saveAndRender('Backup restored.');
    } break;
  }
});

document.addEventListener('change',async e=>{
  const el=e.target;
  if(el.id==='date-picker'&&validDate(el.value)) {focusDate=el.value; render(); document.querySelector('#date-picker')?.focus({preventScroll:true}); return;}
  if(el.id==='day-type'&&safeType(el.value)) {changeDay().type=el.value; saveAndRender(); document.querySelector('#day-type')?.focus({preventScroll:true}); return;}
  if(el.id==='group-filter'&&['All groups',...DATA.groups].includes(el.value)) {groupFilter=el.value; render(); document.querySelector('#group-filter')?.focus({preventScroll:true}); return;}
  if(el.dataset.habit&&habitsFor().some(h=>h.id===el.dataset.habit)){
    const id=el.dataset.habit,d=changeDay(); d.checks=toggleItem(d.checks,id,el.checked); saveAndRender();
    document.querySelector(`[data-habit="${id}"]`)?.focus({preventScroll:true}); return;
  }
  if(el.dataset.move&&DATA.moves.some(m=>m[0]===el.dataset.move)){
    const id=el.dataset.move,d=changeDay(); d.mobility=toggleItem(d.mobility,id,el.checked); d.mobilityDone=false; saveAndRender();
    document.querySelector(`[data-move="${id}"]`)?.focus({preventScroll:true}); return;
  }
  if(el.id==='backup-file'&&el.files?.[0]){
    const f=el.files[0]; el.value='';
    try {
      if(f.size>15_000_000) throw new Error('Backup is too large.');
      pendingBackup=normalize(JSON.parse(await f.text()));
      confirmAction('Replace local data',`This backup contains ${Object.keys(pendingBackup.days).length} saved dates. Importing it replaces the existing logs and settings in this browser.`,'confirm-backup');
    } catch { pendingBackup=null; announce('Could not read this file as a Routine Log backup.'); }
  }
});

document.addEventListener('submit',e=>{
  const form=e.target.closest('form[data-form]');
  if(!form) return;
  e.preventDefault();
  const data=new FormData(form), kind=form.dataset.form, id=form.dataset.id??'';
  const name=clean(data.get('name'));
  let message='';
  switch(kind){
    case 'habit': {
      if(!name) return;
      const scope=data.get('scope');
      const h={id:id||newId(),name,scope:safeType(scope)?scope:'all'};
      const i=state.habits.findIndex(x=>x.id===id);
      if(i<0) state.habits.push(h); else state.habits[i]=h;
      message='Must-do saved.'; break;
    }
    case 'week':
      state.week=state.week.map((t,i)=>safeType(data.get('day'+i))?data.get('day'+i):t);
      message='Weekly pattern saved.'; break;
    case 'workout-settings':
      state.unit=data.get('unit')==='kg'?'kg':'lb'; state.upper=data.has('upper');
      message='Workout settings saved.'; break;
    case 'custom': {
      if(!name) return;
      if(catalog().some(ex=>ex.name.toLowerCase()===name.toLowerCase())) {announce('An exercise with that name already exists.');return;}
      const group=data.get('group');
      const custom={id:newId(),name,group:DATA.groups.includes(group)?group:customGroup,loaded:data.has('loaded')};
      state.custom.push(custom); groupFilter=custom.group;
      message='Exercise added to the library.'; break;
    }
    case 'pick-exercise': addExercises([data.get('exercise')],2); return;
    case 'add-set':
    case 'edit-set': {
      const [exId,setId]=id.split('/');
      const entry=day().workout.find(ex=>ex.id===exId);
      const previous=entry?.sets.find(s=>s.id===setId);
      const reps=Number(data.get('reps'));
      const weight=data.get('weight')===''?null:Number(data.get('weight'));
      if(!entry||!isRep(reps)||!isWeight(weight)||(kind==='edit-set'&&!previous)) return;
      const set={id:previous?.id||newId(),reps,weight,unit:previous?.unit||state.unit};
      if(previous) entry.sets[entry.sets.indexOf(previous)]=set;
      else entry.sets.push(set);
      message=previous?'Set updated.':'Set logged.'; break;
    }
    case 'sleep-target': {
      const shutdown=data.get('shutdown'),bed=data.get('bed'),wake=data.get('wake');
      if(![shutdown,bed,wake].every(validTime)||!bedWindow(bed,wake)) {announce('Enter different times for bedtime and wake-up.');return;}
      state.sleepPlan={shutdown,bed,wake};
      message='Sleep target saved.'; break;
    }
    case 'log-sleep': {
      const bed=timeOrBlank(data.get('bed')),wake=timeOrBlank(data.get('wake'));
      if(!bed&&!wake) {announce('Enter at least one time to log the night.');return;}
      if(bed&&bed===wake) {announce('Bedtime and wake-up need to differ.');return;}
      changeDay().sleep={bed,wake}; message='Night saved.'; break;
    }
    case 'reminder': {
      const time=data.get('time');
      const days=data.getAll('days').map(Number).filter(d=>Number.isInteger(d)&&d>=0&&d<7);
      if(!name||!validTime(time)||!days.length) {announce('Enter a name and select at least one weekday.');return;}
      const i=state.reminders.findIndex(r=>r.id===id);
      const r={id:id||newId(),name,time,days,on:data.has('on')};
      if(i<0) state.reminders.push(r); else state.reminders[i]=r;
      message='Reminder saved.'; break;
    }
    default: return;
  }
  if(dialog.open) dialog.close();
  saveAndRender(message);
  if(kind==='add-set') document.querySelector(`form[data-id="${id}"][data-form="add-set"] input[name="reps"]`)?.focus({preventScroll:true});
});

const notified = new Set();
function checkDue() {
  const now=new Date(), date=dateId(now);
  const minute=now.getHours()*60+now.getMinutes();
  const due=state.reminders.filter(r=>{
    const elapsed=minute-timeMinutes(r.time);
    return r.on&&r.days.includes(weekday(date))&&elapsed>=0&&elapsed<2&&!notified.has(r.id+date);
  });
  if(due.length) {
    due.forEach(r=>notified.add(r.id+date));
    announce(due.map(r=>r.name).join(' · '));
  }
}
dialog.addEventListener('cancel',()=>{pendingBackup=null;});
render();
checkDue();
setInterval(checkDue,30_000);