// ============ World map rework, round 2, option M: THE PENINSULA (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 2". Format: the header of ./kit.js.
//
// THE IDEA. A wide mainland lies across the top of the map, walled east to west by one mountain chain; the
// Crownlands hang off its middle as a great PENINSULA thrust south into the sea, with the WESTERING GULF on
// one side and the narrow drowned MOURN SOUND on the other. The Aldwater rises at a glacier under the Ice
// Crown, cuts the Kingsgate Gorge through the wall, runs down the peninsula's spine, splits round Kingshold's
// river island and reaches the sea in an estuary between Kestrel Head and the Ness.
//
// THE REGIONS (clearly unequal): the RIMEWATER a long cold strip across the whole north, behind the wall, its
// coast shattered into fjords; the GREENWOOD the broad south-western lobe, its west coast one long sweep of
// beach and dune, its gulf shore sandy bays; the CROWNLANDS the Ald valley plus the peninsula, cliff-bound,
// with a harbour at each side and the estuary at the tip; the HOLLOWFEN the low south-east, a drowned ragged
// coast of lagoons and sand-islets, smaller than the Greenwood.
//
// THE BORDERS
//   Rimewater | Greenwood    the Greyfells, crossed at the Ravengate
//   Rimewater | Crownlands   the Hollin Edge and the Ice Crown, the Ald Vale's two walls, meeting at the Kingsgate
//                            Gorge (the Aldwater); east of the Ice Crown the Wyrd Moor, then the Hoarfell
//   Rimewater | Hollowfen    the Hoarfirth
//   Greenwood | Crownlands   the Eldscarp, a wooded escarpment from the wall down to the gulf's head
//   Crownlands | Hollowfen   the Mourn Sound; above its head the one SOFT blend, the Sallow Marsh (fingers)
//   Greenwood | Hollowfen    they never meet: the peninsula and the Ald valley lie between them

const blob = (x, y, r, k = 0, sx = 1.2, sy = 0.8) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.7 + 0.6 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * sx), Math.round(y + Math.sin(a) * s * sy)];
});

const COAST = [
  // ---- the Rimewater's west coast, south to north: shattered, skerries off it ----
  [92, 532], [62, 505], [96, 482], [58, 452], [44, 418], [88, 398], [70, 368], [96, 348], [138, 322],
  [120, 286], [160, 250], [212, 219],
  // the Hrafn Fjord: narrow, winding
  [250, 186], [282, 163], [284, 196], [268, 229], [244, 254], [236, 268], [252, 269], [280, 246], [302, 209], [306, 176], [314, 148],
  [360, 121], [410, 103], [440, 101],
  // the Frost Fjord: the longest, winding south to its head under the Ravengate (Frostwake Strand)
  [458, 112], [462, 160], [478, 212], [470, 262], [484, 318], [480, 370], [488, 410], [500, 420], [520, 398],
  [516, 350], [508, 300], [496, 246], [504, 196], [494, 150], [500, 110],
  // the Whale Ness, the north's one broad headland
  [530, 90], [560, 64], [610, 52], [660, 62], [700, 84],
  // the Whale Fjord: cut slantwise
  [712, 100], [694, 140], [672, 176], [648, 206], [650, 220], [664, 214], [690, 182], [712, 146], [730, 104],
  [770, 110], [800, 106],
  // Wolf Sound
  [812, 110], [826, 150], [836, 196], [848, 232], [860, 226], [860, 188], [874, 148], [900, 112],
  // the glacier coast: a smooth run of ice cliffs
  [910, 110], [960, 118], [990, 124],
  // the Salt Reach: a broad bay, not a finger (the Seal Rocks in it)
  [1000, 140], [994, 190], [1006, 222], [1030, 256], [1050, 282], [1068, 272], [1074, 236], [1092, 196], [1110, 150], [1130, 120],
  [1180, 100], [1240, 96], [1280, 92],
  // the Kraken Firth: deep and narrow
  [1298, 100], [1290, 140], [1280, 180], [1284, 208], [1300, 206], [1306, 170], [1320, 130], [1336, 100],
  // the north-east cape, slanting south-east
  [1370, 104], [1410, 126], [1450, 170], [1462, 206],
  // Skald Bay
  [1420, 226], [1384, 250], [1372, 270], [1398, 288], [1436, 300], [1456, 330],
  // THE HOARFIRTH: in along its north (Rime) shore, out along its south (Hollowfen) shore
  [1404, 350], [1346, 366], [1290, 378], [1232, 394], [1176, 410], [1132, 428], [1108, 446], [1126, 460],
  [1170, 462], [1226, 456], [1272, 449], [1336, 440], [1398, 428], [1462, 414],
  // ---- the Hollowfen's drowned coast: low, ragged, lagoons and sand-islets, uneven spacing ----
  // the dune run: the one smooth stretch
  [1478, 460], [1488, 520], [1494, 580],
  // the Bell Inlet: a long tidal inlet up to the Bellwater's mouth
  [1500, 600], [1474, 604], [1450, 609], [1470, 618], [1500, 628],
  // the ragged marsh edge
  [1494, 650], [1480, 662], [1492, 676], [1474, 688], [1488, 704], [1470, 716], [1478, 740],
  // the Lantern Inlet
  [1474, 756], [1450, 764], [1432, 771], [1452, 782], [1480, 792],
  // the Mournlagoon's inner shore, behind the bar
  [1462, 810], [1438, 830], [1430, 870], [1420, 910], [1404, 948],
  // the drowned south-east corner
  [1410, 980], [1390, 998], [1398, 1018], [1370, 1032], [1358, 1058], [1330, 1050], [1316, 1074], [1302, 1080], [1272, 1064], [1240, 1088], [1206, 1086],
  [1182, 1066], [1162, 1074], [1146, 1040],
  // up the Mourn Sound's east (fen) shore to its head
  [1150, 1000], [1134, 968], [1140, 930], [1128, 880], [1118, 836], [1100, 790], [1078, 752], [1052, 724],
  // ---- the peninsula's east coast: cliffs, the Iron's mouth, the Ness ----
  [1046, 742], [1058, 790], [1064, 846], [1068, 900], [1076, 958], [1088, 972], [1072, 984], [1086, 1000],
  [1092, 1056], [1086, 1110], [1098, 1160], [1080, 1204], [1056, 1232], [1026, 1246], [1002, 1238],
  // the Ald's estuary
  [988, 1216], [972, 1196], [960, 1188], [948, 1196], [938, 1218], [924, 1238],
  // Kestrel Head, then the peninsula's west coast north: cliffs, the Coldwater's cove, Blackcliff
  [902, 1250], [880, 1246], [874, 1226], [886, 1214], [858, 1200], [834, 1172], [816, 1132], [794, 1094],
  [772, 1078], [778, 1048], [768, 992], [760, 940], [750, 884], [740, 848], [746, 818], [736, 794],
  // ---- the Westering Gulf's north-west shore (the Greenwood): sandy bays ----
  [702, 812], [652, 846], [604, 878], [578, 898], [558, 928], [528, 936], [500, 944], [482, 968], [456, 986], [430, 1000], [410, 1016],
  [356, 1050], [304, 1094], [258, 1140],
  // the Greenwood's south-west cape, then its west coast: one long sweep of beach, the Wolfrun's mouth, cliffs at Ravenscar
  [208, 1158], [158, 1136], [124, 1090], [92, 1030], [72, 968],
  // Wolfrun Bay: the river's mouth behind a hooked sand spit
  [94, 960], [116, 950], [132, 928], [124, 906], [100, 892], [74, 892], [52, 900], [36, 884], [44, 862], [62, 850],
  [72, 842], [80, 812], [98, 800], [90, 780], [96, 752],
  // Ravenscar: two cliff heads and the cove between
  [80, 730], [92, 708], [122, 698], [112, 680], [86, 668], [96, 648], [118, 632], [106, 596],
];

// The Rimewater's south border, west coast to the Hoarfirth's head: the Greyfells | the Ravengate | the Hollin Edge |
// the Kingsgate Gorge | the Ice Crown | the Wyrd Moor | the Hoarfell.
// (Not one wall: it drops to y 650 at the west coast, so the Rimewater comes down the west as a highland arm,
// and climbs to y 346 at the Kingsgate, where the Ald valley reaches up as a wedge to the glacier.)
const RIDGE = [[40, 652], [100, 640], [170, 605], [250, 562], [330, 530], [400, 505], [440, 494], [470, 500],
  [492, 524], [516, 498], [560, 470], [584, 430], [620, 404], [680, 394], [740, 380], [800, 362], [830, 354], [870, 346], [910, 358], [960, 384], [1010, 410], [1060, 434], [1108, 448]];
// The Hoarfirth's mid-line, head to mouth.
const FIRTH = [[1108, 448], [1170, 438], [1250, 420], [1330, 404], [1420, 390], [1580, 380]];
// Crownlands | Hollowfen above the sound: the Sallow Marsh, a soft border of fingers.
const MARSH = [[1108, 448], [1060, 488], [1092, 520], [1040, 548], [1078, 582], [1020, 604], [1064, 632], [1010, 664],
  [1050, 690], [1052, 722]];
// The Mourn Sound's mid-line, head to the open sea.
const SOUND = [[1052, 722], [1074, 790], [1092, 870], [1104, 960], [1118, 1050], [1140, 1200], [1160, 1490]];
// The Westering Gulf's mid-line, open sea to the head.
const GULF = [[620, 1490], [610, 1300], [640, 1120], [680, 980], [710, 870], [736, 794]];
// Greenwood | Crownlands: the Eldscarp, from the wall down to the gulf's head.
const SCARP = [[736, 794], [690, 760], [694, 712], [656, 672], [648, 624], [608, 580], [598, 524], [560, 470]];

export default {
  name: "M: the peninsula",
  note:
    "A mainland walled east to west by one mountain chain, the Crownlands a great peninsula thrust south between " +
    "the Westering Gulf and the drowned Mourn Sound. The Rimewater is the long fjord strip behind the wall, the " +
    "Greenwood the broad south-western lobe, the Hollowfen the low drowned south-east. The Aldwater rises at a " +
    "glacier under the Ice Crown, cuts the Kingsgate Gorge, runs down the peninsula's spine round Kingshold's " +
    "island and out by the estuary at the tip. The story is one clockwise trip: out from the Eldscarp to the " +
    "Warrens, over the Ravengate to Frostwake, east along the fjord heads, over the Hoarfirth by the Jarl's ferry, " +
    "down the fen coast and back in to the Throne at the sound's head, then the King's Road down the peninsula and " +
    "round its tip to the island.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    // skerries off the Rime's west coast (the Skerry Isles), one isle in the Hoarfirth's mouth
    blob(24, 470, 9, 0.4), blob(30, 385, 11, 1.2), blob(80, 300, 7, 2.1), blob(1500, 360, 10, 0.9), blob(1040, 196, 8, 0.5, 1.4, 0.7),
    // sand-islets in the fen's drowned corner and the Mourn Sound's mouth
    blob(1150, 1135, 12, 1.7, 1.6, 0.6), blob(1210, 1130, 9, 0.2, 1.5, 0.6), [[1458, 824], [1470, 850], [1476, 890], [1468, 930], [1452, 950], [1460, 920], [1462, 880], [1452, 842]],   // the bar
    
    // the Isle of Gulls in the Westering Gulf
    blob(560, 1190, 14, 1.1, 1.3, 0.8),
  ],

  regions: {
    rime: [[-60, -60], [1580, -60], ...FIRTH.slice().reverse(), ...RIDGE.slice().reverse(), [-60, 652]],
    greenwood: [[-60, 652], ...RIDGE.slice(0, 11), ...SCARP.slice().reverse().slice(1), ...GULF.slice().reverse().slice(1), [-60, 1490]],
    crown: [...RIDGE.slice(10), ...MARSH.slice(1), ...SOUND.slice(1), ...GULF, ...SCARP.slice(1)],
    hollow: [...FIRTH, [1580, 1490], ...SOUND.slice().reverse(), ...MARSH.slice().reverse().slice(1)],
  },

  ranges: [
    // the Greyfells: from the west coast north-east to the Ravengate (the Rime's highland arm above the Greenwood)
    { pts: [[104, 632], [170, 600], [250, 558], [330, 526], [430, 494]], w: 20 },
    // the Hollin Edge: the Ald valley's west wall, the Ravengate up to the Kingsgate Gorge
    { pts: [[556, 466], [584, 428], [620, 402], [680, 392], [740, 378], [800, 360], [836, 352]], w: 22 },
    // the Ice Crown: the valley's east wall, from the gorge down to the Wyrd Moor (the glacier on its north face)
    { pts: [[900, 356], [960, 384], [1004, 406]], w: 26 },
    // the Hoarfell: the short last range, the Wyrd Moor to the Hoarfirth's head
    { pts: [[1060, 432], [1100, 446]], w: 14 },
    // the Hrafnfells (the Rime's unmarched west)
    { pts: [[190, 360], [270, 380], [360, 372], [410, 400]], w: 20 },
    // the Drakefells, round Drakesfell
    { pts: [[1150, 350], [1200, 336], [1250, 340]], w: 16 },
    // the Barrow Rise: the fen's one dry ground
    { pts: [[1160, 1028], [1200, 1040], [1250, 1032]], w: 8 },
  ],

  rivers: [
    { name: "The Aldwater", w: 7, pts: [[952, 326], [918, 292], [886, 322], [864, 396], [850, 446], [840, 488], [834, 560],
      [848, 640], [858, 720], [870, 800], [848, 846], [850, 912], [890, 976], [926, 1048], [956, 1118], [960, 1188]] },
    { name: "Kingshold's east arm", w: 6, pts: [[870, 800], [912, 846], [916, 920], [890, 976]] },
    { name: "The Isa", w: 4, pts: [[628, 370], [604, 340], [590, 292], [560, 252], [497, 242]] },
    { name: "The Drake", w: 4, pts: [[1190, 360], [1200, 272], [1240, 226], [1280, 196]] },
    { name: "The Iron", w: 4, pts: [[974, 928], [996, 954], [1020, 970], [1076, 980]] },
    { name: "The Coldwater", w: 4, pts: [[880, 1036], [840, 1052], [805, 1064], [774, 1074]] },
    { name: "The Thornbrook", w: 4, pts: [[516, 720], [556, 780], [585, 830], [602, 878]] },
    { name: "The Millrace", w: 4, pts: [[410, 840], [440, 890], [452, 930], [456, 984]] },
    { name: "The Wolfrun", w: 4, pts: [[292, 868], [230, 902], [165, 910], [128, 922]] },
    { name: "Grave Water", w: 4, pts: [[1236, 600], [1208, 546], [1190, 500], [1170, 462]] },
    { name: "The Bellwater", w: 4, pts: [[1300, 548], [1345, 515], [1384, 556], [1400, 585], [1440, 604], [1452, 609]] },
    { name: "The Lantern", w: 4, pts: [[1330, 772], [1385, 745], [1432, 771]] },
    { name: "The Drown", w: 4, pts: [[1240, 930], [1280, 990], [1302, 1078]] },
    { name: "Cairn Water", w: 4, pts: [[1252, 880], [1190, 920], [1136, 960]] },
    { name: "The Wend", w: 4, pts: [[1232, 700], [1140, 690], [1080, 650], [1048, 690], [1052, 722]] },
  ],

  lakes: [
    { name: "Foxmere", x: 400, y: 982, rx: 16, ry: 9 },
    { name: "Oakmere", x: 330, y: 1015, rx: 16, ry: 9 },
    { name: "Bramble Tarn", x: 270, y: 1080, rx: 12, ry: 8 },
    { name: "The Muster Tanks", x: 985, y: 748, rx: 12, ry: 7 },
    { name: "Ford Mere", x: 985, y: 1108, rx: 12, ry: 7 },
    { name: "Undercliff Tarn", x: 808, y: 768, rx: 12, ry: 7 },
    { name: "Frostmere", x: 736, y: 274, rx: 16, ry: 9 },
    { name: "Bergwater", x: 1150, y: 288, rx: 16, ry: 9 },
    { name: "Saltgrave Pool", x: 1290, y: 488, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1362, y: 532, rx: 14, ry: 8 },
    { name: "Bell Pool", x: 1420, y: 574, rx: 10, ry: 6 },
    { name: "The Stillmere", x: 1374, y: 660, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1372, y: 768, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1350, y: 852, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 1318, y: 950, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 1210, y: 846, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1155, y: 714, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 1092, y: 628, rx: 10, ry: 6 },
  ],

  woods: [
    // the Eldscarp's hanging wood: a belt down the whole Greenwood | Crownlands border
    { x: 566, y: 486, rx: 26, ry: 26 }, { x: 590, y: 530, rx: 26, ry: 30 }, { x: 614, y: 578, rx: 26, ry: 30 },
    { x: 642, y: 624, rx: 26, ry: 30 }, { x: 660, y: 672, rx: 26, ry: 30 }, { x: 684, y: 718, rx: 24, ry: 28 },
    { x: 706, y: 764, rx: 22, ry: 22 },
    { x: 330, y: 640, rx: 90, ry: 34 }, { x: 250, y: 790, rx: 60, ry: 50 },   // the Greenwood under the Greyfells; the Thornwood
    { x: 470, y: 780, rx: 55, ry: 40 }, { x: 180, y: 1060, rx: 40, ry: 30 },
    { x: 920, y: 560, rx: 30, ry: 40 },                                       // the King's Chase
    { x: 1290, y: 900, rx: 40, ry: 30 },                                      // the Wightwood (dead)
    { x: 1300, y: 620, rx: 36, ry: 22 },
    { x: 300, y: 440, rx: 120, ry: 24 }, { x: 700, y: 330, rx: 60, ry: 24 },   // Rime taiga
    { x: 1000, y: 330, rx: 40, ry: 16 },
  ],

  places: [
    { name: "Kingshold", x: 878, y: 900, kind: "capital" },
    { name: "Kingsgate Gorge", x: 868, y: 354, kind: "pass" },
    { name: "The Wyrd Moor", x: 1032, y: 422, kind: "pass" },
    { name: "The Ravengate", x: 492, y: 506, kind: "pass" },
    { name: "The Jarl's Ferry", x: 1236, y: 430, kind: "pass" },
    { name: "Glacier of the Ald", x: 966, y: 336, kind: "ruin" },
    { name: "Jarlshall", x: 1340, y: 330, kind: "hall" },
    { name: "Gullhaven", x: 520, y: 950, kind: "port" },
    { name: "Kestrel Keep", x: 888, y: 1232, kind: "fort" },
    { name: "Ness Light", x: 1086, y: 1214, kind: "ruin" },
    { name: "Saltmouth", x: 1436, y: 990, kind: "port" },
    { name: "Mourn Abbey", x: 1396, y: 880, kind: "ruin" },
    { name: "The Eldscarp", x: 664, y: 640, kind: "pass" },
  ],

  labels: [
    { t: "THE RIMEWATER", x: 700, y: 360, size: 12 },
    { t: "THE GREENWOOD", x: 330, y: 720, size: 12 },
    { t: "THE CROWNLANDS", x: 930, y: 1000, size: 8 },
    { t: "THE HOLLOWFEN", x: 1300, y: 720, size: 11 },
    { t: "The Greyfells", x: 230, y: 560, size: 7 },
    { t: "The Hollin Edge", x: 680, y: 450, size: 7 },
    { t: "The Hoarfell", x: 1090, y: 470, size: 5 },
    { t: "The Ice Crown", x: 960, y: 420, size: 6 },
    { t: "The Hrafnfells", x: 300, y: 400, size: 6 },
    { t: "The Hoarfirth", x: 1250, y: 420, size: 7 },
    { t: "The Westering Gulf", x: 600, y: 1080, size: 9 },
    { t: "The Mourn Sound", x: 1120, y: 1000, size: 6 },
    { t: "The Sallow Marsh", x: 1050, y: 560, size: 6 },
    { t: "The Eldscarp", x: 640, y: 690, size: 6 },
    { t: "The Ald Vale", x: 870, y: 460, size: 6 },
    { t: "Isle of Gulls", x: 560, y: 1218, size: 5 },
    { t: "The Whale Road", x: 760, y: 40, size: 11 },
    { t: "The Western Ocean", x: 110, y: 1300, size: 10 },
    { t: "The Sunrise Sea", x: 1400, y: 1250, size: 10 },
  ],

  pos: {
    gw1: [640, 760],           // the Vale Road, under the Eldscarp: the outpost a ride from the gorge road
    gw2: [585, 830],           // Thornbrook, on its ford
    gullwick: [535, 912],      // Gullwick Sands, on the gulf
    millrace: [452, 930],
    foxmere: [380, 960],
    gw3: [310, 990],
    bramblewick: [250, 1060],
    gw4: [200, 990],           // the Barrowfields, the downs above the south-west cape
    wolfrun: [165, 910],
    thistlecrag: [210, 840],
    kingstones: [178, 755],
    ravenscar: [130, 680],     // the sea cliffs
    blackbriar: [210, 632],
    cinderholt: [302, 600],
    gw5: [395, 575],           // the Warrens, in the hills under the Ravengate
    frostwake: [512, 438],     // at the Frost Fjord's head, over the pass
    skerryway: [538, 352],
    icefjord: [590, 292],
    whalebone: [640, 232],
    frostmere: [712, 256],
    runestead: [784, 284],
    wolfsound: [850, 252],
    glacierfoot: [918, 292],   // the Aldwater's glacier
    sealrocks: [992, 236],
    saltreach: [1060, 296],
    bergwater: [1130, 300],
    drakesfell: [1200, 272],
    krakenfirth: [1296, 226],
    skaldhold: [1360, 288],
    jarlsfjord: [1290, 360],   // on the Hoarfirth's north shore: the ferry over
    hl1: [1190, 500],          // the Grave Road, up from the ferry's south landing
    saltgrave: [1272, 470],
    hl2: [1345, 515],
    bellmarsh: [1400, 585],
    stillmere: [1400, 664],
    lanternfen: [1385, 745],
    abbeymere: [1375, 830],
    hl3: [1336, 930],          // Wightwood, the drowned keep-town in the dead wood
    drownholm: [1280, 990],
    barrowdowns: [1210, 1000],
    hl4: [1190, 920],
    reedmaze: [1190, 842],
    lichgate: [1176, 762],
    deadweir: [1140, 690],
    hl5: [1080, 650],          // the Throne of Dust, on the Wend at the sound's head
    ir1: [920, 650],           // the King's Road
    muster: [960, 730],
    ir2: [990, 810],
    brinewick: [1046, 890],    // the east harbour
    ironmouth: [1020, 970],
    gallowscross: [990, 1050],
    ir3: [956, 1118],          // Ironford, the lowest ford of the Aldwater
    kestrel: [900, 1210],      // Kestrel Head, the sea-keep at the tip
    ir4: [856, 1136],
    coldwater: [805, 1064],
    crowstair: [800, 990],
    wardenmoor: [794, 912],
    blackcliff: [762, 840],    // the cliffs over the gulf
    undercliff: [834, 790],
    ir5: [880, 885],           // the Citadel Gate, on the river island
  },
};
