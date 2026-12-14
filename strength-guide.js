'use strict';
const splitStudy = 'https://pubmed.ncbi.nlm.nih.gov/38595233/';
const trainingGuide =
  'https://publications.aap.org/pediatrics/article/145/6/e20201011/76942/Resistance-Training-for-Children-and-Adolescents';
const regionNames = {
  chest: 'Chest',
  back: 'Back & lats',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  quads: 'Quads',
  glutes: 'Glutes',
  hamstrings: 'Hamstrings',
  calves: 'Calves',
  core: 'Core'
};
const regionShapes = {
  chest: 'chest',
  back: 'upper-back trapezius',
  shoulders: 'front-deltoids back-deltoids',
  biceps: 'biceps',
  triceps: 'triceps',
  quads: 'quadriceps',
  glutes: 'gluteal',
  hamstrings: 'hamstring',
  calves: 'calves left-soleus right-soleus',
  core: 'abs obliques lower-back'
};
const muscleWork = {};
function mapWork(ids, primary, secondary = '') {
  for (const id of ids.split(' '))
    muscleWork[id] = { primary: primary.split(' '), secondary: secondary ? secondary.split(' ') : [] };
}
mapWork('chair squat split step goblet reverse-lunge side-lunge legpress', 'quads glutes');
mapWork('bridge march hipthrust', 'glutes', 'hamstrings core');
mapWork('hinge dbhinge bb-rdl', 'hamstrings glutes', 'core');
mapWork('calf seatedcalf singlecalf bentcalf calf-machine', 'calves');
mapWork('deadbug slides crunch bandpress cable-crunch', 'core');
mapWork('birddog', 'core', 'glutes');
mapWork('clam', 'glutes');
mapWork('legcurl', 'hamstrings');
mapWork('leg-extension', 'quads');
mapWork('floorpress wallpush incpush pushup db-bench bb-bench machine-press', 'chest', 'triceps shoulders');
mapWork('row tworow cable-row bandrow', 'back', 'biceps shoulders');
mapWork('latpull pullup', 'back', 'biceps');
mapWork('raise', 'shoulders');
mapWork('dbpress', 'shoulders', 'triceps');
mapWork('rearfly bandpull', 'shoulders', 'back');
mapWork('triceps', 'triceps');
mapWork('dbcurl hammer-curl', 'biceps');
for (const [id, name, group, gear, cue] of [
  [
    'db-bench',
    'Dumbbell bench press',
    'Chest & triceps',
    'Dumbbells & bench',
    'Start with feet planted and a dumbbell at either side of your chest. Press up smoothly, then lower with control.'
  ],
  [
    'bb-bench',
    'Barbell bench press',
    'Chest & triceps',
    'Barbell & bench',
    'Use a stable bench, a spotter and appropriate safeties. Keep feet planted and lower the bar under control before pressing.'
  ],
  [
    'machine-press',
    'Machine chest press',
    'Chest & triceps',
    'Machine',
    'Adjust the seat so the handles meet around mid-chest. Keep your back supported as you press forward.'
  ],
  [
    'bb-rdl',
    'Barbell Romanian deadlift',
    'Glutes & hamstrings',
    'Barbell',
    'Keep the bar close. Soften your knees, push your hips back, then stand as the hamstrings reach a comfortable stretch.'
  ],
  [
    'calf-machine',
    'Seated machine calf raise',
    'Calves',
    'Machine',
    'Adjust the thigh pad, plant the balls of your feet on the platform and raise and lower your heels smoothly.'
  ],
  [
    'leg-extension',
    'Machine leg extension',
    'Legs',
    'Machine',
    'Align the knee with the machine pivot and adjust the roller above your ankle. Straighten your knees and control the return.'
  ],
  [
    'hammer-curl',
    'Dumbbell hammer curl',
    'Back & biceps',
    'Dumbbells',
    'With palms facing each other, lift the weights by bending your elbows. Keep your upper arms steady.'
  ],
  [
    'cable-crunch',
    'Seated cable crunch',
    'Core',
    'Cable',
    'Sit with the cable secured above you. Hold the rope near your shoulders and bring your ribs toward your pelvis, then return slowly.'
  ]
]) {
  DATA.exercises.push([id, name, group, '', cue]);
  equipment[id] = gear;
}
const movementArt = {
  raise: '0018',
  'cable-row': '0025',
  'bb-bench': '0042',
  'db-bench': '0055',
  'machine-press': '0066',
  pushup: '0077',
  pullup: '0087',
  bridge: '0109',
  'bb-rdl': '0118',
  legcurl: '0119',
  legpress: '0127',
  'leg-extension': '0142',
  dbcurl: '0224',
  'hammer-curl': '0227',
  'calf-machine': '0279',
  crunch: '0287',
  'cable-crunch': '0288'
};
const splitPlans = {
  'full-body': {
    name: 'Full-body A/B',
    cover: 'legpress',
    tag: 'Whole body each visit',
    desc: 'Alternate two sessions that each include leg work, a press, a pull and core. This is the easiest starting point when attendance varies.',
    fit: 'For a beginner who can lift two or three times a week, alternate A and B on nonconsecutive days. With three visits, A/B/A becomes B/A/B the next week.',
    days: [
      ['Full body A', ['goblet', 'db-bench', 'cable-row', 'dbhinge', 'calf', 'deadbug']],
      ['Full body B', ['legpress', 'floorpress', 'latpull', 'legcurl', 'raise', 'birddog']]
    ]
  },
  'upper-lower': {
    name: 'Upper / lower',
    cover: 'cable-row',
    tag: 'Two-session rotation',
    desc: 'Put presses and pulls together, then give squats, hinges, calves and core their own session.',
    fit: 'Useful if you like more time with each body region. Four visits can cover both halves twice. With fewer visits, continue with the other half next time.',
    days: [
      ['Upper body', ['db-bench', 'latpull', 'cable-row', 'raise', 'dbcurl', 'triceps']],
      ['Lower body & core', ['legpress', 'bb-rdl', 'legcurl', 'calf-machine', 'deadbug']]
    ]
  },
  ppl: {
    name: 'Push / pull / legs',
    cover: 'pullup',
    tag: 'Three-session rotation',
    desc: 'Push groups chest, shoulders and triceps. Pull groups back, rear shoulders and biceps. Legs includes calves and core.',
    fit: 'Choose this if you enjoy organizing training by movement. One complete rotation takes three visits. Pick up where you left off if you miss one.',
    days: [
      ['Push', ['db-bench', 'dbpress', 'raise', 'triceps']],
      ['Pull', ['latpull', 'cable-row', 'rearfly', 'hammer-curl']],
      ['Legs & core', ['goblet', 'bb-rdl', 'legcurl', 'calf-machine', 'birddog']]
    ]
  },
  arnold: {
    name: 'Arnold split',
    cover: 'dbcurl',
    tag: 'Three-session rotation',
    desc: 'Pair chest with back, shoulders with arms, and legs with core. Presses and pulls also work your arms during the chest-and-back session.',
    fit: 'Choose this layout if you enjoy a dedicated shoulder-and-arm session. Chest and back work best here when you include both a row and a vertical pull.',
    days: [
      ['Chest & back', ['db-bench', 'cable-row', 'latpull', 'incpush']],
      ['Shoulders & arms', ['dbpress', 'raise', 'rearfly', 'dbcurl', 'triceps']],
      ['Legs & core', ['legpress', 'bb-rdl', 'legcurl', 'calf-machine', 'deadbug']]
    ]
  }
};
const everCredit =
  '<a href="https://github.com/everkinetic/data" target="_blank" rel="noopener">Greg Priday / Everkinetic</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>';
function mapImage(primary, secondary = [], id = '') {
  const zones = { ...regionShapes };
  if (
    [
      'floorpress',
      'wallpush',
      'incpush',
      'pushup',
      'db-bench',
      'bb-bench',
      'machine-press',
      'dbpress'
    ].includes(id)
  )
    zones.shoulders = 'front-deltoids';
  if (['rearfly', 'bandpull', 'row', 'tworow', 'cable-row', 'bandrow'].includes(id))
    zones.shoulders = 'back-deltoids';
  if (['deadbug', 'slides', 'crunch', 'bandpress', 'cable-crunch'].includes(id)) zones.core = 'abs obliques';
  if (['bb-rdl', 'hinge', 'dbhinge'].includes(id)) zones.core = 'lower-back abs obliques';
  const focus = new Set(primary.flatMap((k) => zones[k].split(' '))),
    helpers = new Set(secondary.flatMap((k) => zones[k].split(' ')));
  return `<svg viewBox="0 0 2080 2000" class="muscle-map" aria-hidden="true">${bodyGeometry
    .map(
      (side, i) =>
        `<g transform="translate(${i * 1080} 0)">${Object.entries(side)
          .map(([name, points]) =>
            points
              .map(
                (coords) =>
                  `<polygon class="${focus.has(name) ? 'focus' : helpers.has(name) ? 'assist' : 'quiet'}" points="${coords}"/>`
              )
              .join('')
          )
          .join('')}</g>`
    )
    .join('')}</svg>`;
}
function regionText(keys) {
  return keys.map((k) => regionNames[k]).join(', ');
}
function figureFor(id) {
  const w = muscleWork[id];
  if (!w) return '';
  const drawing = movementArt[id];
  return `<div class="lift-figure"><div class="anatomy">${mapImage(w.primary, w.secondary, id)}<div><p><b>Primary</b> ${esc(regionText(w.primary))}</p>${w.secondary.length ? `<p><b>Supporting</b> ${esc(regionText(w.secondary))}</p>` : ''}</div></div>
 ${drawing ? `<figure class="positions"><div>${['relaxation', 'tension'].map((pos, i) => `<img src="assets/exercises/${drawing}-${pos}.png" alt="${esc(exercise(id).name)}, position ${i + 1}">`).join('')}</div><figcaption>Movement illustration · ${everCredit}</figcaption></figure>` : ''}</div>`;
}
function tally(items) {
  const scores = Object.fromEntries(Object.keys(regionNames).map((k) => [k, [0, 0]]));
  for (const [id, count] of items) {
    const w = muscleWork[id];
    if (!w) continue;
    for (const k of w.primary) scores[k][0] += count;
    for (const k of w.secondary) scores[k][1] += count;
  }
  return scores;
}
function recentCoverage() {
  const start = plusDays(focusDate, -6),
    items = [];
  for (const date of Object.keys(state.days))
    if (date >= start && date <= focusDate) {
      for (const ex of day(date).workout) if (ex.sets.length) items.push([ex.id, ex.sets.length]);
    }
  const scores = tally(items),
    unmapped = items.filter(([id]) => !muscleWork[id]).reduce((n, [, count]) => n + count, 0);
  return frame(
    'Muscle coverage',
    `<p class="note">Logged sets over the seven days ending ${esc(checkInDateLabel(focusDate))}. A compound set can involve several groups. Supporting sets are shown separately.</p><div class="coverage-counts">${Object.entries(
      scores
    )
      .map(([k, [p, s]]) => `<div><b>${regionNames[k]}</b><span>${p} primary · ${s} supporting</span></div>`)
      .join(
        ''
      )}</div>${unmapped ? `<p class="note">${unmapped} sets from custom exercises have no muscle mapping.</p>` : ''}`
  );
}
function splitNavigation() {
  return `<nav class="tabs" aria-label="Strength sections"><a href="#library/strength" ${collection !== 'exercises' && collection !== 'calisthenics' ? 'aria-current="page"' : ''}>Training splits</a><a href="#library/strength/calisthenics" ${collection === 'calisthenics' ? 'aria-current="page"' : ''}>Calisthenics</a><a href="#library/strength/exercises" ${collection === 'exercises' ? 'aria-current="page"' : ''}>Exercise library</a><a href="exercise-picker/">Home exercise picker ↗</a></nav>`;
}
function splitIndex() {
  return `<div class="editor-note"><h2>Which split should I use?</h2><p>For two or three lifting days, start with full-body A/B. Each visit covers both halves of the body, so a missed visit still leaves you with a balanced session. In studies of adults, splits and full-body training produced similar gains when total training volume was matched. <a href="${splitStudy}" target="_blank" rel="noopener">Read the research ↗</a></p></div>
 <div class="split-grid">${Object.entries(splitPlans)
   .map(
     ([id, p]) =>
       `<article class="split-tile"><div class="split-art"><img alt="" src="assets/exercises/${movementArt[p.cover]}-tension.png"></div><div><small>${p.tag}</small><h2><a class="split-name" href="#library/strength/${id}">${p.name}</a></h2><p>${p.desc}</p>${settingPicker(id, null)}</div></article>`
   )
   .join('')}</div><p class="credit">Exercise illustrations · ${everCredit}</p>`;
}
function splitDetail(key, place) {
  const p = splitPlans[key],
    sessions = p.days.map((_, i) => splitSession(key, place, i)),
    scores = tally(sessions.flatMap((session) => session.ids.map((id) => [id, 1])));
  return `${settingPicker(key, place)}<p class="gear-note">${place === 'home' ? 'Home kit · Bodyweight, pull-up bar, dip bars, 15 lb dumbbells and an adjustable straight barbell.' : 'Gym kit · Dumbbells, benches, cables and machines.'}</p>
 <div class="session-grid">${sessions
   .map(({ title, slots }, i) => {
     const ref = `${key}/${place}/${i}`;
     return `<section class="session-page"><h2>${esc(title)}</h2><ol>${slots.map(({ id, options, slotKey }) => `<li><div class="movement-line"><button data-action="entry" data-id="${id}">${esc(exercise(id).name)}</button>${options.length > 1 ? `<button class="swap-link" data-action="split-swap" data-id="${slotKey}" aria-label="Swap ${esc(exercise(id).name)}">Swap</button>` : ''}</div><small>${esc(equipment[id] || 'Bodyweight')} · ${esc(regionText(muscleWork[id].primary))}</small></li>`).join('')}</ol><div class="buttons">${button('Use this workout', 'use-split', ref, 'primary')}${button('Customize routine', 'draft-split', ref)}</div></section>`;
   })
   .join('')}</div>
 <h2 class="session-advice">How to train this split</h2><p class="split-intro">${p.fit}</p><p class="note">Start light enough to control each rep. When you reach the top of your chosen range with steady form, add a small amount of weight or choose a harder variation. A starting range for youth is 1–2 sets of 8–12 controlled reps with qualified feedback on technique. For bodyweight moves you are learning, use an easier variation or begin with fewer smooth reps. Stop a movement that causes pain. <a href="${trainingGuide}" target="_blank" rel="noopener">AAP training guide ↗</a></p>
 ${frame(
   'Coverage across this rotation',
   `<div class="split-coverage">${mapImage(
     Object.keys(scores).filter((k) => scores[k][0]),
     Object.keys(scores).filter((k) => !scores[k][0] && scores[k][1])
   )}<div>${Object.entries(scores)
     .map(
       ([k, [n, s]]) =>
         `<p><b>${regionNames[k]}</b> ${n ? 'Primary work' : s ? 'Supporting work' : 'No mapped exercise'}</p>`
     )
     .join(
       ''
     )}</div></div><p class="note">Coverage describes the example sessions. See the workout log for sets you actually record.</p><a href="#log/strength">Open workout log →</a>`
 )}`;
}
