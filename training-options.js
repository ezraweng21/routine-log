'use strict';
const trainingPlaces = { gym: 'Gym', home: 'Home' };
const timedDrills = new Set();
function registerMovement(id, name, group, gear, primary, secondary, cue, timed = false) {
  DATA.exercises.push([id, name, group, '', cue]);
  equipment[id] = gear;
  mapWork(id, primary, secondary);
  if (timed) timedDrills.add(id);
}
registerMovement(
  'standing-db-press',
  'Standing dumbbell shoulder press',
  'Shoulders',
  'Dumbbells',
  'shoulders',
  'triceps',
  'Stand tall with the dumbbells by your shoulders. Press upward without leaning back. Use one arm at a time if that helps you maintain position.'
);
registerMovement(
  'wall-slide',
  'Standing wall slide',
  'Shoulders',
  'Wall',
  'shoulders',
  '',
  'Stand facing a wall with forearms lightly touching it. Slide your hands upward within a comfortable range, then lower slowly. Use this unloaded drill to practice the overhead motion if the dumbbells are too heavy.'
);
registerMovement(
  'bb-row',
  'Bent-over barbell row',
  'Back & biceps',
  'Barbell',
  'back',
  'biceps shoulders',
  'Stand over a bar you can lift comfortably from the floor. Hinge at the hips, hold your trunk still, draw the bar toward your lower ribs and lower smoothly.'
);
registerMovement(
  'ham-walkout',
  'Bridge heel walkout',
  'Glutes & hamstrings',
  'Bodyweight',
  'hamstrings glutes',
  'core',
  'Start in a low glute bridge. Take small steps away on your heels, then walk back. One trip out and back is a rep. Shorten the steps if your hips drop.'
);
registerMovement(
  'floor-w',
  'Prone W raise',
  'Shoulders',
  'Bodyweight',
  'shoulders back',
  '',
  'Lie face down with your elbows bent in a W. Keeping your neck relaxed, lift the hands and elbows a little from the floor, pause and lower.'
);
registerMovement(
  'knee-pushup',
  'Kneeling push-up',
  'Chest & triceps',
  'Bodyweight',
  'chest',
  'triceps shoulders',
  'From your knees, make a straight line from knees to head. Lower your chest with your elbows angled back, then press up without folding at the hips.'
);
registerMovement(
  'pushup-lower',
  'Slow push-up lowering',
  'Chest & triceps',
  'Bodyweight',
  'chest',
  'triceps shoulders',
  'Start at the top of a floor push-up. Lower your chest as one unit, set your knees down to return to the top, then reset. Each controlled descent counts as one rep.'
);
registerMovement(
  'active-hang',
  'Active bar hang',
  'Back & biceps',
  'Pull-up bar',
  'back',
  'shoulders',
  'Use a securely mounted bar you can safely grasp and leave. Hang with straight elbows, gently engage the shoulders and keep the body still. Start with weight on your feet if the setup allows.',
  true
);
registerMovement(
  'scap-pull',
  'Scapular pull-up',
  'Back & biceps',
  'Pull-up bar',
  'back',
  '',
  'From a controlled hang, keep elbows straight and draw your shoulders down to lift the body slightly. Ease back to the start without swinging.'
);
registerMovement(
  'partial-pull',
  'Partial pull-up',
  'Back & biceps',
  'Pull-up bar',
  'back',
  'biceps',
  'From a steady hang, bend your elbows and pull as high as you can control. Lower fully and settle between reps. Increase the height as your strength allows.'
);
registerMovement(
  'feet-support',
  'Feet-assisted bar support',
  'Chest & triceps',
  'Dip bars',
  'triceps',
  'shoulders core',
  'Stand between secure parallel bars you can mount from the floor. Press down through straight arms with both feet still taking weight. Keep shoulders away from your ears.',
  true
);
registerMovement(
  'bar-support',
  'Parallel-bar support hold',
  'Chest & triceps',
  'Dip bars',
  'triceps shoulders',
  'core',
  'From a supported stand between stable parallel bars, press down and briefly lift both feet clear. Hold your torso still, then set your feet down gently.',
  true
);
registerMovement(
  'assisted-dip',
  'Feet-assisted parallel-bar dip',
  'Chest & triceps',
  'Dip bars',
  'chest triceps',
  'shoulders',
  'Use stable bars positioned so your feet can stay on the floor. Bend the elbows in a comfortable range and press up, letting the legs take as much weight as needed.'
);
registerMovement(
  'bar-dip',
  'Parallel-bar dip',
  'Chest & triceps',
  'Dip bars',
  'chest triceps',
  'shoulders',
  'Start in a steady top support. Bend your elbows to a comfortable, controlled depth and press steadily back to straight arms. Keep your shoulders from rolling forward.'
);
registerMovement(
  'seated-knee-lift',
  'Seated compression lift',
  'Core',
  'Bodyweight',
  'core',
  'quads',
  'Sit upright on the floor with bent knees, hands beside your hips. Draw one knee toward your chest and briefly lift that foot. Alternate sides without leaning far back.'
);
registerMovement(
  'tuck-sit',
  'Tuck support hold',
  'Core',
  'Dip bars',
  'core',
  'triceps shoulders',
  'On stable dip bars, press down through straight arms. Bring both knees up toward the chest, keeping the feet clear and the shoulders steady.',
  true
);
registerMovement(
  'single-l-sit',
  'One-leg L-sit',
  'Core',
  'Dip bars',
  'core quads',
  'triceps shoulders',
  'Start from a tuck support. Keep one knee tucked and gradually straighten the other leg in front of you. Hold, return to the tuck and switch sides.',
  true
);
registerMovement(
  'l-sit',
  'L-sit',
  'Core',
  'Dip bars',
  'core quads',
  'triceps shoulders',
  'From a stable tuck support, extend both legs forward toward horizontal. Keep elbows straight and shoulders down. Lower the feet as soon as the position breaks.',
  true
);
registerMovement(
  'kickstand-squat',
  'Kickstand squat',
  'Legs',
  'Bodyweight',
  'quads glutes',
  '',
  'Place the toes of one foot a little behind the other heel. Put most of your weight on the front foot. Squat and stand while the back toes provide just enough help for balance.'
);
registerMovement(
  'partial-pistol',
  'Partial pistol squat',
  'Legs',
  'Bodyweight',
  'quads glutes',
  'core',
  'Balance on one foot with your free leg in front. Bend the standing leg a short distance and stand again. Begin shallow and deepen the movement only while the heel stays down.'
);
registerMovement(
  'heel-pistol',
  'Heel-assisted pistol squat',
  'Legs',
  'Bodyweight',
  'quads glutes',
  '',
  'Extend the free leg forward and let its heel rest lightly on the floor. Squat to a depth you can own and rise with most of the work on the bent leg.'
);
registerMovement(
  'pistol',
  'Pistol squat',
  'Legs',
  'Bodyweight',
  'quads glutes',
  'core',
  'Balance on one leg, other leg forward. Lower to a comfortable single-leg squat with the standing heel down and stand without bouncing or pushing off the floor.'
);
registerMovement(
  'hang-knee',
  'Hanging knee raise',
  'Core',
  'Pull-up bar',
  'core',
  '',
  'Use a secure bar with comfortable foot clearance. From a still hang, bend your knees toward your torso, gently curl your pelvis, then lower until you are still again.'
);
registerMovement(
  'bent-leg-raise',
  'Hanging bent-leg raise',
  'Core',
  'Pull-up bar',
  'core',
  'quads',
  'Hang with a slight bend in your knees. Lift your thighs toward horizontal without swinging. Lower slowly and let the body settle.'
);
registerMovement(
  'hang-leg',
  'Hanging straight-leg raise',
  'Core',
  'Pull-up bar',
  'core quads',
  '',
  'From a still hang, bring both legs forward toward hip height with knees straight or softly unlocked. Pause, lower under control and reset.'
);
// Each home day follows the matching gym day's role in the rotation.
const homeSessions = {
  'full-body': [
    ['goblet', 'floorpress', 'tworow', 'bb-rdl', 'calf', 'deadbug'],
    ['split', 'pushup', 'partial-pull', 'ham-walkout', 'floor-w', 'crunch']
  ],
  'upper-lower': [
    ['floorpress', 'partial-pull', 'bb-row', 'standing-db-press', 'dbcurl', 'assisted-dip'],
    ['goblet', 'bb-rdl', 'reverse-lunge', 'ham-walkout', 'singlecalf', 'deadbug']
  ],
  ppl: [
    ['pushup', 'standing-db-press', 'assisted-dip'],
    ['partial-pull', 'bb-row', 'floor-w', 'hammer-curl'],
    ['split', 'bb-rdl', 'ham-walkout', 'singlecalf', 'crunch']
  ],
  arnold: [
    ['floorpress', 'bb-row', 'partial-pull', 'pushup'],
    ['standing-db-press', 'floor-w', 'dbcurl', 'assisted-dip'],
    ['goblet', 'bb-rdl', 'reverse-lunge', 'ham-walkout', 'singlecalf', 'deadbug']
  ]
};
const homeSwaps = {
  goblet: ['squat', 'split'],
  split: ['reverse-lunge', 'squat'],
  'reverse-lunge': ['split', 'squat'],
  floorpress: ['pushup', 'knee-pushup', 'wallpush'],
  pushup: ['knee-pushup', 'wallpush', 'floorpress'],
  tworow: ['bb-row'],
  'bb-row': ['tworow'],
  'bb-rdl': ['dbhinge', 'hinge'],
  'partial-pull': ['pullup', 'scap-pull', 'tworow'],
  'assisted-dip': ['bar-dip', 'knee-pushup', 'wallpush'],
  'standing-db-press': ['wall-slide'],
  'floor-w': ['rearfly'],
  dbcurl: ['hammer-curl'],
  'hammer-curl': ['dbcurl'],
  'ham-walkout': ['bridge'],
  singlecalf: ['calf'],
  deadbug: ['crunch'],
  crunch: ['deadbug']
};
function splitSession(key, place, dayIndex, choices = state.splitChoices) {
  if (
    !Object.hasOwn(splitPlans, key) ||
    !Object.hasOwn(trainingPlaces, place) ||
    !/^\d+$/.test(String(dayIndex))
  )
    return null;
  const day = splitPlans[key].days[Number(dayIndex)];
  if (!day) return null;
  const bases = place === 'home' ? homeSessions[key][Number(dayIndex)] : day[1];
  const slots = bases.map((base, i) => {
    const slotKey = `${key}/${place}/${dayIndex}/${i}`;
    const options = [base, ...(place === 'home' ? homeSwaps[base] || [] : [])];
    const id = options.includes(choices[slotKey]) ? choices[slotKey] : base;
    return { id, base, options, slotKey };
  });
  return { title: day[0], slots, ids: slots.map((slot) => slot.id) };
}
function normalizeSplitChoices(raw) {
  const valid = {};
  if (!isObject(raw)) return valid;
  for (const key of Object.keys(splitPlans)) {
    homeSessions[key].forEach((_, day) => {
      for (const slot of splitSession(key, 'home', day, {}).slots) {
        const id = raw[slot.slotKey];
        if (id !== slot.base && slot.options.includes(id)) valid[slot.slotKey] = id;
      }
      const session = splitSession(key, 'home', day, valid);
      if (new Set(session.ids).size !== session.ids.length)
        for (const slot of session.slots) delete valid[slot.slotKey];
    });
  }
  return valid;
}
function settingPicker(key, place) {
  return `<nav class="place-picker" aria-label="Workout equipment">${Object.entries(trainingPlaces)
    .map(
      ([value, label]) =>
        `<a href="#library/strength/${key}/${value}" ${value === place ? 'aria-current="page"' : ''}>${label}</a>`
    )
    .join('')}</nav>`;
}
function openSwap(slotKey) {
  const [key, place, day, i] = slotKey.split('/'),
    session = splitSession(key, place, day),
    slot = session?.slots[i];
  if (!slot) return;
  openDialog(
    'Choose a movement',
    `<p class="note">${esc(session.title)} · ${esc(trainingPlaces[place])}. Your choice updates this template and its coverage.</p><div class="swap-list">${slot.options
      .map((id) => {
        const e = exercise(id),
          used = id !== slot.id && session.ids.includes(id);
        return `<button type="button" ${used ? 'disabled' : ''} class="pick" data-action="choose-swap" data-id="${slot.slotKey}/${id}"><span><b>${esc(e.name)}</b><small>${esc(equipment[id] || 'Bodyweight')} · ${esc(regionText(muscleWork[id].primary))}</small></span><span>${id === slot.id ? 'Selected' : used ? 'Already in session' : 'Choose'}</span></button>`;
      })
      .join('')}</div>`
  );
}
