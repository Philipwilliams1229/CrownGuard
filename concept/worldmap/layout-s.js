// ============ World map rework, round 3, option S: SNOW DOWN ONE SIDE (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 2" and "Round 3". Format: the header of ./kit.js.
//
// THE IDEA. The snow country is not a cap across the top: the RIMEWATER is a high mountain coast down the whole
// EAST flank, a cordillera of several ranges (the Ice Crown arching off the Greyfells in the north, the broken
// Frost Teeth along the fjord coast, the Greywall on its inland side, the Drakefells and the Skaldspine in the
// south) with a high valley between them where the Aldwater rises at a glacier and breaks WEST through the
// Kingsgate Gorge into the CROWNLANDS, the central lowland in the mountains' lee. The GREENWOOD fills the west and
// north-west (the largest region, a ragged west coast with the deep Wolfrun Bay). The HOLLOWFEN is the low south,
// under the southern end of the mountains, where the Aldwater and its sisters spread into fen and a delta.
// The sea reaches the Crownlands from the south-west: the Westering Gulf narrows into the KINGSFIRTH, a long firth
// that runs east into the heart of the Crownlands (both its inner shores are theirs).
//
// THE BORDERS
//   Greenwood | Rimewater    the Greyfells (north coast to the Greywall), crossed at the Ravengate
//   Greenwood | Crownlands   the Eldscarp and its hanging wood, the Eldwood, from the Greyfells down to the firth's mouth
//   Crownlands | Rimewater   the Greywall, broken once at the Kingsgate Gorge (the Aldwater)
//   Crownlands | Hollowfen   the Sallow Marshes: the one SOFT blend, meadow turning to reed south of the firth
//   Rimewater | Hollowfen    the Skaldspine, the cordillera's last range, running out to sea as a spit and the Skald Isles
//   Greenwood | Hollowfen    the Westering Gulf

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
  // Skald Bay: an open wedge
  [1405, 792], [1350, 792], [1300, 788], [1268, 794], [1262, 808], [1292, 826], [1340, 846], [1388, 864],
  // the Jarl's Fjord: long, slanting in from the south-east under the Skaldspine
  [1400, 880], [1360, 882], [1320, 876], [1280, 866], [1245, 858], [1222, 856], [1214, 868], [1236, 880], [1270, 892],
  [1305, 908], [1340, 928], [1375, 950], [1410, 970],
  // the Skaldspine runs out to sea as a long spit
  [1440, 1000], [1452, 1032], [1432, 1046], [1396, 1022], [1352, 1006], [1312, 1016],
  // ---- the Hollowfen: a drowned coast narrowing south into the Aldwater's long delta foreland ----
  [1296, 1044], [1262, 1068], [1290, 1098], [1276, 1112], [1282, 1140], [1256, 1160], [1264, 1190], [1232, 1210],
  [1200, 1240], [1165, 1260], [1130, 1272], [1095, 1292], [1062, 1312], [1032, 1340], [1004, 1368], [980, 1392],
  // the foreland's tip: delta lobes
  [958, 1410], [936, 1424], [915, 1410], [896, 1422], [878, 1402], [856, 1386],
  // its west side, then the lagoon coast falling back north-west (open sea in the south-west)
  [830, 1362], [800, 1336], [768, 1312], [730, 1298], [690, 1274], [650, 1254], [610, 1240], [570, 1244], [530, 1228],
  [490, 1206], [450, 1194], [410, 1182], [378, 1164],
  // the fen's shore of the Westering Gulf, north-east to the firth's mouth
  [396, 1146], [420, 1120], [438, 1086], [455, 1046], [470, 1010], [480, 985],
  // ---- the Kingsfirth: wide at the mouth; in along its south shore to the head, out along the north ----
  [520, 975], [560, 980], [600, 968], [640, 962], [680, 945], [715, 925], [748, 910], [778, 898], [796, 890], [804, 880], [795, 870],
  [770, 866], [745, 866], [715, 868], [685, 860], [655, 866], [630, 858],
  // the Blackwater: the firth's side arm, north into the Crownlands
  [618, 830], [612, 800], [604, 775], [590, 762], [575, 765], [568, 785], [562, 815], [555, 845],
  [530, 848], [500, 835], [470, 830],
  // ---- the Greenwood's gulf shore: sandy bays down to the south-west cape ----
  [440, 848], [410, 880], [370, 920], [330, 952], [290, 980], [250, 1010], [210, 1040], [170, 1052], [135, 1030], [112, 995],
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
// Crownlands | Rimewater: the Greywall in two offset ranges with the Kingsgate Gorge (985,580) between, then Rimewater |
// Hollowfen: the Skaldspine.
const GREY = [[880, 400], [930, 440], [975, 490], [1005, 545], [985, 580], [945, 600], [935, 640], [955, 700], [975, 780],
  [1000, 850], [1060, 890], [1100, 905], [1160, 945], [1230, 935], [1290, 958], [1340, 985], [1395, 990], [1440, 1010], [1580, 1010]];
// Greenwood | Crownlands: the Eldscarp, uneven: the Eldwood pushes a wooded tongue east under the Greyfells, the Crown's
// downs push a shoulder west toward Wolfrun Bay.
const ELD = [[880, 400], [840, 420], [790, 465], [760, 520], [700, 545], [640, 525], [590, 545], [540, 595], [500, 635], [440, 652],
  [405, 682], [422, 716], [468, 740], [460, 800], [464, 850], [470, 920]];
// Crownlands | Hollowfen: the Sallow Marshes, a soft border south of the firth.
const SALLOW = [[470, 920], [488, 975], [512, 1040], [550, 1030], [580, 1062], [620, 1040], [660, 1068], [700, 1036], [740, 1060],
  [790, 1018], [830, 1040], [870, 1000], [920, 1020], [970, 978], [1000, 990], [1020, 945], [1060, 890]];
// Greenwood | Hollowfen: the Westering Gulf's mid-line, firth mouth to open sea.
const GULF = [[470, 920], [400, 1000], [300, 1100], [200, 1250], [100, 1490]];

export default {
  name: "S: snow down one side",
  note:
    "The Rimewater is a high mountain coast down the whole east flank: the Ice Crown arching off the Greyfells, the " +
    "broken Frost Teeth along the fjords, the Greywall inland, the Drakefells and the Skaldspine running out to sea in the " +
    "south. The Aldwater rises at a glacier in the high valley between them and breaks west through the Kingsgate Gorge " +
    "into the Crownlands, the central lowland in the mountains' lee, bends round the Citadel's country and runs south " +
    "into the Hollowfen's fen and delta. The Greenwood is the big west with the deep Wolfrun Bay; the Westering Gulf " +
    "parts it from the fen and narrows into the Kingsfirth, the Crownlands' own firth. The story: the Greenwood from the " +
    "Eldscarp round the west to the Warrens, over the Ravengate, down the fjord coast to the Jarl's Fjord, over the " +
    "Skaldspine and west through the fen to the Throne of Dust by the gulf, then round the Kingsfirth's head to the Citadel.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    // the Skald Isles, where the Skaldspine runs out to sea
    blob(1478, 1064, 11, 0.6, 1.3, 0.8), blob(1500, 1100, 8, 1.4), blob(1462, 1112, 6, 2.2),
    // the Seal Rocks in the Salt Reach
    blob(1332, 468, 7, 0.5), blob(1356, 494, 6, 1.7), blob(1316, 500, 5, 2.6),
    // two skerries off the Rime's north coast and one off the fjord coast
    blob(882, 50, 6, 0.3, 1.5, 0.7),
    // sand-islets off the delta
    blob(1018, 1392, 7, 0.9, 1.8, 0.5), blob(836, 1402, 6, 2.0, 1.8, 0.5), blob(604, 1268, 7, 1.3, 2.2, 0.5),
    // the Isle of Gulls in the Westering Gulf
    blob(282, 1112, 13, 1.1, 1.4, 0.8),
  ],

  regions: {
    greenwood: [[-60, -60], ...GF, ...ELD.slice(1), ...GULF.slice(1), [-60, 1490]],
    rime: [[745, -60], [1580, -60], [1580, 1010], ...GREY.slice(0, -1).reverse(), ...GF.slice(1, -1).reverse()],
    crown: [...ELD, ...SALLOW.slice(1), ...GREY.slice(1, 10).reverse()],
    hollow: [...SALLOW, ...GREY.slice(11), [1580, 1490], ...GULF.slice(1).reverse()],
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
    // the Greywall, south range: stepped west of the north range across the gorge
    { pts: [[942, 610], [935, 645], [955, 700], [975, 780], [1000, 850], [1060, 890], [1100, 905]], w: 28 },
    // the Drakefells: the high valley's southern spine
    { pts: [[1090, 662], [1120, 702], [1136, 760], [1160, 822]], w: 20 },
    // the Skaldspine: the last range, out to sea as a spit
    { pts: [[1160, 945], [1230, 935], [1290, 958], [1340, 984], [1396, 990], [1430, 1024]], w: 22 },
    // the Barrow Rise: the fen's one dry ground
    { pts: [[800, 1290], [840, 1300], [880, 1296]], w: 8 },
  ],

  rivers: [
    { name: "The Aldwater", w: 7, pts: [[1172, 362], [1185, 385], [1160, 420], [1118, 440], [1090, 478], [1060, 500], [1040, 535],
      [1010, 560], [985, 580], [950, 595], [915, 625], [880, 660], [840, 690], [800, 705], [770, 735], [735, 738], [706, 752],
      [698, 776], [712, 798], [745, 805], [790, 815], [840, 840], [877, 860], [882, 950], [890, 1020], [895, 1100], [900, 1180],
      [905, 1260], [918, 1330], [930, 1380], [938, 1418]] },
    { name: "Kingshold's east arm", w: 6, pts: [[770, 735], [774, 770], [762, 795], [745, 805]], even: true },
    { name: "The Aldwater's west mouth", w: 5, pts: [[905, 1260], [888, 1320], [868, 1372], [858, 1390]] },
    { name: "The Drake", w: 4, pts: [[1212, 590], [1150, 620], [1090, 626], [1040, 612], [1005, 592], [988, 583]] },
    { name: "The Ice", w: 4, pts: [[965, 240], [955, 200], [948, 160], [936, 120], [934, 100]] },
    { name: "The Iron", w: 4, pts: [[830, 995], [800, 955], [794, 920], [797, 892]] },
    { name: "The Thornbrook", w: 4, pts: [[400, 760], [380, 800], [370, 835], [372, 880], [385, 915]] },
    { name: "The Millrace", w: 4, pts: [[225, 840], [245, 870], [255, 900], [262, 945], [272, 985]] },
    { name: "The Wolfrun", w: 4, pts: [[370, 740], [335, 718], [300, 700], [278, 662], [262, 615], [258, 600]] },
    { name: "Grave Water", w: 4, pts: [[1150, 945], [1170, 990], [1210, 1010], [1260, 1025], [1300, 1036]] },
    { name: "The Bellwater", w: 4, pts: [[1110, 1080], [1150, 1130], [1195, 1160], [1220, 1200], [1236, 1222]] },
    { name: "The Mourn", w: 4, pts: [[1080, 1170], [1125, 1205], [1142, 1240], [1150, 1264]] },
    { name: "The Lantern", w: 4, pts: [[1000, 1050], [990, 1100], [985, 1140], [960, 1180], [930, 1200], [902, 1210]] },
    { name: "Cairn Water", w: 4, pts: [[800, 1150], [760, 1220], [740, 1262], [730, 1298]] },
    { name: "The Sallow", w: 4, pts: [[650, 1210], [600, 1175], [565, 1150], [530, 1110], [505, 1080], [470, 1075], [440, 1085]] },
  ],

  lakes: [
    { name: "Foxmere", x: 210, y: 920, rx: 14, ry: 8 },
    { name: "Oakmere", x: 165, y: 858, rx: 16, ry: 9 },
    { name: "Bramble Tarn", x: 205, y: 795, rx: 12, ry: 8 },
    { name: "The Muster Tanks", x: 600, y: 1018, rx: 12, ry: 7 },
    { name: "Ford Mere", x: 898, y: 852, rx: 12, ry: 7 },
    { name: "Undercliff Tarn", x: 690, y: 832, rx: 12, ry: 7 },
    { name: "Frostmere", x: 1060, y: 255, rx: 16, ry: 9 },
    { name: "Bergwater", x: 1225, y: 575, rx: 16, ry: 9 },
    { name: "Saltgrave Pool", x: 1228, y: 1088, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1175, y: 1180, rx: 14, ry: 8 },
    { name: "Bell Pool", x: 1105, y: 1225, rx: 10, ry: 6 },
    { name: "The Stillmere", x: 1050, y: 1128, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1005, y: 1135, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1020, y: 1230, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 995, y: 1292, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 675, y: 1192, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 575, y: 1130, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 520, y: 1100, rx: 10, ry: 6 },
  ],

  woods: [
    // the Eldwood: the hanging wood down the Eldscarp, and its tongue pushed east under the Greyfells
    { x: 830, y: 430, rx: 34, ry: 18 }, { x: 770, y: 480, rx: 34, ry: 24 }, { x: 720, y: 515, rx: 36, ry: 20 },
    { x: 650, y: 505, rx: 30, ry: 18 }, { x: 590, y: 530, rx: 30, ry: 22 }, { x: 540, y: 585, rx: 24, ry: 26 },
    { x: 475, y: 640, rx: 26, ry: 18 },
    // the Greenwood's forests
    { x: 150, y: 260, rx: 70, ry: 60 }, { x: 330, y: 360, rx: 70, ry: 40 }, { x: 560, y: 330, rx: 40, ry: 26 },
    { x: 440, y: 520, rx: 50, ry: 40 }, { x: 330, y: 790, rx: 40, ry: 30 }, { x: 160, y: 740, rx: 34, ry: 24 },
    { x: 80, y: 140, rx: 30, ry: 40 },
    // the King's Chase
    { x: 880, y: 520, rx: 50, ry: 36 },
    // the Wightwood (dead) and the fen's alder carr
    { x: 940, y: 1250, rx: 40, ry: 26 }, { x: 760, y: 1120, rx: 30, ry: 20 },
    // Rime taiga in the high valley and the fjord heads
    { x: 1080, y: 420, rx: 40, ry: 24 }, { x: 1170, y: 520, rx: 30, ry: 26 }, { x: 1110, y: 760, rx: 26, ry: 40 },
    { x: 960, y: 230, rx: 40, ry: 18 },
  ],

  places: [
    { name: "Kingshold", x: 738, y: 772, kind: "capital" },
    { name: "Kingsgate Gorge", x: 985, y: 580, kind: "pass" },
    { name: "The Ravengate", x: 706, y: 252, kind: "pass" },
    { name: "Glacier of the Ald", x: 1190, y: 350, kind: "ruin" },
    { name: "Jarlshall", x: 1186, y: 858, kind: "hall" },
    { name: "Kestrel Keep", x: 812, y: 848, kind: "fort" },
    { name: "Gullhaven", x: 345, y: 935, kind: "port" },
    { name: "Saltmouth", x: 1290, y: 1120, kind: "port" },
    { name: "Mourn Abbey", x: 1060, y: 1260, kind: "ruin" },
  ],

  labels: [
    { t: "THE RIMEWATER", x: 1150, y: 470, size: 11 },
    { t: "THE GREENWOOD", x: 290, y: 380, size: 12 },
    { t: "THE CROWNLANDS", x: 720, y: 620, size: 9 },
    { t: "THE HOLLOWFEN", x: 820, y: 1110, size: 11 },
    { t: "The Greyfells", x: 680, y: 320, size: 6 },
    { t: "The Ice Crown", x: 990, y: 330, size: 6 },
    { t: "The Frost Teeth", x: 1210, y: 160, size: 6 },
    { t: "The Greywall", x: 1010, y: 720, size: 6 },
    { t: "The Drakefells", x: 1150, y: 730, size: 5 },
    { t: "The Skaldspine", x: 1300, y: 990, size: 6 },
    { t: "The Eldscarp", x: 520, y: 690, size: 6 },
    { t: "The Sallow Marshes", x: 740, y: 1030, size: 6 },
    { t: "The Kingsfirth", x: 640, y: 918, size: 7 }, { t: "The Blackwater", x: 588, y: 740, size: 5 }, { t: "The Bramble Bight", x: 440, y: 230, size: 8 }, { t: "The Raven Ness", x: 90, y: 100, size: 6 }, { t: "The Kraken Ness", x: 1470, y: 595, size: 5 },
    { t: "The Westering Gulf", x: 270, y: 1060, size: 8 },
    { t: "Wolfrun Bay", x: 190, y: 545, size: 8 },
    { t: "The Whale Road", x: 1000, y: 40, size: 11 },
    { t: "The Sunrise Sea", x: 1460, y: 560, size: 9 },
    { t: "The Western Ocean", x: 120, y: 1250, size: 10 },
    { t: "The Skald Isles", x: 1480, y: 1135, size: 5 },
  ],

  pos: {
    gw1: [430, 780],           // the Vale Road, under the Eldscarp
    gw2: [370, 835],           // Thornbrook, on its ford
    gullwick: [320, 930],      // Gullwick Sands, on the gulf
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
    frostwake: [838, 175],     // at the Frost Fjord's head, over the pass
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
    skaldhold: [1250, 785],
    jarlsfjord: [1200, 880],   // at the Jarl's Fjord's head, under the Skaldspine
    hl1: [1170, 990],          // the Grave Road, down from the Skaldspine
    saltgrave: [1240, 1068],
    hl2: [1195, 1160],
    bellmarsh: [1125, 1205],
    stillmere: [1060, 1150],
    lanternfen: [985, 1140],
    abbeymere: [1000, 1215],
    hl3: [965, 1290],          // Wightwood, the drowned keep-town in the dead wood
    drownholm: [905, 1260],
    barrowdowns: [830, 1270],
    hl4: [760, 1220],
    reedmaze: [690, 1170],
    lichgate: [630, 1120],
    deadweir: [565, 1150],
    hl5: [505, 1080],          // the Throne of Dust, by the gulf at the firth's mouth
    ir1: [530, 1010],          // the King's Road
    muster: [580, 1005],
    ir2: [650, 1005],
    brinewick: [695, 955],     // the firth's south harbour
    ironmouth: [800, 955],
    gallowscross: [850, 955],
    ir3: [877, 860],           // Ironford, on the Aldwater
    kestrel: [795, 858],       // Kestrel Head, the sea-keep over the firth's head
    ir4: [820, 785],
    coldwater: [800, 705],
    crowstair: [710, 670],
    wardenmoor: [620, 700],
    blackcliff: [625, 790],    // the cliffs on the firth's north shore
    undercliff: [672, 808],
    ir5: [725, 770],           // the Citadel Gate
  },
};
