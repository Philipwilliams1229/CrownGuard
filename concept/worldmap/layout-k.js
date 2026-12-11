// ============ World map rework, round 1e, option K: THE LAKE AT THE HEART (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 1e". Format: the header of ./kit.js. K starts from J (layout-j.js).
//
// THE WATER. The Aldwater rises at a glacier below the north fjords, cuts the Kingsgate Gorge through the Rimewall
// and fills THE KINGSMERE, a great lake in the middle of the Crownlands (about 220 x 200 map units; the Crownlands
// are about 420 x 420). The capital stands on Kingshold, an island near its east shore, reached by the King's
// Causeway. The lake drains south by the Kingsflow, which breaks at the Partings into THE HUNDRED MOUTHS, a delta
// of small channels fanning to the south coast. West of the delta is the Greenwood's dry meadow, east of it the
// Hollowfen; across it the two interleave channel by channel (no line). The Wend drains the fen's Drowned Heart
// west into the delta's east arm.
//
// THE BORDERS
//   Rimewater | Crownlands   the Rimewall: the Greyhelm Pass and the Kingsgate Gorge
//   Rimewater | Greenwood    the Greyfells and the Ravengate (as in J)
//   Rimewater | Hollowfen    MOURN BAY, the one bay: the Jarl's Fjord on its north shore, the Grave Road on its south
//   Greenwood | Crownlands   the Eldwood's edge
//   Hollowfen | Crownlands   the Hoar Downs (low) from the bay's head south, then the Wend (the Dust Bridge)
//   Greenwood | Hollowfen    the Hundred Mouths: meadow, reed, fen, interleaved

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

const COAST = [
  // the Rimewater's west coast, from the Greyfells' foot north (Frostwake Strand, Whalebone Bay), then the fjord coast
  [232, 580], [248, 545], [240, 505], [236, 468], [230, 432], [212, 402], [205, 365], [182, 330], [196, 290],
  [172, 250], [198, 205], [232, 170],
  [262, 140], [282, 178], [296, 222], [306, 176], [322, 122],          // Hrafn Fjord
  [370, 104], [410, 96],
  [455, 92], [470, 138], [485, 176], [500, 138], [515, 92],                     // Wolfsound
  [580, 76], [630, 80], [645, 125], [660, 172], [678, 125], [692, 82],          // the Seal Fjord
  [715, 82], [728, 110], [735, 132], [748, 110], [760, 86],                     // the Salt Fjord
  [820, 70], [890, 80], [940, 84],
  [985, 82], [998, 122], [1010, 158], [1025, 122], [1045, 82],                  // Kraken Firth
  // the Rime's short east coast: Skald Bay, the Jarl's Fjord
  [1062, 90], [1085, 120], [1105, 160], [1090, 200], [1110, 235], [1135, 270], [1150, 310],
  // MOURN BAY: north shore in to the head, south shore out; then the Hollowfen's drowned coast
  [1132, 345], [1080, 372], [1030, 398], [995, 425], [975, 448], [1000, 468], [1060, 470], [1130, 468], [1200, 460], [1250, 448], [1290, 440], [1350, 432], [1405, 455], [1450, 495],
  [1470, 540], [1438, 590], [1475, 640], [1420, 680],
  [1462, 730], [1410, 772], [1455, 820], [1428, 870], [1470, 920], [1410, 962], [1442, 1010], [1400, 1050],
  [1452, 1100], [1400, 1150], [1422, 1210], [1360, 1242], [1372, 1300], [1310, 1322], [1260, 1300],
  [1220, 1352], [1160, 1330], [1100, 1362], [1040, 1336],
  // the Hundred Mouths: the delta's front, lobe by lobe
  [990, 1348], [950, 1318], [915, 1338], [880, 1310], [845, 1330], [810, 1306], [775, 1324], [745, 1308], [710, 1324], [672, 1342],
  // the Greenwood's south coast: a cape, sandy bays
  [640, 1372], [600, 1345], [560, 1332], [520, 1352], [482, 1388], [440, 1362], [400, 1332], [350, 1322],
  [300, 1346], [250, 1362], [200, 1342], [150, 1332], [90, 1290],
  // the Greenwood's west coast, south to north (Ravenscar's cape), up to the Greyfells' foot
  [105, 1230], [70, 1180], [60, 1120], [85, 1070], [60, 1020], [70, 960], [100, 900], [120, 850], [140, 810],
  [156, 772], [130, 730], [95, 700], [80, 650], [100, 615], [150, 598], [200, 590],
];

// The ridge the Rimewater stands behind: the Greyfells, then the Rimewall running east to the head of Mourn Bay.
const RIDGE = [[232, 580], [240, 580], [300, 582], [372, 582], [440, 578], [500, 574], [575, 565], [600, 548],
  [660, 524], [720, 512], [765, 508], [810, 512], [870, 524], [915, 500], [950, 472], [975, 448]];
const BAY = [[1050, 425], [1130, 400], [1250, 370], [1580, 300]];                 // Mourn Bay's mid-line, head to sea
const DOWNS = [[985, 480], [1000, 540], [1008, 620], [1005, 700], [1000, 780], [1008, 865]];   // the Hoar Downs, to the Dust Bridge
const APEX = [785, 905];                                                          // the Partings
const ELDEDGE = [[590, 700], [610, 800], [660, 880], [730, 915]];                 // the Eldwood's edge
// Greenwood | Hollowfen across the delta: a zigzag from channel to channel, so meadow and fen interleave.
const MOUTHS = [[815, 960], [798, 1010], [858, 1050], [808, 1100], [872, 1150], [812, 1200], [882, 1250], [828, 1290], [858, 1335], [850, 1490]];
// The Kingsmere and Kingshold, its island.
const MERE = [[772, 622], [828, 632], [868, 664], [884, 718], [872, 776], [832, 812], [776, 822], [720, 812], [680, 780],
  [664, 724], [676, 668], [716, 634]];
const HOLD = [[818, 716], [842, 726], [850, 750], [838, 774], [814, 780], [792, 766], [788, 740], [798, 722]];
// A sand-barred lagoon at the delta's dry west corner.
const SANDS = [[668, 1246], [700, 1238], [734, 1244], [744, 1264], [724, 1282], [690, 1286], [664, 1270]];
export default {
  name: "K: the lake at the heart",
  note:
    "From J. One bay only, Mourn Bay in the north-east between the Rimewater and the Hollowfen. The Aldwater comes " +
    "through the Kingsgate Gorge into the Kingsmere, a great lake in the Crownlands; the capital stands on its " +
    "island, and Brinewick, Kestrel and Blackcliff are lake ports. The lake drains south by the Kingsflow, which " +
    "breaks into the Hundred Mouths, a delta where the Greenwood's meadow grades east into reed and fen with no " +
    "line. The Greyfells and the Ravengate still part the Rimewater from the Greenwood. The story is one clockwise " +
    "trip that ends on the island: the last leg, Undercliff to the Citadel Gate, crosses the lake by the King's Causeway.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    blob(150, 420, 12, 0.4), blob(800, 36, 10, 1.3), blob(1150, 140, 10, 2.0),              // the Rime's isles
    blob(26, 1000, 10, 0.7), blob(330, 1398, 11, 1.1),                                       // the Greenwood's
    blob(1496, 960, 9, 0.3), blob(1232, 1400, 10, 1.9), blob(1495, 700, 7, 2.4),             // the fen's
    blob(905, 1372, 8, 0.9), blob(790, 1360, 7, 2.2),                                        // bars off the delta
  ],
  waters: [MERE, SANDS],
  isles: [HOLD],

  // The kit checks the first match and paints later regions on top.
  regions: {
    crown: [[585, 600], ...RIDGE.slice(6), ...DOWNS, [960, 905], [900, 930], [840, 930], APEX, ...ELDEDGE.slice().reverse()],
    rime: [[-60, -60], [1580, -60], ...BAY.slice().reverse(), ...RIDGE.slice().reverse(), [150, 560], [-60, 560]],
    hollow: [[975, 448], ...BAY, [1580, 1490], ...MOUTHS.slice().reverse(), APEX, [840, 930], [900, 930], [960, 905],
      ...DOWNS.slice().reverse()],
    greenwood: [[-60, 560], [150, 560], ...RIDGE.slice(0, 7), [585, 600], ...ELDEDGE, APEX, ...MOUTHS, [-60, 1490]],
  },

  ranges: [
    // the Rimewall: west of the Greyhelm Pass, between the pass and the gorge, east of the gorge to the bay's head
    { pts: [[578, 562], [620, 534], [668, 520]], w: 26 },
    { pts: [[712, 512], [742, 507]], w: 26 },
    { pts: [[790, 507], [850, 514], [900, 506], [942, 478]], w: 26 },
    // the Greyfells, with the Ravengate between its two parts
    { pts: [[560, 568], [500, 574], [440, 578], [372, 582]], w: 18 },
    { pts: [[300, 582], [255, 580]], w: 16 },
    // the Hoar Downs (low): from the bay's head south, the Crownlands' east rim
    { pts: [[990, 500], [1003, 560], [1008, 640], [1004, 720], [1000, 785]], w: 12 },
    // the Rimewater's mountains
    { pts: [[420, 330], [480, 360], [540, 400]], w: 22 },
    { pts: [[800, 310], [880, 325], [950, 342]], w: 26 },
    // the Barrow Downs (low), in the south of the fen
    { pts: [[1170, 1160], [1240, 1138], [1320, 1118]], w: 12 },
  ],

  rivers: [
    // THE GREAT RIVER: glacier, gorge, lake
    { name: "The Aldwater", w: 7, pts: [[552, 212], [564, 229], [620, 310], [680, 380], [730, 440], [760, 485],
      [765, 525], [752, 555], [749, 580], [758, 606], [770, 624]] },
    { name: "The Iron Brook", w: 3, pts: [[556, 742], [598, 764], [632, 775], [660, 772], [682, 780]] },
    // the lake's outlet and the HUNDRED MOUTHS
    { name: "The Kingsflow", w: 7, even: true, pts: [[776, 820], [780, 865], APEX, [790, 960]] },
    { name: "Thornbrook", w: 4, pts: [[790, 960], [770, 1020], [752, 1080], [745, 1135], [748, 1190], [760, 1250], [766, 1320]] },
    { name: "The Kingsmouth", w: 5, pts: [[790, 960], [800, 1040], [805, 1120], [800, 1200], [808, 1260], [812, 1308]] },
    { name: "Heron Cut", w: 3, pts: [[800, 1200], [782, 1255], [780, 1322]] },
    { name: "Reedmouth", w: 3, pts: [[805, 1120], [835, 1180], [850, 1250], [848, 1328]] },
    { name: "The Sallow Arm", w: 4, pts: [APEX, [830, 945], [868, 1000], [890, 1070]] },
    { name: "Eelmouth", w: 3, pts: [[890, 1070], [885, 1150], [900, 1230], [914, 1336]] },
    { name: "Bittern Water", w: 3, pts: [[890, 1070], [935, 1120], [965, 1190], [985, 1270], [990, 1346]] },
    { name: "Teal Cut", w: 2, pts: [[752, 1080], [776, 1132], [800, 1200]] },
    { name: "Sedge Water", w: 3, pts: [[935, 1120], [978, 1152], [1010, 1212], [1026, 1290], [1030, 1344]] },
    { name: "Snipe Cut", w: 2, pts: [[900, 1230], [936, 1272], [950, 1324]] },
    { name: "Mire Cut", w: 2, pts: [[885, 1150], [860, 1195], [850, 1250]] },
    { name: "The Wend", w: 5, pts: [[1142, 948], [1100, 925], [1075, 910], [1050, 882], [1030, 855], [1002, 868], [965, 900], [930, 945], [895, 985], [870, 1002]] },
    // Greenwood
    { name: "The Millrace", w: 4, pts: [[605, 1110], [635, 1158], [650, 1205], [644, 1262], [632, 1320], [626, 1362]] },
    { name: "Wolfrun", w: 4, pts: [[335, 1000], [272, 1030], [215, 1050], [150, 1056], [66, 1035]] },
    // Rimewater
    { name: "The Isa", w: 4, pts: [[390, 410], [340, 385], [290, 372], [250, 380], [212, 386]] },
    { name: "The Drake", w: 4, pts: [[985, 320], [962, 262], [945, 232], [925, 210], [915, 150], [920, 82]] },
    // Hollowfen
    { name: "Grave Water", w: 4, pts: [[1118, 532], [1160, 520], [1205, 545], [1250, 575]] },
    { name: "The Bellwater", w: 4, pts: [[1270, 480], [1330, 500], [1365, 535], [1385, 575], [1430, 590], [1450, 585]] },
    { name: "The Lantern", w: 4, pts: [[1300, 718], [1340, 738], [1375, 755], [1420, 762], [1458, 780]] },
    { name: "The Drown", w: 4, pts: [[1256, 972], [1290, 1008], [1320, 1030], [1370, 1060], [1440, 1080]] },
    { name: "Cairn Water", w: 4, pts: [[1180, 1000], [1160, 1060], [1145, 1115], [1130, 1200], [1124, 1345]] },
  ],

  lakes: [
    { name: "Foxmere", x: 565, y: 1262, rx: 18, ry: 10 },
    { name: "Oakmere", x: 470, y: 1242, rx: 18, ry: 10 },
    { name: "Bramble Tarn", x: 382, y: 1150, rx: 12, ry: 8 },
    { name: "Ford Mere", x: 616, y: 790, rx: 11, ry: 7 },
    { name: "The Muster Tanks", x: 947, y: 850, rx: 10, ry: 6 },
    { name: "Undercliff Tarn", x: 933, y: 752, rx: 10, ry: 6 },
    { name: "Frostmere", x: 312, y: 247, rx: 16, ry: 9 },
    { name: "Bergwater", x: 852, y: 196, rx: 16, ry: 9 },
    { name: "The Drowned Heart", x: 1200, y: 960, rx: 58, ry: 36 },
    { name: "Saltgrave Pool", x: 1255, y: 490, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1345, y: 522, rx: 10, ry: 6 },
    { name: "Bell Pool", x: 1405, y: 560, rx: 9, ry: 6 },
    { name: "The Stillmere", x: 1410, y: 690, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1360, y: 775, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1400, y: 870, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 1375, y: 965, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 1070, y: 1100, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1090, y: 932, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 1048, y: 873, rx: 10, ry: 6 },
    // oxbows and pools in the delta
    { name: "", x: 838, y: 1085, rx: 9, ry: 5 }, { name: "", x: 925, y: 1215, rx: 10, ry: 5 }, { name: "", x: 960, y: 1290, rx: 8, ry: 5 },
  ],

  woods: [
    { x: 520, y: 705, rx: 62, ry: 52 },                                       // the Eldwood
    { x: 330, y: 630, rx: 70, ry: 28 },
    { x: 360, y: 520, rx: 80, ry: 26 },
    { x: 300, y: 930, rx: 70, ry: 50 }, { x: 420, y: 1080, rx: 50, ry: 34 }, { x: 250, y: 1240, rx: 45, ry: 30 },
    { x: 940, y: 680, rx: 24, ry: 18 },                                       // the King's Chase
    { x: 1270, y: 1060, rx: 55, ry: 30 }, { x: 1300, y: 640, rx: 45, ry: 28 }, { x: 1040, y: 1230, rx: 40, ry: 34 },
    { x: 700, y: 250, rx: 50, ry: 28 },
    { x: 930, y: 1050, rx: 26, ry: 18 }, { x: 842, y: 1130, rx: 16, ry: 14 }, { x: 870, y: 1280, rx: 14, ry: 12 },   // carr in the delta
  ],

  places: [
    { name: "Kingshold", x: 822, y: 733, kind: "capital" },
    { name: "The King's Causeway", x: 868, y: 745, kind: "pass" },
    { name: "Kingsgate Gorge", x: 766, y: 500, kind: "pass" },
    { name: "Greyhelm Pass", x: 690, y: 515, kind: "pass" },
    { name: "The Ravengate", x: 336, y: 582, kind: "pass" },
    { name: "Jarl's Ferry", x: 1118, y: 478, kind: "pass" },
    { name: "Dust Bridge", x: 1004, y: 866, kind: "pass" },
    { name: "The Partings", x: 800, y: 912, kind: "pass" },
    { name: "Glacier of the Ald", x: 545, y: 200, kind: "ruin" },
    { name: "Jarlshall", x: 1040, y: 280, kind: "hall" },
    { name: "Gullhaven", x: 520, y: 1330, kind: "port" },
    { name: "Saltmouth", x: 1440, y: 1100, kind: "port" },
    { name: "First King's Barrow", x: 1240, y: 1170, kind: "ruin" },
    { name: "Eelstow", x: 925, y: 1175, kind: "town" },
  ],

  labels: [
    { t: "THE GREENWOOD", x: 330, y: 860, size: 12 },
    { t: "THE RIMEWATER", x: 640, y: 330, size: 12 },
    { t: "THE HOLLOWFEN", x: 1250, y: 820, size: 12 },
    { t: "THE CROWNLANDS", x: 880, y: 590, size: 8 },
    { t: "The Kingsmere", x: 745, y: 700, size: 8 },
    { t: "The Rimewall", x: 870, y: 480, size: 7 },
    { t: "The Greyfells", x: 450, y: 555, size: 7 },
    { t: "The Hoar Downs", x: 1050, y: 640, size: 7 },
    { t: "The Ice Crown", x: 900, y: 300, size: 7 },
    { t: "The Hrafnfells", x: 470, y: 330, size: 7 },
    { t: "The Eldwood", x: 520, y: 760, size: 7 },
    { t: "The Barrow Downs", x: 1250, y: 1180, size: 6 },
    { t: "The Aldwater", x: 690, y: 420, size: 6 },
    { t: "The Hundred Mouths", x: 850, y: 1390, size: 8 },
    { t: "Gullwick Sands", x: 700, y: 1300, size: 6 },
    { t: "Mourn Bay", x: 1240, y: 400, size: 9 },
    { t: "The Whale Road", x: 760, y: 30, size: 11 },
    { t: "The Western Ocean", x: 70, y: 500, size: 9 },
    { t: "The Sunrise Sea", x: 1380, y: 250, size: 9 },
    { t: "The Southern Sea", x: 560, y: 1415, size: 9 },
  ],

  pos: {
    // ---- Greenwood: from the dry meadow west of the delta, clockwise round to the Warrens under the Ravengate ----
    gw1: [712, 1050],          // the Vale Road: dry meadow
    gw2: [745, 1135],          // Thornbrook, the delta's west channel
    gullwick: [702, 1220],     // Gullwick Sands, on the lagoon
    millrace: [650, 1205],
    foxmere: [560, 1240],
    gw3: [465, 1215],
    bramblewick: [378, 1172],
    gw4: [290, 1115],
    wolfrun: [215, 1050],
    thistlecrag: [190, 958],
    kingstones: [215, 865],
    ravenscar: [176, 776],
    blackbriar: [230, 705],
    cinderholt: [318, 672],
    gw5: [400, 630],           // the Warrens, under the Ravengate
    // ---- Rimewater: as J, ending on Mourn Bay's north shore ----
    frostwake: [258, 505],
    skerryway: [250, 428],
    icefjord: [290, 372],
    whalebone: [212, 314],
    frostmere: [295, 262],
    runestead: [385, 228],
    wolfsound: [475, 190],
    glacierfoot: [564, 229],
    sealrocks: [652, 192],
    saltreach: [738, 155],
    bergwater: [835, 178],
    drakesfell: [925, 210],
    krakenfirth: [1012, 180],
    skaldhold: [1093, 243],
    jarlsfjord: [1092, 348],   // on Mourn Bay's north shore
    // ---- Hollowfen: from the bay's south shore along the drowned coast, in to the Wend ----
    hl1: [1160, 520],          // the Grave Road
    saltgrave: [1240, 466],
    hl2: [1330, 500],
    bellmarsh: [1385, 575],
    stillmere: [1395, 665],
    lanternfen: [1375, 755],
    abbeymere: [1385, 848],
    hl3: [1360, 942],
    drownholm: [1320, 1030],
    barrowdowns: [1240, 1092],
    hl4: [1145, 1115],
    reedmaze: [1055, 1078],
    lichgate: [1030, 990],
    deadweir: [1075, 910],
    hl5: [1030, 855],          // the Throne of Dust, on the Wend
    // ---- Crownlands: over the Dust Bridge, once round the Kingsmere, over the causeway to the island ----
    ir1: [965, 810],           // the King's Road
    muster: [930, 862],
    ir2: [872, 885],           // Stonewatch
    brinewick: [838, 828],     // the port on the lake's south-east shore
    ironmouth: [780, 865],     // on the Kingsflow, the lake's outlet
    gallowscross: [692, 848],
    ir3: [632, 775],           // Ironford, on the Iron Brook
    kestrel: [652, 700],       // the port on the lake's west shore
    ir4: [668, 612],           // Greyhelm, under the pass
    coldwater: [749, 580],     // on the Aldwater below the gorge
    crowstair: [838, 568],
    wardenmoor: [925, 598],
    blackcliff: [884, 652],    // the cliffs over the lake's north-east shore
    undercliff: [915, 740],
    ir5: [818, 748],           // the Citadel Gate, on Kingshold
  },
};
