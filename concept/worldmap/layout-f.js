// ============ World map rework, round 1b, option F: RING AND SPOKES (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 1b". Format: the header of ./kit.js.
//
// THE IDEA. ONE continent. A thin ring river, the Ringwater, runs all the way round the
// Crownlands in the middle; the capital stands at its centre. The ring reaches tidewater at
// three points, and from each a long thin firth runs out like a spoke, widening to a bay:
//   - the west spoke (Frostwake Firth -> Frostwake Bay) parts the Greenwood from the Rimewater,
//   - the east spoke (the Mourn Firth -> Mourning Bay) parts the Rimewater from the Hollowfen,
//   - the south spoke (the King's Gulf) parts the Greenwood from the Hollowfen.
// So every border on the map is water. The spokes are tidal (sea, not fresh water) because three
// Crownlands boards are COAST boards (Brinewick, Kestrel, Blackcliff): each stands inside the ring
// at the head of one firth, the Crownlands' three ports.
// The story's order is one clockwise trip round the rim, then a spiral inward to the capital.
//
// WHERE THE MARCHES CROSS WATER (named in `places`):
//   Frostwake Ferry  the Warrens -> Frostwake Strand, over the head of the west firth
//   Jarl's Crossing  the Jarl's Fjord -> the Grave Road, over the head of the east firth
//   Dust Bridge      the Throne of Dust -> the King's Road, over the Ringwater (south-east)
//   Westgate Bridge  the Warrens -> the Crownlands (today's order), over the Ringwater (west)
//   The Kingsbridge  the Vale Road outpost <-> the Crownlands, over the Ringwater (south-west)

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

// The Ringwater, clockwise from its south point (where the King's Gulf begins).
const RINGP = [
  [750, 955], [670, 940], [600, 890], [572, 780], [575, 735], [590, 655], [640, 605],   // ... the west firth's head
  [700, 572], [750, 565], [800, 572], [860, 605],                                       // ... the east firth's head
  [915, 655], [940, 730], [938, 810], [900, 890], [830, 940],
];

const COAST = [
  // the King's Gulf: its head on the ring, then its west shore going south
  [750, 955], [744, 1010], [738, 1080], [720, 1160], [690, 1250], [660, 1335],
  // the Greenwood's south coast (Gullwick's bay), then its ocean coast going north
  [600, 1345], [540, 1310], [500, 1240], [452, 1142], [405, 1225], [380, 1300], [300, 1325], [235, 1345], [170, 1318], [150, 1262], [95, 1240], [72, 1170],
  [118, 1120], [140, 1050], [95, 1010], [60, 940], [102, 880], [112, 830], [62, 790], [70, 720], [100, 690], [70, 640],
  // Frostwake Bay and Firth: south shore in to the ring, north shore back out
  [220, 598], [330, 570], [420, 561], [500, 565], [582, 582], [640, 605], [580, 568], [500, 545], [420, 529], [330, 510],
  [220, 488], [85, 468],
  // the Rime's coast: west, then the fjords of the north
  [60, 410], [110, 350], [70, 290], [105, 215], [180, 205], [215, 140], [290, 150], [330, 95], [425, 110],
  [448, 200], [458, 352], [478, 200], [500, 105],                                        // Whalebone Fjord
  [580, 85], [665, 100], [685, 190], [698, 280], [715, 190], [740, 100],                 // Wolfsound
  [785, 85], [835, 100], [855, 200], [868, 282], [925, 284], [940, 200], [960, 100],     // the Seal Fjord
  [1050, 85], [1120, 120], [1180, 80], [1260, 105], [1290, 170], [1365, 175], [1400, 250], [1365, 320], [1430, 360], [1455, 430], [1440, 468],
  // Mourning Bay and the Mourn Firth: north shore in to the ring, south shore back out
  [1280, 488], [1170, 490], [1090, 515], [1000, 545], [920, 568], [860, 605], [918, 582], [1000, 565], [1080, 561],
  [1170, 570], [1280, 598], [1440, 640],
  // the Hollowfen's ocean coast and south coast
  [1460, 710], [1410, 780], [1455, 860], [1440, 960], [1395, 1010], [1420, 1090], [1470, 1160], [1440, 1250], [1370, 1215], [1320, 1270], [1230, 1300],
  [1150, 1262], [1080, 1300], [1010, 1345], [930, 1325], [840, 1340],
  // the King's Gulf, east shore going north
  [810, 1250], [780, 1160], [762, 1080], [756, 1010],
];

export default {
  name: "F: ring and spokes",
  note:
    "One continent. A thin ring river, the Ringwater, circles the Crownlands, the capital at its centre; from the ring " +
    "three long firths run out like spokes to a western bay, an eastern bay and a southern gulf, and each is the border " +
    "between two outer regions, so every border is water. The story is one clockwise trip: the Greenwood from the outpost " +
    "south-west of the ring round to the Warrens on the west firth; the Rimewater from Frostwake Strand round the fjords " +
    "of the north to the Jarl's Fjord on the east firth; the Hollowfen from the Grave Road round the fen to the Throne of " +
    "Dust at the ring's south-east; then over the Dust Bridge and a spiral round inside the ring to the Citadel.",
  size: { w: 1500, h: 1400 },

  land: [
    COAST,
    blob(45, 1185, 12, 0.4), blob(58, 556, 9, 1.3), blob(60, 255, 10, 2.0), blob(1010, 42, 8, 0.7),
    blob(1478, 850, 9, 1.1), blob(985, 1376, 7, 0.3), blob(1462, 300, 7, 1.9),
  ],

  // crown FIRST: the outer regions overlap a few units inside the ring so a board on the ring's bank is never in no-man's-land
  regions: {
    crown: RINGP,
    greenwood: [
      [-60, 555], [330, 541], [420, 546], [500, 556], [580, 576], [636, 610], [596, 657], [581, 735], [578, 780],
      [605, 886], [672, 934], [748, 949], [748, 1010], [748, 1460], [-60, 1460],
    ],
    rime: [
      [-60, -60], [1560, -60], [1560, 553], [1170, 531], [1090, 538], [1000, 554], [920, 574], [864, 600], [800, 578],
      [750, 571], [700, 578], [644, 600], [580, 574], [500, 554], [420, 544], [330, 539], [-60, 553],
    ],
    hollow: [
      [1560, 555], [1170, 533], [1090, 540], [1000, 556], [920, 576], [866, 610], [910, 657], [934, 730], [932, 808],
      [895, 886], [828, 934], [752, 950], [752, 1010], [752, 1460], [1560, 1460],
    ],
  },

  ranges: [
    { pts: [[560, 430], [700, 400], [850, 410], [980, 440]], w: 36 },            // the Whitefell: the Rime's march goes round it
    { pts: [[640, 760], [660, 830], [720, 880], [760, 895]], w: 14 },            // the Crag Line, inside the ring
  ],

  rivers: [
    { name: "The Ringwater", w: 5, even: true, pts: [...RINGP, RINGP[0]] },
    // Greenwood
    { name: "Thornbrook", w: 4, pts: [[470, 1000], [520, 1065], [560, 1140], [600, 1230], [625, 1338]] },
    { name: "The Millrace", w: 4, pts: [[400, 1010], [370, 1085], [340, 1170], [330, 1316]] },
    { name: "Wolfrun", w: 5, pts: [[300, 770], [190, 742], [88, 735]] },
    // Hollowfen
    { name: "The Wend", w: 6, pts: [[1340, 780], [1280, 760], [1230, 750], [1180, 715], [1140, 665], [1065, 625], [1040, 590], [1035, 565]] },
    { name: "Drownwater", w: 5, pts: [[1335, 975], [1290, 998], [1265, 1075], [1200, 1100], [1145, 1075], [1100, 1130], [1095, 1292]] },
    { name: "Weir Stream", w: 4, pts: [[1010, 905], [950, 940], [905, 990], [820, 1035], [760, 1050]] },
    // Rimewater
    { name: "The Isa (Ice-Fjord)", w: 4, pts: [[500, 400], [425, 450], [390, 500], [385, 521]] },
    { name: "Glacier Water", w: 4, pts: [[790, 420], [775, 322], [778, 200], [785, 88]] },
    { name: "The Drake", w: 4, pts: [[1150, 330], [1088, 395], [1075, 470], [1072, 518]] },
  ],

  lakes: [
    { name: "Foxmere", x: 275, y: 1066, rx: 20, ry: 12 },
    { name: "Oakmere", x: 205, y: 1000, rx: 20, ry: 12 },
    { name: "Bramble Tarn", x: 182, y: 893, rx: 12, ry: 8 },
    { name: "The Muster Tanks", x: 910, y: 772, rx: 10, ry: 7 },
    { name: "Ford Pool", x: 708, y: 598, rx: 10, ry: 6 },
    { name: "Undercliff Tarn", x: 772, y: 848, rx: 10, ry: 6 },
    { name: "Saltgrave Pool", x: 1005, y: 603, rx: 9, ry: 6 },
    { name: "Causeway Mere", x: 1070, y: 645, rx: 10, ry: 6 },
    { name: "Bell Pool", x: 1150, y: 685, rx: 10, ry: 6 },
    { name: "The Stillmere", x: 1235, y: 690, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1300, y: 748, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1345, y: 850, rx: 18, ry: 11 },
    { name: "Wight Pool", x: 1345, y: 930, rx: 10, ry: 7 },
    { name: "The Drowned Heart", x: 1175, y: 890, rx: 60, ry: 42 },
    { name: "The Reedmaze", x: 1060, y: 1085, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 965, y: 958, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 920, y: 905, rx: 9, ry: 6 },
    { name: "Frostmere", x: 545, y: 320, rx: 18, ry: 10 },
    { name: "Bergwater", x: 1035, y: 325, rx: 18, ry: 10 },
  ],

  woods: [
    { x: 330, y: 930, rx: 60, ry: 45 }, { x: 480, y: 700, rx: 55, ry: 30 }, { x: 250, y: 1180, rx: 45, ry: 30 },
    { x: 620, y: 1150, rx: 40, ry: 50 }, { x: 700, y: 700, rx: 35, ry: 22 }, { x: 830, y: 760, rx: 22, ry: 16 },
    { x: 1250, y: 1180, rx: 60, ry: 36 }, { x: 900, y: 1150, rx: 50, ry: 40 }, { x: 1340, y: 690, rx: 40, ry: 24 },
    { x: 250, y: 330, rx: 70, ry: 40 }, { x: 1250, y: 330, rx: 70, ry: 45 }, { x: 640, y: 480, rx: 50, ry: 20 },
  ],

  places: [
    { name: "The Capital", x: 752, y: 808, kind: "capital" },
    { name: "Frostwake Ferry", x: 560, y: 563, kind: "pass" },
    { name: "Jarl's Crossing", x: 938, y: 598, kind: "pass" },
    { name: "Dust Bridge", x: 880, y: 874, kind: "pass" },
    { name: "Westgate Bridge", x: 580, y: 692, kind: "pass" },
    { name: "The Kingsbridge", x: 618, y: 912, kind: "pass" },
    { name: "Greenhythe", x: 130, y: 1135, kind: "port" },
    { name: "Hrafnsted", x: 250, y: 300, kind: "hall" },
    { name: "Northfort", x: 640, y: 505, kind: "ruin" },
    { name: "Jarlshall", x: 1000, y: 500, kind: "hall" },
    { name: "Saltmouth", x: 1395, y: 1100, kind: "port" },
    { name: "First King's Barrow", x: 1180, y: 1190, kind: "ruin" },
  ],

  labels: [
    { t: "THE GREENWOOD", x: 360, y: 880, size: 12 },
    { t: "THE RIMEWATER", x: 1200, y: 250, size: 12 },
    { t: "THE HOLLOWFEN", x: 1230, y: 1010, size: 12 },
    { t: "THE CROWNLANDS", x: 750, y: 705, size: 9 },
    { t: "The Ringwater", x: 990, y: 790, size: 6 },
    { t: "Frostwake Bay", x: 170, y: 548, size: 8 },
    { t: "Mourning Bay", x: 1370, y: 552, size: 8 },
    { t: "The King's Gulf", x: 750, y: 1300, size: 8 },
    { t: "The Whitefell", x: 770, y: 440, size: 8 },
    { t: "The Whale Road", x: 760, y: 36, size: 11 },
  ],

  pos: {
    // ---- Greenwood: clockwise from the outpost south-west of the ring to the Warrens on the west firth ----
    gw1: [585, 1010],          // the Vale Road: the outpost on the road to the Kingsbridge
    gw2: [520, 1065],          // Thornbrook
    gullwick: [450, 1120],     // Gullwick Sands, at the head of its bay
    millrace: [370, 1085],
    foxmere: [295, 1045],
    gw3: [235, 985],           // Oakmere
    bramblewick: [205, 905],
    gw4: [195, 822],           // the Barrowfields, downland above the ocean
    wolfrun: [190, 742],
    thistlecrag: [215, 668],
    kingstones: [285, 640],
    ravenscar: [350, 588],     // a sea cliff on Frostwake Bay
    blackbriar: [415, 625],
    cinderholt: [480, 655],
    gw5: [548, 648],           // the Warrens: between the firth and the ring
    // ---- Crownlands: in over the Dust Bridge, anticlockwise round inside the ring, in to the capital ----
    ir1: [850, 850],           // the King's Road
    muster: [893, 780],
    ir2: [885, 700],           // Stonewatch
    brinewick: [848, 621],     // the port at the east firth's head
    ironmouth: [799, 576],     // on the Ringwater
    gallowscross: [750, 625],
    ir3: [701, 576],           // Ironford, on the Ringwater
    kestrel: [652, 621],       // the sea crag at the west firth's head
    ir4: [615, 701],           // Greyhelm
    coldwater: [576, 780],     // on the Ringwater
    crowstair: [625, 850],
    wardenmoor: [690, 905],
    blackcliff: [750, 935],    // the head of the King's Gulf
    undercliff: [790, 860],
    ir5: [750, 785],           // the Citadel Gate, the centre of the map
    // ---- Hollowfen: from the east firth's head round the fen to the ring's south-east ----
    hl1: [919, 653],           // the Grave Road, on the Ringwater's outer bank
    saltgrave: [990, 588],     // Saltgrave Strand, on the Mourn Firth
    hl2: [1065, 625],
    bellmarsh: [1140, 665],
    stillmere: [1215, 705],
    lanternfen: [1280, 760],
    abbeymere: [1320, 835],
    hl3: [1325, 920],          // Wightwood
    drownholm: [1290, 998],
    barrowdowns: [1225, 1050],
    hl4: [1145, 1075],         // the Cairnfields
    reedmaze: [1065, 1060],
    lichgate: [1000, 1005],
    deadweir: [950, 940],
    hl5: [903, 893],           // the Throne of Dust, on the Ringwater's outer bank by the Dust Bridge
    // ---- Rimewater: from the west firth's head round the Whitefell by the fjord heads to the east firth's head ----
    frostwake: [540, 538],
    skerryway: [470, 520],
    icefjord: [425, 450],
    whalebone: [455, 372],
    frostmere: [535, 345],
    runestead: [615, 318],
    wolfsound: [695, 300],
    glacierfoot: [775, 322],
    sealrocks: [860, 300],
    saltreach: [936, 302],
    bergwater: [1015, 340],
    drakesfell: [1088, 395],
    krakenfirth: [1120, 486],
    skaldhold: [1040, 511],
    jarlsfjord: [960, 538],
  },
};
