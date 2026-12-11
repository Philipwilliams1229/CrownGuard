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
  [370, 100], [392, 106], [410, 96], [432, 98], [455, 92], [466, 115],
  [472, 140], [480, 160], [485, 176], [492, 152], [500, 130], [515, 92],
  [545, 84], [580, 76], [630, 80], [640, 104], [645, 125], [652, 150],
  [660, 172], [668, 148], [678, 125], [684, 102], [692, 82], [715, 82],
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
  [857, 1356], [884, 1392], [850, 1390], [832, 1400], [815, 1392], [795, 1402],
  [772, 1396], [752, 1404], [732, 1394], [712, 1400], [690, 1396], [672, 1388],
  [658, 1394], [679, 1359], [653, 1330], [676, 1300], [649, 1267], [651, 1245],
  [647, 1216], [658, 1185], [647, 1151], [667, 1119], [654, 1090], [672, 1063],
  [661, 1040], [669, 1022], [665, 1008], [662, 1004], [661, 1008], [663, 1022],
  [655, 1040], [664, 1061], [646, 1090], [657, 1117], [637, 1149], [646, 1185],
  [633, 1214], [637, 1245], [635, 1273], [660, 1300], [635, 1330], [661, 1361],
  [642, 1382], [628, 1390], [612, 1394], [598, 1378], [590, 1355],
  // the Greenwood's south coast: Gull Ness and Gull Bay, sandy bays west to Ealdness
  [575, 1338], [560, 1332], [540, 1345], [520, 1352], [504, 1376], [496, 1410],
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
const RIDGE = [[232, 580], [240, 580], [300, 582], [372, 582], [440, 578], [500, 574], [575, 565], [600, 548],
  [660, 524], [720, 512], [765, 508], [810, 512], [870, 524], [930, 548]];
// The Hoarfirth's mid-line, mouth to head; its first five points are the Rimewater | Hollowfen border.
const BAY = [[1195, 398], [1130, 445], [1065, 495], [1005, 540], [960, 575], [915, 598], [875, 610], [852, 615]];
// The Crownlands' borders: east (to the Hollowfen), south across the delta's head, west (the Eldwood's edge and
// the Marchbrook, to the Greenwood).
const EASTB = [[960, 575], [985, 615], [1000, 690], [995, 780], [985, 860], [990, 930], [960, 990], [915, 1040], [870, 1060], [835, 1050]];
const SBW = [[750, 1050], [700, 1035], [655, 1025]];
const WESTB = [[640, 1015], [622, 995], [605, 960], [590, 912], [592, 862], [574, 812], [582, 762], [586, 720], [578, 690], [586, 650], [578, 620]];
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
    blob(486, 70, 4, 1.5),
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
    // the Rimewater's mountains: the Hrafnfells, the Ice Crown, the Drakefells
    { pts: [[420, 330], [480, 360], [540, 400]], w: 22 },
    { pts: [[800, 310], [880, 325], [960, 345], [1020, 380]], w: 26 },
    { pts: [[905, 255], [955, 262]], w: 14 },
    // the Crownlands' crag line: the Crowscarp (Crowstair) and the Blackscar (Undercliff, Blackcliff)
    { pts: [[660, 735], [668, 700], [680, 668]], w: 9 },
    { pts: [[872, 668], [905, 655], [938, 640]], w: 9 },
    // the Thistle Crags (Thistlecrag) and the Barrow Downs (low), in the south of the fen
    { pts: [[150, 940], [160, 975]], w: 12 },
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
    { name: "The Millrace", w: 4, pts: [[560, 1080], [585, 1150], [600, 1230], [618, 1290], [642, 1322]] },
    { name: "Wolfrun", w: 4, pts: [[335, 1000], [272, 1030], [215, 1050], [150, 1056], [66, 1035]] },
    { name: "The Isa", w: 4, pts: [[390, 410], [340, 385], [290, 372], [250, 380], [212, 386]] },
    { name: "The Drake", w: 4, pts: [[985, 320], [962, 262], [945, 232], [925, 210], [915, 150], [920, 82]] },
    { name: "Grave Water", w: 4, pts: [[1118, 532], [1160, 520], [1205, 545], [1250, 575]] },
    { name: "The Bellwater", w: 4, pts: [[1270, 480], [1330, 500], [1365, 535], [1385, 575], [1430, 590], [1450, 585]] },
    { name: "The Lantern", w: 4, pts: [[1300, 718], [1340, 738], [1375, 755], [1420, 762], [1458, 780]] },
    { name: "The Drown", w: 4, pts: [[1256, 972], [1290, 1008], [1320, 1030], [1370, 1060], [1440, 1080]] },
    { name: "Cairn Water", w: 4, pts: [[1180, 1000], [1160, 1060], [1145, 1115], [1130, 1200], [1124, 1345]] },
    { name: "The Marchbrook", w: 4, pts: [[588, 722], [582, 762], [574, 812], [592, 862], [590, 912], [605, 960], [625, 1000], [650, 1030]], even: true },
    { name: "Creek side", w: 2, pts: [[640, 1272], [612, 1262], [590, 1270]], even: true },
    { name: "Creek side", w: 2, pts: [[878, 1262], [912, 1268], [935, 1290]], even: true },
    { name: "Creek side", w: 2, pts: [[650, 1185], [676, 1194], [696, 1188]], even: true },
    { name: "Creek side", w: 2, pts: [[856, 1140], [884, 1150], [905, 1160]], even: true },
    { name: "Creek side", w: 2, pts: [[848, 1232], [826, 1240], [802, 1252]], even: true },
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
    { x: 330, y: 630, rx: 70, ry: 28 },                                       // the Darkholt, under the Greyfells
    { x: 360, y: 520, rx: 80, ry: 26 },                                       // the Rimeholt, the snowline taiga
    { x: 300, y: 930, rx: 70, ry: 50 },                                       // Thistlewood
    { x: 420, y: 1080, rx: 50, ry: 34 },                                      // Brackenholt
    { x: 250, y: 1240, rx: 45, ry: 30 },                                      // Oakshaw
    { x: 905, y: 780, rx: 30, ry: 20 },                                       // the King's Chase
    { x: 690, y: 880, rx: 22, ry: 14 },                                       // Gallows Holt
    { x: 1270, y: 1060, rx: 55, ry: 30 },                                     // Barrowholt
    { x: 1300, y: 640, rx: 45, ry: 28 },                                      // Hagwood
    { x: 1330, y: 905, rx: 30, ry: 18 },                                      // Wightwood
    { x: 1040, y: 1240, rx: 40, ry: 30 },                                     // the Alder Carr
    { x: 700, y: 250, rx: 50, ry: 28 },                                       // the Ald Firs
    { x: 1040, y: 410, rx: 40, ry: 20 },                                      // Jarlswood
  ],

  places: [
    { name: "Kingshold", x: 769, y: 678, kind: "capital" },
    { name: "the College of the Ald", x: 788, y: 652, kind: "hall" },
    { name: "West Bridge", x: 722, y: 690, kind: "pass" },
    { name: "East Bridge", x: 816, y: 690, kind: "pass" },
    { name: "Kingsgate Gorge", x: 766, y: 500, kind: "pass" },
    { name: "Greyhelm Pass", x: 690, y: 515, kind: "pass" },
    { name: "Ealdwatch (ruined fort)", x: 612, y: 556, kind: "ruin" },
    { name: "Wealdstow Abbey", x: 940, y: 822, kind: "hall" },
    { name: "Thorn Bridge", x: 744, y: 918, kind: "pass" },
    { name: "the Vale Outpost", x: 756, y: 1092, kind: "ruin" },
    { name: "Gullwick Ferry", x: 650, y: 1232, kind: "pass" },
    { name: "Gullhaven", x: 520, y: 1330, kind: "port" },
    { name: "Beacon Holm light", x: 515, y: 1410, kind: "port" },
    { name: "Aldwin's Tower (ruin)", x: 470, y: 985, kind: "ruin" },
    { name: "The Ravengate", x: 336, y: 582, kind: "pass" },
    { name: "Glacier of the Ald", x: 545, y: 200, kind: "ruin" },
    { name: "Hrafnhaven", x: 286, y: 128, kind: "port" },
    { name: "Jarlshall", x: 1060, y: 300, kind: "hall" },
    { name: "the Old King's Cairn", x: 470, y: 420, kind: "ruin" },
    { name: "Dusthold (the necromancers')", x: 1048, y: 878, kind: "ruin" },
    { name: "the Drowned Abbey", x: 1432, y: 826, kind: "ruin" },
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
    { t: "the Kestrel Creek", x: 615, y: 1350, size: 5 },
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
    { t: "The Rimewall", x: 830, y: 490, size: 7 },
    { t: "The Greyfells", x: 450, y: 555, size: 7 },
    { t: "The Ice Crown", x: 920, y: 300, size: 7 },
    { t: "The Hrafnfells", x: 470, y: 330, size: 7 },
    { t: "the Drakefells", x: 930, y: 280, size: 5 },
    { t: "the Crowscarp", x: 640, y: 690, size: 5 },
    { t: "the Blackscar", x: 912, y: 628, size: 5 },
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
    { t: "Wightwood", x: 1330, y: 885, size: 5 },
    { t: "the Alder Carr", x: 1040, y: 1276, size: 5 },
    { t: "the Ald Firs", x: 700, y: 282, size: 5 },
    { t: "Jarlswood", x: 1040, y: 436, size: 5 },
    // rivers
    { t: "The Aldwater", x: 690, y: 420, size: 6 },
    { t: "the Elder", x: 600, y: 630, size: 5 },
    { t: "the Marchbrook", x: 560, y: 860, size: 5 },
    { t: "the Thorn Water", x: 720, y: 1010, size: 5 },
    { t: "the Wend", x: 1090, y: 960, size: 5 },
    { t: "the Millrace", x: 560, y: 1150, size: 5 },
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
    wolfrun: [215, 1050],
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
    glacierfoot: [564, 229],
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
    hl4: [1145, 1115],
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
    kestrel: [656, 985],  // the port at the Kestrel Creek's head
    ir4: [630, 890],
    coldwater: [658, 795],  // on the Elder
    crowstair: [690, 700],
    wardenmoor: [725, 605],
    blackcliff: [825, 618],  // the port at the Hoarfirth's head
    undercliff: [862, 700],
    ir5: [769, 702],  // the Citadel Gate, on the river island
  },
};
