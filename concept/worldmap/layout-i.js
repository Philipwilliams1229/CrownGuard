// ============ World map rework, round 1c, option I: THE GREAT RIVER (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 1c". Format: the header of ./kit.js.
//
// THE IDEA. One continent organised by ONE river system, and deliberately not symmetrical.
// Built as a geographer would: ranges first, then where the water must run.
//   - The RIMEWALL, a mountain wall, shuts the Rimewater off from the lowland heart. It has
//     one high pass (the Greyhelm Pass) and one gap cut by water (the Kingsgate Gorge).
//   - The GREAT RIVER (the Aldwater) rises in the Rimewater's glaciers below the north fjords,
//     cuts south through the Kingsgate Gorge, splits round the river island of Kingshold
//     (two arms that join again; bridged both ways), takes the Elder from the west and the
//     Wend from the fen, and runs broad into the LONG ESTUARY, the southern sea-arm between
//     the Greenwood and the Hollowfen.
//   - Two bays bite in toward the wall's two ends: FROSTWAKE BAY from the west (broad, short),
//     the MOURN FIRTH from the north-east (long, narrow, angled).
// The borders, each a different thing:
//   Rimewater | Crownlands   the Rimewall (pass and gorge)
//   Rimewater | Greenwood    Frostwake Bay
//   Rimewater | Hollowfen    the Mourn Firth
//   Greenwood | Crownlands   the Eldwood (a great forest) in the north, the Elder river in the south
//   Greenwood | Hollowfen    the Long Estuary
//   Hollowfen | Crownlands   the Gallow Downs (a line of low downs) north of the Wend; south of it the
//                            edge of the wet ground, where the Wend comes out of the marsh
// The Crownlands are the smallest region: the lowland basin the wall, the forest, the downs and
// the estuary's head enclose, with ports at the three sea-heads (Kestrel on Frostwake Bay,
// Blackcliff on the Mourn Firth, Brinewick at the estuary's head).
//
// The story is one clockwise trip: the Greenwood from the outpost at the estuary's head round to
// the Warrens on Frostwake Bay; over the bay (Frostwake Ferry) to the Rimewater, west then along
// the fjord coast to the Jarl's Fjord on the Mourn Firth; over the firth (Jarl's Ferry) to the
// Grave Road; round the fen to the Throne of Dust where the Wend leaves the marsh; over the Dust
// Bridge to the King's Road and once round the basin in to Kingshold.

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

const COAST = [
  // the Rimewater's west coast, south to north (Whalebone Bay), then the fjord coast of the north
  [200, 482], [212, 448], [238, 422], [204, 396], [176, 352], [196, 302], [170, 252], [198, 205], [232, 170],
  [262, 140], [282, 178], [296, 222], [306, 176], [322, 122],          // Hrafn Fjord (no board: a fjord for the look)
  [370, 104], [410, 96],
  [455, 92], [470, 138], [485, 176], [500, 138], [515, 92],                     // Wolfsound
  [580, 76], [640, 80], [652, 120], [667, 158], [682, 120], [700, 80],          // the Seal Fjord
  [760, 86], [820, 70], [890, 80], [950, 84], [1000, 74],
  [1035, 84], [1048, 124], [1060, 158], [1075, 124], [1095, 84],                // Kraken Firth
  [1140, 100], [1175, 140], [1195, 180], [1178, 218], [1200, 250], [1222, 285],
  // the Mourn Firth: north shore in to its head, south shore back out
  [1175, 310], [1140, 350], [1110, 400], [1080, 450], [1045, 500], [1010, 550], [985, 595], [968, 622],
  [990, 642], [1035, 605], [1075, 555], [1110, 505], [1145, 455], [1185, 410], [1230, 375], [1280, 352], [1300, 368],
  // the Hollowfen's drowned coast: ragged, down the east and along the south
  [1340, 360], [1400, 392], [1450, 440], [1428, 488], [1470, 540], [1438, 590], [1475, 640], [1420, 680],
  [1462, 730], [1410, 772], [1455, 820], [1428, 870], [1470, 920], [1410, 962], [1442, 1010], [1400, 1050],
  [1452, 1100], [1400, 1150], [1422, 1210], [1360, 1242], [1372, 1300], [1310, 1322], [1260, 1300],
  [1220, 1352], [1160, 1330], [1100, 1362], [1040, 1336], [980, 1372], [940, 1402],
  // the Long Estuary: east shore up to its head, west shore down to the sea
  [905, 1400], [890, 1350], [876, 1280], [866, 1200], [858, 1120], [850, 1050], [842, 990], [830, 945], [812, 912], [802, 902],
  [790, 915], [778, 960], [770, 1020], [762, 1090], [752, 1170], [742, 1250], [732, 1330], [722, 1398],
  // the Greenwood's south coast: Gullwick-side sands, a cape, sandy bays
  [690, 1385], [640, 1372], [600, 1345], [560, 1332], [520, 1352], [482, 1388], [440, 1362], [400, 1332], [350, 1322],
  [300, 1346], [250, 1362], [200, 1342], [150, 1332], [90, 1290],
  // the Greenwood's west coast, south to north (Ravenscar's cape)
  [105, 1230], [70, 1180], [60, 1120], [85, 1070], [60, 1020], [70, 960], [100, 900], [120, 850], [140, 810],
  [156, 772], [130, 730], [95, 700], [80, 650],
  // Frostwake Bay: south shore in to its head, north shore back out
  [150, 655], [220, 650], [290, 642], [360, 640], [430, 638], [500, 630], [560, 625], [590, 612],
  [575, 596], [540, 566], [500, 552], [440, 540], [380, 526], [320, 506], [260, 492],
];

// The Aldwater above the split, the two arms round Kingshold, and below the join.
const SPLIT = [768, 615], JOIN = [772, 772];
const WEST_ARM = [[742, 640], [726, 670], [722, 705], [730, 740], [752, 765]];
const EAST_ARM = [[796, 640], [812, 672], [816, 705], [808, 740], [792, 765]];

export default {
  name: "I: the great river",
  note:
    "One continent organised by one river system, not symmetrical. The Rimewall shuts the north off (one high pass, " +
    "one gorge); the great river, the Aldwater, rises in the Rime's glaciers, cuts the Kingsgate Gorge, splits round " +
    "the river island of Kingshold (the capital, bridged both ways), takes the Elder from the west and the Wend out of " +
    "the fen, and runs broad into the Long Estuary between the Greenwood and the Hollowfen. Frostwake Bay (west) and " +
    "the Mourn Firth (north-east) reach in toward the wall's ends. Borders: the wall, the two bays, the Eldwood and the " +
    "Elder, the estuary, the Gallow Downs and the edge of the wet ground. The Crownlands are the smallest region, a " +
    "lowland basin with a port at each sea-head. The story is one clockwise trip that ends on the island.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    blob(120, 330, 14, 0.4), blob(800, 36, 10, 1.3), blob(1270, 215, 11, 2.0),             // the Rime's isles
    blob(26, 1000, 10, 0.7), blob(330, 1398, 11, 1.1),                                       // the Greenwood's
    blob(1496, 960, 9, 0.3), blob(1232, 1400, 10, 1.9), blob(1495, 700, 7, 2.4),             // the fen's
  ],

  // crown FIRST (first match wins), then the Rime, then the fen, then the Greenwood as the rest
  regions: {
    crown: [
      [578, 600], [600, 560], [660, 540], [720, 530], [765, 526], [810, 530], [870, 540], [930, 565], [962, 600],
      [978, 640], [990, 700], [986, 790], [948, 838], [946, 900], [960, 960], [952, 1010], [905, 1062], [860, 1070],
      [835, 1000], [815, 940], [790, 920], [745, 898], [692, 860], [650, 800], [608, 748], [592, 700], [585, 650],
    ],
    rime: [
      [-60, -60], [1580, -60], [1580, 300], [1252, 318], [1162, 378], [1098, 452], [1042, 530], [982, 605],
      [930, 548], [870, 524], [810, 512], [765, 508], [720, 512], [660, 524], [600, 548], [582, 596],
      [500, 592], [400, 585], [300, 572], [200, 565], [-60, 565],
    ],
    hollow: [
      [990, 628], [1052, 580], [1122, 480], [1192, 400], [1262, 352], [1580, 330], [1580, 1490], [870, 1490],
      [878, 1090], [955, 1018], [968, 960], [958, 900], [958, 852], [995, 800], [1002, 720], [992, 660],
    ],
    greenwood: [
      [-60, 570], [560, 600], [590, 640], [600, 720], [640, 790], [690, 870], [790, 930], [830, 1050],
      [850, 1490], [-60, 1490],
    ],
  },

  ranges: [
    // the Rimewall: west of the pass, between the pass and the gorge, east of the gorge
    { pts: [[578, 560], [620, 534], [668, 520]], w: 26 },
    { pts: [[712, 512], [742, 507]], w: 26 },
    { pts: [[790, 507], [850, 512], [910, 532], [955, 570]], w: 26 },
    // the Rimewater's mountains: the Hrafnfells west of the river, the Ice Crown east of it
    { pts: [[420, 360], [490, 390], [560, 425]], w: 24 },
    { pts: [[800, 310], [880, 325], [960, 345], [1030, 375]], w: 28 },
    // the Gallow Downs (low): the Crownlands' edge against the fen, north of the Wend
    { pts: [[990, 668], [1000, 722], [992, 785]], w: 10 },
    // the Barrow Downs (low), in the south of the fen
    { pts: [[1170, 1160], [1240, 1138], [1320, 1118]], w: 12 },
  ],

  rivers: [
    // THE GREAT RIVER: from the glaciers, through the gorge, down the west arm, to the estuary's head
    { name: "The Aldwater", w: 7, pts: [[552, 212], [575, 245], [620, 310], [680, 380], [730, 440], [760, 485],
      [765, 525], [767, 565], SPLIT, ...WEST_ARM, JOIN, [780, 830], [792, 880], [803, 903]] },
    { name: "Kingshold's east arm", w: 6, pts: [SPLIT, ...EAST_ARM, JOIN] },
    { name: "The Elder", w: 5, pts: [[520, 705], [570, 714], [625, 730], [650, 790], [690, 855], [740, 893], [786, 914]] },
    { name: "The Wend", w: 5, pts: [[1142, 948], [1090, 915], [1040, 890], [980, 855], [930, 836], [875, 822], [825, 813], [778, 805]] },
    // Greenwood
    { name: "Thornbrook", w: 4, pts: [[560, 1000], [620, 1030], [690, 1060], [730, 1072], [768, 1075]] },
    { name: "The Millrace", w: 4, pts: [[600, 1110], [632, 1160], [650, 1210], [660, 1265], [662, 1368]] },
    { name: "Wolfrun", w: 4, pts: [[335, 1000], [272, 1030], [215, 1050], [150, 1056], [66, 1035]] },
    // Rimewater
    { name: "The Isa", w: 4, pts: [[382, 380], [360, 420], [345, 460], [328, 508]] },
    { name: "The Drake", w: 4, pts: [[985, 320], [962, 262], [950, 215], [946, 150], [950, 86]] },
    // Hollowfen
    { name: "Grave Water", w: 4, pts: [[1262, 500], [1232, 472], [1200, 455], [1162, 434]] },
    { name: "The Bellwater", w: 4, pts: [[1310, 440], [1370, 460], [1396, 505], [1390, 560], [1440, 582], [1468, 575]] },
    { name: "The Lantern", w: 4, pts: [[1300, 718], [1340, 738], [1375, 750], [1420, 762], [1458, 780]] },
    { name: "The Drown", w: 4, pts: [[1256, 972], [1290, 1008], [1320, 1030], [1370, 1060], [1440, 1080]] },
    { name: "Cairn Water", w: 4, pts: [[1180, 1000], [1160, 1060], [1140, 1110], [1130, 1200], [1124, 1345]] },
  ],

  lakes: [
    // Greenwood
    { name: "Foxmere", x: 565, y: 1262, rx: 18, ry: 10 },
    { name: "Oakmere", x: 470, y: 1242, rx: 18, ry: 10 },
    { name: "Bramble Tarn", x: 382, y: 1150, rx: 12, ry: 8 },
    // Crownlands
    { name: "Ford Mere", x: 600, y: 752, rx: 12, ry: 7 },
    { name: "The Muster Tanks", x: 952, y: 968, rx: 10, ry: 6 },
    { name: "Undercliff Tarn", x: 885, y: 710, rx: 10, ry: 6 },
    // Rimewater
    { name: "Frostmere", x: 340, y: 318, rx: 16, ry: 9 },
    { name: "Bergwater", x: 876, y: 186, rx: 16, ry: 9 },
    // Hollowfen
    { name: "The Drowned Heart", x: 1200, y: 960, rx: 58, ry: 36 },
    { name: "Saltgrave Pool", x: 1312, y: 405, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1388, y: 438, rx: 10, ry: 6 },
    { name: "Bell Pool", x: 1410, y: 540, rx: 9, ry: 6 },
    { name: "The Stillmere", x: 1410, y: 680, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1360, y: 768, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1400, y: 870, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 1375, y: 965, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 1065, y: 1095, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1055, y: 910, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 995, y: 876, rx: 10, ry: 6 },
  ],

  woods: [
    { x: 545, y: 735, rx: 70, ry: 58 },                                       // the Eldwood
    { x: 300, y: 930, rx: 70, ry: 50 }, { x: 420, y: 1080, rx: 50, ry: 34 }, { x: 250, y: 1240, rx: 45, ry: 30 },
    { x: 860, y: 640, rx: 26, ry: 18 },                                       // the King's Chase
    { x: 1270, y: 1060, rx: 55, ry: 30 }, { x: 1300, y: 600, rx: 45, ry: 28 }, { x: 1000, y: 1200, rx: 50, ry: 40 },
    { x: 300, y: 220, rx: 60, ry: 34 }, { x: 700, y: 250, rx: 50, ry: 28 }, { x: 1110, y: 300, rx: 40, ry: 28 },
  ],

  places: [
    { name: "Kingshold", x: 769, y: 678, kind: "capital" },
    { name: "West Bridge", x: 722, y: 690, kind: "pass" },
    { name: "East Bridge", x: 816, y: 690, kind: "pass" },
    { name: "Kingsgate Gorge", x: 766, y: 500, kind: "pass" },
    { name: "Greyhelm Pass", x: 690, y: 515, kind: "pass" },
    { name: "Frostwake Ferry", x: 488, y: 600, kind: "pass" },
    { name: "Jarl's Ferry", x: 1168, y: 398, kind: "pass" },
    { name: "Dust Bridge", x: 950, y: 845, kind: "pass" },
    { name: "Elder Ford", x: 712, y: 878, kind: "pass" },
    { name: "Glacier of the Ald", x: 545, y: 200, kind: "ruin" },
    { name: "Jarlshall", x: 1060, y: 280, kind: "hall" },
    { name: "Gullhaven", x: 520, y: 1330, kind: "port" },
    { name: "Saltmouth", x: 1440, y: 1100, kind: "port" },
    { name: "First King's Barrow", x: 1240, y: 1170, kind: "ruin" },
  ],

  labels: [
    { t: "THE GREENWOOD", x: 330, y: 860, size: 12 },
    { t: "THE RIMEWATER", x: 700, y: 330, size: 12 },
    { t: "THE HOLLOWFEN", x: 1250, y: 820, size: 12 },
    { t: "THE CROWNLANDS", x: 700, y: 630, size: 8 },
    { t: "The Rimewall", x: 870, y: 490, size: 7 },
    { t: "The Ice Crown", x: 920, y: 300, size: 7 },
    { t: "The Hrafnfells", x: 480, y: 360, size: 7 },
    { t: "The Eldwood", x: 540, y: 680, size: 7 },
    { t: "The Gallow Downs", x: 1040, y: 700, size: 6 },
    { t: "The Barrow Downs", x: 1250, y: 1180, size: 6 },
    { t: "The Aldwater", x: 690, y: 420, size: 6 },
    { t: "Frostwake Bay", x: 260, y: 590, size: 8 },
    { t: "The Mourn Firth", x: 1150, y: 440, size: 7 },
    { t: "The Long Estuary", x: 812, y: 1240, size: 8 },
    { t: "The Whale Road", x: 760, y: 30, size: 11 },
    { t: "The Western Ocean", x: 70, y: 560, size: 9 },
    { t: "The Sunrise Sea", x: 1470, y: 300, size: 9 },
    { t: "The Southern Sea", x: 900, y: 1415, size: 9 },
  ],

  pos: {
    // ---- Greenwood: clockwise from the outpost at the estuary's head round to the Warrens on Frostwake Bay ----
    gw1: [695, 960],           // the Vale Road: the outpost below Elder Ford
    gw2: [690, 1060],          // Thornbrook
    gullwick: [742, 1145],     // Gullwick Sands, on the estuary's west shore
    millrace: [650, 1210],
    foxmere: [550, 1236],
    gw3: [455, 1216],          // Oakmere
    bramblewick: [365, 1172],
    gw4: [285, 1118],          // the Barrowfields
    wolfrun: [215, 1050],
    thistlecrag: [190, 958],
    kingstones: [215, 865],
    ravenscar: [176, 776],     // the cape on the west coast
    blackbriar: [268, 722],
    cinderholt: [368, 705],
    gw5: [462, 690],           // the Warrens, under the Eldwood by Frostwake Bay
    // ---- Rimewater: from Frostwake Strand west, then east along the fjord coast to the Mourn Firth ----
    frostwake: [515, 534],
    skerryway: [430, 518],
    icefjord: [345, 460],      // on the Isa
    whalebone: [255, 415],
    frostmere: [320, 336],
    runestead: [400, 280],
    wolfsound: [482, 196],
    glacierfoot: [575, 245],   // the Aldwater's source
    sealrocks: [665, 180],
    saltreach: [748, 104],
    bergwater: [855, 165],
    drakesfell: [950, 215],
    krakenfirth: [1056, 178],
    skaldhold: [1162, 230],
    jarlsfjord: [1125, 348],   // on the Mourn Firth's north shore
    // ---- Hollowfen: from the firth's south shore down the drowned coast and in to the Wend ----
    hl1: [1210, 460],          // the Grave Road
    saltgrave: [1292, 383],
    hl2: [1370, 460],          // the Sunken Causeway
    bellmarsh: [1390, 560],
    stillmere: [1395, 655],
    lanternfen: [1375, 750],
    abbeymere: [1385, 848],
    hl3: [1360, 942],          // Wightwood
    drownholm: [1320, 1030],
    barrowdowns: [1240, 1092],
    hl4: [1140, 1110],         // the Cairnfields
    reedmaze: [1050, 1072],
    lichgate: [1010, 982],
    deadweir: [1040, 890],     // on the Wend
    hl5: [980, 855],           // the Throne of Dust, where the Wend leaves the marsh
    // ---- Crownlands: over the Dust Bridge, once round the basin, in to the island ----
    ir1: [915, 872],           // the King's Road
    muster: [930, 952],
    ir2: [885, 1008],          // Stonewatch
    brinewick: [838, 930],     // the port at the estuary's head
    ironmouth: [788, 848],     // on the Aldwater below Kingshold
    gallowscross: [700, 800],
    ir3: [625, 730],           // Ironford, on the Elder
    kestrel: [603, 624],       // the port at Frostwake Bay's head
    ir4: [682, 568],           // Greyhelm, under the pass
    coldwater: [766, 568],     // on the Aldwater below the gorge
    crowstair: [838, 560],
    wardenmoor: [905, 592],
    blackcliff: [960, 645],    // the port at the Mourn Firth's head
    undercliff: [870, 690],
    ir5: [769, 702],           // the Citadel Gate, on the river island
  },
};
