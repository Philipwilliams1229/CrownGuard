// ============ World map rework, round 4, option V: S WITH A LONG SOUND BETWEEN SNOW AND MARSH (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 2" to "Round 4". Format: the header of ./kit.js. Began as layout-s.js.
//
// THE IDEA. S's south-west gulf is closed: the Greenwood and the Hollowfen touch again across the Aldwater's lower
// course and delta (meadow grading into fen, sister rivers and channels). The water moves east: the SKALD SOUND comes
// in from the Sunrise Sea between the Rimewater's southern end and the Hollowfen, runs west, pinches at the NARROWS OF
// ARD, then bends north-west into a wider inner basin, the KINGSWATER, which reaches into the Crownlands under
// Kingshold with one arm (the Blackwater) running north toward the Greywall. Snow shore steep with the Jarl's Fjord and
// the Drake Inlet opening into it; fen shore low with creeks and a sand bar.
//
// THE BORDERS
//   Greenwood | Rimewater    the Greyfells, crossed at the Ravengate
//   Greenwood | Crownlands   the Eldscarp and the Eldwood, down to the Aldwater above the delta
//   Greenwood | Hollowfen    the Aldwater's lower course and delta (the soft, watery border)
//   Crownlands | Rimewater   the Greywall, broken at the Kingsgate Gorge, ending on the Kingswater's shore
//   Crownlands | Hollowfen   the Sallow Marshes and the Sallow river (a second soft border)
//   Rimewater | Hollowfen    the Skald Sound (crossed at the Narrows of Ard)

const blob = (x, y, r, k = 0, sx = 1.2, sy = 0.8) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.7 + 0.6 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * sx), Math.round(y + Math.sin(a) * s * sy)];
});

const COAST = [
  // ---- the Raven Ness and the Bramble Bight (as S) ----
  [40, 48], [66, 62], [95, 98], [130, 130], [175, 158], [225, 180],
  [268, 226], [318, 266], [380, 292], [440, 300], [500, 290], [558, 268], [608, 238], [648, 200], [680, 150], [700, 110], [715, 74],
  [745, 60], [770, 66],
  // ---- the Rimewater's north coast (as S) ----
  [785, 80], [795, 115], [810, 150], [835, 158], [850, 130], [845, 95], [860, 80], [880, 78], [910, 80],
  [920, 84], [928, 110], [940, 106], [946, 82], [990, 72],
  [1028, 78], [1030, 120], [1045, 160], [1070, 190], [1100, 205], [1110, 195], [1085, 175], [1062, 145], [1058, 110], [1062, 80],
  [1110, 92], [1150, 128], [1195, 160], [1245, 188], [1295, 205], [1345, 228],
  // ---- the east coast (as S down to the Kraken Firth) ----
  [1340, 238], [1305, 232], [1275, 240], [1255, 262], [1238, 288], [1212, 306], [1216, 320], [1245, 300], [1268, 272],
  [1290, 256], [1320, 258], [1352, 272],
  [1385, 300], [1405, 330], [1380, 345], [1365, 360], [1392, 372], [1404, 390],
  [1368, 400], [1322, 414], [1284, 432], [1262, 456], [1262, 488], [1276, 512], [1306, 528], [1345, 550], [1380, 580], [1420, 600],
  [1460, 605], [1500, 616], [1512, 642], [1494, 662], [1460, 670],
  [1430, 672], [1390, 678], [1350, 686], [1310, 694], [1270, 702], [1235, 710], [1205, 722], [1212, 736], [1245, 728],
  [1285, 722], [1325, 716], [1365, 712], [1405, 710], [1440, 712], [1462, 725], [1450, 752], [1420, 776],
  // the Skaldness: the Rimewater's last cape, the Skald Sound's north gate
  [1432, 800], [1455, 828], [1462, 860], [1446, 886],
  // ---- the SKALD SOUND, in along its steep snow shore ----
  [1412, 896], [1386, 894],
  // the Jarl's Fjord: slanting in north-west off the sound, wide at the mouth
  [1362, 872], [1336, 848], [1306, 826], [1280, 810], [1258, 804], [1240, 814], [1248, 840], [1268, 864], [1288, 888], [1298, 904],
  [1268, 908], [1234, 910], [1200, 914], [1172, 920],
  // the Narrows of Ard
  [1150, 928], [1122, 922],
  // the Drake Inlet off the inner reach
  [1112, 916], [1106, 884], [1092, 858], [1070, 852], [1056, 876], [1046, 904],
  [1022, 900],
  // ---- the KINGSWATER: the inner basin; its north-east shore, then the Blackwater arm north toward the Greywall ----
  [996, 890], [970, 878], [952, 852], [944, 820], [936, 792], [924, 766], [906, 752], [886, 755], [874, 776], [870, 806], [866, 836],
  [848, 862], [818, 860], [792, 864], [776, 874],
  // the basin's head, under Kingshold
  [766, 892], [768, 918], [780, 942],
  // the south shore (the Crownlands), east to the narrows
  [796, 962], [814, 976], [834, 962], [848, 944], [864, 938], [880, 950], [892, 976], [915, 1000], [960, 1010], [1005, 1012], [1045, 1005], [1080, 996], [1115, 984], [1150, 970],
  // ---- out along the sound's low fen shore: creeks and flats ----
  [1185, 976], [1205, 992], [1222, 982], [1255, 982], [1290, 990], [1310, 1004], [1325, 990], [1355, 998], [1388, 1006], [1420, 1016],
  [1452, 1030],
  // ---- the Hollowfen's drowned coast: creeks, a lagoon mouth, a drowned bay, then the delta's lobes ----
  [1470, 1062], [1452, 1094], [1418, 1112], [1388, 1128], [1360, 1142], [1352, 1162], [1378, 1178], [1384, 1202], [1352, 1220],
  [1322, 1240], [1300, 1264], [1272, 1258], [1252, 1272], [1262, 1294], [1236, 1314], [1200, 1324], [1166, 1344], [1130, 1350],
  // the Mourn Water: a drowned bay
  [1112, 1326], [1094, 1302], [1068, 1292], [1046, 1306], [1036, 1336], [1020, 1368], [996, 1394], [966, 1410], [936, 1410],
  // Wight Creek: a drowned inlet
  [918, 1380], [904, 1348], [884, 1338], [866, 1356], [854, 1390], [838, 1418], [818, 1426], [792, 1414], [772, 1426], [746, 1408], [716, 1420], [690, 1398], [660, 1410], [630, 1392], [600, 1402], [570, 1384],
  // ---- the Greenwood's south coast: sandy, falling back north-west from the delta ----
  [540, 1366], [520, 1352], [504, 1326], [494, 1298], [476, 1272], [450, 1250], [424, 1232], [398, 1214], [374, 1198],
  // Gullwick Bay's head, then the Gull Ness running out south-west
  [346, 1194], [322, 1202], [306, 1228], [292, 1262], [276, 1292], [252, 1308], [228, 1298], [214, 1268], [206, 1230], [194, 1192],
  [176, 1156], [156, 1120], [138, 1078], [122, 1030], [110, 980],
  // the west coast north
  [100, 940], [95, 900], [92, 840], [98, 780], [90, 720],
  // Wolfrun Bay (as S)
  [120, 690], [170, 660], [215, 630], [260, 600], [300, 570], [330, 540], [345, 515], [338, 495], [315, 485], [280, 470],
  [240, 460], [200, 448], [160, 430], [125, 410], [100, 385],
  [80, 350], [72, 300], [60, 250], [48, 200], [36, 150], [28, 100], [26, 64],
];

// Greenwood | Rimewater: the Greyfells (as S).
const GF = [[745, -60], [745, 60], [738, 120], [722, 170], [700, 215], [705, 250], [690, 290], [725, 330], [770, 350], [810, 385], [880, 400]];
// Crownlands | Rimewater: the Greywall, ending on the Kingswater's north-east shore, then out to the inner reach.
const GREY = [[880, 400], [930, 440], [975, 490], [1005, 545], [985, 580], [945, 600], [935, 640], [955, 700], [975, 780],
  [995, 840], [1010, 870], [1040, 935]];
// Greenwood | Crownlands: the Eldscarp, down to the Aldwater above the delta.
const ELD = [[880, 400], [840, 420], [790, 465], [760, 520], [700, 545], [640, 525], [590, 545], [540, 595], [500, 635], [440, 652],
  [405, 682], [422, 716], [468, 740], [460, 800], [492, 858], [540, 902], [592, 948], [630, 1000], [660, 1045]];
// Crownlands | Hollowfen: the Sallow Marshes, from the Aldwater east to the inner reach.
const SALLOW = [[660, 1045], [700, 1090], [740, 1112], [780, 1098], [825, 1115], [870, 1102], [920, 1122], [960, 1108], [1005, 1125],
  [1050, 1118], [1082, 1100], [1098, 1060], [1100, 980]];
// Rimewater | Hollowfen: the Skald Sound's mid-line, the inner reach out to the sea.
const REACH = [[1040, 935], [1100, 952], [1150, 947], [1220, 948], [1300, 945], [1400, 950], [1580, 960]];
// Greenwood | Hollowfen: the Aldwater's lower course and delta (the river itself).
const ALDB = [[660, 1045], [636, 1090], [600, 1122], [588, 1165], [610, 1205], [590, 1250], [550, 1285], [540, 1330], [562, 1380], [552, 1490]];

export default {
  name: "V: S with a long sound between snow and marsh",
  note:
    "S with its south-west gulf closed and the water moved east. The Greenwood and the Hollowfen touch again across the " +
    "Aldwater's lower course and delta: meadow grading into fen between sister rivers and channels. The Skald Sound comes in " +
    "from the Sunrise Sea between the Rimewater's southern end (steep snow shore, the Jarl's Fjord and the Drake Inlet) and " +
    "the Hollowfen (low shore, creeks, a sand bar), runs west, pinches at the Narrows of Ard and opens into the Kingswater, " +
    "an inner basin under Kingshold with the Blackwater arm reaching north toward the Greywall. The Crownlands' coast boards " +
    "are on the Kingswater: Brinewick on its south shore, Kestrel Head at its western end looking down the whole sound, " +
    "Blackcliff on the Blackwater. The story: the Greenwood from the delta's meadows round the west to the Warrens, over the " +
    "Ravengate, down the fjord coast to the Jarl's Fjord, a short crossing at the Narrows of Ard, round the fen to the Throne " +
    "of Dust at its inner edge, then west along the Kingswater, round its head and Kingshold to the Citadel.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    // the Skald Isles, off the Skaldness
    blob(1474, 880, 10, 0.6, 1.3, 0.8), blob(1494, 910, 7, 1.4), blob(1462, 912, 5, 2.2),
    // the Seal Rocks in the Salt Reach
    blob(1332, 468, 7, 0.5), blob(1356, 494, 6, 1.7), blob(1316, 500, 5, 2.6),
    // a skerry off the Rime's north coast
    blob(882, 50, 6, 0.3, 1.5, 0.7),
    // the Ard Bar: a long sand bar along the sound's fen shore
    blob(1372, 978, 12, 0.4, 2.8, 0.35),
    // drowned islets off the fen coast
    blob(1418, 1160, 8, 0.7, 1.5, 0.7), blob(1300, 1300, 7, 1.9, 1.6, 0.6), blob(1110, 1380, 9, 2.4, 1.7, 0.6),
    // sand-islets off the delta
    blob(900, 1440, 7, 0.9, 1.8, 0.5), blob(700, 1424, 6, 2.0, 1.8, 0.5), blob(600, 1420, 7, 1.3, 2.2, 0.5),
  ],

  regions: {
    greenwood: [[-60, -60], ...GF, ...ELD.slice(1), ...ALDB.slice(1), [-60, 1490]],
    rime: [[745, -60], [1580, -60], ...REACH.slice().reverse(), ...GREY.slice(1, -1).reverse(), ...GF.slice(1, -1).reverse()],
    crown: [...ELD, ...SALLOW.slice(1), ...GREY.slice(1).reverse()],
    hollow: [...SALLOW, ...REACH.slice(1), [1580, 1490], [552, 1490], ...ALDB.slice(1, -1).reverse()],
  },

  ranges: [
    // the Greyfells
    { pts: [[740, 82], [736, 130], [718, 185]], w: 18 },
    { pts: [[695, 292], [728, 332], [775, 354], [815, 384], [868, 398]], w: 18 },
    // the Ice Crown
    { pts: [[880, 336], [930, 304], [985, 294], [1040, 312], [1090, 348], [1132, 352]], w: 26 },
    // the Frost Teeth
    { pts: [[1140, 195], [1185, 215], [1225, 232]], w: 22 },
    { pts: [[1290, 330], [1330, 345]], w: 16 },
    { pts: [[1420, 630], [1480, 640]], w: 16 },
    { pts: [[1262, 360], [1250, 392]], w: 16 }, { pts: [[1205, 442], [1212, 496], [1224, 520]], w: 26 },
    { pts: [[1248, 598], [1256, 640], [1250, 668]], w: 22 }, { pts: [[1300, 625], [1360, 640]], w: 18 },
    // the Ald Fells
    { pts: [[1070, 565], [1105, 548], [1150, 552]], w: 14 },
    // the Greywall, north range, to the Kingsgate Gorge
    { pts: [[886, 408], [930, 440], [975, 490], [1002, 540]], w: 30 },
    // the Greywall, south range: stepped west across the gorge, down to the Kingswater's shore
    { pts: [[942, 610], [935, 645], [955, 700], [975, 780], [992, 836], [1004, 862]], w: 28 },
    // the Drakefells
    { pts: [[1090, 662], [1120, 702], [1136, 760], [1150, 800]], w: 20 },
    // the Skaldspine: the steep snow shore of the sound, between the inlet and the Jarl's Fjord
    { pts: [[1046, 842], [1100, 834], [1150, 846], [1192, 862]], w: 16 },
    { pts: [[1318, 800], [1360, 818], [1395, 842]], w: 14 },
    // the Barrow Rise: the fen's one dry ground
    { pts: [[735, 1228], [770, 1236], [800, 1230]], w: 8 },
  ],

  rivers: [
    { name: "The Aldwater", w: 7, pts: [[1172, 362], [1185, 385], [1160, 420], [1118, 440], [1090, 478], [1060, 500], [1040, 535],
      [1010, 560], [985, 580], [950, 592], [915, 612], [880, 628], [845, 648], [815, 670], [805, 700], [795, 735], [760, 738],
      [731, 752], [723, 776], [737, 798], [770, 805], [740, 830], [710, 860], [692, 895], [680, 930], [668, 970], [650, 1008],
      [660, 1045], [636, 1090], [600, 1122], [588, 1165], [610, 1205], [590, 1250], [550, 1285], [540, 1330], [562, 1380]] },
    { name: "Kingshold's east arm", w: 6, pts: [[795, 735], [799, 770], [787, 795], [770, 805]], even: true },
    { name: "The Aldwater's east mouth", w: 5, pts: [[588, 1165], [630, 1205], [680, 1250], [730, 1280], [758, 1330], [770, 1410]] },
    { name: "The Aldwater's west mouth", w: 4, pts: [[550, 1285], [526, 1300], [500, 1310]] },
    { name: "The Drake", w: 4, pts: [[1212, 590], [1150, 620], [1090, 626], [1040, 612], [1005, 592], [988, 583]] },
    { name: "The Ice", w: 4, pts: [[965, 240], [955, 200], [948, 160], [936, 120], [934, 100]] },
    { name: "The Cold", w: 4, pts: [[595, 630], [625, 670], [662, 708], [690, 740], [723, 768]] },
    { name: "The Iron", w: 4, pts: [[790, 1092], [800, 1062], [805, 1035], [810, 1005], [812, 980]] },
    { name: "The Sallow", w: 4, pts: [[1125, 1110], [1100, 1125], [1065, 1140], [1030, 1150], [990, 1160], [950, 1152], [905, 1142],
      [860, 1138], [820, 1138], [785, 1140], [745, 1132], [705, 1118], [668, 1104], [636, 1092]] },
    { name: "The Thornbrook", w: 4, pts: [[430, 970], [438, 1020], [440, 1070], [440, 1110], [448, 1160], [462, 1210], [476, 1258], [490, 1288]] },
    { name: "The Millrace", w: 4, pts: [[230, 1010], [255, 1060], [280, 1112], [296, 1160], [312, 1214]] },
    { name: "The Wolfrun", w: 4, pts: [[370, 740], [335, 718], [300, 700], [278, 662], [262, 615], [258, 600]] },
    { name: "Grave Water", w: 4, pts: [[1200, 1080], [1180, 1040], [1165, 1000], [1156, 974]] },
    { name: "The Bellwater", w: 4, pts: [[1250, 1060], [1290, 1098], [1328, 1130], [1362, 1150]] },
    { name: "The Mourn", w: 4, pts: [[1180, 1110], [1210, 1160], [1238, 1215], [1262, 1262]] },
    { name: "The Lantern", w: 4, pts: [[1050, 1180], [1022, 1235], [1040, 1270], [1062, 1296]] },
  ],

  lakes: [
    { name: "Foxmere", x: 195, y: 1085, rx: 14, ry: 8 },
    { name: "Oakmere", x: 165, y: 980, rx: 16, ry: 9 },
    { name: "Bramble Tarn", x: 210, y: 890, rx: 12, ry: 8 },
    { name: "The Muster Tanks", x: 990, y: 1095, rx: 12, ry: 7 },
    { name: "Ford Mere", x: 705, y: 945, rx: 12, ry: 7 },
    { name: "Undercliff Tarn", x: 830, y: 795, rx: 12, ry: 7 },
    { name: "Frostmere", x: 1060, y: 255, rx: 16, ry: 9 },
    { name: "Bergwater", x: 1225, y: 575, rx: 16, ry: 9 },
    { name: "Saltgrave Pool", x: 1280, y: 1025, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1310, y: 1120, rx: 14, ry: 8 },
    { name: "Bell Pool", x: 1185, y: 1180, rx: 10, ry: 6 },
    { name: "The Stillmere", x: 1135, y: 1225, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1045, y: 1255, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 940, y: 1290, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 830, y: 1312, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 890, y: 1190, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1015, y: 1172, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 1115, y: 1145, rx: 10, ry: 6 },
  ],

  woods: [
    // the Eldwood down the Eldscarp
    { x: 830, y: 430, rx: 34, ry: 18 }, { x: 770, y: 480, rx: 34, ry: 24 }, { x: 720, y: 515, rx: 36, ry: 20 },
    { x: 650, y: 505, rx: 30, ry: 18 }, { x: 590, y: 530, rx: 30, ry: 22 }, { x: 540, y: 585, rx: 24, ry: 26 },
    { x: 475, y: 640, rx: 26, ry: 18 }, { x: 520, y: 880, rx: 26, ry: 18 },
    // the Greenwood's forests
    { x: 150, y: 260, rx: 70, ry: 60 }, { x: 330, y: 360, rx: 70, ry: 40 }, { x: 560, y: 330, rx: 40, ry: 26 },
    { x: 440, y: 520, rx: 50, ry: 40 }, { x: 330, y: 860, rx: 44, ry: 34 }, { x: 160, y: 740, rx: 34, ry: 24 },
    { x: 80, y: 140, rx: 30, ry: 40 }, { x: 330, y: 1040, rx: 40, ry: 28 },
    // the King's Chase
    { x: 880, y: 520, rx: 50, ry: 36 },
    // the Wightwood (dead) and the fen's alder carr
    { x: 870, y: 1250, rx: 34, ry: 20 }, { x: 1180, y: 1270, rx: 28, ry: 16 },
    // Rime taiga
    { x: 1080, y: 420, rx: 40, ry: 24 }, { x: 1170, y: 520, rx: 30, ry: 26 }, { x: 1110, y: 760, rx: 26, ry: 36 },
    { x: 960, y: 230, rx: 40, ry: 18 },
  ],

  places: [
    { name: "Kingshold", x: 760, y: 772, kind: "capital" },
    { name: "Kingsgate Gorge", x: 985, y: 580, kind: "pass" },
    { name: "The Ravengate", x: 706, y: 252, kind: "pass" },
    { name: "Glacier of the Ald", x: 1190, y: 350, kind: "ruin" },
    { name: "Jarlshall", x: 1214, y: 842, kind: "hall" },
    { name: "Kestrel Keep", x: 732, y: 862, kind: "fort" },
    { name: "Gullhaven", x: 405, y: 1200, kind: "port" },
    { name: "Ard Ferry", x: 1150, y: 948, kind: "pass" },
    { name: "Mourn Abbey", x: 1100, y: 1300, kind: "ruin" },
  ],

  labels: [
    { t: "THE RIMEWATER", x: 1150, y: 470, size: 11 },
    { t: "THE GREENWOOD", x: 290, y: 380, size: 12 },
    { t: "THE CROWNLANDS", x: 720, y: 600, size: 9 },
    { t: "THE HOLLOWFEN", x: 940, y: 1340, size: 11 },
    { t: "The Greyfells", x: 680, y: 320, size: 6 },
    { t: "The Ice Crown", x: 990, y: 330, size: 6 },
    { t: "The Frost Teeth", x: 1210, y: 160, size: 6 },
    { t: "The Greywall", x: 1010, y: 720, size: 6 },
    { t: "The Drakefells", x: 1150, y: 730, size: 5 },
    { t: "The Skaldspine", x: 1110, y: 815, size: 5 },
    { t: "The Eldscarp", x: 520, y: 690, size: 6 },
    { t: "The Sallow Marshes", x: 900, y: 1090, size: 6 },
    { t: "The Skald Sound", x: 1330, y: 935, size: 8 }, { t: "Narrows of Ard", x: 1222, y: 958, size: 5 },
    { t: "The Kingswater", x: 880, y: 930, size: 7 }, { t: "The Blackwater", x: 905, y: 800, size: 5 },
    { t: "The Aldwater Delta", x: 640, y: 1340, size: 6 }, { t: "Gullwick Bay", x: 370, y: 1260, size: 6 }, { t: "The Gull Ness", x: 250, y: 1330, size: 5 },
    { t: "The Bramble Bight", x: 440, y: 230, size: 8 }, { t: "The Raven Ness", x: 90, y: 100, size: 6 },
    { t: "The Kraken Ness", x: 1470, y: 595, size: 5 },
    { t: "Wolfrun Bay", x: 190, y: 545, size: 8 },
    { t: "The Whale Road", x: 1000, y: 40, size: 11 },
    { t: "The Sunrise Sea", x: 1460, y: 1200, size: 9 },
    { t: "The Western Ocean", x: 140, y: 1290, size: 10 },
    { t: "The Skald Isles", x: 1480, y: 935, size: 5 },
  ],

  pos: {
    gw1: [510, 1050],          // the Vale Road, in the meadows above the delta
    gw2: [440, 1110],          // Thornbrook, on its ford
    gullwick: [362, 1176],     // Gullwick Sands, at the head of Gullwick Bay
    millrace: [280, 1112],
    foxmere: [185, 1060],
    gw3: [145, 960],
    bramblewick: [190, 870],
    gw4: [250, 790],           // the Barrowfields
    wolfrun: [300, 700],
    thistlecrag: [350, 630],
    kingstones: [370, 545],
    ravenscar: [322, 465],     // the cliffs at the head of Wolfrun Bay
    blackbriar: [405, 420],
    cinderholt: [490, 375],
    gw5: [590, 330],           // the Warrens, under the Ravengate
    frostwake: [838, 175],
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
    skaldhold: [1228, 815],    // at the Jarl's Fjord's head
    jarlsfjord: [1160, 900],   // on the Narrows of Ard, the Jarl's ferry
    hl1: [1165, 1000],         // the Grave Road, across the narrows
    saltgrave: [1262, 1002],
    hl2: [1290, 1098],
    bellmarsh: [1210, 1160],
    stillmere: [1118, 1200],
    lanternfen: [1022, 1235],
    abbeymere: [925, 1265],
    hl3: [825, 1290],          // Wightwood
    drownholm: [730, 1280],    // on the delta's east mouth
    barrowdowns: [700, 1190],
    hl4: [785, 1140],          // the Cairnfields, on the Sallow
    reedmaze: [875, 1165],
    lichgate: [960, 1185],
    deadweir: [1030, 1150],
    hl5: [1100, 1125],         // the Throne of Dust, the fen's inner edge
    ir1: [1050, 1060],         // the King's Road
    muster: [985, 1070],
    ir2: [925, 1050],
    brinewick: [866, 972],     // the harbour on Brinewick Head, the Kingswater's south shore
    ironmouth: [805, 1035],
    gallowscross: [740, 990],
    ir3: [680, 930],           // Ironford, on the Aldwater
    kestrel: [752, 875],       // Kestrel Head, at the Kingswater's west end, looking down the whole sound
    ir4: [665, 815],
    coldwater: [662, 708],
    crowstair: [755, 660],
    wardenmoor: [850, 690],
    blackcliff: [900, 738],    // the cliffs at the Blackwater's head
    undercliff: [840, 815],
    ir5: [752, 772],           // the Citadel Gate
  },
};
