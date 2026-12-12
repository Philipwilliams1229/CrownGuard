// ============ World map rework: THE CONTINENT (layout L, polished) ============
// The owner picked L (art/briefs/worldmap-round1.md, "The owner's pick: L"); layout-l.js stays as picked. This is
// its polish pass: the same geography with the coast drawn with intent, the Crownlands given their country, the
// delta's tidal creeks woven into it, and the names and places filled in. Format: the header of ./kit.js.
//
// THE WATER. The Aldwater rises at the Glacier of the Ald below the north fjords, cuts the Kingsgate Gorge through
// the Rimewall, splits round the river island of Kingshold (the West and East Bridges) and below it breaks into
// THE ALD DELTA, a fan of small channels to the Southern Sea. Two tidal creeks run up into the delta, the BRINE
// CREEK and the KESTREL CREEK (the Crownlands' southern ports). THE HOARFIRTH, the one bay, comes in from the
// Sunrise Sea between the Rimewater and the Hollowfen to its head by Kingshold (the port of Blackcliff).
//
// THE BORDERS
//   Rimewater | Crownlands   the Rimewall: the Greyhelm Pass and the Kingsgate Gorge
//   Rimewater | Greenwood    the Greyfells, crossed at the Ravengate
//   Rimewater | Hollowfen    the Hoarfirth
//   Greenwood | Crownlands   the Eldwood's edge, then the Marchbrook down to the Kestrel Creek
//   Hollowfen | Crownlands   open country east of the King's Road
//   Greenwood | Hollowfen    no line: the delta, meadow to reed to fen, the border wandering in fingers through it

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

const COAST = [
  // the Rimewater: the west coast from the Greyfells' foot (Frostwake Strand, the Skerry Way, the Ice-Fjord, Whalebone
  // Bay), then the fjord coast east (Hrafn Fjord, Wolfsound, the Seal Fjord, the Salt Fjord, Kraken Firth, Skald Bay)
  [232, 580], [250, 552], [242, 528], [238, 505], [228, 486], [240, 466],
  [226, 446], [232, 430], [212, 412], [228, 400], [244, 392], [252, 384],
  [240, 377], [222, 380], [205, 372], [196, 356], [178, 340], [200, 330],
  [194, 312], [200, 296], [186, 280], [174, 262], [180, 240], [196, 222],
  [198, 205], [232, 170], [262, 140], [276, 160], [282, 182], [292, 200],
  [296, 222], [302, 200], [300, 178], [310, 156], [322, 122], [350, 110],
  [370, 100], [392, 106], [410, 96], [432, 97], [448, 91], [463, 88],
  // the Wolfsound: long and narrow, a sill, a dog-leg, its head filled with water up to the longships
  [469, 89], [467, 99], [464, 109], [465, 118], [468, 124], [472, 129], [477, 135], [481, 140], [484, 146],
  [486, 153], [485, 161], [484, 167], [485, 172], [487, 177], [490, 178], [494, 178], [497, 176], [497, 170],
  [496, 165], [497, 157], [497, 149], [495, 140], [490, 133], [484, 128], [478, 124], [475, 120], [476, 114],
  [478, 107], [480, 98], [483, 88],
  // the headland between (the burnt ring-fort on it), then the Seal Fjord: broader, an island, a side arm east
  [493, 89], [508, 91], [523, 88], [543, 83], [556, 80], [561, 74], [567, 69], [574, 69], [579, 73], [583, 79],
  [598, 79], [613, 76], [628, 80], [640, 78],
  [647, 80], [645, 89], [643, 99], [643, 109], [646, 121], [650, 127], [650, 134], [650, 142], [651, 149],
  [651, 156], [652, 160], [653, 166], [656, 169], [660, 170], [664, 169], [667, 166], [668, 160], [669, 156],
  [669, 151], [672, 146], [674, 143], [677, 145], [680, 149], [682, 152], [684, 155], [687, 154], [688, 151],
  [687, 148], [685, 144], [683, 140], [680, 137], [677, 134], [675, 127], [674, 121], [672, 115], [670, 112],
  [668, 105], [669, 94], [671, 85], [673, 78], [692, 82], [715, 82],
  [728, 110], [735, 132], [748, 110], [760, 86], [790, 74], [820, 70],
  [850, 66], [875, 78], [890, 80], [915, 76], [940, 84], [985, 82],
  [994, 104], [998, 122], [1004, 140], [1010, 158], [1018, 140], [1025, 122],
  [1034, 100], [1045, 82], [1062, 90], [1085, 120], [1105, 160], [1090, 200],
  [1110, 235], [1135, 270], [1150, 310], [1140, 330], [1120, 345], [1102, 355],
  // THE HOARFIRTH: in along its north (Rime) shore to its head by Kingshold, out along its south (fen) shore
  [1166, 357], [1104, 410], [1043, 466], [987, 516], [947, 555], [908, 582],
  [872, 600], [851, 611], [848, 616], [853, 619], [878, 620], [922, 614],
  [973, 595], [1023, 564], [1087, 524], [1156, 480], [1224, 439],
  // the Hollowfen's drowned coast: creeks and holms down the east, Saltmouth, the south shore
  [1290, 440], [1350, 432], [1405, 455], [1450, 495], [1470, 540], [1452, 562],
  [1438, 590], [1475, 640], [1420, 680], [1462, 730], [1430, 752], [1410, 772],
  [1455, 820], [1428, 870], [1470, 920], [1410, 962], [1442, 1010], [1400, 1050],
  [1382, 1066], [1404, 1076], [1452, 1100], [1418, 1128], [1400, 1150], [1422, 1210],
  [1385, 1222], [1360, 1242], [1372, 1300], [1310, 1322], [1260, 1300], [1246, 1286],
  [1236, 1300], [1232, 1322], [1220, 1352], [1190, 1338], [1160, 1330], [1130, 1350],
  [1100, 1362], [1068, 1345], [1040, 1336], [1008, 1360], [980, 1372],
  // THE ALD DELTA's front: low lobes between the channel mouths, the Brine Creek and the Kestrel Creek running up into it
  [950, 1390], [925, 1398], [905, 1392], [900, 1380], [875, 1354], [895, 1324],
  [866, 1294], [885, 1261], [857, 1231], [872, 1199], [848, 1169], [863, 1139],
  [838, 1109], [854, 1080], [833, 1051], [839, 1030], [829, 1011], [825, 1008],
  [825, 1013], [833, 1030], [827, 1053], [846, 1080], [830, 1111], [853, 1141],
  [836, 1171], [860, 1201], [843, 1233], [871, 1263], [850, 1296], [877, 1326],
  // west of the Brine Creek the front lies higher, lobed only at the channels' mouths (the Greenwood patch's line)
  [862, 1340], [845, 1342], [825, 1336], [805, 1330], [790, 1327], [775, 1325], [765, 1324], [755, 1325],
  [747, 1328], [740, 1324], [731, 1322], [721, 1323], [713, 1326], [707, 1323], [702, 1325], [695, 1321],
  [687, 1317], [677, 1313], [670, 1307],
  // the Kestrel Creek: up its east bank (narrow, near-even, widening smoothly to its mouth) to the Kestrel Water
  [664, 1297], [657, 1289], [652, 1281], [651, 1273], [651, 1265], [650, 1257], [650, 1249], [653, 1241],
  [656, 1233], [655, 1225], [653, 1217], [654, 1209], [657, 1201], [657, 1193], [654, 1185], [656, 1162],
  [660, 1140], [668, 1115], [684, 1092], [699, 1072], [707, 1053], [706, 1036], [699, 1026],
  // THE KESTREL WATER: the sea inlet at the creek's head. The Thorn Water's mouth, Kestrel Head's cliffs, the
  // harbour basin between its moles, the Marchbrook's mouth, the salt pans' shore
  [692, 1027], [686, 1029], [678, 1026], [673, 1017], [670, 1009], [667, 1004], [658, 1000], [650, 998],
  [642, 1000], [633, 1004], [629, 1008], [626, 1012], [622, 1017], [616, 1021], [602, 1025], [585, 1029],
  [560, 1027], [552, 1038], [558, 1058], [575, 1078], [598, 1098], [620, 1118], [634, 1142], [640, 1165],
  [642, 1185], [645, 1193], [646, 1201], [645, 1209], [645, 1217], [647, 1225], [646, 1233], [641, 1241],
  [638, 1249], [639, 1257], [642, 1265], [643, 1273], [639, 1281], [636, 1289], [635, 1297], [633, 1305],
  // the Greenwood's south coast: sandy bays by the mill river's and the mere's mouths, Gull Ness, Gull Bay, west to Ealdness
  [629, 1307], [619, 1304], [607, 1303], [593, 1302], [579, 1305], [567, 1310], [557, 1317], [545, 1319],
  [535, 1314], [523, 1313], [512, 1328], [504, 1366], [496, 1405],
  [478, 1414], [470, 1390], [452, 1362], [430, 1350], [412, 1334], [400, 1318],
  [380, 1312], [350, 1318], [325, 1334], [300, 1350], [275, 1364], [250, 1362],
  [225, 1350], [200, 1344], [175, 1340], [150, 1332], [120, 1310], [90, 1290],
  // the Greenwood's west coast, south to north: Wolfrun's mouth, Raven Head, up to the Greyfells' foot
  [70, 1272], [40, 1268], [16, 1258], [22, 1240], [56, 1232], [92, 1230],
  [110, 1212], [86, 1194], [66, 1178], [74, 1158], [52, 1132], [60, 1110],
  [84, 1098], [96, 1080], [74, 1060], [52, 1040], [70, 1018], [56, 998],
  [72, 975], [60, 950], [84, 928], [100, 900], [110, 875], [118, 850],
  [132, 830], [150, 818], [174, 796], [150, 792], [118, 794], [96, 782],
  [92, 766], [114, 756], [150, 758], [174, 756], [150, 736], [120, 730],
  [100, 708], [84, 688], [90, 660], [74, 636], [100, 615], [126, 604],
  [150, 598], [175, 596], [200, 590],
];

// The ridge the Rimewater stands behind: the Greyfells and the Rimewall (shared by the regions).
const RIDGE = [[232, 580], [240, 580], [300, 582], [372, 582], [440, 578], [500, 574], [575, 565], [600, 556],
  [660, 556], [720, 562], [765, 558], [810, 562], [870, 562], [930, 560]];
// The Hoarfirth's mid-line, mouth to head; its first five points are the Rimewater | Hollowfen border.
const BAY = [[1195, 398], [1130, 445], [1065, 495], [1005, 540], [960, 575], [915, 598], [875, 610], [852, 615]];
// The Crownlands' borders: east (to the Hollowfen), south across the delta's head, west (the Eldwood's edge and
// the Marchbrook, to the Greenwood).
const EASTB = [[960, 575], [985, 615], [1000, 690], [995, 780], [985, 860], [990, 930], [960, 990], [915, 1040], [870, 1060], [835, 1050]];
const SBW = [[750, 1050], [700, 1035], [655, 1025]];
const WESTB = [[620, 1018], [617, 998], [612, 980], [604, 958], [598, 936], [590, 912], [592, 862], [574, 812], [582, 762], [586, 720], [578, 690], [586, 650], [578, 620]];
// Greenwood | Hollowfen: fingers through the delta, from the Crownlands' south edge to the sea.
const SOFT = [[790, 1045], [812, 1062], [770, 1080], [822, 1098], [800, 1112], [845, 1128], [768, 1150], [792, 1170], [752, 1188], [818, 1205], [838, 1222], [772, 1240], [800, 1262], [760, 1282], [826, 1300], [786, 1322], [812, 1345], [800, 1490]];

export default {
  name: "The continent (L, polished)",
  note:
    "The old kingdom on one continent. Kingshold, the capital, stands on its island in the Aldwater at the heart of " +
    "the Crownlands, among the King's Fields, with the Hoarfirth's head and the port of Blackcliff a ride to the east. " +
    "The Greenwood's meadows run south-west to sandy bays and Raven Head; the outpost on the Vale Road, at the " +
    "delta's edge, is where the guard's story starts, and the march pushes out to the Goblin Warrens under the " +
    "Ravengate. North, over the Greyfells, the Rimewater's fjords and glaciers end at the Jarl's Fjord on the " +
    "Hoarfirth's mouth; across the firth the Grave Road leads down the Hollowfen's drowned coast and round to the " +
    "Throne of Dust and the necromancers' holdfast at the delta's fen edge. From there the King's Road leads home: " +
    "once round the Crownlands, by the creek ports, the Crowscarp and the firth's head, to the Citadel Gate. " +
    "The Ald Delta has no border line: meadow turns to reed, wet ground and fen across it, and the Greenwood road " +
    "crosses the Kestrel Creek by the Gullwick ferry.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    blob(150, 420, 12, 0.4),
    blob(800, 36, 10, 1.3),
    blob(1150, 140, 10, 2.0),
    blob(26, 1000, 10, 0.7),
    blob(330, 1398, 11, 1.1),
    blob(1496, 960, 9, 0.3),
    blob(1232, 1400, 10, 1.9),
    blob(1495, 700, 7, 2.4),
    blob(196, 446, 5, 0.2),
    blob(180, 470, 4, 1.0),
    blob(205, 474, 3, 2.0),
    blob(290, 108, 5, 0.5),
    blob(463, 73, 5, 1.5),
    blob(546, 70, 3, 0.7),
    blob(658, 117, 2.5, 1.1),
    blob(655, 56, 4, 0.9),
    blob(676, 60, 3, 2.2),
    blob(1015, 56, 6, 0.3),
    blob(515, 1410, 6, 0.8),
    blob(70, 770, 4, 1.4),
    blob(1482, 1048, 5, 0.6),
    blob(1488, 1068, 3, 1.7),
    blob(1298, 1362, 5, 2.1),
    blob(1486, 602, 4, 0.4),
    blob(878, 1380, 3, 0.5),
    blob(660, 1378, 3, 1.2),
    blob(557, 1336, 5, 0.3),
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
    { pts: [[578, 562], [620, 550], [660, 556]], w: 26 },
    { pts: [[712, 562], [744, 560]], w: 32 },
    { pts: [[790, 558], [850, 562], [905, 560]], w: 32 },
    // the Greyfells, the wall's lower western spur, with the Ravengate between its two parts
    { pts: [[560, 568], [500, 574], [440, 578], [372, 582]], w: 18 },
    { pts: [[300, 582], [255, 580]], w: 16 },
    // the Rimewater's mountains: the Hrafnfells, the Ice Crown, the Drakefells
    { pts: [[420, 330], [480, 360], [540, 400]], w: 22 },
    { pts: [[800, 310], [880, 325], [960, 345], [1020, 380]], w: 26 },
    { pts: [[905, 255], [955, 262]], w: 14 },
    // the fjord walls round the Glacier of the Ald (the Rimewater patch's ridges)
    { pts: [[506, 110], [519, 127], [528, 144], [533, 160]], w: 14 },
    { pts: [[526, 102], [548, 98], [568, 100], [580, 110]], w: 15 },
    { pts: [[628, 96], [618, 114], [608, 136], [600, 156]], w: 15 },
    // the Crownlands' crag line: the Crowscarp (Crowstair) and the Blackscar (Undercliff, Blackcliff)
    { pts: [[660, 735], [668, 700], [680, 668]], w: 9 },
    { pts: [[850, 672], [890, 670], [932, 666]], w: 9 },
    // the Thistle Crags (Thistlecrag) and the Barrow Downs (low), in the south of the fen
    { pts: [[150, 940], [160, 975]], w: 12 },
    { pts: [[1170, 1160], [1240, 1138], [1320, 1118]], w: 12 },
  ],

  rivers: [
    // the Thorn Water runs past Ironford into the Kestrel Water at Kestrel Head, out of it again and on through the delta
    { name: "The Thorn Water", w: 3, pts: [[781, 890], [762, 897], [744, 906], [728, 928], [716, 940], [712, 945], [706, 954], [698, 968], [692, 984], [692, 1000], [694, 1012], [697, 1022], [696, 1045], [697, 1080], [700, 1120], [693, 1153], [693, 1179], [698, 1193], [691, 1207], [697, 1223], [692, 1239], [700, 1253], [697, 1267], [700, 1283], [693, 1303], [698, 1317], [702, 1328]], even: true },
    { name: "The Mire Water", w: 2, pts: [[697, 1080], [712, 1092], [725, 1104], [729, 1141], [737, 1165], [741, 1179], [749, 1197], [737, 1215], [749, 1233], [738, 1251], [750, 1269], [739, 1287], [749, 1303], [742, 1319], [747, 1330]], even: true },
    { name: "Thorn branch", w: 2, pts: [[695, 1235], [705, 1245], [709, 1257], [702, 1268], [708, 1285], [714, 1305], [712, 1321], [713, 1330]], even: true },
    { name: "The Ald's mouth", w: 3, pts: [[781, 890], [783, 920], [783, 950], [790, 980], [790, 1010], [788, 1045], [795, 1080], [791, 1120], [785, 1160], [791, 1190], [790, 1221], [800, 1250], [803, 1285], [798, 1310], [797, 1328]], even: true },
    { name: "Ald branch", w: 2, pts: [[785, 1160], [776, 1179], [772, 1193], [774, 1206], [769, 1220], [771, 1234], [766, 1246], [767, 1258], [764, 1268]], even: true },
    { name: "Ald branch", w: 2, pts: [[800, 1250], [825, 1300], [831, 1336]], even: true },
    { name: "Ald branch", w: 2, pts: [[795, 1080], [815, 1118], [846, 1150]], even: true },
    { name: "Ald branch", w: 2, pts: [[790, 1010], [808, 1030], [828, 1042]], even: true },
    { name: "The Wend", w: 4, pts: [[1142, 948], [1110, 925], [1080, 925], [1045, 930], [1010, 930], [991, 966], [990, 985], [980, 1000], [966, 1018], [955, 1034], [947, 1062], [930, 1090], [916, 1124], [905, 1160], [906, 1191], [895, 1220], [895, 1250], [901, 1284], [894, 1318], [898, 1351], [900, 1385]], even: true },
    { name: "Wend branch", w: 2, pts: [[955, 1030], [920, 1058], [885, 1072], [848, 1090]], even: true },
    { name: "Wend branch", w: 2, pts: [[930, 1090], [943, 1121], [960, 1150], [963, 1180], [968, 1210], [975, 1240], [981, 1273], [978, 1308], [981, 1341], [985, 1375]], even: true },
    { name: "Wend branch", w: 2, pts: [[905, 1160], [880, 1205], [866, 1240]], even: true },
    { name: "Wend branch", w: 2, pts: [[895, 1250], [872, 1300]], even: true },
    { name: "Wend branch", w: 2, pts: [[975, 1240], [963, 1271], [948, 1300], [940, 1342], [940, 1385]], even: true },
    { name: "Wend branch", w: 2, pts: [[990, 985], [997, 994], [1002, 1004], [1010, 1010], [1015, 1020], [1018, 1031], [1026, 1039], [1029, 1050], [1034, 1058], [1036, 1068], [1035, 1078], [1037, 1088], [1036, 1099], [1039, 1110], [1038, 1123], [1041, 1140], [1045, 1150], [1051, 1190], [1060, 1230], [1067, 1266], [1065, 1303], [1070, 1340]], even: true },
    // out of the Ald Tarn at the glacier's snout, through the Kingsgate Gorge, round Kingshold by its west arm
    { name: "The Aldwater", w: 7, pts: [[549, 186], [555, 195], [564, 202], [568, 209], [572, 216], [577, 224], [581, 234], [596, 262], [620, 310], [680, 380], [730, 440], [752, 470], [765, 500], [766, 530], [767, 550], [767, 572], [767, 595], [765, 608], [762, 613], [754, 622], [743, 634], [733, 646], [725, 658], [720, 670], [720, 682], [722, 690], [724, 708], [728, 735], [744, 757], [760, 768], [772, 772], [777, 830], [781, 890]] },
    { name: "Kingshold's east arm", w: 6, pts: [[765, 608], [766, 612], [776, 620], [788, 629], [798, 640], [802, 651], [809, 657], [811, 668], [813, 684], [815, 698], [814, 712], [809, 735], [798, 756], [786, 767], [772, 772]] },
    { name: "the Blackcliff beck", w: 3, pts: [[847, 560], [846, 570], [843, 582], [848, 594], [846, 604], [850, 614]] },
    { name: "The Elder", w: 4, pts: [[455, 662], [520, 645], [565, 640], [605, 655], [625, 700], [645, 760], [658, 795], [690, 830], [740, 860], [781, 890]] },
    // the race rises at a tarn in a glade of the old wood
    { name: "The Millrace", w: 4, pts: [[582, 1191], [587, 1192], [592, 1195], [599, 1203], [605, 1213], [611, 1221], [612, 1229], [609, 1239], [612, 1249], [620, 1257], [622, 1269], [624, 1283], [627, 1295], [628, 1303], [630, 1310]] },
    { name: "Foxmere's beck", w: 2, pts: [[529, 1258], [537, 1260], [543, 1263], [548, 1266], [553, 1268]], even: true },
    { name: "Foxmere's outflow", w: 2, pts: [[584, 1273], [586, 1279], [587, 1286], [586, 1294], [588, 1300], [589, 1308]], even: true },
    { name: "Wolfrun", w: 4, pts: [[335, 1000], [292, 1018], [271, 1030], [251, 1038], [227, 1042], [205, 1044], [177, 1050], [150, 1056], [66, 1035]] },
    { name: "The Isa", w: 4, pts: [[390, 410], [340, 385], [290, 372], [250, 380], [212, 386]] },
    { name: "The Drake", w: 4, pts: [[985, 320], [962, 262], [945, 232], [925, 210], [915, 150], [920, 82]] },
    { name: "Grave Water", w: 4, pts: [[1118, 532], [1160, 520], [1205, 545], [1250, 575]] },
    { name: "The Bellwater", w: 4, pts: [[1270, 480], [1330, 500], [1365, 535], [1385, 575], [1430, 590], [1450, 585]] },
    { name: "The Lantern", w: 4, pts: [[1300, 718], [1340, 738], [1375, 755], [1420, 762], [1458, 780]] },
    { name: "The Drown", w: 4, pts: [[1252, 971], [1268, 985], [1282, 1001], [1294, 1016], [1308, 1028], [1322, 1037], [1335, 1048], [1370, 1060], [1440, 1080]] },
    { name: "the Lode", w: 3, pts: [[1392, 978], [1400, 976], [1406, 972], [1412, 967], [1423, 963]] },
    { name: "Cairn Water", w: 4, pts: [[1175, 992], [1170, 1012], [1164, 1035], [1158, 1057], [1151, 1082], [1146, 1105], [1142, 1125], [1138, 1150], [1130, 1200], [1124, 1345]] },
    { name: "The Marchbrook", w: 4, pts: [[588, 722], [582, 762], [574, 812], [592, 862], [588, 890], [592, 914], [598, 936], [604, 958], [612, 980], [617, 998], [620, 1010], [620, 1020]], even: true },
    { name: "Creek side", w: 2, pts: [[878, 1262], [912, 1268], [935, 1290]], even: true },
    { name: "Creek side", w: 2, pts: [[856, 1140], [884, 1150], [905, 1160]], even: true },
    { name: "Creek side", w: 2, pts: [[848, 1232], [826, 1240], [802, 1252]], even: true },
  ],

  lakes: [
    { name: "Foxmere", x: 568, y: 1269, rx: 17, ry: 9.5 },
    { name: "the Mill Tarn", x: 580, y: 1190, rx: 3.6, ry: 2.3 },
    { name: "Oakmere", x: 470, y: 1242, rx: 18, ry: 10 },
    { name: "Bramble Tarn", x: 382, y: 1150, rx: 12, ry: 8 },
    { name: "Ford Mere", x: 750, y: 956, rx: 10, ry: 6 },
    { name: "The Muster Tanks", x: 935, y: 965, rx: 10, ry: 6 },
    { name: "Undercliff Tarn", x: 890, y: 701, rx: 9, ry: 5.5 },
    { name: "Frostmere", x: 312, y: 247, rx: 16, ry: 9 },
    { name: "Bergwater", x: 852, y: 196, rx: 16, ry: 9 },
    { name: "the Ald Tarn", x: 545, y: 181, rx: 12.5, ry: 6.5 },
    { name: "The Drowned Heart", x: 1202, y: 962, rx: 60, ry: 38 },
    { name: "Saltgrave Pool", x: 1252, y: 478, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1345, y: 522, rx: 10, ry: 6 },
    { name: "Bell Pool", x: 1405, y: 560, rx: 9, ry: 6 },
    { name: "The Stillmere", x: 1410, y: 690, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1360, y: 775, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1400, y: 872, rx: 20, ry: 10 },
    { name: "Wight Pool", x: 1357, y: 984, rx: 37, ry: 24 },
    { name: "Wight Pool's sunk end", x: 1381, y: 1000, rx: 24, ry: 13 },
    { name: "The Reedmaze", x: 1085, y: 1115, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1095, y: 945, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 1030, y: 912, rx: 10, ry: 6 },
    { name: "a meadow pond", x: 762, y: 1112, rx: 5, ry: 3 },
    { name: "a reed pool", x: 822, y: 1210, rx: 5, ry: 3 },
    { name: "a reed pool", x: 930, y: 1205, rx: 7, ry: 4 },
    { name: "a fen pool", x: 1000, y: 1100, rx: 8, ry: 5 },
    { name: "a fen pool", x: 1010, y: 1190, rx: 9, ry: 5 },
    { name: "a fen pool", x: 1005, y: 1300, rx: 8, ry: 5 },
    { name: "a reed pool", x: 848, y: 1318, rx: 4, ry: 3 },
    { name: "a fen pool", x: 950, y: 1120, rx: 5, ry: 3 },
    { name: "a fen mere", x: 1134, y: 1069, rx: 13, ry: 6 },
    { name: "a fen mere", x: 1106, y: 1088, rx: 11, ry: 4 },
    { name: "a fen mere", x: 1125, y: 1010, rx: 11.5, ry: 4.75 },
  ],

  woods: [
    { x: 520, y: 705, rx: 62, ry: 52 },                                       // the Eldwood
    { x: 330, y: 630, rx: 70, ry: 28 },                                       // the Darkholt, under the Greyfells
    { x: 360, y: 520, rx: 80, ry: 26 },                                       // the Rimeholt, the snowline taiga
    { x: 300, y: 930, rx: 70, ry: 50 },                                       // Thistlewood
    { x: 420, y: 1080, rx: 50, ry: 34 },                                      // Brackenholt
    { x: 250, y: 1240, rx: 45, ry: 30 },                                      // Oakshaw
    { x: 905, y: 780, rx: 30, ry: 20 },                                       // the King's Chase
    { x: 690, y: 880, rx: 22, ry: 14 },                                       // Gallows Holt
    { x: 1270, y: 1060, rx: 55, ry: 30 },                                     // Barrowholt
    { x: 1300, y: 640, rx: 45, ry: 28 },                                      // Hagwood
    { x: 1352, y: 992, rx: 60, ry: 36 },                                      // Wightwood, drowned round the Wight Pool
    { x: 1040, y: 1240, rx: 40, ry: 30 },                                     // the Alder Carr
    { x: 700, y: 250, rx: 50, ry: 28 },                                       // the Ald Firs
    { x: 1040, y: 410, rx: 40, ry: 20 },                                      // Jarlswood
  ],

  places: [
    { name: "Kingshold", x: 769, y: 670, kind: "capital" },
    { name: "Aldbridge (the North Bridge)", x: 781, y: 592, kind: "town" },
    { name: "Thornhill", x: 858, y: 646, kind: "town" },
    { name: "the College of the Ald", x: 788, y: 652, kind: "hall" },
    { name: "West Bridge", x: 721, y: 689, kind: "pass" },
    { name: "East Bridge", x: 814, y: 690, kind: "pass" },
    { name: "Kingsgate Gorge", x: 766, y: 556, kind: "pass" },
    { name: "Greyhelm Pass", x: 687, y: 563, kind: "pass" },
    { name: "Ealdwatch (ruined fort)", x: 677, y: 602, kind: "ruin" },
    { name: "the sea-keep", x: 664, y: 1000, kind: "fort" },
    { name: "Wealdstow Abbey", x: 940, y: 822, kind: "hall" },
    { name: "Thorn Bridge", x: 744, y: 918, kind: "pass" },
    { name: "the Vale Outpost", x: 756, y: 1092, kind: "ruin" },
    { name: "Gullwick Ferry", x: 646, y: 1245, kind: "pass" },
    { name: "Thornford", x: 627, y: 1233, kind: "town" },
    { name: "the abandoned stockade", x: 590, y: 1223, kind: "ruin" },
    { name: "Gullhaven", x: 522, y: 1316, kind: "port" },
    { name: "Barrowburgh (held by the horde)", x: 305, y: 1089, kind: "fort" },
    { name: "the street village", x: 220, y: 1155, kind: "town" },
    { name: "Beacon Holm light", x: 515, y: 1410, kind: "port" },
    { name: "Aldwin's Tower (ruin)", x: 470, y: 985, kind: "ruin" },
    { name: "The Ravengate", x: 336, y: 582, kind: "pass" },
    { name: "Glacier of the Ald", x: 585, y: 140, kind: "ruin" },
    { name: "the jarl's ring-fort", x: 574, y: 187, kind: "fort" },
    { name: "the burnt ring-fort", x: 571, y: 76, kind: "ruin" },
    { name: "the Seal Fjord village", x: 653, y: 179, kind: "town" },
    { name: "Hrafnhaven", x: 286, y: 128, kind: "port" },
    { name: "Jarlshall", x: 1060, y: 300, kind: "hall" },
    { name: "the Old King's Cairn", x: 470, y: 420, kind: "ruin" },
    { name: "Dusthold (the necromancers')", x: 1048, y: 878, kind: "ruin" },
    { name: "the Drowned Abbey", x: 1432, y: 826, kind: "ruin" },
    { name: "the necromancers' seat", x: 1357, y: 986, kind: "ruin" },
    { name: "the fen hamlet", x: 1261, y: 941, kind: "town" },
    { name: "the causeway town", x: 1062, y: 1074, kind: "town" },
    { name: "the gutted tower-house", x: 1118, y: 1012, kind: "ruin" },
    { name: "Saltmouth", x: 1428, y: 1090, kind: "port" },
    { name: "First King's Barrow", x: 1240, y: 1170, kind: "ruin" },
  ],

  labels: [
    // the regions
    { t: "THE GREENWOOD", x: 330, y: 860, size: 12 },
    { t: "THE RIMEWATER", x: 640, y: 330, size: 12 },
    { t: "THE HOLLOWFEN", x: 1250, y: 820, size: 12 },
    { t: "THE CROWNLANDS", x: 800, y: 830, size: 8 },
    { t: "the King's Fields", x: 700, y: 772, size: 5 },
    { t: "the Muster Field", x: 950, y: 990, size: 5 },
    { t: "THE ALD DELTA", x: 800, y: 1150, size: 8 },
    { t: "reed and wet ground", x: 800, y: 1170, size: 5 },
    // seas, bays, fjords, creeks
    { t: "The Whale Road", x: 760, y: 30, size: 11 },
    { t: "The Western Ocean", x: 70, y: 500, size: 9 },
    { t: "The Sunrise Sea", x: 1350, y: 300, size: 9 },
    { t: "The Southern Sea", x: 900, y: 1418, size: 9 },
    { t: "The Hoarfirth", x: 1090, y: 470, size: 8 },
    { t: "Hrafn Fjord", x: 292, y: 150, size: 5 },
    { t: "Wolfsound", x: 485, y: 110, size: 5 },
    { t: "the Seal Fjord", x: 660, y: 105, size: 5 },
    { t: "the Salt Fjord", x: 738, y: 100, size: 5 },
    { t: "Kraken Firth", x: 1012, y: 105, size: 5 },
    { t: "Skald Bay", x: 1135, y: 200, size: 5 },
    { t: "Whalebone Bay", x: 160, y: 315, size: 5 },
    { t: "Gull Bay", x: 430, y: 1385, size: 5 },
    { t: "the Brine Creek", x: 900, y: 1330, size: 5 },
    { t: "the Kestrel Creek", x: 625, y: 1160, size: 5 },
    { t: "the Kestrel Water", x: 610, y: 1050, size: 5 },
    // capes and islands
    { t: "Raven Head", x: 88, y: 806, size: 5 },
    { t: "the Raven (sea stack)", x: 70, y: 788, size: 4 },
    { t: "Gull Ness", x: 488, y: 1378, size: 5 },
    { t: "Ealdness", x: 52, y: 1278, size: 5 },
    { t: "Frost Ness", x: 168, y: 352, size: 5 },
    { t: "Salt Ness", x: 1400, y: 1240, size: 5 },
    { t: "Beacon Holm", x: 515, y: 1424, size: 5 },
    { t: "the Skerries", x: 178, y: 488, size: 5 },
    { t: "Wolf Isle", x: 150, y: 440, size: 5 },
    { t: "the Seal Rocks", x: 668, y: 48, size: 5 },
    { t: "Whale Isle", x: 800, y: 54, size: 5 },
    { t: "Kraken Holm", x: 1015, y: 44, size: 5 },
    { t: "Skald Isle", x: 1150, y: 158, size: 5 },
    { t: "Gannet Isle", x: 26, y: 1018, size: 5 },
    { t: "Dunholm", x: 330, y: 1418, size: 5 },
    { t: "the Salt Holms", x: 1484, y: 1036, size: 5 },
    { t: "Wrackholm", x: 1496, y: 978, size: 5 },
    { t: "Fenholm", x: 1495, y: 716, size: 5 },
    { t: "Mere Holm", x: 1232, y: 1418, size: 5 },
    // ranges
    { t: "The Rimewall", x: 830, y: 532, size: 7 },
    { t: "The Greyfells", x: 450, y: 555, size: 7 },
    { t: "The Ice Crown", x: 920, y: 300, size: 7 },
    { t: "The Hrafnfells", x: 470, y: 330, size: 7 },
    { t: "the Drakefells", x: 930, y: 280, size: 5 },
    { t: "the Crowscarp", x: 640, y: 690, size: 5 },
    { t: "the Blackscar", x: 900, y: 655, size: 5 },
    { t: "the Thistle Crags", x: 150, y: 925, size: 5 },
    { t: "The Barrow Downs", x: 1250, y: 1180, size: 6 },
    { t: "the Drowned Heart", x: 1200, y: 962, size: 6 },
    // forests
    { t: "The Eldwood", x: 520, y: 760, size: 7 },
    { t: "the Darkholt", x: 330, y: 655, size: 5 },
    { t: "the Rimeholt", x: 360, y: 545, size: 5 },
    { t: "Thistlewood", x: 300, y: 985, size: 5 },
    { t: "Brackenholt", x: 420, y: 1120, size: 5 },
    { t: "Oakshaw", x: 250, y: 1278, size: 5 },
    { t: "the King's Chase", x: 905, y: 805, size: 5 },
    { t: "Gallows Holt", x: 690, y: 900, size: 5 },
    { t: "Barrowholt", x: 1270, y: 1095, size: 5 },
    { t: "Hagwood", x: 1300, y: 672, size: 5 },
    { t: "Wightwood", x: 1352, y: 1036, size: 5 },
    { t: "the Alder Carr", x: 1040, y: 1276, size: 5 },
    { t: "the Ald Firs", x: 700, y: 282, size: 5 },
    { t: "Jarlswood", x: 1040, y: 436, size: 5 },
    // rivers
    { t: "The Aldwater", x: 690, y: 420, size: 6 },
    { t: "the Elder", x: 600, y: 630, size: 5 },
    { t: "the Marchbrook", x: 560, y: 860, size: 5 },
    { t: "the Thorn Water", x: 720, y: 1010, size: 5 },
    { t: "the Wend", x: 1090, y: 960, size: 5 },
    { t: "the Millrace", x: 602, y: 1280, size: 5 },
    { t: "Wolfrun", x: 120, y: 1070, size: 5 },
    { t: "the Isa", x: 330, y: 400, size: 5 },
    { t: "the Drake", x: 975, y: 225, size: 5 },
    { t: "Grave Water", x: 1210, y: 565, size: 5 },
    { t: "the Bellwater", x: 1345, y: 548, size: 5 },
    { t: "the Lantern", x: 1420, y: 780, size: 5 },
    { t: "the Drown", x: 1380, y: 1078, size: 5 },
    { t: "Cairn Water", x: 1112, y: 1250, size: 5 },
  ],

  pos: {
    gw1: [735, 1072],  // the Vale Road: the abandoned outpost, at the delta's edge
    gw2: [694, 1153],  // Thornbrook, on the Thorn Water
    gullwick: [668, 1242],  // Gullwick Sands, on the Kestrel Creek
    millrace: [595, 1205],
    foxmere: [560, 1240],
    gw3: [465, 1215],
    bramblewick: [378, 1172],
    gw4: [290, 1115],
    wolfrun: [215, 1046],
    thistlecrag: [190, 958],
    kingstones: [215, 865],
    ravenscar: [176, 776],
    blackbriar: [230, 705],
    cinderholt: [318, 672],
    gw5: [400, 630],  // the Warrens, under the Ravengate
    frostwake: [258, 505],
    skerryway: [250, 428],
    icefjord: [290, 372],
    whalebone: [212, 314],
    frostmere: [295, 262],
    runestead: [385, 228],
    wolfsound: [475, 190],
    glacierfoot: [564, 210],
    sealrocks: [652, 192],
    saltreach: [738, 155],
    bergwater: [835, 178],
    drakesfell: [925, 210],
    krakenfirth: [1012, 180],
    skaldhold: [1090, 238],
    jarlsfjord: [1110, 330],  // at the Hoarfirth's north mouth
    hl1: [1160, 520],  // the Grave Road, on the Hoarfirth's south shore
    saltgrave: [1238, 458],
    hl2: [1330, 500],
    bellmarsh: [1385, 575],
    stillmere: [1395, 665],
    lanternfen: [1375, 755],
    abbeymere: [1385, 848],
    hl3: [1360, 942],
    drownholm: [1320, 1030],
    barrowdowns: [1240, 1092],
    hl4: [1141, 1115],
    reedmaze: [1065, 1095],
    lichgate: [1060, 1010],
    deadweir: [1080, 925],
    hl5: [1010, 930],  // the Throne of Dust, on the Wend at the delta's fen edge
    ir1: [945, 880],  // the King's Road
    muster: [915, 948],
    ir2: [880, 1016],
    brinewick: [835, 990],  // the port at the Brine Creek's head
    ironmouth: [783, 955],  // where the Ald breaks into the delta
    gallowscross: [735, 995],
    ir3: [712, 945],  // Ironford, on the Thorn Water
    kestrel: [649, 977],  // the port at the Kestrel Creek's head
    ir4: [630, 890],
    coldwater: [658, 795],  // on the Elder
    crowstair: [690, 700],
    wardenmoor: [725, 605],
    blackcliff: [825, 618],  // the port at the Hoarfirth's head
    undercliff: [862, 700],
    ir5: [769, 702],  // the Citadel Gate, on the river island
  },
};
