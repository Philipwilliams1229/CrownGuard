// ============ World map rework, round 4, option U: S WITH THE BAY BETWEEN SNOW AND MARSH (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 4" (the owner picked S). Format: the header of ./kit.js.
//
// THE IDEA. S's snow coast down the east stays; its south-western gulf is gone. Instead ONE giant bay, the HOARFIRTH,
// comes in from the Sunrise Sea between the Rimewater's southern end (Skald Head, a steep shore cut by the Grim Notch
// and the Jarl's Fjord) and the Hollowfen (a low shore of flats and creeks), pinches at the Kestrel Narrows and opens
// again into the INNER FIRTH, a broad basin wholly inside the Crownlands (its King's Isle in the middle). In the
// south-west the Greenwood and the Hollowfen touch again: the Aldwater runs from the Citadel's island down to a delta,
// with the Sallow, the Gullwater and the Fenwater braided round it, meadow turning to fen across them.
//
// THE BORDERS
//   Greenwood | Rimewater    the Greyfells (north coast to the Greywall), crossed at the Ravengate
//   Greenwood | Crownlands   the Eldscarp and the Eldwood, from the Greyfells down to the Aldwater
//   Crownlands | Rimewater   the Greywall, two offset ranges, broken once at the Kingsgate Gorge, running down to the Narrows
//   Crownlands | Hollowfen   the Sallow Marshes south of the Inner Firth
//   Rimewater | Hollowfen    the Hoarfirth
//   Greenwood | Hollowfen    the Aldwater's lower course and delta: the soft, watery border
const blob = (x, y, r, k = 0, sx = 1.2, sy = 0.8) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.7 + 0.6 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * sx), Math.round(y + Math.sin(a) * s * sy)];
});

const COAST = [
  // ---- the Raven Ness: a long cape running out north-west; its east shore falls into the Bramble Bight ----
  [40, 48], [66, 62], [95, 98], [130, 130], [175, 158], [225, 180],
  // the Bramble Bight: a real bay cutting the north coast between the Ness and the snow country
  [268, 226], [318, 266], [380, 292], [440, 300], [500, 290], [558, 268], [608, 238], [648, 200], [680, 150], [700, 110], [715, 74],
  // the Greyfells' headland
  [745, 60], [770, 66],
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
  [1285, 722], [1325, 716], [1365, 712], [1405, 710], [1440, 712], [1462, 725], [1450, 752], [1420, 776],
  // Skald Bay: an open wedge, its head under Skaldhold
  [1405, 792], [1350, 792], [1300, 790], [1268, 795], [1254, 808], [1275, 825], [1320, 840], [1365, 852],
  // Skald Head: the Rimewater's last ness, steep, the Hoarfirth's north gate
  [1405, 868], [1440, 890], [1462, 920], [1460, 950], [1435, 965],
  // ---- the Hoarfirth's north shore: steep snow, cut by a short notch and the Jarl's Fjord ----
  [1400, 970], [1370, 972],
  // the Grim Notch
  [1350, 966], [1342, 940], [1328, 942], [1324, 972], [1300, 980],
  // the Jarl's Fjord: in north-west to its head under the hall
  [1282, 984], [1272, 960], [1258, 935], [1242, 915], [1230, 911], [1224, 924], [1238, 950], [1250, 975], [1254, 990],
  [1232, 990], [1213, 984],
  // the Kestrel Narrows: the north tip
  [1196, 988],
  // ---- the Inner Firth: the Crownlands' own water, out along its north shore (Crow Cove) to the head, back along the south ----
  [1178, 980], [1155, 975], [1128, 968], [1098, 955], [1070, 938], [1045, 930], [1018, 935], [1000, 925],
  [978, 905], [962, 882], [945, 878], [936, 895], [928, 912], [905, 912], [870, 908], [840, 912], [812, 922], [790, 940],
  [770, 962], [752, 982], [742, 1000], [756, 1012], [785, 1022],
  [820, 1032], [855, 1046], [890, 1052], [930, 1058], [970, 1060], [1010, 1058], [1050, 1055], [1090, 1050], [1125, 1046],
  [1155, 1040], [1180, 1044], [1195, 1050],
  // the Kestrel Narrows: the south tip
  [1210, 1046],
  // ---- the Hoarfirth's south shore: the fen, low, falling back south-east in flats and creeks ----
  [1228, 1058], [1244, 1072], [1262, 1085], [1285, 1102], [1300, 1098], [1315, 1118], [1340, 1135], [1362, 1132], [1385, 1148],
  [1412, 1160], [1440, 1168], [1468, 1182], [1490, 1205],
  // Saltness: the fen's own low ness at the firth's mouth
  [1497, 1228], [1475, 1245],
  // ---- the Hollowfen's east and south coast, Mourn Head, the Saltings bight, the delta ----
  [1445, 1262], [1410, 1282], [1375, 1300], [1335, 1318], [1295, 1340], [1255, 1360], [1215, 1378], [1175, 1395],
  [1140, 1412], [1105, 1428], [1078, 1418], [1052, 1398],
  [1020, 1372], [985, 1350], [955, 1320], [932, 1290], [900, 1272], [860, 1262], [820, 1258], [780, 1262], [745, 1275],
  [718, 1298], [698, 1330], [680, 1362], [650, 1380], [615, 1360],
  [585, 1348], [552, 1335], [520, 1325], [492, 1318], [470, 1322],
  // the Aldwater's delta: lobes between its mouths
  [455, 1312], [440, 1324], [425, 1310], [410, 1320], [398, 1300], [385, 1290],
  // ---- the Greenwood's water-meadow tongue, west shore north to Gull Bay, then round the south-west cape ----
  [372, 1270], [352, 1242], [362, 1210], [342, 1180], [350, 1145], [332, 1110], [345, 1075], [335, 1040], [345, 1010],
  [338, 975], [328, 952], [312, 948], [295, 958], [278, 975], [255, 1000],
  [225, 1028], [190, 1046], [158, 1046], [130, 1026], [112, 995],
  // the west coast north: one long sweep of beach
  [100, 950], [95, 900], [92, 840], [98, 780], [90, 720],
  // Wolfrun Bay: deep, cliffs at Ravenscar on its north side
  [120, 690], [170, 660], [215, 630], [260, 600], [300, 570], [330, 540], [345, 515], [338, 495], [315, 485], [280, 470],
  [240, 460], [200, 448], [160, 430], [125, 410], [100, 385],
  // the north-west cliffs, up the Raven Ness's west shore
  [80, 350], [72, 300], [60, 250], [48, 200], [36, 150], [28, 100], [26, 64],
];

// Greenwood | Rimewater: the Greyfells, north coast to the Greywall (the Ravengate the gap at 705,250).
const GF = [[745, -60], [745, 60], [738, 120], [722, 170], [700, 215], [705, 250], [690, 290], [725, 330], [770, 350], [810, 385], [880, 400]];
// Crownlands | Rimewater: the Greywall's north range to the Kingsgate Gorge (985,580), its south range stepped east of it,
// down to the Kestrel Narrows' north tip.
const GREY = [[880, 400], [930, 440], [975, 490], [1005, 545], [985, 580], [1010, 612], [1040, 660], [1080, 720], [1120, 790],
  [1155, 855], [1185, 915], [1198, 962], [1196, 988]];
// Greenwood | Crownlands: the Eldscarp, uneven: the Eldwood's tongue east under the Greyfells, the downs' shoulder west.
const ELD = [[880, 400], [840, 420], [790, 465], [760, 520], [700, 545], [640, 525], [590, 545], [540, 595], [500, 635], [440, 652],
  [405, 682], [422, 716], [468, 740], [460, 800], [464, 850], [472, 910], [492, 960]];
// Crownlands | Hollowfen: the Sallow Marshes, south of the Inner Firth, ragged (bights of reed, tongues of pasture).
const SALLOW = [[492, 960], [522, 992], [548, 1030], [600, 1050], [632, 1078], [690, 1088], [728, 1110], [790, 1104], [820, 1124],
  [880, 1120], [905, 1138], [970, 1132], [1000, 1146], [1062, 1140], [1100, 1128], [1150, 1118], [1182, 1100], [1215, 1092], [1245, 1070]];
// Greenwood | Hollowfen: the Aldwater's lower course to its delta, then out to sea.
const RIVERLINE = [[492, 960], [462, 998], [498, 1040], [462, 1080], [495, 1120], [455, 1160], [478, 1200], [440, 1240], [448, 1275],
  [424, 1300], [380, 1400], [300, 1490]];
// the Hoarfirth's mid-line, Narrows to open sea (Rimewater north of it, Hollowfen south)
const BAYMID = [[1215, 1016], [1265, 1040], [1340, 1070], [1450, 1090], [1580, 1110]];

export default {
  name: "U: S with the bay between snow and marsh",
  note:
    "S's snow coast down the east flank stays: the Ice Crown, the Frost Teeth along the fjords, the Greywall inland. " +
    "The sea now parts the snow from the marsh: the Hoarfirth comes in from the Sunrise Sea between Skald Head's steep " +
    "shore (the Grim Notch, the Jarl's Fjord) and the fen's low flats, pinches at the Kestrel Narrows and opens into the " +
    "Inner Firth inside the Crownlands. In the south-west the Greenwood and the Hollowfen touch again across the " +
    "Aldwater's lower course and delta, braided with the Sallow, the Gullwater and the Fenwater. The story: the Greenwood " +
    "from the Eldscarp round the west to the Warrens, over the Ravengate, down the fjord coast to the Jarl's Fjord, a " +
    "crossing of the Hoarfirth to the fen's shore, round the fen to the Throne of Dust on the Sallow, then along the Inner " +
    "Firth's south shore, over the Kestrel Narrows by the ferry under Kestrel Head (the one leg over water), back west along the north shore to the " +
    "Citadel on its island.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    // the Seal Rocks in the Salt Reach
    blob(1332, 468, 7, 0.5), blob(1356, 494, 6, 1.7), blob(1316, 500, 5, 2.6),
    // a skerry off the Rime's north coast, two off Skald Head
    blob(882, 50, 6, 0.3, 1.5, 0.7), blob(1490, 985, 7, 0.8), blob(1408, 1005, 5, 1.9),
    // tidal flats in the Hoarfirth off the fen shore
    blob(1405, 1135, 6, 1.2, 2.4, 0.5), blob(1312, 1092, 5, 0.4, 2.2, 0.5),
    // the King's Isle in the Inner Firth
    blob(985, 990, 12, 1.0, 1.5, 0.8),
    // sand-bars off the delta and the Saltings
    blob(432, 1345, 6, 0.9, 1.8, 0.5), blob(398, 1330, 5, 2.0, 1.8, 0.5), blob(840, 1300, 6, 1.3, 2.2, 0.5),
  ],

  regions: {
    greenwood: [[-60, -60], ...GF, ...ELD.slice(1), ...RIVERLINE.slice(1), [-60, 1490]],
    rime: [[745, -60], [1580, -60], [1580, 1110], ...BAYMID.slice(1).reverse(), [1215, 1016], ...GREY.slice().reverse(), ...GF.slice(1, -1).reverse()],
    crown: [...ELD, ...SALLOW.slice(1), [1215, 1016], ...GREY.slice(1).reverse()],
    hollow: [...SALLOW, ...BAYMID.slice(1), [1580, 1490], ...RIVERLINE.slice(1).reverse()],
  },

  ranges: [
    // the Greyfells: north half, then (past the Ravengate) the south half bending east to meet the Greywall
    { pts: [[740, 82], [736, 130], [718, 185]], w: 18 },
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
    // the Greywall, south range: stepped east of the north range across the gorge, down toward the Narrows
    { pts: [[1012, 612], [1042, 660], [1082, 720], [1120, 790], [1152, 852], [1176, 905]], w: 26 },
    // the Skaldspine: the ridge of Skald Head, falling steep into the Hoarfirth
    { pts: [[1300, 870], [1350, 885], [1400, 905], [1438, 928]], w: 18 },
    // the Barrow Rise: the fen's one dry ground
    { pts: [[722, 1180], [756, 1176], [790, 1184]], w: 8 },
  ],

  rivers: [
    { name: "The Aldwater", w: 7, pts: [[1172, 362], [1185, 385], [1160, 420], [1118, 440], [1090, 478], [1060, 500], [1040, 535],
      [1010, 560], [985, 580], [950, 598], [912, 622], [875, 648], [838, 672], [805, 695], [788, 718], [765, 722], [740, 725],
      [722, 742], [718, 768], [690, 782], [668, 812], [640, 822], [615, 850], [600, 885], [570, 900], [545, 925], [520, 935],
      [492, 960], [462, 998], [498, 1040], [462, 1080], [495, 1120], [455, 1160], [478, 1200], [440, 1240], [448, 1275], [424, 1300]] },
    { name: "Kingshold's south arm", w: 6, pts: [[788, 718], [792, 748], [785, 778], [765, 795], [738, 792], [718, 768]], even: true },
    { name: "The Gullwater", w: 4, pts: [[495, 1120], [450, 1130], [405, 1120], [365, 1114], [334, 1110]] },
    { name: "The Fenwater", w: 4, pts: [[498, 1040], [518, 1082], [502, 1130], [508, 1180], [488, 1230], [474, 1270], [458, 1314]] },
    { name: "The Sallow", w: 4, pts: [[640, 1130], [600, 1105], [562, 1080], [530, 1060], [512, 1050], [498, 1040]] },
    { name: "The Drake", w: 4, pts: [[1212, 590], [1150, 620], [1090, 626], [1040, 612], [1005, 592], [988, 583]] },
    { name: "The Ice", w: 4, pts: [[965, 240], [955, 200], [948, 160], [936, 120], [934, 100]] },
    { name: "The Coldwater", w: 4, pts: [[1115, 815], [1102, 860], [1100, 910], [1086, 935], [1080, 955]] },
    { name: "The Iron", w: 4, pts: [[955, 1175], [948, 1135], [940, 1092], [930, 1068], [926, 1056]] },
    { name: "The Ford", w: 4, pts: [[1110, 1172], [1115, 1130], [1125, 1090], [1122, 1068], [1120, 1058]] },
    { name: "The Thornbrook", w: 4, pts: [[400, 760], [380, 800], [370, 835], [372, 880], [360, 912], [345, 940], [334, 962]] },
    { name: "The Millrace", w: 4, pts: [[225, 840], [245, 870], [255, 900], [262, 940], [274, 972]] },
    { name: "The Wolfrun", w: 4, pts: [[370, 740], [335, 718], [300, 700], [278, 662], [262, 615], [258, 600]] },
    { name: "Grave Water", w: 4, pts: [[1282, 1205], [1262, 1160], [1250, 1120], [1245, 1085], [1240, 1068]] },
    { name: "The Saltwater", w: 4, pts: [[1335, 1215], [1380, 1250], [1405, 1268], [1428, 1270]] },
    { name: "The Bellwater", w: 4, pts: [[1262, 1192], [1272, 1232], [1280, 1265], [1285, 1305], [1292, 1338]] },
    { name: "The Lantern", w: 4, pts: [[1110, 1168], [1100, 1215], [1095, 1255], [1085, 1300]] },
    { name: "Drown Water", w: 4, pts: [[862, 1135], [848, 1172], [840, 1205], [834, 1232], [828, 1256]] },
    { name: "Cairn Water", w: 4, pts: [[690, 1150], [674, 1190], [665, 1225], [670, 1262], [690, 1290], [712, 1302]] },
  ],

  lakes: [
    { name: "Foxmere", x: 210, y: 920, rx: 14, ry: 8 },
    { name: "Oakmere", x: 165, y: 858, rx: 16, ry: 9 },
    { name: "Bramble Tarn", x: 205, y: 795, rx: 12, ry: 8 },
    { name: "The Muster Tanks", x: 675, y: 1056, rx: 12, ry: 7 },
    { name: "Ford Mere", x: 1145, y: 1108, rx: 12, ry: 7 },
    { name: "Undercliff Tarn", x: 812, y: 852, rx: 12, ry: 7 },
    { name: "Frostmere", x: 1060, y: 255, rx: 16, ry: 9 },
    { name: "Bergwater", x: 1225, y: 575, rx: 16, ry: 9 },
    { name: "Saltgrave Pool", x: 1328, y: 1172, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1360, y: 1270, rx: 14, ry: 8 },
    { name: "Bell Pool", x: 1302, y: 1282, rx: 10, ry: 6 },
    { name: "The Stillmere", x: 1200, y: 1305, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1118, y: 1272, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1030, y: 1290, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 950, y: 1222, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 568, y: 1262, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 620, y: 1120, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 548, y: 1080, rx: 10, ry: 6 },
  ],

  woods: [
    // the Eldwood: the hanging wood down the Eldscarp, and its tongue pushed east under the Greyfells
    { x: 830, y: 430, rx: 34, ry: 18 }, { x: 770, y: 480, rx: 34, ry: 24 }, { x: 720, y: 515, rx: 36, ry: 20 },
    { x: 650, y: 505, rx: 30, ry: 18 }, { x: 590, y: 530, rx: 30, ry: 22 }, { x: 540, y: 585, rx: 24, ry: 26 },
    { x: 475, y: 640, rx: 26, ry: 18 },
    // the Greenwood's forests, and the water-meadow willows by the delta
    { x: 150, y: 260, rx: 70, ry: 60 }, { x: 330, y: 360, rx: 70, ry: 40 }, { x: 560, y: 330, rx: 40, ry: 26 },
    { x: 440, y: 520, rx: 50, ry: 40 }, { x: 330, y: 790, rx: 40, ry: 30 }, { x: 160, y: 740, rx: 34, ry: 24 },
    { x: 80, y: 140, rx: 30, ry: 40 }, { x: 405, y: 1060, rx: 24, ry: 18 }, { x: 400, y: 1200, rx: 22, ry: 30 },
    // the King's Chase
    { x: 880, y: 520, rx: 50, ry: 36 },
    // the Wightwood (dead) and the fen's alder carr
    { x: 935, y: 1195, rx: 34, ry: 20 }, { x: 610, y: 1200, rx: 26, ry: 18 },
    // Rime taiga in the high valley and the fjord heads
    { x: 1080, y: 420, rx: 40, ry: 24 }, { x: 1170, y: 520, rx: 30, ry: 26 }, { x: 1180, y: 690, rx: 26, ry: 34 },
    { x: 960, y: 230, rx: 40, ry: 18 },
  ],

  places: [
    { name: "Kingshold", x: 752, y: 758, kind: "capital" },
    { name: "Kingsgate Gorge", x: 985, y: 580, kind: "pass" },
    { name: "The Ravengate", x: 706, y: 252, kind: "pass" },
    { name: "Glacier of the Ald", x: 1190, y: 350, kind: "ruin" },
    { name: "Jarlshall", x: 1196, y: 888, kind: "hall" },
    { name: "Kestrel Keep", x: 1212, y: 1040, kind: "fort" },
    { name: "Gullhaven", x: 355, y: 990, kind: "port" },
    { name: "Saltmouth", x: 1470, y: 1215, kind: "port" },
    { name: "Mourn Abbey", x: 1080, y: 1370, kind: "ruin" },
  ],

  labels: [
    { t: "THE RIMEWATER", x: 1150, y: 470, size: 11 },
    { t: "THE GREENWOOD", x: 290, y: 380, size: 12 },
    { t: "THE CROWNLANDS", x: 760, y: 620, size: 9 },
    { t: "THE HOLLOWFEN", x: 880, y: 1200, size: 11 },
    { t: "The Greyfells", x: 680, y: 320, size: 6 },
    { t: "The Ice Crown", x: 990, y: 330, size: 6 },
    { t: "The Frost Teeth", x: 1210, y: 160, size: 6 },
    { t: "The Greywall", x: 1060, y: 760, size: 6 },
    { t: "Skald Head", x: 1400, y: 935, size: 6 },
    { t: "The Eldscarp", x: 520, y: 690, size: 6 },
    { t: "The Sallow Marshes", x: 760, y: 1150, size: 6 },
    { t: "THE HOARFIRTH", x: 1360, y: 1060, size: 9 },
    { t: "The Inner Firth", x: 900, y: 985, size: 7 },
    { t: "The Kestrel Narrows", x: 1150, y: 1020, size: 5 },
    { t: "The Aldwater Delta", x: 420, y: 1350, size: 6 },
    { t: "The Bramble Bight", x: 440, y: 230, size: 8 }, { t: "The Raven Ness", x: 90, y: 100, size: 6 },
    { t: "The Kraken Ness", x: 1470, y: 595, size: 5 },
    { t: "Wolfrun Bay", x: 190, y: 545, size: 8 },
    { t: "The Whale Road", x: 1000, y: 40, size: 11 },
    { t: "The Sunrise Sea", x: 1460, y: 560, size: 9 },
    { t: "The Western Ocean", x: 150, y: 1250, size: 10 },
    { t: "The Saltings", x: 840, y: 1330, size: 6 },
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
    skaldhold: [1240, 800],    // at the head of Skald Bay
    jarlsfjord: [1215, 905],   // at the Jarl's Fjord's head, over the Hoarfirth
    hl1: [1250, 1120],         // the Grave Road, up from the fen's shore across the Hoarfirth
    saltgrave: [1345, 1155],
    hl2: [1380, 1250],
    bellmarsh: [1280, 1265],
    stillmere: [1185, 1285],
    lanternfen: [1095, 1255],
    abbeymere: [1005, 1310],
    hl3: [930, 1240],          // Wightwood, the drowned keep-town in the dead wood
    drownholm: [840, 1205],
    barrowdowns: [750, 1215],
    hl4: [665, 1225],
    reedmaze: [585, 1245],
    lichgate: [555, 1160],
    deadweir: [600, 1105],
    hl5: [530, 1060],          // the Throne of Dust, on the Sallow near its meeting with the Aldwater
    ir1: [590, 995],           // the King's Road, up out of the marshes
    muster: [675, 1035],
    ir2: [765, 1065],
    brinewick: [852, 1068],    // the Inner Firth's south harbour
    ironmouth: [940, 1092],
    gallowscross: [1030, 1102],
    ir3: [1125, 1090],         // Ironford, on the Ford
    kestrel: [1213, 1055],     // Kestrel Head, the sea-keep over the Narrows (the ferry)
    ir4: [1186, 950],          // Greyhelm, at the Greywall's foot
    coldwater: [1100, 910],
    crowstair: [1005, 860],
    wardenmoor: [905, 825],
    blackcliff: [855, 890],    // the cliffs on the Inner Firth's north shore
    undercliff: [795, 835],
    ir5: [752, 765],           // the Citadel Gate, on the Aldwater's island
  },
};
