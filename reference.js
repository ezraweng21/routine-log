'use strict';
const subjects = {
  strength: {
    name: 'Strength',
    intro: 'Training splits, exercise form and muscle coverage.',
    source: ['ACE exercise library', 'https://www.acefitness.org/resources/everyone/exercise-library/'],
    guide: [
      [
        'Find a movement',
        'Choose a muscle group or search for equipment. Open an exercise to read its setup and movement cue.'
      ],
      [
        'Record a set',
        'Add the exercise to your workout and enter the reps you completed. Weight is optional. For paired dumbbells, use the same per-hand or combined convention each time.'
      ],
      [
        'Compare sessions',
        'When you repeat a movement, your previous sets appear next to the new set form. You can correct an individual set at any time.'
      ]
    ]
  },
  recipes: {
    name: 'Recipes',
    intro: 'The bulking kitchen and learn-to-cook collection.',
    source: [
      'FDA guide to serving sizes',
      'https://www.fda.gov/food/nutrition-facts-label/serving-size-nutrition-facts-label'
    ],
    guide: [
      [
        'Find something to make',
        'Search by ingredient or meal category. Save a recipe to come back to it, or add your own ingredients and directions.'
      ],
      [
        'Work out a serving',
        'For a batch recipe, add the ingredients’ nutrient values and divide by the number of portions the batch makes. Save those numbers with the recipe.'
      ],
      [
        'Record your portion',
        'Open Log serving and enter the quantity you ate. Recipe values are estimates. A package label gives the amounts for that product.'
      ]
    ]
  },
  foods: {
    name: 'Food database',
    intro: 'USDA foods and nutrition by portion.',
    source: ['USDA FoodData Central · SR Legacy', 'https://fdc.nal.usda.gov/download-datasets/'],
    guide: [
      [
        'Match the preparation',
        'Search the ingredient and preparation together, such as “rice brown cooked”. Cooking changes water content and the values per gram.'
      ],
      [
        'Enter grams',
        'Reference values describe 100 g of edible food. Enter your portion in grams to calculate its calories, protein, carbohydrates and fat.'
      ],
      [
        'Check the source',
        'Each item links to its USDA record. Missing nutrient values stay blank. Use manual food entry when you have a specific product label.'
      ]
    ]
  },
  mobility: {
    name: 'Mobility',
    intro: 'Stretches and movements by body area.',
    source: ['NHS flexibility exercises', 'https://www.nhs.uk/live-well/exercise/flexibility-exercises/'],
    guide: [
      [
        'Pick an area',
        'Filter the index by body area. Rotations involve motion. Held stretches keep you in one position.'
      ],
      [
        'Find a comfortable range',
        'Move smoothly and ease into a stretch. Stop if you feel pain. Each side can have a different comfortable range.'
      ],
      [
        'Keep a sequence',
        'Add moves to a named routine in the order you like, or record one on its own in the mobility log.'
      ]
    ]
  },
  sleep: {
    name: 'Sleep',
    intro: 'Wind-down practices and a night diary.',
    source: ['CDC guide to sleep', 'https://www.cdc.gov/sleep/about/'],
    guide: [
      [
        'Pick a practice',
        'Browse environment, wind-down and diary entries. You can save one change to try or group a few in a routine.'
      ],
      [
        'Record a night',
        'Use the date you went to bed. Enter bedtime or wake time, or both. The interval between them measures time in bed.'
      ],
      [
        'Look back',
        'Open History to compare nights. A check-in note can capture interruptions or anything else you want to remember.'
      ]
    ]
  },
  checkin: {
    name: 'Check-ins',
    intro: 'Weight, energy, appetite and personal notes.',
    source: [
      'NHS guide to recording weight',
      'https://www.england.nhs.uk/long-read/how-to-record-your-weight/'
    ],
    guide: [
      ['Choose your fields', 'Any one field is enough to save an entry. You can write a note on its own.'],
      [
        'Compare measurements',
        'If you record weight, use the same scale on a firm surface under similar conditions to make comparisons easier.'
      ],
      [
        'Read the average',
        'The log averages available readings across the selected date and previous six calendar days. The sample count tells you how many readings went into it.'
      ]
    ]
  }
};
const equipment = {
  chair: 'Chair',
  step: 'Step',
  seatedcalf: 'Chair',
  floorpress: 'Dumbbell',
  wallpush: 'Wall',
  row: 'Dumbbell',
  tworow: 'Dumbbell',
  raise: 'Dumbbell',
  dbhinge: 'Dumbbell'
};
for (const [id, name, group, gear, cue] of [
  [
    'goblet',
    'Goblet squat',
    'Legs',
    'Dumbbell',
    'Hold a weight at your chest. Bend at your hips and knees, then stand.'
  ],
  [
    'reverse-lunge',
    'Reverse lunge',
    'Legs',
    'Bodyweight',
    'Step one foot back and bend both knees. Push through your front foot to return.'
  ],
  [
    'side-lunge',
    'Lateral lunge',
    'Legs',
    'Bodyweight',
    'Step sideways and bend the stepping knee while sitting your hips back.'
  ],
  [
    'legpress',
    'Leg press',
    'Legs',
    'Machine',
    'Keep your hips against the seat. Press the platform away and guide it back.'
  ],
  [
    'legcurl',
    'Seated leg curl',
    'Glutes & hamstrings',
    'Machine',
    'Align your knees with the machine pivot. Draw your heels back and return smoothly.'
  ],
  [
    'hipthrust',
    'Hip thrust',
    'Glutes & hamstrings',
    'Bench',
    'Rest your upper back on a stable bench. Press through your feet to lift your hips.'
  ],
  [
    'clam',
    'Side-lying clamshell',
    'Glutes & hamstrings',
    'Bodyweight',
    'Lie on your side with knees bent and feet together. Lift your top knee while keeping your hips stacked.'
  ],
  [
    'bentcalf',
    'Bent-knee calf raise',
    'Calves',
    'Bodyweight',
    'Keep your knees softly bent and raise and lower your heels with control.'
  ],
  [
    'birddog',
    'Bird dog',
    'Core',
    'Bodyweight',
    'From hands and knees, reach opposite arm and leg away while keeping your trunk steady.'
  ],
  [
    'bandpress',
    'Standing band press-out',
    'Core',
    'Band',
    'Secure a band at chest height to one side. Press your hands forward while facing ahead.'
  ],
  [
    'incpush',
    'Incline push-up',
    'Chest & triceps',
    'Bench',
    'Plant your hands on a stable raised surface. Lower and press your torso in one line.'
  ],
  [
    'pushup',
    'Push-up',
    'Chest & triceps',
    'Bodyweight',
    'Place your hands beneath or just outside your shoulders. Lower your chest then press up.'
  ],
  [
    'triceps',
    'Cable triceps pressdown',
    'Chest & triceps',
    'Cable',
    'Keep your elbows by your ribs and extend your arms downward. Control the return.'
  ],
  [
    'cable-row',
    'Seated cable row',
    'Back & biceps',
    'Cable',
    'Sit tall and pull the handle toward your lower ribs. Slowly extend your arms.'
  ],
  [
    'latpull',
    'Lat pulldown',
    'Back & biceps',
    'Machine',
    'Sit under the thigh pad. Draw the bar toward your upper chest and guide it back.'
  ],
  [
    'bandrow',
    'Resistance band row',
    'Back & biceps',
    'Band',
    'Secure a band in front of you. Pull your elbows back close to your ribs.'
  ],
  [
    'dbcurl',
    'Dumbbell curl',
    'Back & biceps',
    'Dumbbell',
    'Let your arms hang beside you. Bend your elbows to curl the weights, then lower.'
  ],
  [
    'pullup',
    'Pull-up',
    'Back & biceps',
    'Pull-up bar',
    'Use a secure overhead bar. Pull upward and lower yourself smoothly.'
  ],
  [
    'dbpress',
    'Seated shoulder press',
    'Shoulders',
    'Dumbbell',
    'Sit upright with weights by your shoulders. Press upward along a comfortable path.'
  ],
  [
    'rearfly',
    'Reverse fly',
    'Shoulders',
    'Dumbbell',
    'Hinge at your hips. Open your arms to the sides with light weights and lower.'
  ],
  [
    'bandpull',
    'Band pull-apart',
    'Shoulders',
    'Band',
    'Hold a band in front of your chest and separate your hands while keeping shoulders level.'
  ]
]) {
  DATA.exercises.push([id, name, group, '', cue]);
  equipment[id] = gear;
}
const moveRegions = {
  hip: 'Hips',
  ham: 'Legs',
  calf: 'Lower leg',
  ankle: 'Lower leg',
  shoulder: 'Upper body',
  turn: 'Spine',
  figure: 'Hips',
  tuck: 'Upper body'
};
for (const [id, name, region, cue] of [
  [
    'kneewall',
    'Ankle rocks',
    'Lower leg',
    'Face a wall with one foot forward. Move the front knee toward the wall while keeping its heel down.'
  ],
  [
    'hipcircle',
    'Standing hip circles',
    'Hips',
    'Hold a stable support. Lift one knee and draw a small, slow circle.'
  ],
  [
    'butterfly',
    'Seated butterfly',
    'Hips',
    'Bring the soles of your feet together. Sit tall and let your knees relax outward.'
  ],
  [
    'quadstretch',
    'Standing quad stretch',
    'Legs',
    'Use a wall for balance. Bring one heel toward your seat while keeping your knees near each other.'
  ],
  [
    'adductor',
    'Side-to-side weight shift',
    'Legs',
    'Stand wide and shift your weight toward one side, bending that knee comfortably.'
  ],
  [
    'book',
    'Side-lying open book',
    'Spine',
    'Lie on one side with bent knees. Open your upper arm toward the other side, following it with your eyes.'
  ],
  [
    'catcamel',
    'Cat–cow',
    'Spine',
    'From hands and knees, slowly round and extend your back through a comfortable range.'
  ],
  [
    'neckturn',
    'Seated neck rotation',
    'Upper body',
    'Sit tall. Turn your head toward one shoulder, return to center and repeat on the other side.'
  ],
  [
    'crossarm',
    'Cross-body shoulder stretch',
    'Upper body',
    'Bring one arm across your chest. Support it gently with your opposite forearm.'
  ],
  [
    'wallslide',
    'Wall slide',
    'Upper body',
    'Face a wall and slide your forearms upwards within a comfortable range.'
  ],
  [
    'wristcircle',
    'Wrist circles',
    'Upper body',
    'Rest your forearm on a surface. Trace a small, comfortable circle with your hand.'
  ],
  [
    'toelift',
    'Seated toe lifts',
    'Lower leg',
    'Sit with heels on the floor. Lift your toes, pause and lower them.'
  ]
]) {
  DATA.moves.push([id, name, '', cue]);
  moveRegions[id] = region;
}
const practices = [
  [
    'quiet',
    'sleep',
    'Quiet room',
    'Environment',
    'Listen for interruptions. Choose one sound you can reduce before lying down.'
  ],
  [
    'dark',
    'sleep',
    'Adjust the light',
    'Environment',
    'Dim a lamp, close the curtains or cover a distracting light before settling in.'
  ],
  [
    'temperature',
    'sleep',
    'Room temperature',
    'Environment',
    'Notice whether bedding or room temperature makes it hard to settle. Change one thing and record how the night felt.'
  ],
  [
    'screens',
    'sleep',
    'Put screens away',
    'Wind-down',
    'Choose where to leave your phone when you decide you are finished using it for the night.'
  ],
  [
    'reading',
    'sleep',
    'Read a few pages',
    'Wind-down',
    'Leave a book and bookmark where you settle down so you can pick up where you left off.'
  ],
  [
    'tomorrow',
    'sleep',
    'Write down a loose end',
    'Wind-down',
    'Write the next action for an unfinished task. Leave it somewhere you can find later.'
  ],
  [
    'caffeine',
    'sleep',
    'Note your last caffeine',
    'Diary',
    'Write down what you drank and roughly when if you want to compare it with sleep later.'
  ],
  [
    'night',
    'sleep',
    'Bedtime and wake time',
    'Diary',
    'Use the evening date to record the night. Either time can be saved on its own.'
  ],
  [
    'interrupt',
    'sleep',
    'Note an interruption',
    'Diary',
    'Use a check-in note to record anything you remember waking you up.'
  ],
  [
    'bodyweight',
    'checkin',
    'Body weight',
    'Measurement',
    'Enter a reading and its unit. Another reading on the same date updates the first one.'
  ],
  [
    'energy',
    'checkin',
    'Energy rating',
    'Reflection',
    'Choose the rating that describes how you feel. A note can explain what that rating means to you.'
  ],
  [
    'appetite',
    'checkin',
    'Appetite rating',
    'Reflection',
    'Record a rough impression if you want to remember how your appetite felt on a particular day.'
  ],
  [
    'context',
    'checkin',
    'Context note',
    'Reflection',
    'Describe a different scale, a trip or another change that gives an entry context.'
  ],
  [
    'milestone',
    'checkin',
    'Training milestone',
    'Reflection',
    'Write down a specific change, such as a smoother rep or a new movement.'
  ],
  [
    'weektrend',
    'checkin',
    'Seven-day weight average',
    'Measurement',
    'Open the check-in log to see the average and sample count for the seven-day window.'
  ]
];
