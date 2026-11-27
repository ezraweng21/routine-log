'use strict';
const skillPaths = {
  'push-up': {
    title: 'Strict push-up',
    type: 'Horizontal push',
    gear: 'Floor and wall',
    target: 'Lower and press your whole body as one piece.',
    source: ['Hybrid Calisthenics', 'https://www.hybridcalisthenics.com/pushups'],
    steps: [
      [
        'wallpush',
        'Start close to the wall. Step your feet farther back to make the press harder.',
        'Try 8 even reps with your chest approaching the wall and your hips in line.'
      ],
      [
        'knee-pushup',
        'Move to the floor. Start on your knees and bring your chest between your hands.',
        'Try 6 reps through the same depth, keeping a straight line from knees to shoulders.'
      ],
      [
        'pushup-lower',
        'Use the full push-up position for the descent. Return to the top on your knees.',
        'Try 3 descents lasting about 3 seconds each, with chest and hips arriving together.'
      ],
      [
        'pushup',
        'Press from the bottom without letting your hips sag. Reset between attempts.',
        'One smooth floor push-up through your comfortable range is the first milestone.'
      ]
    ]
  },
  'pull-up': {
    title: 'First pull-up',
    type: 'Vertical pull',
    gear: 'Pull-up bar',
    target: 'Pull from a still hang until your chin clears the bar, then lower smoothly.',
    source: ['GMB Fitness', 'https://gmb.io/pull-ups/'],
    steps: [
      [
        'active-hang',
        'Use a fixed bar with a safe way down. Keep a little tension around your shoulders. Leave some weight on your feet at first if they reach.',
        'Try a steady 10-second hold with a secure grip and comfortable shoulders.'
      ],
      [
        'scap-pull',
        'Keep your elbows straight. Draw the shoulders down to lift the body slightly, then release under control.',
        'Try 5 small, distinct reps without bending your elbows or swinging.'
      ],
      [
        'partial-pull',
        'From the same still start, bend your elbows. Pick a repeatable height and gradually pull higher.',
        'Look for 3 controlled pulls to the same height. Test a full rep when you can pull close to the bar.'
      ],
      [
        'pullup',
        'Use an overhand grip about shoulder-width. Pull your elbows down, clear the bar with your chin, and lower to the start.',
        'One rep from a still hang with a controlled return is the milestone.'
      ]
    ]
  },
  dip: {
    title: 'Parallel-bar dip',
    type: 'Vertical push',
    gear: 'Dip bars',
    target: 'Lower and press back to a steady support on parallel bars.',
    source: ['Hybrid Calisthenics', 'https://www.hybridcalisthenics.com/assisted-parallel-dips'],
    steps: [
      [
        'feet-support',
        'Start between stable bars low enough to mount from the ground. Keep your feet planted and press down.',
        'Try 15 seconds with long arms and relaxed breathing.'
      ],
      [
        'bar-support',
        'Press down and lift your feet briefly. Keep them close enough to land gently.',
        'Try a quiet 10-second hold without shrugging or rocking.'
      ],
      [
        'assisted-dip',
        'Keep your feet on the floor as you bend and straighten your arms. Take more weight through your hands as control improves. Use this step only if your feet reach.',
        'Try 5 repeatable reps using light foot assistance and a comfortable shoulder position.'
      ],
      [
        'bar-dip',
        'Begin at the top. Lower a short distance, press back up, then gradually explore a deeper comfortable range.',
        'One unsupported dip with the same controlled path down and up is the milestone.'
      ]
    ]
  },
  'l-sit': {
    title: 'L-sit',
    type: 'Straight-arm support',
    gear: 'Floor and dip bars',
    target: 'Support yourself on straight arms with both legs extended in front.',
    source: ['GMB Fitness', 'https://gmb.io/l-sit/'],
    steps: [
      [
        'seated-knee-lift',
        'Sit tall. Lift one foot at a time while keeping your chest up.',
        'Try 5 lifts on each side without rocking backward.'
      ],
      [
        'bar-support',
        'On stable dip bars, straighten your elbows and lift your feet just clear of the ground.',
        'Try a 10-second hold with your shoulders steady.'
      ],
      [
        'tuck-sit',
        'From support, draw both knees up. A short hold with high knees is a good starting point.',
        'Try an 8-second tuck with both feet clear and elbows straight.'
      ],
      [
        'single-l-sit',
        'Keep one leg tucked. Extend the other a little farther on each clean attempt, alternating sides.',
        'Try 5 seconds per side with the extended thigh near horizontal. Log each side as a set.'
      ],
      [
        'l-sit',
        'Start tucked, then open both knees gradually. End the hold while you can still lower under control.',
        'A 3-second hold with both legs straight near horizontal is a first milestone.'
      ]
    ]
  },
  'pistol-squat': {
    title: 'Pistol squat',
    type: 'Single-leg squat',
    gear: 'Bodyweight',
    target: 'Squat and stand on one leg with your free foot off the ground.',
    source: ['GMB Fitness', 'https://gmb.io/pistol/'],
    steps: [
      [
        'squat',
        'Stand with feet about hip-width. Lower slowly to a depth that lets both heels stay down.',
        'Try 8 even reps, pausing at the bottom without losing balance.'
      ],
      [
        'kickstand-squat',
        'Move one foot behind you onto its toes. Shift most of your weight onto the front foot.',
        'Try 6 reps per side with the back toes giving only light assistance.'
      ],
      [
        'heel-pistol',
        'Put the assisting heel on the floor in front. Keep most of the load on the bent leg as you explore depth.',
        'Try 4 reps on each side, using the front heel less as balance improves.'
      ],
      [
        'partial-pistol',
        'Lift the free foot. Squat down only as far as you can reverse smoothly, then increase depth a little at a time.',
        'Try 3 unsupported reps per side at the same depth with your planted heel down.'
      ],
      [
        'pistol',
        'Reach the free leg forward. Sit into a comfortable deep squat and stand back up on the same leg.',
        'One smooth rep per side, with the free foot off the ground throughout, is the milestone.'
      ]
    ]
  },
  'leg-raise': {
    title: 'Hanging leg raise',
    type: 'Hanging core',
    gear: 'Floor and pull-up bar',
    target: 'Raise both legs toward hip height while keeping the bar and your body still.',
    source: ['Hybrid Calisthenics', 'https://www.hybridcalisthenics.com/legraises'],
    steps: [
      [
        'crunch',
        'On your back, keep knees bent and curl your pelvis just enough to lift your hips. Lower slowly.',
        'Try 8 controlled curls without throwing your legs overhead.'
      ],
      [
        'active-hang',
        'Use a secure bar with safe clearance. Get comfortable holding your weight before adding leg movement.',
        'Try a still 10-second hold with a comfortable grip.'
      ],
      [
        'hang-knee',
        'Bend your knees as you lift them toward your torso. Pause after each lowering to settle.',
        'Try 5 raises from a still start without kicking.'
      ],
      [
        'bent-leg-raise',
        'Open the angle of your knees a little. Lift the thighs toward hip height and control the return.',
        'Try 4 reps with the same knee angle and no backswing.'
      ],
      [
        'hang-leg',
        'Gradually straighten both knees. Lift both legs forward toward hip height and lower slowly.',
        'One controlled raise to about hip height, followed by a still hang, is the milestone.'
      ]
    ]
  }
};
function normalizeSkills(raw) {
  const out = {};
  if (!isObject(raw)) return out;
  for (const [key, path] of Object.entries(skillPaths)) {
    const item = raw[key];
    if (!isObject(item)) continue;
    const ids = path.steps.map(([id]) => id);
    const focus = ids.includes(item.focus) ? item.focus : '';
    const achieved = ids.filter((id) => list(item.achieved).includes(id));
    if (focus || achieved.length) out[key] = { focus, achieved };
  }
  return out;
}
function skillEntry(key, id) {
  return Object.hasOwn(skillPaths, key) && skillPaths[key].steps.some(([ref]) => ref === id);
}
function changeSkill(key, id, action) {
  if (!skillEntry(key, id)) return;
  const mark = (state.skills[key] ??= { focus: '', achieved: [] });
  if (action === 'skill-focus') mark.focus = mark.focus === id ? '' : id;
  else mark.achieved = toggleItem(mark.achieved, id, !mark.achieved.includes(id));
  if (!mark.focus && !mark.achieved.length) delete state.skills[key];
  saveAndRender();
  document.querySelector(`[data-action="${action}"][data-id="${key}/${id}"]`)?.focus({ preventScroll: true });
}
function skillLog(id) {
  for (const date of Object.keys(state.days).sort().reverse()) {
    const sets = state.days[date].workout.find((e) => e.id === id)?.sets;
    if (sets?.length)
      return `Last logged ${checkInDateLabel(date)} · ${sets.map((s) => s[setMetric(id)]).join(' / ')} ${setMetric(id)}.`;
  }
  return '';
}
function skillButton(label, action, key, id, pressed) {
  return `<button type="button" class="btn small" data-action="${action}" data-id="${key}/${id}" aria-pressed="${pressed}">${esc(label)}</button>`;
}
function renderSkills(key) {
  const path = Object.hasOwn(skillPaths, key) ? skillPaths[key] : null;
  const base = '#library/strength/calisthenics';
  if (!path)
    return `<a class="back" href="#library/strength">← Strength</a>${pageTitle('Calisthenics', 'Choose a move to learn. Each path shows the equipment, a starting drill and what a controlled rep or hold looks like.')}${splitNavigation()}<div class="skills-grid">${Object.entries(
      skillPaths
    )
      .map(([slug, p]) => {
        const goal = p.steps.at(-1)[0],
          w = muscleWork[goal],
          mark = state.skills[slug];
        return `<a class="skill-card" href="${base}/${slug}"><div class="skill-art">${movementArt[goal] ? `<img alt="" src="assets/exercises/${movementArt[goal]}-tension.png">` : mapImage(w.primary, w.secondary, goal)}</div><div><small>${p.type} · ${p.steps.length} steps</small><h2>${p.title}</h2><p>${p.target}</p><span>${p.gear}</span>${mark ? `<p class="skill-status">${mark.focus ? `Practicing ${esc(exercise(mark.focus).name)} · ` : ''}${mark.achieved.length}/${p.steps.length} achieved</p>` : ''}</div></a>`;
      })
      .join('')}</div>`;
  const mark = state.skills[key] || { focus: '', achieved: [] };
  return `<a class="back" href="${base}">← All calisthenics paths</a>${pageTitle(path.title, path.target)}${splitNavigation()}<div class="skill-intro"><div><b>${path.gear}</b><p>Start at a step you can control. Practice it while fresh and rest until your next attempt feels steady. Try the next step when the current one feels repeatable across sessions. The checks below are examples you can adapt.</p><p>Skip painful drills. If wrist pain persists when bearing weight, get it checked before returning to presses or holds.</p></div><a href="${path.source[1]}" target="_blank" rel="noopener">${path.source[0]} technique guide ↗</a></div>
 <div class="skill-progress"><span>${mark.achieved.length} of ${path.steps.length} steps achieved</span>${mark.focus ? `<b>Practicing ${esc(exercise(mark.focus).name)}</b>` : ''}</div>
 <ol class="skill-steps">${path.steps
   .map(([id, how, check], i) => {
     const current = mark.focus === id,
       achieved = mark.achieved.includes(id),
       recent = skillLog(id);
     return `<li class="skill-step" ${current ? 'data-current="true"' : ''}><span class="step-num" aria-hidden="true">${i + 1}</span><div><h2>${esc(exercise(id).name)}</h2><p>${esc(how)}</p><p class="readiness"><b>Form check</b> ${esc(check)}</p>${recent ? `<p class="note">${esc(recent)}</p>` : ''}<div class="buttons">${button('Log practice', 'skill-practice', `${key}/${id}`)}${skillButton(current ? 'Current focus' : 'Set as focus', 'skill-focus', key, id, current)}${skillButton(achieved ? 'Achieved ✓' : 'Mark achieved', 'skill-achieve', key, id, achieved)}</div></div></li>`;
   })
   .join('')}</ol>`;
}
