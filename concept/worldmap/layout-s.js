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
  // ---- the Greenwood's north coast, west to east: the Raven Ness, then one long smooth beach round the Bramble Bight ----
  [58, 150], [80, 162], [104, 176], [140, 160], [190, 140], [240, 150], [285, 175], [330, 210], [380, 232], [430, 240],
  [480, 228], [520, 205], [560, 170], [600, 140], [640, 118], [680, 96], [715, 74],
  // the Greyfells' headland
  [745, 60], [770, 66],
  // ---- the Rimewater's north coast: shattered ----
  // the Frost Fjord: short and narrow, its head under the Ravengate
  [785, 80], [790, 120], [800, 155], [812, 172], [824, 160], [826, 118], [836, 82],
  // the skerry coast
  [870, 74], [895, 88], [910, 80],
  // the Ice-Fjord's inlet (the river's mouth)
  [920, 84], [928, 110], [940, 106], [946, 82],
  [990, 72],
  // the Whale Fjord
  [1028, 78], [1028, 125], [1036, 165], [1050, 182], [1062, 168], [1056, 120], [1062, 80],
  // the Ice Crown's glacier coast: one smooth run of ice cliffs sweeping south-east to the north-east cape
  [1110, 74], [1160, 90], [1205, 116], [1250, 146], [1300, 172], [1345, 200], [1360, 228],
  // ---- the east coast, south: every fjord its own ----
  // Wolf Sound: long, narrow and winding
  [1340, 238], [1305, 232], [1275, 240], [1255, 262], [1238, 288], [1212, 306], [1216, 320], [1245, 300], [1268, 272],
  [1290, 256], [1320, 258], [1352, 272],
  // the Seal Ness
  [1385, 300], [1410, 340], [1404, 382],
  // the Salt Reach: one broad open bay, the Seal Rocks in it
  [1368, 400], [1322, 414], [1284, 432], [1262, 456], [1262, 488], [1276, 512], [1306, 528], [1345, 550], [1380, 580], [1420, 605],
  // the Kraken Ness, then the Kraken Firth: deep, narrow, its head bending south
  [1432, 625], [1456, 662], [1450, 700], [1440, 720], [1400, 722], [1360, 716], [1320, 708], [1280, 704], [1250, 708],
  [1225, 716], [1205, 725], [1212, 738], [1240, 734], [1272, 730], [1310, 738], [1352, 748], [1395, 756], [1438, 766],
  // Skald Bay: an open wedge of a bay, not a finger
  [1405, 792], [1350, 792], [1300, 788], [1268, 794], [1262, 808], [1292, 826], [1340, 846], [1388, 864],
  // the Jarl's Fjord: long and narrow, slanting in west-north-west under the Skaldspine
  [1400, 890], [1370, 895], [1330, 890], [1290, 880], [1250, 866], [1222, 856], [1214, 868], [1238, 880], [1275, 895],
  [1318, 910], [1360, 925], [1395, 940],
  // the Skaldspine runs out to sea as a long spit
  [1420, 965], [1440, 1000], [1452, 1032], [1432, 1046], [1396, 1022], [1352, 1006], [1312, 1016],
  // ---- the Hollowfen's drowned coast: low, ragged, lagoons; uneven spacing ----
  [1296, 1044], [1262, 1068], [1290, 1098], [1276, 1112], [1282, 1140], [1256, 1160], [1264, 1190], [1232, 1210],
  // the Mourn Water: a drowned bay at the Mourn's mouth
  [1216, 1246], [1192, 1262], [1172, 1292], [1150, 1300], [1135, 1280], [1110, 1272], [1090, 1286], [1100, 1310],
  [1080, 1330], [1050, 1350], [1020, 1340],
  // the Aldwater's delta: lobes pushed out into the sea
  [998, 1366], [985, 1395], [960, 1380], [945, 1405], [920, 1388], [902, 1410], [882, 1392], [862, 1412], [842, 1385],
  [820, 1392], [800, 1365],
  // the lagoon coast west, behind its bars, and the Drowned Bight
  [770, 1345], [735, 1360], [700, 1335], [670, 1345], [645, 1328], [632, 1292], [604, 1266], [574, 1274], [556, 1300],
  [520, 1296], [488, 1282], [470, 1262], [440, 1252], [400, 1236], [372, 1232], [350, 1212], [364, 1192], [342, 1172], [372, 1162],
  // the fen's shore of the Westering Gulf, north-east to the firth's mouth
  [396, 1146], [420, 1120], [438, 1086], [455, 1046], [470, 1010], [480, 985],
  // ---- the Kingsfirth: in along its south shore, out along its north (the Crownlands' cliffs and harbours) ----
  [520, 975], [560, 980], [600, 968], [640, 962], [680, 945], [715, 925], [745, 905], [765, 890], [778, 878], [770, 866],
  [745, 866], [715, 870], [685, 860], [655, 866], [625, 855], [590, 862], [555, 852], [520, 862], [485, 858],
  // ---- the Greenwood's gulf shore: sandy bays down to the south-west cape ----
  [450, 870], [410, 895], [370, 925], [330, 952], [290, 980], [250, 1010], [210, 1040], [170, 1052], [135, 1030], [112, 995],
  // the west coast north: one long sweep of beach
  [100, 950], [95, 900], [92, 840], [98, 780], [90, 720],
  // Wolfrun Bay: deep, the big gesture of the west; cliffs at Ravenscar on its north side
  [120, 690], [170, 660], [215, 630], [260, 600], [300, 570], [330, 540], [345, 515], [338, 495], [315, 485], [280, 470],
  [240, 460], [200, 448], [160, 430], [125, 410], [100, 385],
  // the north-west cliffs and the Raven Ness, reaching north-west
  [80, 350], [92, 310], [70, 270], [56, 232], [44, 196], [40, 165],
];

// Greenwood | Rimewater: the Greyfells, north coast to the Greywall (the Ravengate the gap at 705,250).
const GF = [[745, -60], [745, 60], [738, 120], [722, 170], [700, 215], [705, 250], [690, 290], [725, 330], [770, 350], [810, 385], [880, 400]];
// Crownlands | Rimewater: the Greywall (broken at the Kingsgate Gorge, 1000,605), then Rimewater | Hollowfen: the Skaldspine.
const GREY = [[880, 400], [935, 450], [980, 500], [998, 560], [1000, 605], [1018, 650], [1046, 700], [1052, 760], [1060, 870],
  [1100, 905], [1160, 945], [1230, 935], [1290, 958], [1340, 985], [1395, 990], [1440, 1010], [1580, 1010]];
// Greenwood | Crownlands: the Eldscarp, from the Greyfells' foot down to the firth's mouth.
const ELD = [[880, 400], [840, 412], [760, 440], [680, 472], [600, 512], [540, 572], [500, 642], [470, 720], [455, 800], [468, 866], [470, 920]];
// Crownlands | Hollowfen: the Sallow Marshes, a soft border south of the firth.
const SALLOW = [[470, 920], [488, 975], [512, 1040], [550, 1030], [580, 1062], [620, 1040], [660, 1068], [700, 1036], [740, 1060],
  [790, 1018], [830, 1040], [870, 1000], [920, 1020], [970, 978], [1000, 990], [1020, 945], [1060, 870]];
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
    blob(1006, 1398, 9, 0.9, 1.8, 0.5), blob(850, 1404, 7, 2.0, 1.8, 0.5),
    // the Isle of Gulls in the Westering Gulf
    blob(282, 1112, 13, 1.1, 1.4, 0.8),
  ],

  regions: {
    greenwood: [[-60, -60], ...GF, ...ELD.slice(1), ...GULF.slice(1), [-60, 1490]],
    rime: [[745, -60], [1580, -60], [1580, 1010], ...GREY.slice(0, -1).reverse(), ...GF.slice(1, -1).reverse()],
    crown: [...ELD, ...SALLOW.slice(1), ...GREY.slice(1, 8).reverse()],
    hollow: [...SALLOW, ...GREY.slice(9), [1580, 1490], ...GULF.slice(1).reverse()],
  },

  ranges: [
    // the Greyfells: north half, then (past the Ravengate) the south half bending east to meet the Greywall
    { pts: [[740, 82], [736, 130], [718, 185]], w: 18 },
    { pts: [[695, 292], [728, 332], [775, 354], [815, 384], [868, 398]], w: 18 },
    // the Ice Crown: arching off the Greyfells across the north, to the Aldwater's glacier
    { pts: [[880, 336], [930, 304], [985, 294], [1040, 312], [1090, 348], [1132, 352]], w: 26 },
    // the Frost Teeth: broken by every fjord
    { pts: [[1100, 112], [1160, 150], [1215, 198], [1262, 236]], w: 24 },
    { pts: [[1292, 332], [1338, 348], [1380, 352]], w: 18 },
    { pts: [[1380, 652], [1420, 680]], w: 16 },
    // the Frost Teeth's main crest: the cordillera's spine between the high valley and the fjords (passes at the Seal
    // Rocks, the Salt Reach and the Drake's head)
    { pts: [[1262, 360], [1250, 392]], w: 16 }, { pts: [[1205, 442], [1212, 496], [1224, 520]], w: 26 },
    { pts: [[1248, 598], [1256, 640], [1250, 668]], w: 22 }, { pts: [[1300, 625], [1360, 640]], w: 18 },
    // the Aldwater's valley walls under the glacier
    { pts: [[1050, 400], [1095, 430], [1120, 470]], w: 16 },
    { pts: [[1060, 560], [1100, 540], [1150, 548]], w: 14 },
    // the Greywall: the cordillera's inland wall, broken at the Kingsgate Gorge
    { pts: [[886, 408], [935, 450], [980, 500], [996, 566]], w: 30 },
    { pts: [[1018, 648], [1046, 700], [1052, 760], [1050, 820], [1060, 870], [1100, 905]], w: 28 },
    // the Drakefells: the high valley's southern spine
    { pts: [[1090, 662], [1120, 702], [1136, 760], [1160, 822]], w: 20 },
    // the Skaldspine: the last range, out to sea as a spit
    { pts: [[1160, 945], [1230, 935], [1290, 958], [1340, 984], [1396, 990], [1430, 1024]], w: 22 },
    // the Barrow Rise: the fen's one dry ground
    { pts: [[800, 1290], [840, 1300], [880, 1296]], w: 8 },
  ],

  rivers: [
    { name: "The Aldwater", w: 7, pts: [[1172, 362], [1185, 385], [1150, 430], [1100, 490], [1050, 550], [1015, 590], [1000, 605],
      [960, 630], [920, 680], [890, 750], [878, 815], [876, 880], [882, 950], [890, 1020], [895, 1100], [900, 1180], [905, 1260],
      [915, 1322], [936, 1386]] },
    { name: "The Aldwater's west mouth", w: 5, pts: [[905, 1260], [888, 1320], [862, 1378]] },
    { name: "The Drake", w: 4, pts: [[1212, 590], [1150, 620], [1090, 626], [1040, 612], [1010, 600]] },
    { name: "The Ice", w: 4, pts: [[965, 240], [955, 200], [948, 160], [936, 120], [934, 100]] },
    { name: "The Coldwater", w: 4, pts: [[680, 610], [700, 650], [718, 680], [735, 705], [790, 730], [850, 738], [890, 750]] },
    { name: "The Iron", w: 4, pts: [[820, 990], [795, 950], [780, 915], [774, 886]] },
    { name: "The Thornbrook", w: 4, pts: [[400, 760], [380, 800], [370, 835], [372, 880], [385, 915]] },
    { name: "The Millrace", w: 4, pts: [[225, 840], [245, 870], [255, 900], [262, 945], [272, 985]] },
    { name: "The Wolfrun", w: 4, pts: [[370, 740], [335, 718], [300, 700], [278, 662], [262, 615], [258, 600]] },
    { name: "Grave Water", w: 4, pts: [[1150, 945], [1170, 990], [1210, 1010], [1260, 1025], [1300, 1036]] },
    { name: "The Bellwater", w: 4, pts: [[1110, 1080], [1150, 1130], [1195, 1160], [1220, 1200], [1236, 1222]] },
    { name: "The Mourn", w: 4, pts: [[1080, 1170], [1125, 1205], [1150, 1250], [1172, 1290]] },
    { name: "The Lantern", w: 4, pts: [[1000, 1050], [990, 1100], [985, 1140], [960, 1180], [930, 1200], [902, 1210]] },
    { name: "Cairn Water", w: 4, pts: [[800, 1150], [760, 1220], [730, 1290], [720, 1344]] },
    { name: "The Sallow", w: 4, pts: [[650, 1210], [600, 1175], [565, 1150], [530, 1110], [505, 1080], [470, 1075], [440, 1085]] },
  ],

  lakes: [
    { name: "Foxmere", x: 210, y: 920, rx: 14, ry: 8 },
    { name: "Oakmere", x: 165, y: 858, rx: 16, ry: 9 },
    { name: "Bramble Tarn", x: 205, y: 795, rx: 12, ry: 8 },
    { name: "The Muster Tanks", x: 600, y: 1018, rx: 12, ry: 7 },
    { name: "Ford Mere", x: 898, y: 852, rx: 12, ry: 7 },
    { name: "Undercliff Tarn", x: 608, y: 808, rx: 12, ry: 7 },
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
    // the Eldwood: the hanging wood down the Eldscarp, the whole Greenwood | Crownlands border
    { x: 830, y: 418, rx: 34, ry: 18 }, { x: 760, y: 446, rx: 36, ry: 20 }, { x: 680, y: 480, rx: 36, ry: 22 },
    { x: 600, y: 520, rx: 30, ry: 26 }, { x: 545, y: 578, rx: 26, ry: 30 }, { x: 505, y: 645, rx: 24, ry: 30 },
    { x: 478, y: 718, rx: 20, ry: 30 },
    // the Greenwood's forests
    { x: 250, y: 290, rx: 110, ry: 50 }, { x: 600, y: 230, rx: 60, ry: 40 }, { x: 200, y: 330, rx: 50, ry: 40 },
    { x: 440, y: 520, rx: 50, ry: 40 }, { x: 330, y: 790, rx: 40, ry: 30 }, { x: 160, y: 740, rx: 34, ry: 24 },
    // the King's Chase
    { x: 760, y: 560, rx: 50, ry: 36 },
    // the Wightwood (dead) and the fen's alder carr
    { x: 940, y: 1250, rx: 40, ry: 26 }, { x: 760, y: 1120, rx: 30, ry: 20 },
    // Rime taiga in the high valley and the fjord heads
    { x: 1080, y: 420, rx: 40, ry: 24 }, { x: 1170, y: 520, rx: 30, ry: 26 }, { x: 1110, y: 760, rx: 26, ry: 40 },
    { x: 960, y: 230, rx: 40, ry: 18 },
  ],

  places: [
    { name: "Kingshold", x: 700, y: 772, kind: "capital" },
    { name: "Kingsgate Gorge", x: 1000, y: 605, kind: "pass" },
    { name: "The Ravengate", x: 706, y: 252, kind: "pass" },
    { name: "Glacier of the Ald", x: 1190, y: 350, kind: "ruin" },
    { name: "Jarlshall", x: 1186, y: 858, kind: "hall" },
    { name: "Kestrel Keep", x: 792, y: 856, kind: "fort" },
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
    { t: "The Greywall", x: 1050, y: 760, size: 6 },
    { t: "The Drakefells", x: 1150, y: 730, size: 5 },
    { t: "The Skaldspine", x: 1300, y: 990, size: 6 },
    { t: "The Eldscarp", x: 520, y: 690, size: 6 },
    { t: "The Sallow Marshes", x: 740, y: 1030, size: 6 },
    { t: "The Kingsfirth", x: 620, y: 918, size: 7 },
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
    ironmouth: [790, 940],
    gallowscross: [850, 955],
    ir3: [877, 860],           // Ironford, on the Aldwater
    kestrel: [775, 850],       // Kestrel Head, the sea-keep over the firth's head
    ir4: [790, 775],
    coldwater: [735, 705],
    crowstair: [655, 690],
    wardenmoor: [585, 735],
    blackcliff: [555, 832],    // the cliffs on the firth's north shore
    undercliff: [620, 825],
    ir5: [670, 780],           // the Citadel Gate
  },
};
