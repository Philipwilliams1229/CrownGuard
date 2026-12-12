// ============ World map rework, round 3, option T: THE NARROW SEAS (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 3". Format: the header of ./kit.js.
//
// THE IDEA. The Crownlands are the heart: an irregular mainland in the middle of the map, the Aldwater running
// down it from the Kingswall to its estuary, the Citadel on its river island near the map's centre. The three
// other countries lie round it across NARROW SEAS, each joined to the heart in its own way:
//   the GREENWOOD, west, by a broad land neck (the Eldwood belt) pinched between the Hoarsound and the
//     Westering Firth;
//   the RIMEWATER, a mountain country that hooks over the north and down the east like a bent arm, tied to
//     the Greenwood by one narrow isthmus (the Ravengate) and facing the heart across the Hoarsound, which
//     closes to the Wolf Narrows (an ice bridge in winter) under Kestrel Head;
//   the HOLLOWFEN, south-east, a low drowned island country a causeway's length off the heart's south-east
//     point (the Mournwater), a short ferry (the Jarl's Race) from the Rimewater's last cape.
// Between the three straits lies one enclosed water, the Middle Sea. Nothing is a wedge and nothing is a ring.
//
// THE BORDERS
//   Greenwood | Crownlands   the Eldwood, a forest belt across the neck (the one soft border), from Eldmouth
//                            Bay on the Hoarsound to the head of the Westering Firth
//   Greenwood | Rimewater    the Ravengate isthmus, under the first of the Greyfells
//   Rimewater | Crownlands   the Hoarsound, the Wolf Narrows, the Middle Sea
//   Rimewater | Hollowfen    the Jarl's Race (a ferry)
//   Crownlands | Hollowfen   the Mournwater (the Long Causeway)
//   Greenwood | Hollowfen    never meet
//
// THE CROWNLANDS' SEA (rule 11): Brinewick is the harbour on the Middle Sea (east coast), Kestrel the sea-keep
// on the north cape over the Wolf Narrows, Blackcliff the cliffs at the head of the Westering Firth.
//
// SEA CROSSINGS IN THE STORY: two, both between chapters, both short: the Jarl's ferry (Jarl's Fjord to the
// Grave Road, ~40 of water) and the Long Causeway (Throne of Dust to the King's Road, ~30 of water).
// Greenwood to Rimewater is dry-shod over the Ravengate.

const blob = (x, y, r, k = 0, sx = 1.2, sy = 0.8) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.7 + 0.6 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * sx), Math.round(y + Math.sin(a) * s * sy)];
});

// The mainland: Greenwood + the Ravengate + the Rimewater's hook + (back along the sound) the Crownlands.
const MAIN = [
  // ---- the Greenwood's west coast, south to north: one long sweep of beach ----
  [128, 1124], [108, 1076], [90, 1020], [76, 950], [70, 880],
  // the Wolfrun's mouth
  [84, 850], [104, 838], [98, 818], [78, 806],
  [66, 760], [70, 706],
  // Ravenscar: cliff heads and coves at the north-west corner
  [54, 676], [74, 656], [92, 640], [70, 624], [78, 600], [96, 590], [82, 566],
  // the Greenwood's north-west coast, on the Hrafn Bight: a headland, a cove, then a smooth run to the isthmus
  [100, 536], [136, 500], [150, 470], [176, 440], [214, 452], [232, 486], [262, 470], [290, 430], [320, 408], [350, 396], [384, 384], [404, 362],
  // ---- the Ravengate isthmus, then the Rimewater's shattered west coast (skerries off it) ----
  [410, 334], [396, 312], [416, 292], [440, 284], [462, 268], [474, 246], [492, 236], [500, 214], [524, 198],
  [540, 172], [560, 152], [590, 134], [620, 118],
  // Whale Bay
  [644, 124], [656, 142], [676, 146], [696, 136], [706, 116],
  // the North Cape: a broad headland of ice cliffs, the north's one smooth sweep
  [740, 96], [770, 70], [810, 44], [860, 36], [910, 48], [940, 74], [972, 90], [1020, 100],
  // Seal Bay, under the glacier
  [1052, 116], [1066, 134], [1088, 136], [1104, 122], [1112, 104],
  [1150, 112], [1190, 130],
  // the Salt Reach: a fjord cut into the north-east corner
  [1214, 140], [1206, 162], [1192, 182], [1180, 198], [1190, 208], [1206, 194], [1222, 172], [1234, 150],
  [1268, 176], [1304, 214], [1336, 256], [1362, 300], [1392, 330], [1436, 346], [1468, 372], [1462, 400], [1426, 404], [1404, 410],   // Skald Ness
  // Skald Bay, cut west into the east coast
  [1408, 440], [1384, 452], [1360, 466], [1344, 480], [1352, 494], [1372, 486], [1396, 480],
  // the Jarl's cape
  [1400, 516], [1384, 552], [1350, 584], [1316, 600], [1284, 594], [1262, 566],
  // ---- the Rimewater's inner coast, on the Middle Sea, north ----
  [1228, 536], [1194, 506], [1168, 480],
  // the Kraken Firth: deep and narrow, cut north-east
  [1160, 456], [1190, 444], [1220, 432], [1246, 410], [1232, 400], [1206, 412], [1176, 424], [1150, 430],
  [1130, 400], [1110, 376], [1086, 352], [1050, 334], [1010, 314],
  // the Wolf Narrows' north shore, then west along the Hoarsound
  [962, 300], [920, 296], [880, 298], [840, 294], [800, 290], [760, 294],
  // the Frost Fjord, facing the sound
  [722, 290], [712, 268], [706, 246], [694, 248], [696, 270], [698, 292],
  [660, 300], [620, 312], [580, 322], [540, 336], [500, 350], [470, 366], [452, 388],
  // ---- the Hoarsound's south shore: the Greenwood's short north-east shore, Eldmouth Bay ----
  [448, 404], [480, 420], [520, 430], [550, 446], [558, 462], [578, 480],
  // ---- the Crownlands' north coast: cliffs climbing to Kestrel Head ----
  [606, 472], [630, 450], [672, 440], [700, 420], [744, 414], [790, 398], [826, 378], [852, 352],
  [880, 334], [912, 326], [938, 340],
  // the east coast on the Middle Sea
  [950, 372], [966, 410], [960, 442], [984, 470], [1010, 510], [1030, 556],
  // Brinewick's harbour
  [1046, 590], [1030, 608], [1014, 622], [1030, 640], [1052, 650],
  [1064, 700], [1060, 746], [1076, 790],
  // the Causeway Head, then south-west down the Mournwater
  [1090, 820], [1096, 856], [1080, 890], [1052, 930], [1020, 966],
  // the south coast: low, the Aldwater's estuary
  [985, 985], [950, 990], [925, 975], [904, 952], [886, 926], [874, 900], [860, 926], [848, 958],
  [815, 985], [775, 990], [735, 972],
  // up the Westering Firth's east shore: Blackcliff at its head
  [700, 945], [672, 905], [650, 860], [630, 815], [608, 770], [590, 730], [568, 704],
  // ---- the firth's west shore and the Greenwood's south coast: sandy bays ----
  [546, 716], [530, 760], [520, 830], [500, 870], [476, 900], [450, 926], [430, 962], [420, 996], [396, 1006], [380, 984], [366, 1000],
  [330, 1040], [290, 1076], [250, 1110], [224, 1140], [196, 1172], [156, 1184], [124, 1164],   // Gull Point
];

// The Hollowfen: its own low land across the Mournwater.
const FEN = [
  // the north-west corner at the causeway, then the north coast on the Middle Sea
  [1124, 820], [1136, 786], [1160, 764], [1190, 752], [1216, 730], [1232, 700], [1262, 664],
  // the Grave Ness, facing the Jarl's cape
  [1296, 640], [1326, 660],
  // the dune run: the one smooth stretch
  [1356, 690], [1390, 730], [1420, 780], [1440, 840], [1448, 880],
  // the Bell Inlet
  [1450, 906], [1426, 912], [1402, 920], [1422, 932], [1452, 942],
  // the ragged marsh edge
  [1444, 968], [1428, 984], [1442, 1000], [1422, 1014], [1436, 1034], [1416, 1050],
  // the Lantern Inlet
  [1420, 1070], [1396, 1078], [1376, 1086], [1396, 1098], [1418, 1108],
  // the drowned south-east corner
  [1400, 1140], [1366, 1140], [1336, 1136], [1316, 1156], [1330, 1180], [1362, 1186], [1384, 1198], [1360, 1214], [1338, 1218],   // the Drowned Bight [1308, 1210], [1290, 1234],
  [1258, 1224], [1232, 1240], [1200, 1232], [1170, 1214], [1150, 1222],
  // the south-west shore
  [1128, 1196], [1110, 1164], [1090, 1136], [1066, 1106], [1050, 1072], [1040, 1036],
  // up the Mournwater's east shore
  [1046, 1000], [1072, 956], [1100, 916], [1118, 880], [1122, 846],
];

// ---- border lines (mostly mid-water) ----
const T = [1160, 640];                                           // where the three seas' borders meet
// the Hoarsound's mid-line, the Ravengate east to the Wolf Narrows and down the Middle Sea
const SOUND_W = [[450, 395], [490, 390], [530, 388], [572, 398]];
const SOUND_E = [[600, 400], [660, 372], [720, 354], [790, 340], [850, 322], [916, 311], [985, 328], [1030, 358],
  [1047, 400], [1065, 460], [1090, 540]];
const RACE = [[1215, 626], [1262, 616], [1320, 621], [1400, 630], [1580, 640]];
const MOURN = [[1130, 720], [1108, 790], [1109, 838], [1108, 868], [1090, 903], [1062, 943], [1034, 983], [1012, 1030],
  [1000, 1100], [990, 1490]];
const GULF = [[600, 1490], [590, 1100], [575, 960], [572, 860], [568, 790], [558, 712]];
// the Eldwood belt across the neck, the firth's head north to Eldmouth Bay
const BELT = [[556, 668], [542, 620], [570, 572], [548, 524], [572, 478], [572, 440]];
const NECK = [[428, 370], [406, 350], [330, 332], [-60, 330]];   // across the Ravengate and out to sea
const rev = (a) => a.slice().reverse();

export default {
  name: "T: the narrow seas",
  note:
    "The Crownlands are a central mainland; the other three lie round it across narrow seas. The Greenwood " +
    "joins it by a broad wooded neck between the Hoarsound and the Westering Firth. The Rimewater hooks over " +
    "the north and down the east, tied to the Greenwood by the Ravengate isthmus and all but touching the " +
    "heart at the Wolf Narrows under Kestrel Head. The Hollowfen is a drowned low country a causeway off the " +
    "heart's south-east point. The story: round the Greenwood to the Warrens, over the Ravengate, along the " +
    "Rimewater's hook to the Jarl's cape, by the Jarl's FERRY over the Race (about 40 of water) to the Grave " +
    "Road, round the fen and in to the Throne, then over the Long CAUSEWAY (about 30 of water) and up the " +
    "Middle Sea coast, round Kestrel Head and inward to the Citadel on the Aldwater.",
  size: { w: 1520, h: 1430 },

  land: [
    MAIN,
    FEN,
    // skerries off the Rimewater's west coast, where the Greyfells run out
    blob(440, 246, 7, 0.4), blob(468, 204, 6, 1.2),
    // off the north-east corner, where the Drakefells run out
    blob(1262, 138, 8, 0.9, 1.4, 0.7), blob(1304, 172, 6, 0.5),
    // sand-islets off the fen's drowned corner
    blob(1426, 1168, 10, 1.7, 1.6, 0.6), blob(1376, 1232, 8, 0.2, 1.5, 0.6),
  ],

  regions: {
    rime: [[-60, -60], [1580, -60], ...rev(RACE), T, ...rev(SOUND_E), ...rev(SOUND_W), ...NECK],
    greenwood: [...rev(NECK), ...SOUND_W, ...rev(BELT), ...rev(GULF), [-60, 1490]],
    crown: [[572, 398], ...SOUND_E, T, ...MOURN, ...GULF, ...BELT],
    hollow: [T, ...RACE, [1580, 1490], ...rev(MOURN)],
  },

  ranges: [
    // the Greyfells: from the Ravengate up the Rimewater's western arm
    { pts: [[530, 306], [580, 284], [630, 262], [672, 238]], w: 14 },
    // the Ice Crown: the high middle, the Jokul glacier on its east shoulder (the Runestead Gap west of it)
    { pts: [[884, 172], [930, 150], [970, 154], [1000, 164]], w: 16 },
    // the Drakefells: the spine turning south down the eastern arm (the Salt Gap north-west of it)
    { pts: [[1290, 246], [1318, 292], [1334, 328]], w: 14 },
    // the Kingswall: the Crownlands' coastal range behind Kestrel Head, the Aldwater's watershed
    { pts: [[772, 488], [800, 456], [836, 442], [870, 434]], w: 12 },
  ],

  rivers: [
    { name: "The Aldwater", w: 7, pts: [[800, 470], [790, 520], [772, 570], [776, 620], [790, 660], [766, 700], [770, 745],
      [800, 775], [830, 830], [850, 870], [872, 902]] },
    { name: "Kingshold's east arm", w: 6, pts: [[790, 660], [826, 690], [832, 740], [800, 775]] },
    { name: "The Coldwater", w: 4, pts: [[762, 512], [735, 480], [712, 446], [700, 420]] },
    { name: "The Iron", w: 4, pts: [[880, 562], [940, 575], [985, 590], [1032, 607]] },
    { name: "Ironford Burn", w: 3, pts: [[912, 432], [935, 425], [964, 426]] },
    { name: "The Thornbrook", w: 4, pts: [[410, 690], [462, 722], [505, 745], [532, 758]] },
    { name: "The Millrace", w: 4, pts: [[398, 818], [416, 850], [428, 872], [452, 924]] },
    { name: "The Wolfrun", w: 4, pts: [[232, 900], [180, 890], [122, 868], [106, 848], [102, 836]] },
    { name: "The Isa", w: 4, pts: [[604, 262], [590, 236], [580, 212], [566, 180], [558, 154]] },
    { name: "The Jokul", w: 4, pts: [[1044, 152], [1024, 190], [1010, 228], [1000, 270], [1008, 312]] },
    { name: "The Drake", w: 4, pts: [[1232, 338], [1290, 350], [1340, 370], [1385, 392], [1406, 411]] },
    { name: "Grave Water", w: 4, pts: [[1296, 770], [1290, 724], [1292, 688], [1296, 644]] },
    { name: "The Causeway Brook", w: 4, pts: [[1340, 822], [1385, 800], [1428, 802]] },
    { name: "The Bellwater", w: 4, pts: [[1350, 878], [1400, 890], [1402, 918]] },
    { name: "The Lantern", w: 4, pts: [[1300, 1050], [1350, 1065], [1376, 1084]] },
    { name: "The Drown", w: 4, pts: [[1172, 1070], [1140, 1110], [1112, 1162]] },
    { name: "Cairn Water", w: 4, pts: [[1170, 990], [1120, 960], [1088, 936]] },
    { name: "The Wend", w: 4, pts: [[1250, 780], [1200, 800], [1166, 842], [1158, 872], [1120, 880]] },
  ],

  lakes: [
    { name: "Foxmere", x: 328, y: 921, rx: 16, ry: 9 },
    { name: "Oakmere", x: 255, y: 975, rx: 16, ry: 9 },
    { name: "Bramble Tarn", x: 183, y: 1027, rx: 12, ry: 8 },
    { name: "The Muster Tanks", x: 1034, y: 780, rx: 12, ry: 7 },
    { name: "Ford Tarn", x: 912, y: 432, rx: 12, ry: 7 },
    { name: "Undercliff Tarn", x: 722, y: 766, rx: 12, ry: 7 },
    { name: "Frostmere", x: 782, y: 200, rx: 16, ry: 9 },
    { name: "Bergwater", x: 1248, y: 290, rx: 16, ry: 9 },
    { name: "Saltgrave Pool", x: 1340, y: 740, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1368, y: 820, rx: 14, ry: 8 },
    { name: "Bell Pool", x: 1378, y: 872, rx: 10, ry: 6 },
    { name: "The Stillmere", x: 1344, y: 982, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1330, y: 1085, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1268, y: 1125, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 1190, y: 1150, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 1222, y: 925, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1180, y: 790, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 1178, y: 880, rx: 10, ry: 6 },
  ],

  woods: [
    // the Eldwood: the forest belt across the neck
    { x: 566, y: 500, rx: 24, ry: 24 }, { x: 556, y: 546, rx: 24, ry: 26 }, { x: 560, y: 596, rx: 26, ry: 28 },
    { x: 548, y: 644, rx: 24, ry: 26 }, { x: 556, y: 686, rx: 20, ry: 18 },
    { x: 330, y: 600, rx: 80, ry: 40 }, { x: 250, y: 760, rx: 50, ry: 46 },     // the Greenwood proper; the Thornwood
    { x: 390, y: 770, rx: 40, ry: 34 }, { x: 260, y: 880, rx: 36, ry: 26 }, { x: 300, y: 470, rx: 50, ry: 22 },
    { x: 880, y: 800, rx: 34, ry: 40 }, { x: 700, y: 640, rx: 30, ry: 26 },     // the King's Chase; Hollin Wood
    { x: 1240, y: 1180, rx: 40, ry: 26 },                                       // the Wightwood (dead)
    { x: 1300, y: 900, rx: 30, ry: 20 },
    { x: 620, y: 190, rx: 50, ry: 20 }, { x: 900, y: 240, rx: 50, ry: 18 },     // Rime taiga
    { x: 1330, y: 420, rx: 30, ry: 22 },
  ],

  places: [
    { name: "Kingshold", x: 798, y: 734, kind: "capital" },
    { name: "The Ravengate", x: 424, y: 356, kind: "pass" },
    { name: "The Wolf Narrows (ice bridge)", x: 918, y: 311, kind: "pass" },
    { name: "The Jarl's Ferry", x: 1298, y: 620, kind: "pass" },
    { name: "The Long Causeway", x: 1100, y: 884, kind: "pass" },
    { name: "Eldwood Gate", x: 548, y: 628, kind: "pass" },
    { name: "Jokul Glacier", x: 1040, y: 166, kind: "ruin" },
    { name: "Jarlshall", x: 1344, y: 548, kind: "hall" },
    { name: "Aldmouth", x: 914, y: 946, kind: "port" },
    { name: "Springs of the Ald", x: 812, y: 474, kind: "ruin" },
    { name: "Mourn Abbey", x: 1296, y: 1170, kind: "ruin" },
    { name: "Gullhaven", x: 440, y: 934, kind: "port" },
  ],

  labels: [
    { t: "THE CROWNLANDS", x: 860, y: 620, size: 11 },
    { t: "THE GREENWOOD", x: 300, y: 700, size: 12 },
    { t: "THE RIMEWATER", x: 880, y: 210, size: 11 },
    { t: "THE HOLLOWFEN", x: 1290, y: 1010, size: 10 },
    { t: "The Hoarsound", x: 690, y: 366, size: 8 },
    { t: "The Middle Sea", x: 1130, y: 600, size: 9 },
    { t: "The Jarl's Race", x: 1420, y: 640, size: 6 },
    { t: "The Mournwater", x: 1040, y: 1010, size: 6 },
    { t: "The Westering Firth", x: 590, y: 1010, size: 8 },
    { t: "The Hrafn Bight", x: 300, y: 340, size: 7 },
    { t: "The Greyfells", x: 610, y: 296, size: 6 },
    { t: "The Ice Crown", x: 945, y: 186, size: 6 },
    { t: "The Drakefells", x: 1350, y: 284, size: 6 },
    { t: "The Kingswall", x: 824, y: 426, size: 6 },
    { t: "The Eldwood", x: 600, y: 600, size: 6 },
    { t: "The Whale Road", x: 1180, y: 60, size: 11 },
    { t: "The Western Ocean", x: 130, y: 1300, size: 10 },
    { t: "The Summer Sea", x: 780, y: 1180, size: 11 },
    { t: "The Sunrise Sea", x: 1440, y: 300, size: 8 },
  ],

  pos: {
    // ---- the Greenwood: from the Eldwood Gate south round the coast, up the west, to the Warrens by the Ravengate
    gw1: [492, 640],           // the Vale Road, just west of the Eldwood Gate
    gw2: [462, 722],           // Thornbrook, on its ford
    gullwick: [502, 812],      // Gullwick Sands, on the Westering Firth
    millrace: [428, 872],
    foxmere: [352, 925],
    gw3: [278, 982],
    bramblewick: [205, 1035],
    gw4: [150, 958],           // the Barrowfields, the downs over the long beach
    wolfrun: [122, 868],
    thistlecrag: [170, 790],
    kingstones: [150, 700],
    ravenscar: [102, 614],     // the sea cliffs at the north-west corner
    blackbriar: [202, 578],
    cinderholt: [298, 527],
    gw5: [390, 470],           // the Goblin Warrens, in the hills below the Ravengate
    // ---- the Rimewater: over the isthmus and along the hook to the Jarl's cape
    frostwake: [456, 362],     // on the Hoarsound's head, just over the Ravengate
    skerryway: [488, 266],     // the skerry coast
    icefjord: [580, 212],      // on the Isa
    whalebone: [672, 166],     // Whale Bay
    frostmere: [760, 190],
    runestead: [850, 215],     // the gap between the Greyfells and the Ice Crown
    wolfsound: [936, 278],     // over the Wolf Narrows, facing Kestrel Head
    glacierfoot: [1010, 228],  // the Jokul, under its glacier
    sealrocks: [1082, 156],    // Seal Bay
    saltreach: [1170, 216],    // the Salt Reach's head
    bergwater: [1225, 280],
    drakesfell: [1290, 350],   // on the Drake
    krakenfirth: [1264, 414],  // the Kraken Firth's head, off the Middle Sea
    skaldhold: [1322, 486],    // Skald Bay
    jarlsfjord: [1308, 580],   // the Jarl's cape: the ferry over the Race
    // ---- the Hollowfen: from the ferry's landing clockwise round the fen and in to the Throne
    hl1: [1292, 688],          // the Grave Road, up from the Grave Ness
    saltgrave: [1358, 720],
    hl2: [1385, 800],
    bellmarsh: [1400, 890],
    stillmere: [1370, 975],
    lanternfen: [1350, 1065],
    abbeymere: [1290, 1130],
    hl3: [1210, 1160],         // Wightwood, the drowned keep-town in the dead wood
    drownholm: [1140, 1110],
    barrowdowns: [1100, 1040],
    hl4: [1120, 960],
    reedmaze: [1200, 930],
    lichgate: [1260, 860],
    deadweir: [1200, 800],
    hl5: [1158, 872],          // the Throne of Dust, on the Wend behind the causeway
    // ---- the Crownlands: off the causeway, up the Middle Sea coast, round Kestrel Head, inward to the island
    ir1: [1040, 850],          // the King's Road, from the Causeway Head
    muster: [1012, 770],
    ir2: [985, 705],
    brinewick: [1008, 640],    // the harbour on the Middle Sea
    ironmouth: [940, 575],
    gallowscross: [950, 500],
    ir3: [935, 425],           // Ironford, on its burn below the tarn
    kestrel: [898, 342],       // Kestrel Head, the sea-keep over the Wolf Narrows
    ir4: [822, 418],
    coldwater: [735, 480],
    crowstair: [665, 550],
    wardenmoor: [625, 640],
    blackcliff: [608, 738],    // the cliffs at the firth's head
    undercliff: [705, 750],
    ir5: [797, 716],           // the Citadel Gate, on the river island
  },
};
