// ============ World map rework, round 6, option X: W WITH A VOLCANIC ISLAND (a sketch) ============
// X = W with the Raven Isle replaced by Ashcrown, a rounder volcanic island moved in from the corner, and the
// Greenwood's north-west headland pulled back into a calm shoulder.
// The owner picked U with two changes: the Greenwood's north-west cape is cut off as the Raven Isle (a placeholder for a
// later expansion, no levels, wild country), and the Rimewater's lower coast is lifted north so the Hoarfirth opens wide
// to the sea. The Crownlands' march now swings north of the Citadel before coming down to Crow Cove.
// Brief: art/briefs/worldmap-round1.md, "Round 4" (the owner picked S). Format: the header of ./kit.js.
//
// THE IDEA. S's snow coast down the east stays; its south-western gulf is gone. Instead ONE giant bay, the HOARFIRTH,
// comes in from the Sunrise Sea between the Rimewater's southern end (Skald Head, a steep shore cut by the Grim Notch
// and the Jarl's Fjord) and the Hollowfen (a low shore of flats and creeks), runs west through a broad waist where the
// Crownlands begin, and ends at its head under the Citadel (Crow Cove on its north shore, the King's Isle in it).
// In the south-west the Greenwood and the Hollowfen touch again: the Aldwater runs from the Citadel's island down to a
// delta, with the Fenwater and the Gullwater braided round it, meadow turning to fen across them.
//
// THE BORDERS
//   Greenwood | Rimewater    the Greyfells (north coast to the Greywall), crossed at the Ravengate
//   Greenwood | Crownlands   the Eldscarp and the Eldwood, from the Greyfells down to the Aldwater
//   Crownlands | Rimewater   the Greywall, two offset ranges, broken once at the Kingsgate Gorge, down to the bay's waist
//   Crownlands | Hollowfen   the Sallow Marshes, south of the bay's inner reach
//   Rimewater | Hollowfen    the Hoarfirth
//   Greenwood | Hollowfen    the Aldwater's lower course and delta: the soft, watery border

const blob = (x, y, r, k = 0, sx = 1.2, sy = 0.8) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.7 + 0.6 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * sx), Math.round(y + Math.sin(a) * s * sy)];
});

const COAST = [
  // ---- the Bramble Bight: a broad bay cutting the north coast between the Greenwood and the snow country ----
  [408, 296], [440, 300], [500, 290], [558, 268], [608, 238], [648, 200], [670, 170], [682, 145], [670, 128], [640, 124], [610, 120], [586, 113],
  // the Greyfells' horn: the spur curls north-west, its tip pointing at Ashcrown
  [574, 102], [584, 86], [620, 72], [660, 60], [700, 54], [735, 56], [760, 62], [775, 70],
  // ---- the Rimewater's north coast ----
  // the Frost Notch: short and broad, under the Ravengate
  [785, 80], [795, 115], [810, 150], [835, 158], [850, 130], [845, 95], [860, 80], [880, 78], [910, 80],
  // the Ice-Fjord's inlet (the river's mouth)
  [920, 84], [928, 110], [940, 106], [946, 82], [990, 72],
  // the Whale Fjord: long, bending south-east under the Ice Crown
  [1028, 78], [1030, 120], [1045, 160], [1070, 190], [1100, 205], [1110, 195], [1085, 175], [1062, 145], [1058, 110], [1062, 80],
  // the glacier coast falls away south-east: the north-east corner is open sea
  [1110, 92], [1150, 128], [1195, 160], [1245, 188], [1295, 205], [1345, 228],
  // ---- the east coast, south: every inlet its own ----
  // Wolf Sound: long and bent, in from the north-east
  [1340, 238], [1305, 232], [1275, 240], [1255, 262], [1238, 288], [1212, 306], [1216, 320], [1245, 300], [1268, 272],
  [1290, 256], [1320, 258], [1352, 272],
  // the Seal Ness and its short notch
  [1385, 300], [1405, 330], [1380, 345], [1365, 360], [1392, 372], [1404, 390],
  // the Salt Reach: one broad open bay, the Seal Rocks in it
  [1368, 400], [1322, 414], [1284, 432], [1262, 456], [1262, 488], [1276, 512], [1306, 528], [1345, 550], [1380, 580], [1420, 600],
  // the Kraken Ness: a headland running far out east
  [1460, 605], [1500, 616], [1512, 642], [1494, 662], [1460, 670],
  // the Kraken Firth: in along the Ness's south side, rising west to its head
  [1430, 672], [1390, 678], [1350, 686], [1310, 694], [1270, 702], [1235, 710], [1205, 722], [1212, 736], [1245, 728],
  [1285, 722], [1325, 716], [1365, 712], [1405, 710], [1440, 712], [1462, 725], [1450, 752],
  // Skald Head: the Rimewater's last ness, short and steep, the Hoarfirth's north gate
  [1440, 776], [1450, 800], [1434, 820], [1402, 828], [1372, 830],
  // ---- the Hoarfirth's north shore: steep snow running south-west to the waist, cut by the Jarl's Fjord and Skald Inlet ----
  // the Jarl's Fjord: narrow, in north to its head under the hall
  [1350, 834], [1336, 816], [1326, 796], [1316, 782], [1304, 786], [1306, 808], [1314, 838], [1300, 850], [1270, 858], [1240, 866],
  // Skald Inlet: in north to its head under Skaldhold
  [1222, 872], [1214, 850], [1206, 826], [1194, 812], [1184, 818], [1190, 842], [1196, 872], [1190, 892],
  [1172, 906], [1155, 925], [1135, 945],
  // ---- the Crownlands' shore begins at the Greywall's foot: the waist, Crow Cove, out to the head ----
  [1110, 945], [1085, 942], [1060, 940], [1035, 936], [1010, 930], [988, 920],
  [975, 900], [972, 872], [962, 848], [950, 840], [938, 852], [935, 878], [928, 910], [905, 912], [880, 899], [840, 901], [800, 896], [762, 893], [740, 900],
  [718, 910], [700, 926], [690, 948], [695, 970], [712, 985],
  // the south shore back east: a small cove under Stonewatch, then the waist
  [740, 994], [770, 1006], [800, 1018], [828, 1030], [850, 1024], [872, 1036], [900, 1052], [925, 1050], [950, 1056],
  [985, 1062], [1020, 1060], [1055, 1058],
  // ---- the Hoarfirth's south shore: the fen, low, falling back south-east in flats and creeks ----
  [1090, 1066], [1120, 1078], [1150, 1095], [1180, 1104], [1205, 1100], [1225, 1115], [1252, 1124], [1280, 1122], [1300, 1138],
  [1330, 1150], [1360, 1150], [1390, 1162], [1420, 1170], [1450, 1180], [1478, 1198],
  // Saltness: the fen's own low ness at the firth's mouth
  [1497, 1228], [1475, 1245],
  // ---- the Hollowfen's south-east coast: the Salt Bight (deep), Mourn Ness (a long low cape), Mourn Bay, the south point ----
  [1452, 1258], [1425, 1266], [1402, 1282], [1392, 1306], [1400, 1330], [1428, 1346], [1462, 1360], [1478, 1384],
  [1458, 1400], [1420, 1404], [1388, 1408], [1355, 1398], [1322, 1374], [1292, 1364], [1262, 1370], [1232, 1386], [1200, 1404], [1170, 1420], [1140, 1428],
  // ---- the south coast west: low and gently bowed to the delta ----
  [1110, 1418], [1080, 1402], [1050, 1396], [1010, 1384], [970, 1376], [930, 1374], [890, 1368], [850, 1370], [810, 1376],
  [770, 1374], [730, 1362], [690, 1348], [650, 1342], [615, 1332], [585, 1322], [552, 1312], [520, 1310], [492, 1314], [470, 1322],
  // the Aldwater's delta: lobes between its mouths
  [455, 1312], [440, 1324], [425, 1310], [410, 1320], [398, 1300], [385, 1290],
  // ---- the Greenwood's water-meadows: a broad shore west to Gull Bay, a long inlet up to Gullwick ----
  [350, 1290], [318, 1276], [290, 1256], [262, 1230], [245, 1196], [250, 1160],
  [262, 1120], [280, 1075], [300, 1030], [320, 996], [338, 972], [328, 952], [312, 948], [295, 960],
  [278, 988], [252, 1020], [218, 1048], [180, 1066], [142, 1070],
  // the south-west cape, short and blunt
  [118, 1052], [106, 1020], [102, 990],
  // the west coast north: one long sweep of beach
  [100, 950], [95, 900], [92, 840], [98, 780], [90, 720],
  // Wolfrun Bay: deep, cliffs at Ravenscar on its north side
  [120, 690], [170, 660], [215, 630], [260, 600], [300, 570], [330, 540], [345, 515], [338, 495], [315, 485], [280, 470],
  [240, 460], [208, 452], [182, 440], [166, 421], [168, 400],
  // the Greenwood's north-west shoulder: a calm curve facing Ashcrown across the Raven Strait
  [184, 382], [205, 373], [238, 374], [274, 369], [308, 355], [339, 335], [362, 312], [377, 290],
];

// Ashcrown: a volcanic cone island, a placeholder for a later expansion (no levels), across the Raven Strait.
const ISLE = [[310, 205], [302, 234], [284, 259], [259, 274], [230, 279], [202, 276], [175, 260], [149, 239], [148, 205],
  [145, 171], [175, 150], [204, 144], [230, 125], [264, 122], [287, 148], [307, 172]];

// Greenwood | Rimewater: the Greyfells, north coast to the Greywall (the Ravengate the gap at 705,250).
const GF = [[560, -60], [572, 100], [620, 100], [665, 94], [705, 92], [733, 104], [740, 128], [722, 170], [700, 215], [705, 250], [690, 290], [725, 330], [770, 350], [810, 385], [880, 400]];
// Crownlands | Rimewater: the Greywall's north range to the Kingsgate Gorge (985,580), its south range stepped east of it,
// down to the bay's north shore at the waist.
const GREY = [[880, 400], [930, 440], [975, 490], [1005, 545], [985, 580], [1010, 612], [1040, 660], [1080, 720], [1120, 790],
  [1145, 850], [1135, 905], [1112, 944]];
// Greenwood | Crownlands: the Eldscarp, uneven: the Eldwood's tongue east under the Greyfells, the downs' shoulder west.
const ELD = [[880, 400], [840, 420], [790, 465], [760, 520], [700, 545], [640, 525], [590, 545], [540, 595], [500, 635], [440, 652],
  [405, 682], [422, 716], [468, 740], [460, 800], [464, 850], [472, 910], [492, 960]];
// Crownlands | Hollowfen: the Sallow Marshes, ragged (bights of reed, tongues of pasture), to the bay's south shore at the waist.
const SALLOW = [[492, 960], [528, 1000], [560, 1022], [604, 1060], [648, 1072], [700, 1108], [748, 1112], [790, 1132], [835, 1126],
  [870, 1142], [918, 1140], [952, 1130], [990, 1132], [1022, 1118], [1048, 1092], [1062, 1060]];
// Greenwood | Hollowfen: the Aldwater's lower course to its delta, then out to sea.
const RIVERLINE = [[492, 960], [462, 998], [498, 1040], [462, 1080], [495, 1120], [455, 1160], [478, 1200], [440, 1240], [448, 1275],
  [424, 1300], [380, 1400], [300, 1490]];
// the bay's mid-line, the waist to open sea (Rimewater north of it, Hollowfen south)
const BAYMID = [[1060, 1000], [1150, 1022], [1250, 1048], [1350, 1072], [1450, 1092], [1580, 1110]];

export default {
  name: "Y: X with the Greyfells' spur pointing at Ashcrown",
  note:
    "S's snow coast down the east flank stays: the Ice Crown, the Frost Teeth along the fjords, the Greywall inland. " +
    "The sea now parts the snow from the marsh: the Hoarfirth comes in from the Sunrise Sea between Skald Head's steep " +
    "shore (the Grim Notch, the Jarl's Fjord) and the fen's low flats, runs west through a broad waist and on into the " +
    "Crownlands to its head under the Citadel. In the south-west the Greenwood and the Hollowfen touch again across the " +
    "Aldwater's lower course and delta, braided with the Fenwater and the Gullwater. The story: the Greenwood from the " +
    "Eldscarp round the west to the Warrens, over the Ravengate, down the fjord coast to Skald Inlet and the Jarl's Fjord, a crossing of " +
    "the Hoarfirth to the fen's shore, round the fen to the Throne of Dust in the Sallow Marshes, then west along the " +
    "bay's south shore, round its head at Kestrel Head, north past the Citadel through the upper Crownlands, down to Crow Cove and in to the Citadel's gate. Off the north-west lies Ashcrown, a volcanic island, wild and unvisited: a placeholder for later.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    // Ashcrown (no region: wild country, a placeholder) and its rock
    ISLE, blob(126, 210, 6, 0.7),
    // the Seal Rocks in the Salt Reach
    blob(1332, 468, 7, 0.5), blob(1356, 494, 6, 1.7), blob(1316, 500, 5, 2.6),
    // a skerry off the Rime's north coast, two off Skald Head
    blob(882, 50, 6, 0.3, 1.5, 0.7), blob(1490, 985, 7, 0.8), blob(1408, 1005, 5, 1.9),
    // tidal flats in the Hoarfirth off the fen shore
    blob(1405, 1140, 6, 1.2, 2.4, 0.5), blob(1300, 1108, 5, 0.4, 2.2, 0.5),
    // the King's Isle in the inner bay
    blob(830, 960, 12, 1.0, 1.5, 0.8),
    // sand-bars off the delta, a rock off Mourn Ness
    blob(432, 1345, 6, 0.9, 1.8, 0.5), blob(398, 1330, 5, 2.0, 1.8, 0.5), blob(1500, 1395, 6, 1.3),
  ],

  regions: {
    greenwood: [[-60, 300], [60, 285], [122, 267], [167, 313], [230, 330], [292, 313], [332, 277], [351, 237], [360, -60], ...GF, ...ELD.slice(1), ...RIVERLINE.slice(1), [-60, 1490]],
    rime: [[560, -60], [1580, -60], ...BAYMID.slice().reverse(), ...GREY.slice().reverse(), ...GF.slice(1, -1).reverse()],
    crown: [...ELD, ...SALLOW.slice(1), [1060, 1000], ...GREY.slice(1).reverse()],
    hollow: [...SALLOW, ...BAYMID, [1580, 1490], ...RIVERLINE.slice(1).reverse()],
  },

  ranges: [
    // Ashcrown's cone (a sketch mark for the volcano)
    { pts: [[220, 200], [240, 198]], w: 16 },
    // the Greyfells: north half, then (past the Ravengate) the south half bending east to meet the Greywall
    { pts: [[604, 104], [645, 98], [688, 93], [724, 102], [738, 128], [718, 185]], w: 18 },
    { pts: [[695, 292], [728, 332], [775, 354], [815, 384], [868, 398]], w: 18 },
    // the Ice Crown: arching off the Greyfells across the north, to the Aldwater's glacier
    { pts: [[880, 336], [930, 304], [985, 294], [1040, 312], [1090, 348], [1132, 352]], w: 26 },
    // the Frost Teeth: broken by every fjord
    { pts: [[1140, 195], [1185, 215], [1225, 232]], w: 22 },
    { pts: [[1290, 330], [1330, 345]], w: 16 },
    { pts: [[1420, 630], [1480, 640]], w: 16 },
    // the Frost Teeth's main crest: the cordillera's spine between the high valley and the fjords
    { pts: [[1262, 360], [1250, 392]], w: 16 }, { pts: [[1205, 442], [1212, 496], [1224, 520]], w: 26 },
    { pts: [[1248, 598], [1256, 640], [1250, 668]], w: 22 }, { pts: [[1300, 625], [1360, 640]], w: 18 },
    // the Ald Fells, south of the Aldwater's valley
    { pts: [[1070, 565], [1105, 548], [1150, 552]], w: 14 },
    // the Greywall, north range: from the Greyfells' foot to the Kingsgate Gorge
    { pts: [[886, 408], [930, 440], [975, 490], [1002, 540]], w: 30 },
    // the Greywall, south range: stepped east of the north range across the gorge, down toward the bay
    { pts: [[1012, 612], [1042, 660], [1082, 720], [1120, 790], [1142, 850]], w: 26 },
    // the Skaldspine: the ridge of Skald Head, falling steep into the Hoarfirth
    { pts: [[1352, 776], [1392, 782], [1424, 795]], w: 12 },
    // the Barrow Rise: the fen's one dry ground
    { pts: [[748, 1248], [778, 1242], [806, 1250]], w: 8 },
  ],

  rivers: [
    { name: "The Aldwater", w: 7, pts: [[1172, 362], [1185, 385], [1160, 420], [1118, 440], [1090, 478], [1060, 500], [1040, 535],
      [1010, 560], [985, 580], [930, 610], [880, 640], [830, 662], [790, 682], [750, 710], [760, 735], [770, 752], [758, 775],
      [752, 800], [762, 822], [730, 832], [700, 845], [670, 868], [655, 900], [630, 925], [590, 945], [545, 955], [520, 952],
      [492, 960], [462, 998], [498, 1040], [462, 1080], [495, 1120], [455, 1160], [478, 1200], [440, 1240], [448, 1275], [424, 1300]] },
    { name: "Kingshold's east arm", w: 6, pts: [[770, 752], [800, 758], [822, 785], [815, 815], [790, 830], [762, 822]], even: true },
    { name: "The Gullwater", w: 4, pts: [[495, 1120], [450, 1130], [405, 1120], [365, 1100], [322, 1080], [298, 1050]] },
    { name: "The Fenwater", w: 4, pts: [[498, 1040], [518, 1082], [502, 1130], [508, 1180], [488, 1230], [474, 1270], [458, 1314]] },
    { name: "The Drake", w: 4, pts: [[1212, 590], [1150, 620], [1090, 626], [1040, 612], [1005, 592], [988, 583]] },
    { name: "The Ice", w: 4, pts: [[965, 240], [955, 200], [948, 160], [936, 120], [934, 100]] },
    { name: "The Iron", w: 4, pts: [[600, 1070], [640, 1045], [680, 1010], [702, 988]] },
    { name: "The Thornbrook", w: 4, pts: [[400, 760], [380, 800], [370, 835], [372, 880], [360, 912], [345, 940], [334, 962]] },
    { name: "The Millrace", w: 4, pts: [[225, 840], [245, 870], [255, 900], [265, 940], [280, 985]] },
    { name: "The Wolfrun", w: 4, pts: [[370, 740], [335, 718], [300, 700], [278, 662], [262, 615], [258, 600]] },
    { name: "Grave Water", w: 4, pts: [[1180, 1210], [1172, 1172], [1160, 1135], [1150, 1100]] },
    { name: "The Saltwater", w: 4, pts: [[1310, 1185], [1345, 1205], [1380, 1225], [1405, 1258], [1408, 1278]] },
    { name: "The Bellwater", w: 4, pts: [[1290, 1220], [1305, 1260], [1320, 1300], [1318, 1340], [1320, 1370]] },
    { name: "The Lantern", w: 4, pts: [[1120, 1220], [1125, 1260], [1130, 1300], [1138, 1345], [1145, 1420]] },
    { name: "The Sallow", w: 4, pts: [[1045, 1215], [995, 1170], [955, 1180], [915, 1185], [880, 1210], [855, 1250], [860, 1290], [858, 1364]] },
    { name: "Cairn Water", w: 4, pts: [[650, 1180], [668, 1215], [680, 1250], [685, 1300], [690, 1344]] },
  ],

  lakes: [
    { name: "Foxmere", x: 210, y: 920, rx: 14, ry: 8 },
    { name: "Oakmere", x: 165, y: 858, rx: 16, ry: 9 },
    { name: "Bramble Tarn", x: 205, y: 795, rx: 12, ry: 8 },
    { name: "The Muster Tanks", x: 900, y: 1117, rx: 12, ry: 7 },
    { name: "Ford Mere", x: 630, y: 884, rx: 12, ry: 7 },
    { name: "Undercliff Tarn", x: 846, y: 844, rx: 12, ry: 7 },
    { name: "Frostmere", x: 1060, y: 255, rx: 16, ry: 9 },
    { name: "Bergwater", x: 1225, y: 575, rx: 16, ry: 9 },
    { name: "Saltgrave Pool", x: 1238, y: 1166, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1366, y: 1226, rx: 14, ry: 8 },
    { name: "Bell Pool", x: 1342, y: 1316, rx: 10, ry: 6 },
    { name: "The Stillmere", x: 1205, y: 1332, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1152, y: 1316, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1020, y: 1328, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 970, y: 1306, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 718, y: 1206, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 935, y: 1202, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 1016, y: 1188, rx: 10, ry: 6 },
  ],

  woods: [
    // the Eldwood: the hanging wood down the Eldscarp, and its tongue pushed east under the Greyfells
    { x: 830, y: 430, rx: 34, ry: 18 }, { x: 770, y: 480, rx: 34, ry: 24 }, { x: 720, y: 515, rx: 36, ry: 20 },
    { x: 650, y: 505, rx: 30, ry: 18 }, { x: 590, y: 530, rx: 30, ry: 22 }, { x: 540, y: 585, rx: 24, ry: 26 },
    { x: 475, y: 640, rx: 26, ry: 18 },
    // the Greenwood's forests, and the water-meadow willows by the delta
    { x: 232, y: 412, rx: 36, ry: 22 }, { x: 350, y: 395, rx: 55, ry: 28 }, { x: 560, y: 330, rx: 40, ry: 26 },
    { x: 440, y: 520, rx: 50, ry: 40 }, { x: 330, y: 790, rx: 40, ry: 30 }, { x: 160, y: 740, rx: 34, ry: 24 },
    { x: 405, y: 1060, rx: 24, ry: 18 }, { x: 380, y: 1200, rx: 34, ry: 26 },
    
    // the King's Chase
    { x: 880, y: 520, rx: 50, ry: 36 },
    // the Wightwood (dead) and the fen's alder carr
    { x: 990, y: 1250, rx: 34, ry: 20 }, { x: 600, y: 1200, rx: 26, ry: 18 },
    // Rime taiga in the high valley and the fjord heads
    { x: 1080, y: 420, rx: 40, ry: 24 }, { x: 1170, y: 520, rx: 30, ry: 26 }, { x: 1180, y: 690, rx: 26, ry: 34 },
    { x: 960, y: 230, rx: 40, ry: 18 },
  ],

  places: [
    { name: "Kingshold", x: 790, y: 795, kind: "capital" },
    { name: "Kingsgate Gorge", x: 985, y: 580, kind: "pass" },
    { name: "The Ravengate", x: 706, y: 252, kind: "pass" },
    { name: "Glacier of the Ald", x: 1190, y: 350, kind: "ruin" },
    { name: "Jarlshall", x: 1324, y: 768, kind: "hall" },
    { name: "Kestrel Keep", x: 712, y: 902, kind: "fort" },
    { name: "Gullhaven", x: 300, y: 985, kind: "port" },
    { name: "Saltmouth", x: 1470, y: 1215, kind: "port" },
    { name: "Mourn Abbey", x: 1350, y: 1360, kind: "ruin" },
  ],

  labels: [
    { t: "THE RIMEWATER", x: 1150, y: 470, size: 11 },
    { t: "THE GREENWOOD", x: 255, y: 418, size: 12 },
    { t: "THE CROWNLANDS", x: 760, y: 620, size: 9 },
    { t: "THE HOLLOWFEN", x: 1060, y: 1250, size: 11 },
    { t: "The Greyfells", x: 680, y: 320, size: 6 },
    { t: "The Ice Crown", x: 990, y: 330, size: 6 },
    { t: "The Frost Teeth", x: 1210, y: 160, size: 6 },
    { t: "The Greywall", x: 1060, y: 760, size: 6 },
    { t: "Skald Head", x: 1395, y: 805, size: 6 },
    { t: "The Eldscarp", x: 520, y: 690, size: 6 },
    { t: "The Sallow Marshes", x: 760, y: 1150, size: 6 },
    { t: "THE HOARFIRTH", x: 1290, y: 985, size: 10 },
    { t: "Crow Cove", x: 955, y: 925, size: 5 },
    { t: "Mourn Bay", x: 1300, y: 1405, size: 6 }, { t: "The Salt Bight", x: 1450, y: 1300, size: 5 },
    { t: "Gull Bay", x: 200, y: 1120, size: 6 },
    { t: "The Aldwater Delta", x: 420, y: 1350, size: 6 },
    { t: "The Bramble Bight", x: 440, y: 230, size: 8 }, { t: "Ashcrown", x: 230, y: 250, size: 7 }, { t: "The Raven Strait", x: 300, y: 318, size: 5 },
    { t: "The Kraken Ness", x: 1470, y: 595, size: 5 },
    { t: "Wolfrun Bay", x: 190, y: 545, size: 8 },
    { t: "The Whale Road", x: 1000, y: 40, size: 11 },
    { t: "The Sunrise Sea", x: 1460, y: 560, size: 9 },
    { t: "The Western Ocean", x: 150, y: 1300, size: 10 },
  ],

  pos: {
    gw1: [430, 780],           // the Vale Road, under the Eldscarp
    gw2: [370, 835],           // Thornbrook, on its ford
    gullwick: [320, 930],      // Gullwick Sands, at the head of Gull Bay
    millrace: [255, 900],
    foxmere: [195, 945],
    gw3: [150, 880],
    bramblewick: [190, 815],
    gw4: [265, 770],           // the Barrowfields, the downs in the middle of the west
    wolfrun: [300, 700],
    thistlecrag: [350, 630],
    kingstones: [370, 545],
    ravenscar: [322, 465],     // the cliffs at the head of Wolfrun Bay
    blackbriar: [405, 420],
    cinderholt: [490, 375],
    gw5: [590, 330],           // the Warrens, in the hills under the Ravengate
    frostwake: [838, 175],     // at the Frost Notch's head, over the pass
    skerryway: [880, 100],
    icefjord: [950, 175],
    whalebone: [1012, 140],
    frostmere: [1040, 240],
    runestead: [1120, 290],
    wolfsound: [1200, 318],
    glacierfoot: [1185, 385],  // the Aldwater's glacier
    sealrocks: [1242, 462],
    saltreach: [1280, 535],
    bergwater: [1205, 560],
    drakesfell: [1150, 620],
    krakenfirth: [1195, 718],
    skaldhold: [1215, 805],    // at the head of Skald Inlet
    jarlsfjord: [1296, 768],   // at the Jarl's Fjord's head, over the Hoarfirth
    hl1: [1160, 1135],         // the Grave Road, up from the fen's shore across the Hoarfirth
    saltgrave: [1255, 1145],
    hl2: [1345, 1205],
    bellmarsh: [1320, 1300],
    stillmere: [1225, 1315],
    lanternfen: [1130, 1300],
    abbeymere: [1040, 1310],
    hl3: [950, 1290],          // Wightwood, the drowned keep-town in the dead wood
    drownholm: [860, 1290],
    barrowdowns: [770, 1295],
    hl4: [680, 1250],
    reedmaze: [740, 1190],
    lichgate: [830, 1195],
    deadweir: [915, 1185],
    hl5: [995, 1170],          // the Throne of Dust, on the Sallow at the marshes' edge
    ir1: [980, 1095],          // the King's Road, up out of the marshes onto the bay's south shore
    muster: [895, 1095],
    ir2: [815, 1075],
    brinewick: [762, 1022],    // the south shore's harbour near the bay's head
    ironmouth: [680, 1010],
    gallowscross: [612, 962],
    ir3: [655, 900],           // Ironford, on the Aldwater below the Citadel
    kestrel: [740, 880],       // Kestrel Head, the sea-keep over the bay's head
    ir4: [690, 795],
    coldwater: [750, 710],     // on the Aldwater above the Citadel
    crowstair: [840, 690],
    wardenmoor: [925, 755],
    blackcliff: [958, 824],    // the cliffs over Crow Cove's head
    undercliff: [875, 855],
    ir5: [790, 800],           // the Citadel Gate, on the Aldwater's island
  },
};
