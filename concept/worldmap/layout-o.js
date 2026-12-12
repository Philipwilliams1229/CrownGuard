// ============ World map rework, round 2, option O: THE SICKLE (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 2: new continent shapes". Format: the header of ./kit.js.
//
// THE GESTURE. One long bent landmass, a sickle open to the west, with NO centre region: the four countries are
// strung along it end to end and the march walks the whole blade. From the north-west horn round to the
// south-west horn: the RIMEWATER (a long thin mountain arm, fjords on its ocean side, an ice cliff on its lee),
// the HOLLOWFEN (the low drowned east), the CROWNLANDS (the broad belly at the bend, cliffs outside), the
// GREENWOOD (the southern arm, tapering to a hooked horn). Inside the blade lies open sea, the KINGSBIGHT, and
// its mouth between the two horns, the WAKEGATE, is the one sea crossing of the story: the guard sail from the
// Goblin Warrens on the southern horn past Lantern Isle to Frostwake Strand on the northern one.
//
// THE WATER. The Aldwater rises at Aldhead in the Kingsfells (the Crownlands' sea-cliff range), runs north round
// the river island of Kingshold and breaks into THE ALD DELTA at the head of the Kingsbight, where the Crownlands'
// meadow turns to reed and fen with no line. Kestrel Sound cuts north from the Southern Sea almost through the
// southern arm: the Crownlands' ports stand on it (Brinewick at its head, Kestrel at its mouth).
//
// THE BORDERS
//   Rimewater | Hollowfen    the Rimewall, a range across the isthmus between the Jarl's Fjord and Hoar Bay,
//                            crossed at the Grave Gate; south of it the bay itself
//   Hollowfen | Crownlands   west: the Ald delta (the soft blend); east: the Fen Edge, an escarpment
//   Crownlands | Greenwood   Kestrel Sound, and across the neck at its head the Eldwood (a forest belt)
//   Greenwood | Rimewater    open sea: the Wakegate

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

const COAST = [
  // ---- THE RIMEWATER: the horn (Cape Wake), then the shattered ocean coast, west to east ----
  [240, 344], [210, 338], [192, 318], [196, 284], [214, 252], [244, 226], [286, 206], [322, 190],
  [338, 182], [344, 215], [356, 262], [366, 214], [370, 176],                               // Hrafn Fjord (long, narrow)
  [398, 160], [432, 168], [462, 146],
  [474, 150], [482, 190], [498, 218], [518, 196], [532, 160], [540, 128],                   // Whale Bay (wide)
  [580, 112], [622, 124], [662, 102], [690, 110],
  [698, 132], [702, 170], [714, 200], [724, 168], [722, 128], [730, 104],                   // Wolfsound (slanting)
  [770, 98], [800, 112], [822, 138], [846, 160], [872, 168], [900, 156], [930, 150], [954, 152],  // Seal Bay: a broad open bight
  [974, 132], [992, 104],                                                                   // ... Saltreach on its east shore
  [1030, 78], [1078, 84], [1112, 76],
  [1124, 96], [1132, 130], [1140, 160], [1152, 184], [1168, 160], [1178, 126], [1186, 92],  // Kraken Firth (deep)
  [1204, 116], [1220, 148], [1238, 163], [1258, 150], [1280, 128], [1298, 108],             // Skald Bay (a low open shore)
  [1318, 104],
  [1322, 126], [1314, 160], [1308, 205], [1330, 172], [1344, 138], [1358, 118],             // the Jarl's Fjord
  [1382, 128], [1402, 150],                                                                 // Wall's End: the range meets the sea
  // ---- THE HOLLOWFEN: the low drowned east, north to south ----
  [1414, 180], [1428, 214], [1424, 244], [1408, 264], [1398, 280],                          // Saltgrave cove
  [1424, 288], [1456, 300], [1482, 330], [1466, 360], [1476, 392], [1462, 418],
  [1488, 440], [1472, 470], [1494, 505], [1504, 538],
  [1478, 554], [1452, 566], [1436, 588], [1438, 612], [1456, 630], [1484, 638],             // the Drownmouth (a drowned bay)
  [1502, 656], [1488, 684], [1466, 700], [1484, 735], [1470, 770], [1486, 806], [1474, 846], [1480, 885],
  // ---- THE CROWNLANDS: the Sunrise Cliffs, one long sweep round the bend, then the south coast ----
  [1492, 925], [1510, 975], [1514, 1030], [1500, 1085], [1468, 1128], [1428, 1158], [1392, 1186], [1362, 1210], [1346, 1232],
  [1320, 1266], [1284, 1298], [1238, 1320], [1184, 1334], [1124, 1344], [1070, 1336], [1040, 1322],
  [1004, 1338], [956, 1346], [908, 1340], [868, 1348], [846, 1356],
  // Kestrel Sound: up its east (Crownlands) shore to the head, down its west (Greenwood) shore
  [834, 1320], [830, 1285], [836, 1248], [826, 1210], [832, 1170], [826, 1130], [834, 1098], [822, 1082],
  [804, 1076], [790, 1092], [778, 1128], [772, 1168], [758, 1208], [748, 1250], [730, 1290], [716, 1325], [700, 1354],
  // ---- THE GREENWOOD: the south coast (coves, the Millrace's mouth), east to west ----
  [676, 1326], [650, 1308], [626, 1296], [606, 1314], [586, 1296],
  [548, 1306], [514, 1282], [478, 1296], [444, 1280], [412, 1298], [378, 1288], [342, 1302], [308, 1286],
  [272, 1292], [238, 1274], [204, 1262], [170, 1232], [142, 1198], [128, 1160],
  // the west coast: the Wolfrun's mouth, the Thistle Crags, Ravenscar's cliffs, the horn (Warren Head)
  [118, 1126], [126, 1086], [140, 1042], [130, 1000], [142, 956], [156, 916], [170, 876], [162, 836],
  [172, 796], [164, 756], [180, 716], [206, 686], [246, 668], [292, 668], [338, 662], [378, 640], [406, 612], [424, 620], [420, 660], [402, 700],
  // the horn's lee, then the Long Strand: one sweeping beach along the Kingsbight to the neck
  [414, 745], [434, 790], [422, 838], [404, 880], [428, 922], [474, 946], [526, 960], [582, 977], [642, 984],
  [700, 976], [752, 964], [800, 956],
  // the Crownlands' lee shore and the Ald delta's front
  [836, 936], [872, 906], [905, 873], [934, 843], [954, 812], [972, 790], [992, 780], [1006, 762],
  [1028, 763], [1040, 746], [1052, 756],
  // the Hollowfen's lee shore, south to north, to the Rimewall's foot
  [1050, 722], [1040, 690], [1058, 655], [1042, 620], [1060, 585], [1048, 548], [1070, 515], [1100, 482],
  [1135, 452], [1170, 415], [1200, 372], [1226, 334], [1196, 350], [1160, 378], [1120, 398], [1085, 404],
  // ---- the Rimewater's lee: the Glass Cliffs, one long ice wall, east to west ----
  [1040, 412], [990, 400], [940, 384], [896, 388], [862, 410], [832, 434], [796, 440], [766, 420],   // the Jokul's ice tongue calves into the bight
  [746, 392], [700, 372], [650, 362], [600, 358], [550, 351], [500, 352], [430, 350], [370, 352], [320, 348], [276, 346],
];

// The Rimewall: Rimewater | Hollowfen, from the ocean (north-east) to the Kingsbight (south-west) and out to sea.
const WALL = [[1500, 70], [1444, 122], [1398, 168], [1350, 212], [1300, 258], [1250, 300], [1214, 343],
  [1182, 383], [1146, 417], [1106, 446], [1050, 480], [990, 520]];
// Hollowfen | Crownlands. SOFT: fingers through the Ald delta, from the bight to the delta's head. SCARP: the Fen Edge.
const SOFT = [[930, 730], [990, 776], [1030, 790], [1022, 812], [1062, 822], [1052, 845], [1092, 850],
  [1085, 870], [1125, 870], [1165, 886]];
const SCARP = [[1210, 902], [1262, 922], [1318, 928], [1372, 912], [1420, 882], [1462, 846], [1520, 815]];
// Crownlands | Greenwood: up Kestrel Sound's mid-line and across the neck (the Eldwood) to the Kingsbight.
const NECK = [[805, 1490], [805, 1400], [806, 1320], [808, 1240], [808, 1160], [806, 1085], [801, 1040],
  [797, 995], [798, 950], [785, 900]];

export default {
  name: "O: the sickle",
  note:
    "One long bent land, a sickle open to the west, with no centre region: the Rimewater is the thin mountain arm " +
    "across the north, the Hollowfen the drowned east, the Crownlands the broad belly at the bend, the Greenwood the " +
    "southern arm with a hooked horn. The march walks the blade end to end; the open sea inside it, the Kingsbight, " +
    "is crossed once, at its mouth (the Wakegate), when the guard sail from the Goblin Warrens to Frostwake Strand. " +
    "The Aldwater rises in the Kingsfells, rounds Kingshold's island and ends in a delta at the bight's head, where " +
    "meadow turns to fen. The map is wide open sea in its middle and west: it does not fill the square.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    blob(300, 158, 7, 0.4), blob(322, 146, 5, 1.7),                                   // the Hrafn skerries
    blob(868, 128, 6, 1.3), blob(898, 116, 5, 0.2), blob(940, 112, 4, 2.2),             // the Seal Rocks, off the fjords
    blob(1154, 62, 9, 2.0),                                                           // Kraken Holm, in the firth's mouth
    blob(318, 520, 14, 0.7), blob(352, 548, 5, 1.9),                                  // Lantern Isle, in the Wakegate
    blob(1512, 590, 7, 0.3), blob(1506, 716, 6, 2.4), blob(1502, 404, 5, 1.1),        // the fen's drowned islets
  ],

  // Every land border is a line two regions share; the rest of each outline runs over open sea.
  regions: {
    rime: [[-60, -60], [1580, -60], [1580, 40], ...WALL, [900, 540], [500, 450], [-60, 440]],
    hollow: [...WALL.slice().reverse(), [1580, 40], [1580, 800], ...SCARP.slice().reverse(), ...SOFT.slice().reverse()],
    crown: [...SOFT, ...SCARP, [1580, 800], [1580, 1490], ...NECK, [840, 820]],
    greenwood: [[-60, 550], [300, 565], [600, 700], ...NECK.slice().reverse(), [-60, 1490]],
  },

  ranges: [
    // the Rimewall, with the Grave Gate between its two parts
    { pts: [[1398, 168], [1350, 212], [1314, 245]], w: 24 },
    { pts: [[1266, 286], [1240, 310]], w: 22 },
    // the Ice Crown, the Rimewater's spine above the Glass Cliffs (the glacier lies in its gap)
    { pts: [[470, 304], [550, 308], [640, 304], [716, 310]], w: 18 },
    { pts: [[850, 306], [930, 302], [1010, 312], [1070, 332]], w: 22 },
    // the Kingsfells, the Crownlands' sea-cliff range, with the Greyhelm Pass at their west end
    { pts: [[858, 1314], [896, 1316]], w: 14 },
    { pts: [[962, 1304], [1040, 1300], [1120, 1298], [1200, 1290], [1265, 1268], [1306, 1240]], w: 20 },
    // the Fen Edge, the escarpment the Crownlands end on
    { pts: [[1198, 900], [1256, 920], [1318, 928], [1372, 912], [1418, 883], [1452, 852]], w: 12 },
    // the Barrow Downs (the fen's one dry rise), the Warren Hills on the horn, the Thistle Crags
    { pts: [[1232, 632], [1292, 620]], w: 10 },
    { pts: [[225, 712], [290, 705], [350, 725]], w: 14 },
    { pts: [[166, 990], [178, 1046]], w: 12 },
  ],

  rivers: [
    { name: "The Aldwater", w: 7, pts: [[1183, 1282], [1178, 1235], [1188, 1185], [1204, 1138], [1218, 1095], [1192, 1075], [1180, 1045], [1188, 1012], [1212, 990], [1196, 955], [1160, 925], [1130, 900], [1110, 880]] },
    { name: "Kingshold's east arm", w: 6, pts: [[1218, 1095], [1248, 1078], [1262, 1048], [1252, 1015], [1228, 994], [1212, 990]], even: true },
    { name: "The Ald's mouth", w: 4, pts: [[1110, 880], [1075, 850], [1045, 822], [1015, 800], [992, 782]], even: true },
    { name: "The Mire Water", w: 3, pts: [[1110, 880], [1106, 840], [1097, 800], [1078, 772], [1052, 758]], even: true },
    { name: "Ald branch", w: 2, pts: [[1075, 850], [1062, 815], [1045, 790], [1030, 765]], even: true },
    { name: "The Coldwater", w: 4, pts: [[1052, 1296], [1022, 1268], [985, 1232], [945, 1195], [925, 1155], [905, 1118], [870, 1120], [832, 1126]] },
    { name: "The Thornbrook", w: 3, pts: [[705, 1140], [690, 1100], [680, 1060], [672, 1015], [668, 980]] },
    { name: "The Millrace", w: 4, pts: [[505, 1035], [545, 1075], [572, 1130], [588, 1200], [598, 1265], [605, 1312]] },
    { name: "Wolfrun", w: 4, pts: [[330, 1075], [285, 1092], [245, 1098], [205, 1100], [160, 1112], [120, 1125]] },
    { name: "The Isa", w: 3, pts: [[442, 318], [428, 265], [420, 215], [416, 168]] },
    { name: "The Jokul", w: 4, pts: [[795, 302], [788, 232], [782, 180], [778, 120], [776, 100]] },
    { name: "The Drake", w: 4, pts: [[1096, 318], [1085, 225], [1090, 165], [1094, 120], [1096, 82]] },
    { name: "Grave Water", w: 4, pts: [[1285, 285], [1295, 322], [1318, 355], [1360, 372], [1405, 372], [1440, 385], [1470, 392]] },
    { name: "The Bellwater", w: 4, pts: [[1330, 440], [1392, 452], [1435, 462], [1474, 470]] },
    { name: "The Drown", w: 3, pts: [[1288, 872], [1298, 800], [1300, 735], [1305, 680], [1320, 600]] },
    { name: "The Lantern", w: 4, pts: [[1320, 600], [1385, 612], [1420, 606], [1448, 598]] },
    { name: "Cairn Water", w: 3, pts: [[1218, 465], [1208, 535], [1200, 600], [1186, 640], [1174, 664]] },
    { name: "Weir Water", w: 3, pts: [[1120, 696], [1093, 705], [1075, 715], [1048, 722]], even: true },
  ],

  lakes: [
    { name: "Foxmere", x: 518, y: 1162, rx: 18, ry: 10 },
    { name: "Oakmere", x: 410, y: 1205, rx: 18, ry: 10 },
    { name: "Bramble Tarn", x: 322, y: 1238, rx: 12, ry: 8 },
    { name: "The Muster Tanks", x: 960, y: 942, rx: 10, ry: 6 },
    { name: "Ford Mere", x: 962, y: 1206, rx: 10, ry: 6 },
    { name: "Undercliff Tarn", x: 1304, y: 1108, rx: 10, ry: 6 },
    { name: "Frostmere", x: 590, y: 268, rx: 16, ry: 9 },
    { name: "Bergwater", x: 1032, y: 222, rx: 16, ry: 9 },
    { name: "Saltgrave Pool", x: 1390, y: 314, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1420, y: 352, rx: 10, ry: 6 },
    { name: "Bell Pool", x: 1375, y: 468, rx: 9, ry: 6 },
    { name: "The Stillmere", x: 1425, y: 545, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1368, y: 630, rx: 9, ry: 6 },
    { name: "Abbeymere", x: 1420, y: 705, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 1392, y: 785, rx: 12, ry: 7 },
    { name: "The Drowned Heart", x: 1165, y: 690, rx: 50, ry: 32 },
    { name: "The Reedmaze", x: 1108, y: 548, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1093, y: 700, rx: 9, ry: 6 },
    { name: "The Dust Mere", x: 1118, y: 790, rx: 9, ry: 6 },
    { name: "a fen pool", x: 1300, y: 500, rx: 8, ry: 5 },
    { name: "a fen pool", x: 1255, y: 560, rx: 6, ry: 4 },
    { name: "a fen pool", x: 1185, y: 478, rx: 7, ry: 4 },
    { name: "a fen pool", x: 1440, y: 780, rx: 6, ry: 4 },
    { name: "a reed pool", x: 1000, y: 820, rx: 5, ry: 3 },
  ],

  woods: [
    { x: 792, y: 1012, rx: 26, ry: 50 },                                      // the Eldwood, the belt across the neck
    { x: 640, y: 1200, rx: 60, ry: 40 }, { x: 420, y: 1060, rx: 60, ry: 38 }, // the Greenwood proper
    { x: 250, y: 1215, rx: 40, ry: 24 }, { x: 330, y: 860, rx: 55, ry: 45 },  // ... and the deep wood on the horn
    { x: 1080, y: 1170, rx: 40, ry: 26 }, { x: 1340, y: 990, rx: 45, ry: 30 }, // the King's Chase; the Warden Moor's edge
    { x: 1330, y: 720, rx: 36, ry: 26 }, { x: 1230, y: 420, rx: 40, ry: 22 }, // the Wightwood; the dead wood under the wall
    { x: 660, y: 200, rx: 40, ry: 18 }, { x: 1010, y: 160, rx: 30, ry: 14 },  // taiga
  ],

  places: [
    { name: "Kingshold", x: 1222, y: 1022, kind: "capital" },
    { name: "Aldhead", x: 1183, y: 1286, kind: "ruin" },
    { name: "The Grave Gate", x: 1288, y: 268, kind: "pass" },
    { name: "Jarlshall", x: 1270, y: 182, kind: "hall" },
    { name: "Wall's End", x: 1392, y: 190, kind: "fort" },
    { name: "The Jokul Glacier", x: 798, y: 345, kind: "ruin" },
    { name: "Hrafnhaven", x: 392, y: 200, kind: "port" },
    { name: "Lantern Isle", x: 318, y: 520, kind: "isle" },
    { name: "Gullhaven", x: 588, y: 1282, kind: "port" },
    { name: "Wealdstow", x: 1085, y: 1085, kind: "town" },
    { name: "Saltmouth", x: 1452, y: 660, kind: "port" },
    { name: "First King's Barrow", x: 1262, y: 606, kind: "ruin" },
    { name: "The Vale Outpost", x: 722, y: 990, kind: "fort" },
  ],

  labels: [
    { t: "THE RIMEWATER", x: 720, y: 268, size: 12 },
    { t: "THE HOLLOWFEN", x: 1270, y: 520, size: 12 },
    { t: "THE CROWNLANDS", x: 1090, y: 1010, size: 11 },
    { t: "THE GREENWOOD", x: 420, y: 1130, size: 12 },
    { t: "THE KINGSBIGHT", x: 700, y: 680, size: 13 },
    { t: "The Wakegate", x: 250, y: 470, size: 8 },
    { t: "The Rimewall", x: 1375, y: 235, size: 7 },
    { t: "Hoar Bay", x: 1120, y: 440, size: 7 },
    { t: "The Ice Crown", x: 940, y: 285, size: 7 },
    { t: "The Glass Cliffs", x: 560, y: 378, size: 7 },
    { t: "The Kingsfells", x: 1130, y: 1280, size: 7 },
    { t: "The Fen Edge", x: 1330, y: 950, size: 7 },
    { t: "THE ALD DELTA", x: 1010, y: 742, size: 7 },
    { t: "Kestrel Sound", x: 780, y: 1378, size: 7 },
    { t: "The Eldwood", x: 770, y: 1060, size: 6 },
    { t: "The Long Strand", x: 640, y: 962, size: 7 },
    { t: "The Sunrise Cliffs", x: 1470, y: 1120, size: 7 },
    { t: "The Warren Hills", x: 290, y: 690, size: 6 },
    { t: "The Aldwater", x: 1150, y: 1150, size: 6 },
    { t: "The Whale Road", x: 760, y: 34, size: 11 },
    { t: "The Western Ocean", x: 90, y: 620, size: 9 },
    { t: "The Sunrise Sea", x: 1470, y: 60, size: 8 },
    { t: "The Southern Sea", x: 560, y: 1390, size: 9 },
  ],

  pos: {
    // The Greenwood: from the outpost at the neck out along the southern arm to the horn
    gw1: [745, 1020],           // the Vale Road, at the Eldwood's edge, a ride from the capital
    gw2: [680, 1060],           // Thornbrook
    gullwick: [612, 1004],      // Gullwick Sands, on the Long Strand
    millrace: [545, 1075],
    foxmere: [495, 1140],
    gw3: [420, 1180],
    bramblewick: [340, 1215],
    gw4: [265, 1165],           // the Barrowfields, the downland seat above the south coast
    wolfrun: [205, 1100],
    thistlecrag: [222, 1012],
    kingstones: [262, 930],
    ravenscar: [192, 878],      // the sea cliff on the ocean side
    blackbriar: [228, 800],
    cinderholt: [298, 752],
    gw5: [368, 790],            // the Goblin Warrens, in the hills of the horn, above the Wakegate
    // The Rimewater: from the landing on the northern horn east along the fjord coast to the wall
    frostwake: [280, 325],      // Frostwake Strand, in the horn's lee
    skerryway: [352, 285],
    icefjord: [428, 265],
    whalebone: [498, 240],
    frostmere: [568, 250],
    runestead: [642, 240],
    wolfsound: [712, 222],
    glacierfoot: [788, 232],    // under the Jokul glacier
    sealrocks: [865, 189],
    saltreach: [934, 171],
    bergwater: [1010, 205],
    drakesfell: [1085, 225],
    krakenfirth: [1158, 205],
    skaldhold: [1232, 185],
    jarlsfjord: [1300, 225],    // the Jarl's Fjord, under the Rimewall
    // The Hollowfen: in by the Grave Gate, down the drowned east, round the Drowned Heart to the delta
    hl1: [1295, 322],
    saltgrave: [1382, 296],
    hl2: [1405, 372],
    bellmarsh: [1392, 452],
    stillmere: [1400, 532],
    lanternfen: [1385, 612],
    abbeymere: [1395, 692],
    hl3: [1370, 772],           // Wightwood, the drowned keep-town under the Fen Edge
    drownholm: [1300, 735],
    barrowdowns: [1245, 670],
    hl4: [1200, 600],
    reedmaze: [1130, 565],
    lichgate: [1085, 635],
    deadweir: [1082, 711],
    hl5: [1097, 800],           // the Throne of Dust, in the delta
    // The Crownlands: the King's Road out of the delta, down the lee shore to the Sound, home along the crag line
    ir1: [1012, 882],
    muster: [948, 925],
    ir2: [885, 985],
    brinewick: [836, 1072],     // the port at the Sound's head
    ironmouth: [905, 1118],
    gallowscross: [968, 1125],
    ir3: [945, 1195],
    kestrel: [855, 1240],       // Kestrel Head, the sea-keep on the Sound
    ir4: [925, 1300],           // the Greyhelm Pass
    coldwater: [1022, 1268],
    crowstair: [1125, 1262],
    wardenmoor: [1225, 1242],
    blackcliff: [1330, 1217],
    undercliff: [1288, 1122],
    ir5: [1222, 1043],          // the Citadel Gate, on the river island
  },
};
