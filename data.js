'use strict';
const DATA = {
  groups: [
    'Legs',
    'Glutes & hamstrings',
    'Calves',
    'Core',
    'Chest & triceps',
    'Back & biceps',
    'Shoulders',
    'Other'
  ],
  exercises: [
    ['chair', 'Chair squat', 'Legs', '8–12', 'Tap a stable chair, then stand.'],
    ['squat', 'Bodyweight squat', 'Legs', '8–12', 'Use a comfortable depth and move with control.'],
    ['split', 'Split squat', 'Legs', '8–12', 'Use the same reps on both sides.'],
    ['step', 'Low step-up', 'Legs', '8–12', 'Use a stable low step. Use the same reps on both sides.'],
    [
      'bridge',
      'Glute bridge',
      'Glutes & hamstrings',
      '10–15',
      'Lie on your back with knees bent. Lift and lower your hips.'
    ],
    ['march', 'Bridge march', 'Glutes & hamstrings', '6–10', 'Maintain a steady pelvis and alternate feet.'],
    [
      'hinge',
      'Unloaded hip hinge',
      'Glutes & hamstrings',
      '8–12',
      'Soften your knees, send your hips back and return to standing.'
    ],
    ['calf', 'Standing calf raise', 'Calves', '12–15', 'Rise onto your toes and lower slowly.'],
    ['seatedcalf', 'Seated calf raise', 'Calves', '12–15', 'Raise your heels with your toes on the floor.'],
    [
      'singlecalf',
      'Single-leg calf raise',
      'Calves',
      '8–12',
      'Try this only if you can balance comfortably.'
    ],
    ['deadbug', 'Dead bug heel taps', 'Core', '6–8', 'Lie down with arms relaxed. Lower one heel at a time.'],
    ['slides', 'Heel slides', 'Core', '6–10', 'Slide one heel forward, then bring it back.'],
    ['crunch', 'Bent-knee reverse crunch', 'Core', '6–10', 'Lift your hips slightly and lower with control.'],
    [
      'floorpress',
      'Dumbbell floor press',
      'Chest & triceps',
      '8–12',
      'Begin with a light load and a comfortable grip.',
      true
    ],
    [
      'wallpush',
      'Wall push-up',
      'Chest & triceps',
      '8–12',
      'Place hands on a wall at chest height. Bend your elbows, then press away.',
      true
    ],
    [
      'row',
      'Supported one-arm row',
      'Back & biceps',
      '8–12',
      'Support your free forearm and start light.',
      true
    ],
    [
      'tworow',
      'Light two-arm row',
      'Back & biceps',
      '8–12',
      'Use a comfortable hip hinge and a controlled pull.',
      true
    ],
    [
      'raise',
      'Light lateral raise',
      'Shoulders',
      '10–15',
      'With elbows softly bent, lift your arms out to the sides and lower with control.',
      true
    ],
    [
      'dbhinge',
      'Light dumbbell hip hinge',
      'Glutes & hamstrings',
      '8–12',
      'Practice the unloaded version first.',
      true
    ]
  ],
  meals: [
    [
      'b1',
      'Breakfast',
      'Banana peanut butter oats',
      'Cook ½ cup oats in 1 cup 2% milk. Add a banana and 1 tbsp peanut butter.',
      [470, 18, 70, 16]
    ],
    [
      'b2',
      'Breakfast',
      'Eggs, toast, and orange',
      'Scramble 2 eggs in 1 tsp oil. Serve with 2 slices toast, 1 oz cheddar, and an orange.',
      [500, 27, 41, 26]
    ],
    [
      'b3',
      'Breakfast',
      'Berry overnight oats',
      'Mix ¾ cup plain 2% Greek yogurt, ⅓ cup oats, ½ cup blueberries, 1 tbsp peanut butter, and ¼ cup milk. Chill overnight.',
      [385, 26, 41, 15]
    ],
    [
      'b4',
      'Breakfast',
      'Egg and bean wrap',
      'Roll 2 eggs scrambled in 1 tsp oil, ⅓ cup black beans, and 1 oz cheddar into a medium tortilla.',
      [515, 29, 39, 28]
    ],
    [
      'b5',
      'Breakfast',
      'Cereal, yogurt, and fruit',
      'Pour cereal and milk. Grab a yogurt cup and a piece of fruit.'
    ],
    [
      'l1',
      'Lunch',
      'Entrée and sides',
      'Choose chicken, turkey, or beans with rice, potatoes, pasta, or a roll. Add a side you like.'
    ],
    [
      'l2',
      'Lunch',
      'Pizza or pasta plate',
      'Start with pizza or pasta. Add fruit and milk or yogurt if you want more food.'
    ],
    [
      'l3',
      'Lunch',
      'Sandwich or wrap',
      'Pack or buy a turkey-cheddar sandwich or a bean wrap. Add fruit and yogurt or milk.'
    ],
    [
      'l4',
      'Lunch',
      'Burrito bowl',
      'Pick rice, beans or chicken, salsa, and a side. Add cheese or avocado if available.'
    ],
    [
      's1',
      'Snack',
      'PB&J and banana',
      'Pack 2 slices bread, 2 tbsp peanut butter, 1 tbsp jam, and a banana. Seed butter also works.',
      [485, 14, 72, 18]
    ],
    [
      's2',
      'Snack',
      'Yogurt crunch cup',
      'Pack ¾ cup plain 2% Greek yogurt, ⅓ cup granola, and ½ cup berries. Keep the granola separate.',
      [310, 22, 40, 9]
    ],
    [
      's3',
      'Snack',
      'Banana smoothie',
      'Blend 1 cup 2% milk, ½ cup plain 2% Greek yogurt, a banana, and 1 tbsp smooth peanut butter.',
      [400, 24, 46, 16]
    ],
    [
      's4',
      'Snack',
      'Turkey-cheddar roll-up',
      'Roll 2 oz turkey and 1 oz cheddar in a medium tortilla. Pack an apple.',
      [410, 24, 50, 15]
    ],
    [
      's5',
      'Snack',
      'Shelf-stable snack',
      'Pack 1 oz almonds, ¼ cup raisins, and an unopened 8 oz carton of shelf-stable 2% milk.',
      [405, 15, 51, 19]
    ],
    [
      'd1',
      'Dinner',
      'Chicken rice bowl',
      'Heat 1½ cups cooked rice, 4 oz cooked chicken, and ½ cup broccoli. Add 1 tsp olive oil and seasoning.',
      [560, 44, 72, 10]
    ],
    [
      'd2',
      'Dinner',
      'Turkey tomato pasta',
      'Toss 1½ cups cooked pasta with 3 oz cooked lean ground turkey, ½ cup marinara, and 1 tbsp Parmesan.',
      [560, 38, 75, 14]
    ],
    [
      'd3',
      'Dinner',
      'Bean and cheese burrito',
      'Fill a medium tortilla with ½ cup beans, ½ cup rice, 1 oz cheddar, 2 tbsp salsa, and ¼ avocado.',
      [560, 22, 73, 21]
    ],
    [
      'd4',
      'Dinner',
      'Salmon and potato',
      'Serve 4 oz cooked salmon with a medium baked potato, ½ cup broccoli, and 1 tbsp olive oil.',
      [540, 31, 43, 28]
    ],
    [
      'd5',
      'Dinner',
      'Five-minute bowl',
      'Use microwave rice, frozen vegetables, and precooked chicken or canned beans. Add a sauce you like.'
    ]
  ],
  moves: [
    [
      'hip',
      'Hip flexor stretch',
      '20–30 sec per side',
      'Half-kneel and gently tuck your pelvis. Use a standing split stance if you prefer.'
    ],
    [
      'ham',
      'Seated hamstring stretch',
      '20–30 sec per side',
      'Extend one leg and hinge forward gently from the hips.'
    ],
    [
      'calf',
      'Standing calf stretch',
      '20–30 sec per side',
      'Stand in a short split stance with the back heel down.'
    ],
    ['ankle', 'Seated ankle circles', '5 each way per side', 'Sit and circle your feet slowly.'],
    ['shoulder', 'Shoulder rolls', '5 each way', 'Let your arms hang and slowly circle your shoulders.'],
    ['turn', 'Standing trunk turns', '5 per side', 'Gently turn your chest with arms relaxed.'],
    [
      'figure',
      'Lying figure-four',
      '20–30 sec per side',
      'Cross your ankle over the opposite thigh and ease into a gentle stretch.'
    ],
    ['tuck', 'Chin tucks', '5 slow reps', 'Look straight ahead and gently glide your head back.']
  ]
};
