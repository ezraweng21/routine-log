'use strict';
const cookbooks = {
  bulking: {
    name: 'Bulking kitchen',
    intro: 'Rice bowls, pasta, shakes and wraps with a protein source and room for a bigger portion.',
    cover: 'chicken-pesto'
  },
  cooking: {
    name: 'Learn to cook',
    intro:
      'Learn a technique in each dish. The instructions show what to look, listen and feel for as you cook.',
    cover: 'tomato-garlic'
  }
};
const dishList = [
  [
    'b1',
    'bulking',
    'Breakfast',
    'Banana peanut butter oats',
    10,
    1,
    'Stovetop',
    'A hot breakfast from one small pot.',
    [
      ['½ cup rolled oats', 40, 173904],
      ['1 cup 2% milk', 244, 171267],
      ['1 banana, peeled', 118, 173944],
      ['1 tbsp peanut butter', 16, 174294]
    ],
    [
      'Bring the oats and milk to a gentle simmer. Stir over medium-low heat until the oats soften and leave a trail behind your spoon, about 5 minutes.',
      'Mash half the banana into the oats. Slice the rest on top and swirl in the peanut butter.'
    ],
    'Add a spoonful of nut or seed butter for a richer bowl.'
  ],
  [
    'b4',
    'bulking',
    'Breakfast',
    'Egg and bean breakfast burrito',
    12,
    1,
    'Skillet',
    'Eggs, black beans and melted cheddar in a warm tortilla.',
    [
      ['2 large eggs', 100, 171287],
      ['⅓ cup cooked black beans', 57, 173735],
      ['1 medium flour tortilla', 49, 167535],
      ['1 oz cheddar', 28, 173414],
      ['1 tsp olive oil', 4.5, 171413]
    ],
    [
      'Warm the tortilla in a dry skillet and set it aside. Beat the eggs with a fork.',
      'Add oil to the skillet over medium-low heat. Fold the eggs and beans together until the eggs are set, then add the cheddar.',
      'Spoon the filling onto the tortilla. Fold in the sides, roll tightly and toast seam-side down.'
    ],
    'Add cooked rice for a larger burrito, or serve it alongside.'
  ],
  [
    'd1',
    'bulking',
    'Dinner',
    'Chicken and broccoli rice bowl',
    12,
    1,
    'Meal prep',
    'A quick bowl that starts with cooked chicken and rice.',
    [
      ['1½ cups cooked rice', 237, 168878],
      ['4 oz cooked chicken breast', 113, 171477],
      ['½ cup cooked broccoli', 78, 169967],
      ['1 tsp olive oil', 4.5, 171413]
    ],
    [
      'Cut the chicken into bite-sized pieces. Put the chicken, rice and broccoli in a microwave-safe bowl with a splash of water.',
      'Cover loosely and heat, stirring partway through, until leftovers reach 165°F / 74°C throughout. Finish with olive oil and season to taste.'
    ],
    'Change the flavor with salsa or pesto. Log the sauce separately if you add it.'
  ],
  [
    'chicken-pesto',
    'bulking',
    'Dinner',
    'Chicken pesto pasta',
    20,
    2,
    'Batch cooking',
    'A two-portion pasta that reheats well with a splash of water.',
    [
      ['6 oz dry fusilli', 170, 169736],
      ['8 oz cooked chicken breast', 227, 171477],
      ['¼ cup basil pesto', 64, 171582],
      ['2 tbsp grated Parmesan', 10, 171247]
    ],
    [
      'Boil pasta according to the package. Reserve half a cup of pasta water before draining.',
      'Slice the chicken and warm it in a skillet with a splash of water. Bring previously cooked leftovers to 165°F / 74°C.',
      'Off the heat, toss pasta, chicken, pesto and Parmesan. Add the pasta water a spoonful at a time until the sauce coats the spirals. Divide into two portions.'
    ],
    'White beans also work in place of the chicken.'
  ],
  [
    'beef-rice',
    'bulking',
    'Lunch',
    'Beef burrito bowl',
    20,
    2,
    'Batch cooking',
    'Seasoned beef, rice, black beans and avocado in one bowl.',
    [
      ['2 cups cooked rice', 316, 168878],
      ['8 oz browned lean ground beef (about 10 oz raw)', 227, 171794],
      ['1 cup cooked black beans', 172, 173735],
      ['1 small avocado, flesh only', 100, 171705],
      ['1 oz cheddar', 28, 173414],
      ['¼ cup salsa', 64, 174524],
      ['1 tsp chili powder', 3, 171319]
    ],
    [
      'Brown the raw beef in a skillet, breaking it up, until it reaches 160°F / 71°C. Stir in chili powder and a spoonful of water.',
      'Warm the rice and beans. Divide between two bowls and add the beef.',
      'Top with avocado, cheese and salsa. Keep cold toppings separate if packing for later.'
    ],
    'Spoon the filling into a tortilla when you want a wrap.'
  ],
  [
    'chocolate-shake',
    'bulking',
    'Snack',
    'Chocolate peanut butter shake',
    5,
    1,
    'Blender',
    'A thick shake made with milk, yogurt, fruit and nut butter.',
    [
      ['1 cup 2% milk', 244, 171267],
      ['½ cup low-fat Greek yogurt', 120, 170903],
      ['1 banana', 118, 173944],
      ['2 tbsp peanut butter', 32, 174294],
      ['1 tbsp unsweetened cocoa', 5, 169593]
    ],
    [
      'Pour milk into the blender first. Add yogurt, banana, peanut butter and cocoa.',
      'Blend until smooth. Thin with a splash of water, or use frozen banana for a thicker shake.'
    ],
    'Seed butter works too. Use its label if you want to adjust the estimate.'
  ],
  [
    's2',
    'bulking',
    'Snack',
    'Blueberry yogurt crunch cup',
    5,
    1,
    'No cook',
    'Keep the topping separate until you eat so it stays crisp.',
    [
      ['¾ cup low-fat Greek yogurt', 170, 170903],
      ['⅓ cup granola', 40, 171646],
      ['½ cup blueberries', 74, 171711]
    ],
    [
      'Layer half the yogurt and berries in a cup, then repeat.',
      'Keep chilled and scatter the granola over the top just before eating.'
    ],
    'Add nuts or seeds for a more substantial snack.'
  ],
  [
    'turkey-chili-mac',
    'bulking',
    'Dinner',
    'Turkey chili mac',
    30,
    3,
    'Batch cooking',
    'Macaroni, beans and turkey in a thick tomato sauce.',
    [
      ['6 oz dry macaroni', 170, 169736],
      ['9 oz cooked ground turkey (about 12 oz raw)', 255, 171506],
      ['1 can kidney beans, drained', 250, 174285],
      ['1 can diced tomatoes with juice', 400, 170051],
      ['½ onion, diced', 75, 170000],
      ['2 oz cheddar', 56, 173414],
      ['1 tsp olive oil', 4.5, 171413],
      ['2 tsp chili powder', 6, 171319]
    ],
    [
      'Boil and drain the pasta. Meanwhile soften the onion in oil in a deep skillet.',
      'Brown the raw turkey, breaking it up until it reaches 165°F / 74°C. Stir in chili powder, tomatoes and beans.',
      'Simmer for about 8 minutes. Fold in the macaroni and cheese, then divide into three portions.'
    ],
    'Add a splash of water to loosen the sauce when reheating.'
  ],
  [
    'd3',
    'bulking',
    'Dinner',
    'Bean and cheese burrito',
    12,
    1,
    'Skillet',
    'Rice, black beans and avocado make a filling meatless wrap.',
    [
      ['1 large flour tortilla', 60, 167535],
      ['½ cup cooked black beans', 86, 173735],
      ['½ cup cooked rice', 79, 168878],
      ['1 oz cheddar', 28, 173414],
      ['2 tbsp salsa', 32, 174524],
      ['¼ avocado, flesh only', 50, 171705]
    ],
    [
      'Warm the rice and beans together. Mash a few beans with a fork so the filling holds together.',
      'Warm the tortilla until pliable, add the hot filling, cheese, salsa and avocado. Fold in both ends and roll.'
    ],
    'Toast the seam in a dry skillet to help the wrap hold its shape.'
  ],
  [
    'b2',
    'cooking',
    'Breakfast',
    'Scrambled eggs on toast',
    10,
    1,
    'Control pan heat',
    'Learn to fold tender curds over gentle heat.',
    [
      ['2 large eggs', 100, 171287],
      ['2 slices whole-wheat bread', 56, 172688],
      ['1 oz cheddar', 28, 173414],
      ['1 tsp olive oil', 4.5, 171413],
      ['1 orange, peeled', 131, 169097]
    ],
    [
      'Beat the eggs together, toast the bread and warm the oil in a small pan over medium-low heat.',
      'Pour in the eggs. When the edges set, sweep a spatula across the pan and tilt the pan so liquid fills the gap.',
      'Fold in the cheese. Serve when the curds have set with no runny egg. Add toast and orange segments.'
    ],
    'If the eggs hiss loudly or brown immediately, lift the pan off the heat briefly.'
  ],
  [
    'tomato-garlic',
    'cooking',
    'Dinner',
    'Tomato and garlic spaghetti',
    25,
    2,
    'Finish pasta in sauce',
    'Use a little starchy cooking water to help sauce cling to spaghetti.',
    [
      ['6 oz dry spaghetti', 170, 169736],
      ['1 can diced tomatoes', 400, 170051],
      ['3 garlic cloves, sliced', 9, 169230],
      ['1 tbsp olive oil', 13.5, 171413],
      ['2 tbsp grated Parmesan', 10, 171247]
    ],
    [
      'Warm garlic in the oil over medium-low heat until fragrant. Add tomatoes before the garlic browns. Crush with a spoon and simmer for 12–15 minutes.',
      'Boil spaghetti until just shy of the package time. Reserve half a cup of cooking water, then drain.',
      'Toss pasta with the sauce for a minute. Add cheese and a splash of pasta water. Stop when the noodles are coated.'
    ],
    'Try the same technique with penne or fusilli.'
  ],
  [
    'crispy-tofu',
    'cooking',
    'Dinner',
    'Crisp tofu stir-fry',
    25,
    2,
    'Sear in batches',
    'Give the tofu a crust before adding the vegetables.',
    [
      ['1 block firm tofu, drained', 350, 172448],
      ['2 cups broccoli florets', 180, 170379],
      ['1 red pepper, sliced', 120, 170108],
      ['2 cups cooked rice', 316, 168878],
      ['1 tbsp olive oil', 13.5, 171413],
      ['1 tbsp soy sauce', 16, 174277]
    ],
    [
      'Pat tofu dry, cube it and spread in one layer in a hot oiled skillet. Let each face brown before turning.',
      'Set tofu aside. Stir-fry broccoli and pepper with a splash of water until bright and just tender.',
      'Return tofu to the pan, add soy sauce and toss. Serve over the hot rice.'
    ],
    'Use two batches if the tofu pieces crowd the pan.'
  ],
  [
    's8',
    'cooking',
    'Snack',
    'Black bean quesadilla',
    12,
    1,
    'Toast a tortilla',
    'Melt the filling while the outside turns golden.',
    [
      ['1 large flour tortilla', 60, 167535],
      ['⅓ cup cooked black beans', 57, 173735],
      ['1 oz shredded cheddar', 28, 173414]
    ],
    [
      'Mash the beans coarsely. Layer cheese, beans and the rest of the cheese on half the tortilla. Fold it closed.',
      'Cook in a dry skillet over medium-low heat. When the underside is speckled gold, flip with a broad spatula.',
      'Once both sides are crisp and the cheese has melted, rest for a minute and cut into wedges.'
    ],
    'Turn the heat down if the tortilla browns before the cheese melts.'
  ],
  [
    'roast-veg',
    'cooking',
    'Dinner',
    'Crisp potatoes and broccoli',
    45,
    2,
    'Roast in stages',
    'Two side servings. Start the potatoes first so everything finishes together.',
    [
      ['2 medium potatoes', 350, 170026],
      ['1 small head broccoli', 220, 170379],
      ['1½ tbsp olive oil', 20, 171413]
    ],
    [
      'Heat oven to 425°F / 220°C. Cut the potatoes into bite-sized pieces, dry and toss with two-thirds of the oil.',
      'Spread potatoes cut-side down and roast for 20 minutes. Toss broccoli florets with remaining oil and add them to the pan.',
      'Roast another 12–18 minutes until a fork slides into the potato centers and the broccoli tips turn brown.'
    ],
    'Use two trays if the vegetables would overlap.'
  ],
  [
    'lentil-dal',
    'cooking',
    'Dinner',
    'Tomato red lentil dal',
    30,
    3,
    'Simmer lentils',
    'Red lentils soften into a thick, spoonable dal.',
    [
      ['1 cup dry red lentils', 192, 172420],
      ['1 can diced tomatoes', 400, 170051],
      ['1 onion, diced', 110, 170000],
      ['2 garlic cloves, minced', 6, 169230],
      ['2 tsp curry powder', 4, 170924],
      ['1 tbsp olive oil', 13.5, 171413]
    ],
    [
      'Rinse the lentils. Soften onion in the oil. Stir in garlic and curry powder until fragrant.',
      'Add lentils, tomatoes and 3 cups water. Bring to a simmer and cook 15–22 minutes, stirring from the bottom regularly.',
      'When the lentils break down, add a splash of water to reach the consistency you like. Season and divide into three portions.'
    ],
    'Serve with bread or rice. The estimate covers the dal alone.'
  ],
  [
    'egg-fried-rice',
    'cooking',
    'Lunch',
    'Egg fried rice',
    15,
    2,
    'Stir-fry in a hot pan',
    'Chilled cooked rice separates into individual grains.',
    [
      ['2 cups cooked, promptly chilled rice', 316, 168878],
      ['2 large eggs', 100, 171287],
      ['1 cup cooked peas and carrots', 150, 170018],
      ['1 tbsp soy sauce', 16, 174277],
      ['1 tbsp olive oil', 13.5, 171413]
    ],
    [
      'Beat the eggs and scramble in half the oil until set. Move to a plate.',
      'Add remaining oil, rice and vegetables to the hot pan. Break up clumps and toss until the leftover rice reaches 165°F / 74°C.',
      'Return the eggs, pour soy sauce around the edge and toss everything together.'
    ],
    'Use rice refrigerated promptly after cooking.'
  ],
  [
    'd4',
    'cooking',
    'Dinner',
    'Lemon salmon and baked potato',
    50,
    1,
    'Check doneness',
    'Start the potato first and finish the fish with a thermometer.',
    [
      ['1 medium potato', 175, 170026],
      ['1 raw salmon fillet', 140, 175167],
      ['½ cup broccoli florets', 75, 170379],
      ['1 tbsp olive oil', 13.5, 171413],
      ['1 tbsp lemon juice', 15, 167747]
    ],
    [
      'Heat oven to 425°F / 220°C. Halve the potato, rub with a little oil and roast cut-side down until nearly tender, about 25–30 minutes.',
      'Add broccoli and salmon, skin-side down, to the tray and coat with remaining oil.',
      'Roast until the thickest part of the salmon reaches 145°F / 63°C, usually 10–15 minutes depending on thickness. Finish with lemon.'
    ],
    'Remove the fish when it reaches temperature, even if the potato needs longer.'
  ],
  [
    'rice-pilaf',
    'cooking',
    'Lunch',
    'Fluffy onion rice pilaf',
    30,
    3,
    'Cook rice by absorption',
    'Three side servings. Practice the covered simmer and resting step.',
    [
      ['1 cup dry long-grain rice', 185, 168877],
      ['½ onion, finely diced', 75, 170000],
      ['1 tbsp butter', 14, 173430],
      ['1 tbsp chopped parsley', 4, 170416]
    ],
    [
      'Melt butter in a lidded saucepan. Soften the onion and stir in rice for a minute until the grains look glossy.',
      'Add the package amount of water for one cup of dry rice. Bring to a simmer, cover tightly and reduce heat to low.',
      'Cook for the package time. Turn off the heat and leave covered for 5–10 minutes. Fluff with a fork and add parsley.'
    ],
    'Keeping the lid closed traps the steam the rice needs.'
  ]
];
const curatedDishes = new Map(
  dishList.map(([id, book, slot, name, minutes, yieldCount, skill, intro, ingredients, steps, tip]) => [
    id,
    { id, book, slot, name, minutes, yieldCount, skill, intro, ingredients, steps, tip }
  ])
);
const dishPhotos = {
  bulk: ['b1', 'b4', 'd1', 'chicken-pesto', 'beef-rice', 'chocolate-shake', 's2', 'turkey-chili-mac', 'd3'],
  cook: [
    'b2',
    'tomato-garlic',
    'crispy-tofu',
    's8',
    'roast-veg',
    'lentil-dal',
    'egg-fried-rice',
    'd4',
    'rice-pilaf'
  ],
  pantry: ['b3', 'b5', 'b6', 'b7', 'l1', 'l2', 'l3', 'l4', 'l5'],
  snacks: ['l6', 'l7', 'l8', 's1', 's3', 's4', 's5', 's6', 's7'],
  supper: ['s9', 's10', 'd2', 'd5', 'd6', 'd7', 'd9', 'd10', 'l9']
};
const foodPictures = Object.fromEntries(
  Object.entries(dishPhotos).flatMap(([sheet, ids]) => ids.map((id, i) => [id, { sheet, i }]))
);
for (const [id, base] of Object.entries({ b8: 's2', b9: 'd1', d8: 'crispy-tofu', d11: 'd2' }))
  foodPictures[id] = foodPictures[base];
function dishNutrition(d) {
  return [0, 1, 2, 3].map((i) => {
    const unit = i === 0 ? 1 : 10;
    return (
      Math.round(
        (d.ingredients.reduce((sum, [, g, fdc]) => sum + (g * dishNutrients[fdc][i]) / 100, 0) /
          d.yieldCount) *
          unit
      ) / unit
    );
  });
}
function cookbookRows(previous) {
  return [
    ...Array.from(curatedDishes.values(), (d) => [
      d.id,
      d.slot,
      d.name,
      d.intro,
      dishNutrition(d),
      null,
      d.book
    ]),
    ...previous.filter(([id]) => !curatedDishes.has(id))
  ];
}
