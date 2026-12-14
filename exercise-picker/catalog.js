'use strict';

const gearNames = { body: 'Bodyweight', db: 'Dumbbells', bb: 'Barbell', pull: 'Pull-up bar', dip: 'Dip bars' };
const tiers = ['High yield', 'Alternative', 'Skill & setup'];
const coaching = {
  push: ['Hybrid Calisthenics · Push-ups', 'https://www.hybridcalisthenics.com/pushups'],
  pull: ['GMB · Pull-up progressions', 'https://gmb.io/pull-ups/'],
  dip: ['Hybrid Calisthenics · Dip variations', 'https://www.hybridcalisthenics.com/dips'],
  hinge: [
    'NSCA · Romanian deadlift',
    'https://www.nsca.com/education/articles/kinetic-select/romanian-deadlift-rdl/'
  ],
  squat: ['Hybrid Calisthenics · Squat variations', 'https://www.hybridcalisthenics.com/squats'],
  abs: ['Hybrid Calisthenics · Leg raises', 'https://www.hybridcalisthenics.com/legraises'],
  weights: [
    'ACE · Dumbbell exercise library',
    'https://www.acefitness.org/resources/everyone/exercise-library/equipment/dumbbells/'
  ]
};
const sessions = [
  {
    id: 'chest-back',
    title: 'Chest & back',
    groups: [
      {
        id: 'chest',
        label: 'Chest',
        zones: ['chest'],
        note: 'Presses train your pecs with help from shoulders and triceps.'
      },
      {
        id: 'rows',
        label: 'Mid & upper back',
        zones: ['upper-back', 'trapezius'],
        note: 'Rows pull toward your torso. Elbows closer to your sides can emphasize the lats.'
      },
      {
        id: 'lats',
        label: 'Lats & pull-ups',
        zones: ['upper-back'],
        note: 'Vertical pulling trains from overhead. Assistance makes a full range more accessible.'
      },
      {
        id: 'traps',
        label: 'Upper traps',
        zones: ['trapezius'],
        note: 'Shrugs add direct work around the tops of the shoulders.'
      }
    ]
  },
  {
    id: 'shoulders-arms',
    title: 'Shoulders & arms',
    groups: [
      {
        id: 'front',
        label: 'Front delts',
        zones: ['front-deltoids'],
        note: 'Overhead pressing also works the triceps. Chest presses contribute front-delt work.'
      },
      {
        id: 'side',
        label: 'Side delts',
        zones: ['front-deltoids', 'back-deltoids'],
        note: 'Lateral raises train lifting your arm out to the side. Fifteen pounds can be a lot for this movement.'
      },
      {
        id: 'rear',
        label: 'Rear delts',
        zones: ['back-deltoids'],
        note: 'Elbows-out rows and fly variations also involve the upper back.'
      },
      {
        id: 'biceps',
        label: 'Biceps',
        zones: ['biceps'],
        note: 'Palms-up and neutral grips share elbow-flexion work, with different emphasis.'
      },
      {
        id: 'triceps',
        label: 'Triceps',
        zones: ['triceps'],
        note: 'Extensions isolate elbow movement more than narrow presses or dips.'
      },
      {
        id: 'grip',
        label: 'Grip & forearms',
        zones: ['forearm'],
        note: 'Rows, curls and pull-ups already involve grip. These are options for direct work.'
      }
    ]
  },
  {
    id: 'legs-core',
    title: 'Legs & core',
    groups: [
      {
        id: 'quads',
        label: 'Quads',
        zones: ['quadriceps'],
        note: 'Squats and lunges train knee extension. Single-leg variations can make fixed dumbbells more challenging.'
      },
      {
        id: 'hamstrings',
        label: 'Hamstrings',
        zones: ['hamstring'],
        note: 'Hinges train hip extension. Heel walkouts and curls train bending the knee.'
      },
      {
        id: 'glutes',
        label: 'Glutes',
        zones: ['gluteal'],
        note: 'Bridges add direct hip extension. Squats and hinges also work the glutes.'
      },
      {
        id: 'hips',
        label: 'Inner & outer hips',
        zones: ['abductors', 'adductor'],
        note: 'Side lunges and leg raises add side-to-side work for hips and inner thighs.'
      },
      {
        id: 'calves',
        label: 'Calves & shins',
        zones: ['calves', 'left-soleus', 'right-soleus'],
        note: 'Raising heels works the calves. Lifting toes works the front of the lower leg.'
      },
      {
        id: 'abs',
        label: 'Abs',
        zones: ['abs'],
        note: 'Curls and leg raises move the pelvis or trunk. Bracing drills train holding your position.'
      },
      {
        id: 'obliques',
        label: 'Obliques & stability',
        zones: ['obliques'],
        note: 'Side planks and one-sided holds challenge the trunk to resist tilting or twisting.'
      }
    ]
  }
];

const groupsById = new Map(sessions.flatMap((session) => session.groups.map((group) => [group.id, group])));
const exercises = [
  // id, category, title, gear, tier, motion, benefit, cue, reference, optional existing illustration
  [
    'db-floor',
    'chest',
    'Dumbbell floor press',
    'db',
    0,
    'floor-press',
    'Easy to set up and repeat with a consistent range.',
    'Keep wrists stacked over elbows. Touch the backs of your upper arms lightly to the floor.',
    'weights'
  ],
  [
    'pushup',
    'chest',
    'Push-up',
    'body',
    0,
    'push-up',
    'A scalable press that uses your bodyweight.',
    'Lower chest and hips together. Use a wall or knee variation if you lose the straight body line.',
    'push',
    '0077'
  ],
  [
    'dip-chest',
    'chest',
    'Forward-leaning dip',
    'dip',
    0,
    'dip-lean',
    'A challenging chest and triceps press once you can support your body comfortably.',
    'Lean slightly forward. Use a controlled depth and keep enough room to step down safely.',
    'dip'
  ],
  [
    'push-pause',
    'chest',
    'Paused push-up',
    'body',
    1,
    'push-pause',
    'Makes an otherwise easy push-up more demanding at the bottom.',
    'Pause just above the floor with your trunk steady, then push up as one unit.',
    'push'
  ],
  [
    'push-knee',
    'chest',
    'Knee push-up',
    'body',
    1,
    'push-knee',
    'Shorter lever makes the floor press easier to control.',
    'Keep a straight line from knees to shoulders as you lower.',
    'push'
  ],
  [
    'press-one',
    'chest',
    'One-arm floor press',
    'db',
    1,
    'floor-one',
    'Works one side at a time and challenges your trunk to resist rolling.',
    'Keep both shoulders on the floor. Set your feet wide enough for balance.',
    'weights'
  ],
  [
    'press-neutral',
    'chest',
    'Neutral-grip floor press',
    'db',
    1,
    'floor-neutral',
    'Gives you another pressing grip with the same weights.',
    'Keep palms facing each other and elbows a little closer to your sides.',
    'weights'
  ],
  [
    'press-squeeze',
    'chest',
    'Dumbbell squeeze press',
    'db',
    1,
    'floor-squeeze',
    'Changes the position and adds an inward squeeze during the press.',
    'Hold the dumbbells together and keep the contact steady through the rep.',
    'weights'
  ],
  [
    'press-pause',
    'chest',
    'Paused dumbbell floor press',
    'db',
    1,
    'floor-pause',
    'Increases the challenge at a fixed weight.',
    'Pause with the backs of your arms lightly on the floor while keeping the weights steady.',
    'weights'
  ],
  [
    'press-fly',
    'chest',
    'Dumbbell floor fly',
    'db',
    1,
    'floor-fly',
    'A long-lever chest movement. The same dumbbells can feel much heavier here than in a press.',
    'Keep a soft bend in your elbows. Use only a load and range you can control.',
    'weights'
  ],
  [
    'push-tempo',
    'chest',
    'Slow-tempo push-up',
    'body',
    1,
    'push-tempo',
    'Adds difficulty using the same bodyweight.',
    'Slow the lowering phase and keep your hips and shoulders moving together.',
    'push'
  ],
  [
    'push-offset',
    'chest',
    'Offset-hand push-up',
    'body',
    2,
    'push-offset',
    'Changes the load between sides by shifting one hand forward.',
    'Set one hand a little farther forward. Switch the offset on the other side.',
    'push'
  ],
  [
    'push-archer',
    'chest',
    'Archer push-up',
    'body',
    2,
    'push-archer',
    'A demanding step toward one-arm pressing.',
    'Start wider than a standard push-up. Shift toward one arm while the other helps, then change sides.',
    'push'
  ],
  [
    'dip-assist',
    'chest',
    'Feet-assisted dip',
    'dip',
    1,
    'dip-assist',
    'Lets you adjust the amount of bodyweight you press.',
    'Only use this setup if both feet can reach the floor from stable bars. Keep part of your weight on your feet.',
    'dip'
  ],
  [
    'push-wall',
    'chest',
    'Wall push-up',
    'body',
    2,
    'push-wall',
    'A low-load way to learn the press and test your range.',
    'Stand at arm’s length from a wall. Step farther back only while you can keep control.',
    'push'
  ],
  [
    'push-negative',
    'chest',
    'Slow push-up lowering',
    'body',
    2,
    'push-negative',
    'Lets you practice the floor descent before you can press back up.',
    'Lower from your toes. Put your knees down to reset.',
    'push'
  ],
  [
    'row-bar',
    'rows',
    'Bent-over barbell row',
    'bb',
    0,
    'row-bar',
    'Adjustable resistance and an easy-to-repeat pulling path.',
    'Hinge at the hips, keep your trunk still and draw the bar toward your lower ribs.',
    'weights'
  ],
  [
    'row-one',
    'rows',
    'Braced one-arm dumbbell row',
    'db',
    0,
    'row-one',
    'Lets you row one side at a time with your free forearm braced on your own thigh.',
    'Pull toward your hip and avoid rotating your chest as you lift.',
    'weights'
  ],
  [
    'row-db',
    'rows',
    'Two-dumbbell row',
    'db',
    1,
    'row-db',
    'Trains both sides with the same home weights.',
    'Keep the hip hinge steady and lower the dumbbells under control.',
    'weights'
  ],
  [
    'row-wide',
    'rows',
    'Elbows-out dumbbell row',
    'db',
    1,
    'row-wide',
    'Shifts emphasis toward the upper back and rear shoulders.',
    'Let elbows move slightly out from your sides as you pull toward your ribs.',
    'weights'
  ],
  [
    'row-under',
    'rows',
    'Underhand barbell row',
    'bb',
    1,
    'row-under',
    'A palms-up row with more help from the elbow flexors.',
    'Choose a comfortable grip and keep your trunk still.',
    'weights'
  ],
  [
    'row-pause',
    'rows',
    'Paused dumbbell row',
    'db',
    1,
    'row-pause',
    'Adds a beat at the top to make fixed weights more demanding.',
    'Hold at the top without shrugging or standing up to finish the pull.',
    'weights'
  ],
  [
    'pullup',
    'lats',
    'Overhand pull-up',
    'pull',
    0,
    'pull-up',
    'A loadable bodyweight pull through a large range once full reps are available.',
    'Start from a controlled hang. Pull elbows down, then return quietly.',
    'pull',
    '0087'
  ],
  [
    'chinup',
    'lats',
    'Chin-up',
    'pull',
    0,
    'chin-up',
    'A full vertical pull with palms toward you and more room for biceps to help.',
    'Avoid kicking. Lower until the arms lengthen under control.',
    'pull'
  ],
  [
    'pull-assist',
    'lats',
    'Feet-assisted pull-up',
    'pull',
    1,
    'pull-assist',
    'Makes a larger range possible when you cannot yet do a full rep.',
    'Use a secure low bar that lets your feet remain supported. Use only as much leg help as needed.',
    'pull'
  ],
  [
    'pull-partial',
    'lats',
    'Partial pull-up',
    'pull',
    2,
    'pull-partial',
    'Lets you practice the pull at a height you can control.',
    'Use the same start each time and let yourself settle between reps.',
    'pull'
  ],
  [
    'pull-scap',
    'lats',
    'Scapular pull-up',
    'pull',
    2,
    'pull-scap',
    'Practices starting the pull from the shoulders.',
    'Keep elbows straight and make the lift small. Ease back without swinging.',
    'pull'
  ],
  [
    'pull-hang',
    'lats',
    'Active hang',
    'pull',
    2,
    'hang-active',
    'A grip and shoulder-control drill for the pull-up path.',
    'Use a secure bar with a safe way down. Hold still with a little tension at the shoulders.',
    'pull'
  ],
  [
    'shrug-db',
    'traps',
    'Dumbbell shrug',
    'db',
    0,
    'shrug-db',
    'Trains the upper traps directly with a simple movement.',
    'Lift the shoulders straight up and lower slowly.',
    'weights'
  ],
  [
    'shrug-bar',
    'traps',
    'Barbell shrug',
    'bb',
    0,
    'shrug-bar',
    'Gives you an adjustable load for direct upper-trap work.',
    'Stand tall and lift the shoulders without rolling them.',
    'weights'
  ],
  [
    'press-db',
    'front',
    'Standing dumbbell shoulder press',
    'db',
    0,
    'overhead',
    'Trains the front delts and triceps through an overhead press.',
    'Keep ribs over hips and press up without leaning back.',
    'weights'
  ],
  [
    'press-db-one',
    'front',
    'One-arm shoulder press',
    'db',
    1,
    'overhead-one',
    'Works one side at a time and adds a stability challenge.',
    'Keep your torso upright with no sideways bend.',
    'weights'
  ],
  [
    'push-pike',
    'front',
    'Pike push-up',
    'body',
    1,
    'push-pike',
    'A bodyweight option that presses at a steeper angle.',
    'Lift hips high, bend elbows and guide the head toward the floor between and slightly ahead of your hands.',
    'push'
  ],
  [
    'raise-front',
    'front',
    'Dumbbell front raise',
    'db',
    1,
    'raise-front',
    'Trains the front delt directly without an overhead press.',
    'Raise only as high as you can control without swinging.',
    'weights'
  ],
  [
    'raise-lateral',
    'side',
    'Dumbbell lateral raise',
    'db',
    0,
    'raise-lateral',
    'Direct side-delt work if you can control the fixed dumbbells.',
    'Use a soft elbow bend and stop before you need to shrug or swing.',
    'weights',
    '0018'
  ],
  [
    'raise-lateral-bent',
    'side',
    'Bent-arm lateral raise',
    'db',
    1,
    'raise-bent',
    'A shorter lever can make the same dumbbells more manageable.',
    'Keep the elbow bend steady and raise the upper arms without jerking.',
    'weights'
  ],
  [
    'fly-rear',
    'rear',
    'Bent-over reverse fly',
    'db',
    0,
    'fly-rear',
    'Direct rear-shoulder work when the weight is light enough.',
    'Hinge, keep a soft elbow bend, and raise your upper arms out to the sides.',
    'weights'
  ],
  [
    'row-rear',
    'rear',
    'Rear-delt dumbbell row',
    'db',
    0,
    'row-wide',
    'A shorter lever than a fly. Useful when the 15s are hard to control with long arms.',
    'Pull with elbows out comfortably and lower without swinging.',
    'weights'
  ],
  [
    'raise-t',
    'rear',
    'Prone T raise',
    'body',
    2,
    'prone-t',
    'A no-load drill for rear shoulders and upper back.',
    'Lie face down with arms in a T. Lift the arms a little and keep your neck long.',
    'weights'
  ],
  [
    'raise-w',
    'rear',
    'Prone W raise',
    'body',
    2,
    'prone-w',
    'A shorter-lever option for upper-back and shoulder control.',
    'Bend your elbows into a W. Lift your hands and elbows slightly, then lower slowly.',
    'weights'
  ],
  [
    'curl-db',
    'biceps',
    'Dumbbell curl',
    'db',
    0,
    'curl-db',
    'Simple direct biceps work with a repeatable range.',
    'Keep upper arms steady. Turn palms up and lower slowly.',
    'weights',
    '0224'
  ],
  [
    'curl-bar',
    'biceps',
    'Straight-bar curl',
    'bb',
    0,
    'curl-bar',
    'Lets you adjust the load if the bar and straight grip are comfortable.',
    'Curl without leaning back. Keep wrists in line with forearms.',
    'weights'
  ],
  [
    'curl-hammer',
    'biceps',
    'Hammer curl',
    'db',
    1,
    'curl-hammer',
    'Neutral grip adds work for the brachialis and forearm.',
    'Keep palms facing each other. Move from the elbows.',
    'weights',
    '0227'
  ],
  [
    'curl-cross',
    'biceps',
    'Cross-body hammer curl',
    'db',
    1,
    'curl-cross',
    'An option for a different path with a neutral grip.',
    'Curl one dumbbell toward the opposite shoulder without twisting your trunk.',
    'weights'
  ],
  [
    'curl-conc',
    'biceps',
    'Concentration curl',
    'db',
    1,
    'curl-conc',
    'Bracing the upper arm makes it easier to see if you are swinging.',
    'In a low supported stance, rest your upper arm against the inside of your thigh and curl.',
    'weights'
  ],
  [
    'curl-reverse',
    'biceps',
    'Reverse-grip curl',
    'bb',
    1,
    'curl-reverse',
    'A palms-down curl with more forearm emphasis.',
    'Use a manageable load and keep wrists straight.',
    'weights'
  ],
  [
    'triceps-floor',
    'triceps',
    'Lying dumbbell triceps extension',
    'db',
    0,
    'extend-floor',
    'Focuses on elbow extension with your torso supported by the floor.',
    'Keep upper arms steady and lower beside your head within a range you can control.',
    'weights'
  ],
  [
    'triceps-press',
    'triceps',
    'Close-grip floor press',
    'db',
    0,
    'floor-neutral',
    'A stable press that trains triceps along with chest.',
    'Keep elbows close and forearms under the dumbbells as you press.',
    'weights'
  ],
  [
    'triceps-dip',
    'triceps',
    'Upright parallel-bar dip',
    'dip',
    1,
    'dip-upright',
    'A demanding press using your bodyweight.',
    'Stay tall and descend only as far as you can reverse smoothly.',
    'dip'
  ],
  [
    'triceps-push',
    'triceps',
    'Close-grip push-up',
    'body',
    1,
    'push-close',
    'A narrow pressing option with no weights.',
    'Place hands under or just inside the shoulders and keep elbows close.',
    'push'
  ],
  [
    'triceps-over',
    'triceps',
    'Overhead dumbbell triceps extension',
    'db',
    1,
    'extend-over',
    'Trains the triceps with the upper arm overhead.',
    'Use a manageable dumbbell and bend and straighten at the elbows without arching your back.',
    'weights'
  ],
  [
    'hold-db',
    'grip',
    'Dumbbell hold',
    'db',
    0,
    'hold-db',
    'Easy direct grip work with a steady standing position.',
    'Hold the weights by your sides and stop before your grip slips.',
    'weights'
  ],
  [
    'carry-db',
    'grip',
    'Farmer’s march',
    'db',
    1,
    'carry-db',
    'Adds alternating steps while your grip stays loaded.',
    'March slowly with the weights at your sides and shoulders level.',
    'weights'
  ],
  [
    'hang-grip',
    'grip',
    'Bar hang',
    'pull',
    1,
    'hang-active',
    'Trains grip while supporting your bodyweight.',
    'Grasp a secure bar and keep the body still. Step down before losing your grip.',
    'pull'
  ],
  [
    'squat-goblet',
    'quads',
    'Goblet squat',
    'db',
    0,
    'squat-goblet',
    'A simple way to add weight to a two-leg squat.',
    'Hold one dumbbell in front of your chest. Keep both feet planted.',
    'squat'
  ],
  [
    'split-squat',
    'quads',
    'Split squat',
    'body',
    0,
    'split-squat',
    'One leg does most of the work without needing a heavy weight.',
    'Start in a staggered stance. Lower straight down through a comfortable range.',
    'squat'
  ],
  [
    'split-db',
    'quads',
    'Dumbbell split squat',
    'db',
    0,
    'split-db',
    'Lets you load each leg with dumbbells at your sides.',
    'Keep your front foot planted and lower with control.',
    'squat'
  ],
  [
    'lunge-back',
    'quads',
    'Reverse lunge',
    'body',
    1,
    'lunge-back',
    'Adds a step and balance challenge to the split squat pattern.',
    'Step back gently, bend both knees, then drive through the front foot to stand.',
    'squat'
  ],
  [
    'squat-body',
    'quads',
    'Bodyweight squat',
    'body',
    1,
    'squat-body',
    'The basic squat with an easy-to-practice setup.',
    'Keep your feet flat and stand smoothly from a depth you control.',
    'squat'
  ],
  [
    'squat-db',
    'quads',
    'Two-dumbbell front squat',
    'db',
    1,
    'squat-db',
    'Uses both dumbbells near your shoulders.',
    'Hold weights close and keep your feet rooted as you squat.',
    'squat'
  ],
  [
    'squat-pistol',
    'quads',
    'Partial pistol squat',
    'body',
    2,
    'squat-pistol',
    'A single-leg skill that is hard even with no added weight.',
    'Keep your heel down. Use a shallow range you can stand up from.',
    'squat'
  ],
  [
    'squat-pause',
    'quads',
    'Paused bodyweight squat',
    'body',
    1,
    'squat-pause',
    'Makes a familiar squat more demanding without added load.',
    'Pause at a depth you can control with your whole foot planted.',
    'squat'
  ],
  [
    'rdl-bar',
    'hamstrings',
    'Barbell Romanian deadlift',
    'bb',
    0,
    'rdl-bar',
    'Adjustable loading for the hamstrings and glutes through a hip hinge.',
    'Soften your knees, send hips back and keep the bar close to your legs.',
    'hinge',
    '0118'
  ],
  [
    'rdl-db',
    'hamstrings',
    'Dumbbell Romanian deadlift',
    'db',
    0,
    'rdl-db',
    'Trains the same hip hinge with a lighter setup.',
    'Slide weights down near your thighs. Stop where you can keep your trunk steady.',
    'hinge'
  ],
  [
    'walkout',
    'hamstrings',
    'Bridge heel walkout',
    'body',
    0,
    'walkout',
    'Adds knee-bending work to complement a hip hinge.',
    'Start in a low bridge and take small heel steps out and back.',
    'hinge'
  ],
  [
    'hinge-kick',
    'hamstrings',
    'Kickstand dumbbell RDL',
    'db',
    1,
    'rdl-kick',
    'Shifts most of the load onto one leg while the other helps with balance.',
    'Use the back toes lightly and send the front hip back.',
    'hinge'
  ],
  [
    'hinge-one',
    'hamstrings',
    'Single-leg dumbbell RDL',
    'db',
    1,
    'rdl-single',
    'Challenges one hamstring with a balance component.',
    'Reach the free leg back as you hinge. Keep your hips facing the floor.',
    'hinge'
  ],
  [
    'hinge-air',
    'hamstrings',
    'Unloaded hip hinge',
    'body',
    2,
    'hinge-air',
    'Rehearses the motion before adding load.',
    'Push your hips back with soft knees and stand again.',
    'hinge'
  ],
  [
    'bridge-one',
    'glutes',
    'Single-leg glute bridge',
    'body',
    0,
    'bridge-single',
    'Makes hip extension harder with the same equipment.',
    'Drive through one planted foot and keep your hips level.',
    'weights'
  ],
  [
    'bridge-db',
    'glutes',
    'Dumbbell glute bridge',
    'db',
    0,
    'bridge-db',
    'Adds external resistance to a floor bridge.',
    'Hold one dumbbell steady at the hips. Lift through your glutes.',
    'weights'
  ],
  [
    'bridge',
    'glutes',
    'Glute bridge',
    'body',
    1,
    'bridge',
    'A simple floor movement to practice hip extension.',
    'Press through the feet and lift your hips. Pause before your lower back arches.',
    'weights',
    '0109'
  ],
  [
    'bridge-march',
    'glutes',
    'Bridge march',
    'body',
    1,
    'bridge-march',
    'Adds a one-leg stability challenge to a bridge hold.',
    'Lift one foot at a time while keeping your pelvis level.',
    'weights'
  ],
  [
    'lunge-side',
    'hips',
    'Lateral lunge',
    'body',
    0,
    'lunge-side',
    'Loads one side while the other leg stays long.',
    'Step sideways and sit into the stepping hip. Push back to the middle.',
    'squat'
  ],
  [
    'hip-abduct',
    'hips',
    'Side-lying outer leg raise',
    'body',
    1,
    'hip-outer',
    'Works the outer hip with little setup.',
    'Stack your hips and lift the top leg without rolling back.',
    'weights'
  ],
  [
    'hip-adduct',
    'hips',
    'Side-lying inner leg raise',
    'body',
    1,
    'hip-inner',
    'Direct work for the inner thigh at a light load.',
    'Plant the top foot in front and lift the lower leg a short distance.',
    'weights'
  ],
  [
    'calf-one',
    'calves',
    'Single-leg calf raise',
    'body',
    0,
    'calf-single',
    'More resistance per calf with no extra weight.',
    'Rise on the ball of one foot and lower smoothly. Use the wall for balance if helpful.',
    'weights'
  ],
  [
    'calf-db',
    'calves',
    'Dumbbell calf raise',
    'db',
    0,
    'calf-db',
    'Adds load to the two-leg heel raise.',
    'Keep pressure even through the balls of your feet and pause at the top.',
    'weights'
  ],
  [
    'calf',
    'calves',
    'Standing calf raise',
    'body',
    1,
    'calf',
    'A simple option for learning a controlled heel raise.',
    'Lift heels, pause and lower slowly.',
    'weights'
  ],
  [
    'calf-bent',
    'calves',
    'Bent-knee calf raise',
    'body',
    1,
    'calf-bent',
    'Adds calf work with knees flexed, emphasizing the soleus.',
    'Keep the knees slightly bent while the heels rise and fall.',
    'weights'
  ],
  [
    'toe-raise',
    'calves',
    'Wall-supported toe raise',
    'body',
    1,
    'toe-raise',
    'Trains the front of the shin.',
    'Lean your back lightly on the wall, leave heels down and lift your toes.',
    'weights'
  ],
  [
    'reverse-crunch',
    'abs',
    'Reverse crunch',
    'body',
    0,
    'reverse-crunch',
    'Trains the abs by curling the pelvis off the floor.',
    'Keep knees bent and lift your hips gently without swinging.',
    'abs'
  ],
  [
    'crunch',
    'abs',
    'Floor crunch',
    'body',
    0,
    'crunch',
    'A short-range trunk curl you can slow down.',
    'Bring your ribs toward your pelvis and lower slowly without pulling on your neck.',
    'abs'
  ],
  [
    'hang-knee',
    'abs',
    'Hanging knee raise',
    'pull',
    1,
    'hang-knee',
    'Adds a grip demand and more room to move the pelvis.',
    'Start from a steady hang and lift bent knees without kicking.',
    'abs'
  ],
  [
    'hang-leg',
    'abs',
    'Hanging leg raise',
    'pull',
    1,
    'hang-leg',
    'A longer lever than bent-knee raises.',
    'Keep legs near straight and only lift as high as you can control without swinging.',
    'abs'
  ],
  [
    'deadbug',
    'abs',
    'Dead bug heel tap',
    'body',
    1,
    'deadbug',
    'Practices holding your trunk steady as your legs move.',
    'Lower one heel without letting your lower back arch farther from the floor.',
    'abs'
  ],
  [
    'plank',
    'abs',
    'Forearm plank',
    'body',
    1,
    'plank',
    'Trains bracing in a simple hold.',
    'Press through the forearms. Keep ribs and pelvis stacked and breathe steadily.',
    'abs'
  ],
  [
    'side-plank',
    'obliques',
    'Side plank',
    'body',
    0,
    'side-plank',
    'Trains the sides of your trunk while supporting your bodyweight.',
    'Set your elbow under your shoulder and lift hips into a straight line.',
    'abs'
  ],
  [
    'side-plank-knee',
    'obliques',
    'Knee-supported side plank',
    'body',
    1,
    'side-plank-knee',
    'A shorter lever for learning the side plank.',
    'Bend your knees, support yourself from your forearm and bottom knee, then lift your hips.',
    'abs'
  ],
  [
    'suitcase',
    'obliques',
    'Suitcase march',
    'db',
    0,
    'suitcase',
    'One weight challenges your trunk to stay upright as your feet alternate.',
    'Hold one dumbbell at your side and march without leaning to either side.',
    'weights'
  ],
  [
    'bird-dog',
    'obliques',
    'Bird dog',
    'body',
    1,
    'bird-dog',
    'Practices resisting rotation with opposite limbs moving.',
    'From hands and knees, reach opposite arm and leg without twisting your hips.',
    'weights'
  ]
].map(([id, group, name, gear, tier, motion, benefit, cue, reference, art]) => ({
  id,
  group,
  name,
  gear,
  tier,
  motion,
  benefit,
  cue,
  reference,
  art
}));
