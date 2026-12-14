'use strict';

// Each drawing uses a 360 by 235 stage. Poses are shown from the side unless marked as front views.
const motion = {};
const point = (x, y) => [x, y];
function pose(head, shoulder, hip, arm, leg, farArm, farLeg, front = false) {
  const offset = (p, x) => point(p[0] + x, p[1]);
  return {
    head,
    shoulder,
    hip,
    arms: [
      [front ? offset(shoulder, -16) : offset(shoulder, 4), ...(farArm || arm.map((p) => offset(p, 4)))],
      [front ? offset(shoulder, 16) : shoulder, ...arm]
    ],
    legs: [
      [front ? offset(hip, -9) : offset(hip, 4), ...(farLeg || leg.map((p) => offset(p, 4)))],
      [front ? offset(hip, 9) : hip, ...leg]
    ]
  };
}
function addMotion(id, start, end, equipment, phases, options = {}) {
  motion[id] = { start, end, equipment, phases, ...options };
}

const floorPress = (height, elbowX, wristX, farHeight = height, farElbow = elbowX, farWrist = wristX) =>
  pose(
    [111, 188],
    [137, 184],
    [208, 189],
    [
      [elbowX, height < 160 ? 155 : 196],
      [wristX, height]
    ],
    [
      [239, 154],
      [269, 199]
    ],
    [
      [farElbow, farHeight < 160 ? 154 : 194],
      [farWrist, farHeight]
    ]
  );
for (const [id, start, end] of [
  ['floor-press', floorPress(164, 158, 156), floorPress(122, 140, 137)],
  ['floor-one', floorPress(164, 158, 156, 190, 168, 189), floorPress(122, 140, 137, 190, 168, 189)],
  ['floor-neutral', floorPress(166, 161, 159), floorPress(123, 146, 142)],
  ['floor-squeeze', floorPress(167, 169, 163, 170, 158, 163), floorPress(125, 147, 142, 129, 134, 142)]
])
  addMotion(id, start, end, 'dumbbells', ['Weights near chest', 'Press up'], { oneWeight: id === 'floor-one' });

function pushPose(low, variant) {
  if (variant === 'wall')
    return low
      ? pose(
          [121, 87],
          [130, 104],
          [160, 145],
          [
            [113, 139],
            [82, 108]
          ],
          [
            [181, 174],
            [205, 201]
          ]
        )
      : pose(
          [156, 81],
          [162, 100],
          [182, 145],
          [
            [123, 105],
            [82, 108]
          ],
          [
            [191, 175],
            [205, 201]
          ]
        );
  if (variant === 'pike')
    return low
      ? pose(
          [119, 177],
          [137, 156],
          [193, 100],
          [
            [141, 182],
            [148, 200]
          ],
          [
            [225, 149],
            [255, 198]
          ]
        )
      : pose(
          [145, 113],
          [154, 128],
          [194, 89],
          [
            [151, 166],
            [148, 200]
          ],
          [
            [225, 147],
            [255, 198]
          ]
        );
  const grounded = variant === 'knee';
  const hand = variant === 'close' ? 125 : 137;
  const bottom = pose(
    [100, 183],
    [130, 179],
    [202, 183],
    [
      [161, 191],
      [hand, 200]
    ],
    [
      [grounded ? 260 : 255, grounded ? 198 : 186],
      [302, 199]
    ]
  );
  const top = pose(
    [116, 131],
    [143, 143],
    [211, 163],
    [
      [141, 172],
      [hand, 200]
    ],
    [
      [grounded ? 260 : 256, grounded ? 198 : 182],
      [302, 199]
    ]
  );
  return low ? bottom : top;
}
for (const [id, style] of [
  ['push-up', 'full'],
  ['push-pause', 'full'],
  ['push-knee', 'knee'],
  ['push-wall', 'wall'],
  ['push-negative', 'full'],
  ['push-pike', 'pike'],
  ['push-close', 'close']
]) {
  addMotion(
    id,
    pushPose(false, style),
    pushPose(true, style),
    style === 'wall' ? 'wall-left' : '',
    style === 'pike' ? ['Hips high', 'Lower head between hands'] : ['Arms long', 'Lower with control'],
    { pause: id === 'push-pause', reset: id === 'push-negative' ? pushPose(true, 'knee') : null }
  );
}

function rowPose(pulled, variant) {
  const elbow = pulled ? (variant === 'wide' ? [216, 88] : [214, 108]) : [178, 127];
  const hand = pulled ? (variant === 'wide' ? [198, 130] : [206, 143]) : [177, 164];
  return pose(
    [148, 77],
    [173, 90],
    [231, 129],
    [elbow, hand],
    [
      [216, 164],
      [226, 197]
    ],
    variant === 'one'
      ? [
          [188, 130],
          [221, 156]
        ]
      : null,
    [
      [249, 164],
      [254, 198]
    ]
  );
}
for (const [id, variant, gear] of [
  ['row-bar', 'normal', 'barbell'],
  ['row-under', 'normal', 'barbell'],
  ['row-one', 'one', 'dumbbells'],
  ['row-db', 'normal', 'dumbbells'],
  ['row-wide', 'wide', 'dumbbells'],
  ['row-pause', 'normal', 'dumbbells']
])
  addMotion(
    id,
    rowPose(false, variant),
    rowPose(true, variant),
    gear,
    ['Let the arms lengthen', variant === 'wide' ? 'Row with elbows out' : 'Pull toward your ribs'],
    { oneWeight: variant === 'one', pause: id === 'row-pause' }
  );

function pullPose(amount, assisted) {
  const head = 84 - 55 * amount,
    shoulder = 107 - 56 * amount,
    hip = 157 - 55 * amount;
  return pose(
    [180, head],
    [180, shoulder],
    [181, hip],
    [
      [207 + 13 * amount, 65 + 8 * amount],
      [213, 36]
    ],
    assisted
      ? [
          [189, 177 - 15 * amount],
          [184, 200]
        ]
      : [
          [189, hip + 28],
          [188, hip + 50]
        ],
    [
      [153 - 13 * amount, 65 + 8 * amount],
      [147, 36]
    ],
    assisted
      ? [
          [170, 180 - 15 * amount],
          [165, 200]
        ]
      : [
          [172, hip + 28],
          [172, hip + 50]
        ],
    true
  );
}
for (const [id, height, assisted, endLabel] of [
  ['pull-up', 1, false, 'Chin clears the bar'],
  ['chin-up', 1, false, 'Chin clears the bar'],
  ['pull-assist', 1, true, 'Press lightly through feet'],
  ['pull-partial', 0.52, false, 'Pull as high as you control'],
  ['pull-scap', 0.13, false, 'Small shoulder-blade pull'],
  ['hang-active', 0.065, false, 'Hold still']
]) {
  const start = pullPose(0, assisted);
  const end = pullPose(height, assisted);
  if (id === 'pull-scap' || id === 'hang-active') {
    end.arms = start.arms.map((arm, i) => [end.arms[i][0], [arm[1][0], arm[1][1] - 2], arm[2]]);
  }
  addMotion(id, start, end, 'pull-bar', [assisted ? 'Feet supported' : 'Long-arm hang', endLabel]);
}

function dipPose(low, leaning, assisted) {
  const shoulder = low ? [leaning ? 156 : 172, 101] : [leaning ? 170 : 180, 69];
  return pose(
    [shoulder[0] - 4, shoulder[1] - 21],
    shoulder,
    [183, low ? 151 : 121],
    [
      [low ? 206 : 187, low ? 112 : 96],
      [193, 127]
    ],
    assisted
      ? [
          [205, 174],
          [209, 201]
        ]
      : [
          [206, low ? 174 : 146],
          [192, low ? 188 : 170]
        ]
  );
}
for (const [id, lean, assisted] of [
  ['dip-lean', true, false],
  ['dip-upright', false, false],
  ['dip-assist', true, true]
])
  addMotion(id, dipPose(false, lean, assisted), dipPose(true, lean, assisted), 'dip-bars', [
    'Support on long arms',
    assisted ? 'Lower with feet helping' : 'Lower to a comfortable depth'
  ]);

function upright(arm, farArm, legs) {
  return pose(
    [180, 46],
    [180, 70],
    [180, 124],
    arm,
    legs?.[0] || [
      [194, 160],
      [194, 199]
    ],
    farArm,
    legs?.[1] || [
      [166, 160],
      [166, 199]
    ],
    true
  );
}
const drop = [
    [207, 99],
    [212, 128]
  ],
  dropFar = [
    [153, 99],
    [148, 128]
  ];
for (const [id, gear] of [
  ['shrug-db', 'dumbbells'],
  ['shrug-bar', 'barbell']
]) {
  addMotion(
    id,
    upright(drop, dropFar),
    pose(
      [180, 46],
      [180, 62],
      [180, 124],
      [
        [208, 91],
        [212, 120]
      ],
      [
        [194, 160],
        [194, 199]
      ],
      [
        [152, 91],
        [148, 120]
      ],
      [
        [166, 160],
        [166, 199]
      ],
      true
    ),
    gear,
    ['Shoulders relaxed', 'Lift shoulders straight up']
  );
}
for (const one of [false, true])
  addMotion(
    one ? 'overhead-one' : 'overhead',
    upright(
      [
        [224, 92],
        [222, 60]
      ],
      one
        ? dropFar
        : [
            [136, 92],
            [138, 60]
          ]
    ),
    upright(
      [
        [203, 46],
        [202, 17]
      ],
      one
        ? dropFar
        : [
            [157, 46],
            [158, 17]
          ]
    ),
    'dumbbells',
    ['Weights at shoulder height', 'Press overhead'],
    { oneWeight: one }
  );
addMotion(
  'raise-front',
  pose(
    [178, 44],
    [179, 67],
    [184, 123],
    [
      [180, 97],
      [181, 127]
    ],
    [
      [182, 158],
      [180, 199]
    ]
  ),
  pose(
    [178, 44],
    [179, 67],
    [184, 123],
    [
      [151, 71],
      [119, 72]
    ],
    [
      [182, 158],
      [180, 199]
    ]
  ),
  'dumbbells',
  ['Arms by your sides', 'Raise in front']
);
for (const bent of [false, true])
  addMotion(
    bent ? 'raise-bent' : 'raise-lateral',
    upright(
      bent
        ? [
            [210, 101],
            [221, 86]
          ]
        : drop,
      bent
        ? [
            [150, 101],
            [139, 86]
          ]
        : dropFar
    ),
    upright(
      bent
        ? [
            [234, 77],
            [237, 57]
          ]
        : [
            [229, 75],
            [261, 80]
          ],
      bent
        ? [
            [126, 77],
            [123, 57]
          ]
        : [
            [131, 75],
            [99, 80]
          ]
    ),
    'dumbbells',
    ['Start low', 'Lift arms out to the sides']
  );
function pronePose(style, up) {
  if (style === 'fly')
    return pose(
      [180, 74],
      [180, 96],
      [180, 132],
      up
        ? [
            [233, 100],
            [262, 106]
          ]
        : [
            [208, 123],
            [212, 153]
          ],
      [
        [200, 167],
        [209, 200]
      ],
      up
        ? [
            [127, 100],
            [98, 106]
          ]
        : [
            [152, 123],
            [148, 153]
          ],
      [
        [160, 167],
        [151, 200]
      ],
      true
    );
  const arm =
    style === 'w'
      ? [
          [226, up ? 118 : 133],
          [244, up ? 93 : 108]
        ]
      : [
          [229, up ? 109 : 121],
          [263, up ? 102 : 124]
        ];
  // Prone drills use an overhead view so both arms remain readable.
  return pose(
    [180, 71],
    [180, 104],
    [180, 153],
    arm,
    [
      [195, 177],
      [198, 204]
    ],
    arm.map(([x, y]) => [360 - x, y]),
    [
      [165, 177],
      [162, 204]
    ],
    true
  );
}
for (const [id, style] of [
  ['fly-rear', 'fly'],
  ['prone-t', 't'],
  ['prone-w', 'w']
])
  addMotion(
    id,
    pronePose(style, false),
    pronePose(style, true),
    style === 'fly' ? 'dumbbells' : 'mat',
    ['Begin with arms relaxed', 'Lift outward under control'],
    { note: style === 'fly' ? 'Front view with torso hinged' : 'Overhead view' }
  );
for (const [id, gear] of [
  ['curl-db', 'dumbbells'],
  ['curl-bar', 'barbell'],
  ['curl-hammer', 'dumbbells'],
  ['curl-cross', 'dumbbells'],
  ['curl-reverse', 'barbell']
])
  addMotion(
    id,
    upright(drop, dropFar),
    upright(
      [[205, 100], id === 'curl-cross' ? [177, 76] : [218, 68]],
      id === 'curl-cross'
        ? dropFar
        : [
            [155, 100],
            [142, 68]
          ]
    ),
    gear,
    ['Elbows long', 'Curl without moving upper arms'],
    { grips: id === 'curl-hammer' || id === 'curl-cross' ? 'vertical' : null, oneWeight: id === 'curl-cross' }
  );
const concentration = (up) =>
  pose(
    [167, 69],
    [171, 90],
    [204, 136],
    [[185, 150], up ? [174, 116] : [161, 174]],
    [
      [187, 157],
      [167, 199]
    ],
    [
      [195, 110],
      [221, 133]
    ],
    [
      [244, 159],
      [253, 199]
    ]
  );
addMotion(
  'curl-conc',
  concentration(false),
  concentration(true),
  'dumbbells',
  ['Arm braced on thigh', 'Curl from the elbow'],
  { oneWeight: true }
);
const lyingExtension = (up) =>
  pose(
    [111, 188],
    [137, 184],
    [208, 189],
    [[142, 146], up ? [146, 116] : [110, 154]],
    [
      [239, 154],
      [269, 199]
    ]
  );
addMotion('extend-floor', lyingExtension(false), lyingExtension(true), 'dumbbells', [
  'Bend the elbows',
  'Straighten the elbows'
]);
addMotion(
  'extend-over',
  upright(
    [
      [199, 43],
      [199, 70]
    ],
    [
      [161, 43],
      [171, 70]
    ]
  ),
  upright(
    [
      [197, 44],
      [185, 16]
    ],
    [
      [163, 44],
      [175, 16]
    ]
  ),
  'dumbbells',
  ['Weight behind head', 'Straighten the elbows'],
  { oneWeight: true }
);
addMotion('hold-db', upright(drop, dropFar), upright(drop, dropFar), 'dumbbells', [
  'Stand tall',
  'Hold and breathe'
]);
const marchLegs = [
  [
    [199, 127],
    [206, 160]
  ],
  [
    [166, 160],
    [166, 199]
  ]
];
for (const [id, one] of [
  ['carry-db', false],
  ['suitcase', true]
])
  addMotion(
    id,
    upright(drop, dropFar),
    upright(drop, dropFar, marchLegs),
    'dumbbells',
    ['Plant both feet', 'Lift one knee with a steady torso'],
    { oneWeight: one }
  );

function squatPose(low, style) {
  const loaded = style === 'goblet' || style === 'db';
  const h = low ? [203, 142] : [190, 111];
  const s = low ? [158, 110] : [182, 63];
  const arm =
    style === 'goblet'
      ? [
          [s[0] + 9, s[1] + 28],
          [s[0] - 13, s[1] + 16]
        ]
      : style === 'db'
        ? [
            [s[0] - 16, s[1] + 24],
            [s[0] - 7, s[1] - 8]
          ]
        : [
            [s[0] - 28, s[1] + 7],
            [s[0] - 52, s[1] + 7]
          ];
  return pose(
    [s[0] - 5, s[1] - 24],
    s,
    h,
    arm,
    [
      [low ? 161 : 183, low ? 157 : 156],
      [181, 199]
    ],
    loaded ? arm.map(([x, y]) => [x + 8, y - 5]) : null,
    style === 'pistol'
      ? [
          [143, h[1] + 24],
          [106, h[1] + 37]
        ]
      : [
          [low ? 169 : 192, 156],
          [195, 199]
        ]
  );
}
for (const [id, style, gear] of [
  ['squat-body', 'body', ''],
  ['squat-goblet', 'goblet', 'dumbbells'],
  ['squat-db', 'db', 'dumbbells'],
  ['squat-pistol', 'pistol', '']
])
  addMotion(
    id,
    squatPose(false, style),
    squatPose(true, style),
    gear,
    ['Stand tall', 'Sit into a controlled squat'],
    { oneWeight: style === 'goblet' }
  );
function splitPose(low, together) {
  const h = low ? [177, 148] : [166, 111],
    s = [h[0] - 6, h[1] - 49];
  return pose(
    [s[0] - 2, s[1] - 21],
    s,
    h,
    [
      [s[0] + 1, s[1] + 29],
      [s[0] + 1, s[1] + 58]
    ],
    [
      [low ? 129 : 145, low ? 157 : 155],
      [126, 198]
    ],
    null,
    [
      [together ? 172 : 206, low ? 192 : 155],
      [together ? 148 : 228, 199]
    ]
  );
}
addMotion('split-squat', splitPose(false), splitPose(true), '', [
  'Stagger your feet',
  'Lower between your feet'
]);
addMotion('split-db', splitPose(false), splitPose(true), 'dumbbells', [
  'Weights by your sides',
  'Lower between your feet'
]);
addMotion(
  'lunge-back',
  splitPose(false, true),
  splitPose(true),
  '',
  ['Begin standing', 'Step back and lower'],
  { middle: splitPose(false) }
);
addMotion(
  'lunge-side',
  upright(
    [
      [201, 94],
      [181, 104]
    ],
    [
      [159, 94],
      [179, 104]
    ]
  ),
  pose(
    [204, 71],
    [213, 98],
    [227, 148],
    [
      [229, 121],
      [207, 119]
    ],
    [
      [255, 168],
      [261, 198]
    ],
    [
      [194, 123],
      [213, 119]
    ],
    [
      [177, 170],
      [117, 198]
    ],
    true
  ),
  '',
  ['Stand with feet together', 'Step sideways and sit into that hip']
);

function hingePose(low, style) {
  const s = low ? [149, 104] : [182, 65],
    h = low ? [220, 124] : [190, 117];
  const arm = low
    ? [
        [166, 130],
        [177, 161]
      ]
    : [
        [181, 95],
        [179, 126]
      ];
  return pose(
    [s[0] - 7, s[1] - 21],
    s,
    h,
    arm,
    [
      [184, 163],
      [191, 200]
    ],
    null,
    style === 'single' && low
      ? [
          [259, 117],
          [305, 102]
        ]
      : style === 'kick'
        ? [
            [235, 151],
            [237, 201]
          ]
        : [
            [196, 163],
            [205, 200]
          ]
  );
}
for (const [id, style, gear] of [
  ['rdl-bar', 'basic', 'barbell'],
  ['rdl-db', 'basic', 'dumbbells'],
  ['hinge-air', 'basic', ''],
  ['rdl-kick', 'kick', 'dumbbells'],
  ['rdl-single', 'single', 'dumbbells']
])
  addMotion(id, hingePose(false, style), hingePose(true, style), gear, ['Start tall', 'Send hips back']);

function bridgePose(up, style) {
  const h = [198, up ? 160 : 189],
    walk = style === 'walkout' && up;
  return pose(
    [116, 189],
    [140, 191],
    h,
    style === 'loaded'
      ? [
          [166, 182],
          [193, h[1] - 8]
        ]
      : [
          [165, 199],
          [193, 199]
        ],
    [
      [walk ? 252 : 236, walk ? 172 : 143],
      [walk ? 289 : 263, 202]
    ],
    null,
    style === 'single' || (style === 'march' && up)
      ? [
          [223, 113],
          [256, style === 'march' ? 126 : 112]
        ]
      : null
  );
}
for (const [id, style] of [
  ['bridge', 'basic'],
  ['bridge-single', 'single'],
  ['bridge-db', 'loaded'],
  ['bridge-march', 'march'],
  ['walkout', 'walkout']
])
  addMotion(
    id,
    bridgePose(id === 'walkout' || id === 'bridge-march', 'basic'),
    bridgePose(true, style),
    style === 'loaded' ? 'dumbbells' : '',
    [
      id === 'walkout' || id === 'bridge-march' ? 'Start in a steady bridge' : 'Start with hips down',
      id === 'walkout'
        ? 'Walk heels away and back'
        : id === 'bridge-march'
          ? 'Lift one foot without tipping'
          : 'Drive hips up'
    ],
    { oneWeight: style === 'loaded' }
  );
function sideHip(up, inner) {
  const active = inner
    ? [
        [239, up ? 179 : 196],
        [284, up ? 171 : 200]
      ]
    : [
        [242, up ? 159 : 186],
        [289, up ? 135 : 185]
      ];
  const fixed = inner
    ? [
        [241, 159],
        [254, 200]
      ]
    : [
        [244, 197],
        [291, 200]
      ];
  return pose(
    [104, 177],
    [127, 185],
    [199, 191],
    [
      [133, 198],
      [108, 199]
    ],
    active,
    [
      [157, 193],
      [163, 202]
    ],
    fixed
  );
}
for (const inner of [false, true])
  addMotion(inner ? 'hip-inner' : 'hip-outer', sideHip(false, inner), sideHip(true, inner), '', [
    'Stack hips',
    inner ? 'Lift your bottom leg' : 'Raise your top leg'
  ]);

function calfPose(up, style) {
  const h = up && style !== 'toe' ? 8 : 0;
  const bent = style === 'bent';
  return pose(
    [181, 47 - h],
    [182, 70 - h],
    [184, (bent ? 125 : 113) - h],
    [
      [183, 103 - h],
      [188, 134 - h]
    ],
    [
      [bent ? 164 : 185, (bent ? 167 : 153) - h],
      [193, 194 - h]
    ],
    null,
    style === 'single'
      ? [
          [218, 159],
          [211, 174]
        ]
      : null
  );
}
for (const [id, type] of [
  ['calf', 'two'],
  ['calf-db', 'loaded'],
  ['calf-bent', 'bent'],
  ['calf-single', 'single'],
  ['toe-raise', 'toe']
])
  addMotion(
    id,
    calfPose(false, type),
    calfPose(true, type),
    type === 'loaded' ? 'dumbbells' : type === 'toe' ? 'wall-right' : '',
    ['Feet planted', type === 'toe' ? 'Lift toes with heels down' : 'Press through the balls of your feet'],
    { feet: type, oneFoot: type === 'single' }
  );

function absPose(style, up) {
  const curl = style === 'crunch' && up;
  const h = style === 'reverse' && up ? [192, 174] : [202, 194];
  const s = curl ? [146, 172] : [134, 191];
  const a =
    style === 'deadbug'
      ? [
          [142, 157],
          [146, 130]
        ]
      : [
          [151, 187],
          [173, 182]
        ];
  const leg =
    style === 'reverse'
      ? up
        ? [
            [174, 135],
            [215, 146]
          ]
        : [
            [198, 152],
            [243, 153]
          ]
      : style === 'deadbug'
        ? [[202, 149], up ? [253, 199] : [243, 152]]
        : [
            [249, 159],
            [273, 200]
          ];
  return pose(
    curl ? [127, 159] : [113, 191],
    s,
    h,
    a,
    leg,
    null,
    style === 'deadbug'
      ? [
          [207, 147],
          [250, 147]
        ]
      : null
  );
}
for (const [id, style, end] of [
  ['crunch', 'crunch', 'Curl ribs toward pelvis'],
  ['reverse-crunch', 'reverse', 'Curl hips off the floor'],
  ['deadbug', 'deadbug', 'Lower one heel slowly']
])
  addMotion(id, absPose(style, false), absPose(style, true), '', ['Set your starting position', end]);
for (const straight of [false, true]) {
  const start = pose(
    [184, 76],
    [183, 100],
    [185, 153],
    [
      [184, 70],
      [181, 38]
    ],
    [
      [185, 178],
      [185, 201]
    ]
  );
  const end = pose(
    [184, 76],
    [183, 100],
    [183, 153],
    [
      [184, 70],
      [181, 38]
    ],
    straight
      ? [
          [148, 152],
          [113, 151]
        ]
      : [
          [147, 135],
          [141, 160]
        ]
  );
  addMotion(straight ? 'hang-leg' : 'hang-knee', start, end, 'pull-bar', [
    'Still hang',
    straight ? 'Raise nearly straight legs' : 'Bring knees up without swinging'
  ]);
}
const plankPose = (up, side) =>
  pose(
    [118, 142],
    [141, 153],
    [214, up ? 170 : 196],
    [
      [side ? 144 : 140, 198],
      [side ? 161 : 110, 201]
    ],
    [
      [260, 187],
      [301, 197]
    ],
    side
      ? [
          [162, 161],
          [197, up ? 171 : 193]
        ]
      : null
  );
for (const side of [false, true])
  addMotion(side ? 'side-plank' : 'plank', plankPose(false, side), plankPose(true, side), '', [
    'Set your forearm support',
    'Lift hips and breathe'
  ]);
const bird = (up) =>
  pose(
    [116, 143],
    [144, 152],
    [211, 155],
    up
      ? [
          [112, 153],
          [77, 151]
        ]
      : [
          [142, 178],
          [141, 200]
        ],
    up
      ? [
          [250, 151],
          [291, 151]
        ]
      : [
          [211, 195],
          [247, 198]
        ],
    [
      [148, 178],
      [149, 200]
    ],
    [
      [208, 199],
      [240, 202]
    ]
  );
addMotion('bird-dog', bird(false), bird(true), '', ['Hands and knees', 'Reach opposite arm and leg']);

// Reuse the primary movement where the variation changes timing or grip.
motion['floor-pause'] = {
  ...motion['floor-press'],
  start: motion['floor-press'].end,
  end: motion['floor-press'].start,
  pause: true,
  phases: ['Weights over chest', 'Pause at the bottom']
};
motion['push-tempo'] = { ...motion['push-up'], outward: 2400 };
motion['squat-pause'] = { ...motion['squat-body'], pause: true };
motion['push-offset'] = {
  ...motion['push-up'],
  note: 'Far hand set slightly forward',
  start: {
    ...motion['push-up'].start,
    arms: [
      [
        [135, 146],
        [134, 172],
        [120, 200]
      ],
      motion['push-up'].start.arms[1]
    ]
  },
  end: {
    ...motion['push-up'].end,
    arms: [
      [
        [133, 179],
        [148, 187],
        [120, 200]
      ],
      motion['push-up'].end.arms[1]
    ]
  }
};
addMotion(
  'push-archer',
  pose(
    [180, 60],
    [180, 90],
    [181, 144],
    [
      [213, 104],
      [257, 120]
    ],
    [
      [203, 174],
      [221, 208]
    ],
    [
      [147, 104],
      [105, 120]
    ],
    [
      [156, 174],
      [139, 208]
    ],
    true
  ),
  pose(
    [218, 85],
    [218, 111],
    [192, 148],
    [
      [261, 101],
      [257, 120]
    ],
    [
      [206, 174],
      [221, 208]
    ],
    [
      [151, 113],
      [105, 120]
    ],
    [
      [158, 174],
      [139, 208]
    ],
    true
  ),
  'mat',
  ['Start with wide hands', 'Shift chest toward one hand'],
  { note: 'Overhead view' }
);
addMotion(
  'floor-fly',
  pose(
    [180, 73],
    [180, 101],
    [180, 154],
    [
      [227, 103],
      [263, 111]
    ],
    [
      [203, 179],
      [210, 200]
    ],
    [
      [132, 103],
      [97, 111]
    ],
    [
      [157, 179],
      [150, 200]
    ],
    true
  ),
  pose(
    [180, 73],
    [180, 101],
    [180, 154],
    [
      [218, 84],
      [189, 77]
    ],
    [
      [203, 179],
      [210, 200]
    ],
    [
      [142, 84],
      [171, 77]
    ],
    [
      [157, 179],
      [150, 200]
    ],
    true
  ),
  'dumbbells',
  ['Arms out, elbows soft', 'Sweep arms together over chest'],
  { note: 'Overhead view' }
);
function kneePlank(lifted) {
  return pose(
    [114, 143],
    [139, 153],
    [197, lifted ? 171 : 196],
    [
      [139, 198],
      [164, 201]
    ],
    [
      [246, 199],
      [275, 180]
    ],
    [
      [155, 169],
      [188, lifted ? 172 : 193]
    ],
    [
      [241, 200],
      [268, 178]
    ]
  );
}
addMotion('side-plank-knee', kneePlank(false), kneePlank(true), '', [
  'Forearm and knees supported',
  'Lift hips into a straight line'
]);
motion['bridge-single'].start = bridgePose(false, 'single');
motion['chin-up'].note = 'Underhand grip · palms face you';
motion['row-under'].note = 'Underhand grip · palms face forward';
motion['curl-reverse'].note = 'Overhand grip · palms face down';

const mixPoint = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
function mixPose(a, b, t) {
  return {
    head: mixPoint(a.head, b.head, t),
    shoulder: mixPoint(a.shoulder, b.shoulder, t),
    hip: mixPoint(a.hip, b.hip, t),
    arms: a.arms.map((limb, i) => limb.map((p, j) => mixPoint(p, b.arms[i][j], t))),
    legs: a.legs.map((limb, i) => limb.map((p, j) => mixPoint(p, b.legs[i][j], t)))
  };
}
function drawMovement(canvas, exercise, progress, returning = false) {
  const scene = motion[exercise.motion];
  const ctx = canvas.getContext('2d');
  const scale = Math.min(canvas.width / 360, canvas.height / 235);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - 360 * scale) / 2, (canvas.height - 235 * scale) / 2);
  const start = returning && scene.reset ? scene.reset : scene.start;
  const figure =
    scene.middle && progress < 0.48
      ? mixPose(start, scene.middle, progress / 0.48)
      : scene.middle
        ? mixPose(scene.middle, scene.end, (progress - 0.48) / 0.52)
        : mixPose(start, scene.end, progress);
  function line(points, color, width) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach((p) => ctx.lineTo(...p));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  function dot(pt, r, color) {
    ctx.beginPath();
    ctx.arc(...pt, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  const main = '#dccfac',
    accent = '#f29d56',
    far = '#8c9e96',
    fixture = '#8da49b',
    grid = '#44594f';
  if (scene.equipment === 'mat') {
    ctx.fillStyle = '#5c6c5e';
    ctx.beginPath();
    ctx.roundRect(91, 57, 178, 158, 12);
    ctx.fill();
  } else {
    line(
      [
        [47, 206],
        [313, 206]
      ],
      grid,
      1
    );
  }
  if (scene.equipment === 'wall-left' || scene.equipment === 'wall-right') {
    const x = scene.equipment === 'wall-left' ? 80 : 195;
    line(
      [
        [x, 57],
        [x, 205]
      ],
      fixture,
      4
    );
  }
  if (scene.equipment === 'dip-bars') {
    line(
      [
        [149, 127],
        [232, 127]
      ],
      fixture,
      5
    );
    line(
      [
        [221, 127],
        [221, 203],
        [244, 203]
      ],
      fixture,
      4
    );
  }
  if (scene.equipment === 'pull-bar') {
    line(
      [
        [115, 35],
        [245, 35]
      ],
      fixture,
      5
    );
    line(
      [
        [118, 21],
        [118, 35]
      ],
      fixture,
      3
    );
    line(
      [
        [242, 21],
        [242, 35]
      ],
      fixture,
      3
    );
  }
  const legsFocus = ['quads', 'glutes', 'hamstrings', 'hips', 'calves'].includes(exercise.group);
  const trunkFocus = ['abs', 'obliques', 'glutes'].includes(exercise.group);
  line(figure.arms[0], far, 10);
  line(figure.legs[0], far, 13);
  line([figure.shoulder, figure.hip], trunkFocus ? accent : main, 25);
  line(figure.legs[1], legsFocus ? accent : main, 13);
  line(figure.arms[1], legsFocus || trunkFocus ? main : accent, 10);
  for (const [i, leg] of figure.legs.entries()) {
    const [x, y] = leg[2];
    const yToe =
      scene.feet === 'toe' ? y + 7 - 13 * progress : scene.feet && (i === 1 || !scene.oneFoot) ? 202 : y + 3;
    line(
      [
        [x, y],
        [x - 12, yToe]
      ],
      i === 0 ? far : main,
      6
    );
  }
  dot(figure.head, 13, main);
  if (scene.equipment === 'dumbbells' || scene.equipment === 'barbell') {
    const ends = figure.arms.map((arm) => arm[2]);
    const weight = '#efefda';
    if (scene.equipment === 'barbell') {
      const a = [Math.min(ends[0][0], ends[1][0]) - 24, ends[0][1]];
      const b = [Math.max(ends[0][0], ends[1][0]) + 24, ends[1][1]];
      line([a, b], weight, 3);
      dot(a, 5, weight);
      dot(b, 5, weight);
    } else {
      for (const [x, y] of scene.oneWeight ? ends.slice(1) : ends) {
        const vertical = scene.grips === 'vertical';
        line(
          [
            [x - (vertical ? 0 : 8), y - (vertical ? 8 : 0)],
            [x + (vertical ? 0 : 8), y + (vertical ? 8 : 0)]
          ],
          weight,
          5
        );
      }
    }
  }
  if (scene.note) {
    ctx.fillStyle = '#d3e0ce';
    ctx.font = '10px sans-serif';
    ctx.fillText(scene.note, 48, 227);
  }
}
