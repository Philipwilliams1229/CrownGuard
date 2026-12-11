// ============ World map rework, round 1e, option L: THE BAY'S HEAD (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 1e". Format: the header of ./kit.js. L is J (layout-j.js) with the
// owner's two changes: ONE bay, between the ice and the marsh, and no estuary: the great river ends in a delta.
//
// THE WATER. The Aldwater rises at a glacier below the north fjords, cuts the Kingsgate Gorge through the
// Rimewall, splits round the river island of Kingshold (bridged both ways) and, below the island, breaks into
// THE ALD DELTA: a fan of small channels (the Thorn Water, the Mire Water, the Ald's mouth and their branches,
// with the Wend's branches on the fen side) running to the south coast. Two tidal creeks run up into the delta
// from the sea, the BRINE CREEK and the KESTREL CREEK: the delta's tidal heads, and the Crownlands' southern ports.
// THE HOARFIRTH is the one bay: it comes in from the Sunrise Sea between the Rimewater (north shore: the Jarl's
// Fjord) and the Hollowfen (south shore: the Grave Road) and reaches its head in the Crownlands' north-east
// corner, beside Kingshold: their third port, Blackcliff.
//
// THE BORDERS
//   Rimewater | Crownlands   the Rimewall: the Greyhelm Pass and the Kingsgate Gorge
//   Rimewater | Greenwood    the Greyfells, crossed at the Ravengate
//   Rimewater | Hollowfen    the Hoarfirth
//   Greenwood | Crownlands   open country (the Elder and the Eldwood's edge)
//   Hollowfen | Crownlands   open country east of the King's Road
//   Greenwood | Hollowfen    no line: the delta. Meadow on its west, reed and wet ground in the middle, fen on its
//                            east; the border wanders in fingers through it so the colours blur into each other.

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

const COAST = [
  // the Rimewater's west coast, from the Greyfells' foot north, then the fjord coast
  [232, 580], [248, 545], [240, 505], [236, 468], [230, 432], [212, 402], [205, 365], [182, 330], [196, 290],
  [172, 250], [198, 205], [232, 170],
  [262, 140], [282, 178], [296, 222], [306, 176], [322, 122],          // Hrafn Fjord
  [370, 104], [410, 96],
  [455, 92], [470, 138], [485, 176], [500, 138], [515, 92],                     // Wolfsound
  [580, 76], [630, 80], [645, 125], [660, 172], [678, 125], [692, 82],          // the Seal Fjord
  [715, 82], [728, 110], [735, 132], [748, 110], [760, 86],                     // the Salt Fjord
  [820, 70], [890, 80], [940, 84],
  [985, 82], [998, 122], [1010, 158], [1025, 122], [1045, 82],                  // Kraken Firth
  // the Rime's east coast: Skald Bay, the Jarl's Fjord
  [1062, 90], [1085, 120], [1105, 160], [1090, 200], [1110, 235], [1135, 270], [1150, 310],
  [1140, 330], [1120, 345], [1102, 355],
  // THE HOARFIRTH: in along its north (Rime) shore to the head in the Crownlands' north-east corner, out along
  // its south (Hollowfen) shore
  [1166, 357], [1104, 410], [1043, 466], [987, 516], [947, 555], [908, 582], [872, 600], [851, 611], [848, 616], [853, 619], [878, 620], [922, 614], [973, 595], [1023, 564], [1087, 524], [1156, 480], [1224, 439],
  // the Hollowfen's drowned coast
  [1290, 440], [1350, 432], [1405, 455], [1450, 495],
  [1470, 540], [1438, 590], [1475, 640], [1420, 680],
  [1462, 730], [1410, 772], [1455, 820], [1428, 870], [1470, 920], [1410, 962], [1442, 1010], [1400, 1050],
  [1452, 1100], [1400, 1150], [1422, 1210], [1360, 1242], [1372, 1300], [1310, 1322], [1260, 1300],
  [1220, 1352], [1160, 1330], [1100, 1362], [1040, 1336], [980, 1372],
  // THE ALD DELTA's front: low lobes between the channel mouths; the Brine Creek and the Kestrel Creek, the
  // delta's two tidal heads, run up into it
  [950, 1388], [915, 1370], [892, 1380],
  [892, 1370], [871, 1344], [883, 1309], [864, 1277], [875, 1244], [855, 1214], [864, 1179], [844, 1149], [853, 1115], [836, 1084], [844, 1055], [832, 1029], [829, 1012], [827, 1008], [825, 1012], [826, 1031], [836, 1055], [828, 1086], [843, 1115], [832, 1151], [852, 1181], [841, 1216], [861, 1246], [848, 1279], [865, 1311], [853, 1346], [876, 1382],
  [850, 1384], [820, 1372], [795, 1392], [765, 1384], [742, 1392], [712, 1378], [685, 1390], [668, 1380],
  [659, 1385], [677, 1350], [657, 1317], [672, 1285], [655, 1251], [659, 1220], [656, 1185], [656, 1150], [659, 1116], [672, 1080], [662, 1050], [667, 1028], [665, 1008], [663, 1004], [661, 1008], [661, 1028], [654, 1050], [664, 1080], [649, 1114], [644, 1150], [644, 1185], [645, 1220], [641, 1253], [656, 1285], [639, 1319], [659, 1350], [641, 1375],
  // the Greenwood's south coast
  [640, 1382], [615, 1372], [600, 1350],
  [560, 1332], [520, 1352], [482, 1388], [440, 1362], [400, 1332], [350, 1322],
  [300, 1346], [250, 1362], [200, 1342], [150, 1332], [90, 1290],
  // the Greenwood's west coast, south to north, up to the Greyfells' foot
  [105, 1230], [70, 1180], [60, 1120], [85, 1070], [60, 1020], [70, 960], [100, 900], [120, 850], [140, 810],
  [156, 772], [130, 730], [95, 700], [80, 650], [100, 615], [150, 598], [200, 590],
];

// The ridge the Rimewater stands behind: the Greyfells and the Rimewall (shared by the regions).
const RIDGE = [[232, 580], [240, 580], [300, 582], [372, 582], [440, 578], [500, 574], [575, 565], [600, 548],
  [660, 524], [720, 512], [765, 508], [810, 512], [870, 524], [930, 548]];
// The Hoarfirth's mid-line, mouth to head; its first five points are the Rimewater | Hollowfen border.
const BAY = [[1195, 398], [1130, 445], [1065, 495], [1005, 540], [960, 575], [915, 598], [875, 610], [852, 615]];
// The Crownlands' borders: east (to the Hollowfen), south across the delta's head, west (to the Greenwood).
const EASTB = [[960, 575], [985, 615], [1000, 690], [995, 780], [985, 860], [990, 930], [960, 990], [915, 1040], [870, 1060], [835, 1050]];
const SBW = [[750, 1050], [700, 1035], [655, 1025]];
const WESTB = [[640, 1010], [610, 950], [595, 870], [590, 780], [585, 690], [578, 620]];
// Greenwood | Hollowfen: fingers through the delta, from the Crownlands' south edge to the sea.
const SOFT = [[790, 1045], [812, 1062], [770, 1080], [822, 1098], [800, 1112], [845, 1128], [768, 1150], [792, 1170], [752, 1188], [818, 1205], [838, 1222], [772, 1240], [800, 1262], [760, 1282], [826, 1300], [786, 1322], [812, 1345], [800, 1490]];

export default {
  name: "L: the bay's head",
  note:
    "J's great river and land borders with one bay, the Hoarfirth, between the Rimewater and the Hollowfen. It " +
    "reaches its head in the Crownlands' north-east corner beside Kingshold. Below the island the Aldwater breaks " +
    "into a delta of small channels running to the south coast, and the Greenwood's meadow turns to reed, wet ground " +
    "and fen across it, with no line. The Crownlands' ports are at the bay's head and at the heads of the delta's two " +
    "tidal creeks. The Greenwood road crosses the Kestrel Creek by the Gullwick ferry. The story is one clockwise " +
    "trip that ends on the island.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    blob(150, 420, 12, 0.4), blob(800, 36, 10, 1.3), blob(1150, 140, 10, 2.0),              // the Rime's isles
    blob(26, 1000, 10, 0.7), blob(330, 1398, 11, 1.1),                                       // the Greenwood's
    blob(1496, 960, 9, 0.3), blob(1232, 1400, 10, 1.9), blob(1495, 700, 7, 2.4),             // the fen's
  ],

  // An exact partition: every border is a line two regions share.
  regions: {
    crown: [...RIDGE.slice(6), BAY[4], ...EASTB.slice(1), SOFT[0], ...SBW, ...WESTB],
    rime: [[-60, -60], [1580, -60], [1580, 360], ...BAY.slice(0, 5), ...RIDGE.slice().reverse(), [150, 560], [-60, 560]],
    hollow: [BAY[4], ...EASTB.slice(1), ...SOFT, [1580, 1490], [1580, 360], ...BAY.slice(0, 4)],
    greenwood: [[-60, 560], [150, 560], ...RIDGE.slice(0, 7), ...WESTB.slice().reverse(), ...SBW.slice().reverse(), ...SOFT,
      [-60, 1490]],
  },

  ranges: [
    // the Rimewall: west of the Greyhelm Pass, between the pass and the gorge, east of the gorge to the firth
    { pts: [[578, 562], [620, 534], [668, 520]], w: 26 },
    { pts: [[712, 512], [742, 507]], w: 26 },
    { pts: [[790, 507], [850, 512], [905, 530]], w: 26 },
    // the Greyfells, the wall's lower western spur, with the Ravengate between its two parts
    { pts: [[560, 568], [500, 574], [440, 578], [372, 582]], w: 18 },
    { pts: [[300, 582], [255, 580]], w: 16 },
    // the Rimewater's mountains: the Hrafnfells west of the Aldwater, the Ice Crown east of it
    { pts: [[420, 330], [480, 360], [540, 400]], w: 22 },
    { pts: [[800, 310], [880, 325], [960, 345], [1020, 380]], w: 26 },
    // the Barrow Downs (low), in the south of the fen
    { pts: [[1170, 1160], [1240, 1138], [1320, 1118]], w: 12 },
  ],

  rivers: [
    { name: "The Thorn Water", w: 3, pts: [[781, 890], [750, 915], [712, 945], [690, 985], [695, 1040], [697, 1080], [700, 1120], [693, 1153], [698, 1187], [690, 1220], [688, 1253], [699, 1286], [695, 1319], [694, 1352], [700, 1385]], even: true },
    { name: "The Mire Water", w: 2, pts: [[695, 1040], [710, 1070], [725, 1100], [729, 1141], [740, 1180], [746, 1220], [745, 1260], [744, 1291], [747, 1323], [739, 1354], [742, 1385]], even: true },
    { name: "Thorn branch", w: 2, pts: [[740, 1180], [732, 1211], [718, 1240], [714, 1270], [718, 1300], [720, 1342], [722, 1385]], even: true },
    { name: "The Ald's mouth", w: 3, pts: [[781, 890], [783, 920], [783, 950], [790, 980], [790, 1010], [788, 1045], [795, 1080], [791, 1120], [785, 1160], [791, 1190], [790, 1221], [800, 1250], [803, 1285], [798, 1320], [792, 1355], [795, 1390]], even: true },
    { name: "Ald branch", w: 2, pts: [[785, 1160], [770, 1194], [760, 1230], [765, 1261], [759, 1292], [762, 1323], [768, 1354], [765, 1385]], even: true },
    { name: "Ald branch", w: 2, pts: [[800, 1250], [825, 1300], [831, 1340], [835, 1380]], even: true },
    { name: "Ald branch", w: 2, pts: [[795, 1080], [815, 1118], [846, 1150]], even: true },
    { name: "Ald branch", w: 2, pts: [[790, 1010], [808, 1030], [828, 1042]], even: true },
    { name: "The Wend", w: 4, pts: [[1142, 948], [1110, 925], [1080, 925], [1045, 930], [1010, 930], [985, 975], [967, 1001], [955, 1030], [947, 1062], [930, 1090], [916, 1124], [905, 1160], [906, 1191], [895, 1220], [895, 1250], [901, 1284], [894, 1318], [898, 1351], [900, 1385]], even: true },
    { name: "Wend branch", w: 2, pts: [[955, 1030], [920, 1058], [885, 1072], [848, 1090]], even: true },
    { name: "Wend branch", w: 2, pts: [[930, 1090], [943, 1121], [960, 1150], [963, 1180], [968, 1210], [975, 1240], [981, 1273], [978, 1308], [981, 1341], [985, 1375]], even: true },
    { name: "Wend branch", w: 2, pts: [[905, 1160], [880, 1205], [866, 1240]], even: true },
    { name: "Wend branch", w: 2, pts: [[895, 1250], [872, 1300]], even: true },
    { name: "Wend branch", w: 2, pts: [[975, 1240], [963, 1271], [948, 1300], [940, 1342], [940, 1385]], even: true },
    { name: "Wend branch", w: 2, pts: [[985, 975], [1011, 1010], [1030, 1050], [1039, 1083], [1039, 1117], [1045, 1150], [1051, 1190], [1060, 1230], [1067, 1266], [1065, 1303], [1070, 1340]], even: true },
    { name: "The Aldwater", w: 7, pts: [[552, 212], [564, 229], [620, 310], [680, 380], [730, 440], [760, 485], [765, 525], [767, 565], [768, 615], [742, 640], [726, 670], [722, 705], [730, 740], [752, 765], [772, 772], [777, 830], [781, 890]] },
    { name: "Kingshold's east arm", w: 6, pts: [[768, 615], [796, 640], [812, 672], [816, 705], [808, 740], [792, 765], [772, 772]] },
    { name: "The Elder", w: 4, pts: [[455, 662], [520, 645], [565, 640], [605, 655], [625, 700], [645, 760], [658, 795], [690, 830], [740, 860], [781, 890]] },
    { name: "The Millrace", w: 4, pts: [[560, 1080], [585, 1150], [600, 1230], [615, 1300], [625, 1370]] },
    { name: "Wolfrun", w: 4, pts: [[335, 1000], [272, 1030], [215, 1050], [150, 1056], [66, 1035]] },
    { name: "The Isa", w: 4, pts: [[390, 410], [340, 385], [290, 372], [250, 380], [212, 386]] },
    { name: "The Drake", w: 4, pts: [[985, 320], [962, 262], [945, 232], [925, 210], [915, 150], [920, 82]] },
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
    { name: "Ford Mere", x: 730, y: 960, rx: 12, ry: 7 },
    { name: "The Muster Tanks", x: 935, y: 965, rx: 10, ry: 6 },
    { name: "Undercliff Tarn", x: 885, y: 715, rx: 10, ry: 6 },
    { name: "Frostmere", x: 312, y: 247, rx: 16, ry: 9 },
    { name: "Bergwater", x: 852, y: 196, rx: 16, ry: 9 },
    { name: "The Drowned Heart", x: 1200, y: 960, rx: 58, ry: 36 },
    { name: "Saltgrave Pool", x: 1252, y: 478, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1345, y: 522, rx: 10, ry: 6 },
    { name: "Bell Pool", x: 1405, y: 560, rx: 9, ry: 6 },
    { name: "The Stillmere", x: 1410, y: 690, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1360, y: 775, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1400, y: 870, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 1375, y: 965, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 1085, y: 1115, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1095, y: 945, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 1030, y: 912, rx: 10, ry: 6 },
    { name: "a meadow pond", x: 762, y: 1112, rx: 5, ry: 3 },
    { name: "a reed pool", x: 822, y: 1210, rx: 5, ry: 3 },
    { name: "a reed pool", x: 930, y: 1205, rx: 7, ry: 4 },
    { name: "a fen pool", x: 1000, y: 1100, rx: 8, ry: 5 },
    { name: "a fen pool", x: 1010, y: 1190, rx: 9, ry: 5 },
    { name: "a fen pool", x: 1005, y: 1300, rx: 8, ry: 5 },
    { name: "a reed pool", x: 860, y: 1340, rx: 4, ry: 3 },
    { name: "a fen pool", x: 950, y: 1120, rx: 5, ry: 3 },
  ],

  woods: [
    { x: 520, y: 705, rx: 62, ry: 52 },                                       // the Eldwood
    { x: 330, y: 630, rx: 70, ry: 28 },                                       // the deep wood under the Greyfells
    { x: 360, y: 520, rx: 80, ry: 26 },                                       // snowline taiga above them
    { x: 300, y: 930, rx: 70, ry: 50 }, { x: 420, y: 1080, rx: 50, ry: 34 }, { x: 250, y: 1240, rx: 45, ry: 30 },
    { x: 905, y: 780, rx: 26, ry: 18 },                                       // the King's Chase
    { x: 1270, y: 1060, rx: 55, ry: 30 }, { x: 1300, y: 640, rx: 45, ry: 28 }, { x: 1040, y: 1240, rx: 40, ry: 30 },
    { x: 700, y: 250, rx: 50, ry: 28 }, { x: 1040, y: 410, rx: 40, ry: 20 },
  ],

  places: [
    { name: "Kingshold", x: 769, y: 678, kind: "capital" },
    { name: "West Bridge", x: 722, y: 690, kind: "pass" },
    { name: "East Bridge", x: 816, y: 690, kind: "pass" },
    { name: "Kingsgate Gorge", x: 766, y: 500, kind: "pass" },
    { name: "Greyhelm Pass", x: 690, y: 515, kind: "pass" },
    { name: "The Ravengate", x: 336, y: 582, kind: "pass" },
    { name: "Glacier of the Ald", x: 545, y: 200, kind: "ruin" },
    { name: "Jarlshall", x: 1040, y: 280, kind: "hall" },
    { name: "Gullhaven", x: 520, y: 1330, kind: "port" },
    { name: "Saltmouth", x: 1440, y: 1100, kind: "port" },
    { name: "First King's Barrow", x: 1240, y: 1170, kind: "ruin" },
  ],

  labels: [
    { t: "THE GREENWOOD", x: 330, y: 860, size: 12 },
    { t: "THE RIMEWATER", x: 640, y: 330, size: 12 },
    { t: "THE HOLLOWFEN", x: 1250, y: 820, size: 12 },
    { t: "THE CROWNLANDS", x: 790, y: 820, size: 8 },
    { t: "The Rimewall", x: 830, y: 490, size: 7 },
    { t: "The Greyfells", x: 450, y: 555, size: 7 },
    { t: "The Hoarfirth", x: 1090, y: 470, size: 8 },
    { t: "The Ice Crown", x: 920, y: 300, size: 7 },
    { t: "The Hrafnfells", x: 470, y: 330, size: 7 },
    { t: "The Eldwood", x: 520, y: 760, size: 7 },
    { t: "The Barrow Downs", x: 1250, y: 1180, size: 6 },
    { t: "The Aldwater", x: 690, y: 420, size: 6 },
    { t: "THE ALD DELTA", x: 800, y: 1150, size: 8 },
    { t: "reed and wet ground", x: 800, y: 1170, size: 5 },
    { t: "The Whale Road", x: 760, y: 30, size: 11 },
    { t: "The Western Ocean", x: 70, y: 500, size: 9 },
    { t: "The Sunrise Sea", x: 1350, y: 300, size: 9 },
    { t: "The Southern Sea", x: 900, y: 1415, size: 9 },
  ],

  pos: {
    gw1: [735, 1072],           // the Vale Road, dry meadow between the delta's western channels
    gw2: [694, 1153],           // Thornbrook, on the Thorn Water
    gullwick: [668, 1242],           // Gullwick Sands, on the Kestrel Creek
    millrace: [595, 1205],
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
    skaldhold: [1090, 238],
    jarlsfjord: [1110, 330],           // at the Hoarfirth's north mouth
    hl1: [1160, 520],           // the Grave Road, on the Hoarfirth's south shore
    saltgrave: [1238, 458],
    hl2: [1330, 500],
    bellmarsh: [1385, 575],
    stillmere: [1395, 665],
    lanternfen: [1375, 755],
    abbeymere: [1385, 848],
    hl3: [1360, 942],
    drownholm: [1320, 1030],
    barrowdowns: [1240, 1092],
    hl4: [1145, 1115],
    reedmaze: [1065, 1095],
    lichgate: [1060, 1010],
    deadweir: [1080, 925],
    hl5: [1010, 930],           // the Throne of Dust, on the Wend at the delta's fen edge
    ir1: [945, 880],           // the King's Road
    muster: [915, 948],
    ir2: [880, 1016],
    brinewick: [835, 990],           // the port at the Brine Creek's head
    ironmouth: [783, 955],           // where the Ald breaks into the delta
    gallowscross: [735, 995],
    ir3: [712, 945],           // Ironford, on the Thorn Water
    kestrel: [656, 985],           // the port at the Kestrel Creek's head
    ir4: [630, 890],
    coldwater: [658, 795],           // on the Elder
    crowstair: [690, 700],
    wardenmoor: [725, 605],
    blackcliff: [825, 618],           // the port at the Hoarfirth's head
    undercliff: [862, 700],
    ir5: [769, 702],           // the Citadel Gate, on the river island
  },
};
