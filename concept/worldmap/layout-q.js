// ============ World map rework, round 3, option Q: THREE ARMS (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 3". Format: the header of ./kit.js.
//
// THE IDEA. The Crownlands are a HUB in the middle of the land, and three unequal arms run out of it, one per
// outer region, at uneven angles, with a sea between each pair that reaches in to the hub:
//   the GREENWOOD   the longest and broadest arm, out to the west-south-west, ending in the Ravenhorn, a cape
//                   that curls north round Raven Bay; beaches, coves and river mouths on its south shore;
//   the RIMEWATER   a high arm thrust north and north-east, the Ald valley up its spine between two ranges that
//                   split off the Rimewall and arch apart round the glacier; fjords on both coasts, a long ness
//                   running out north-east;
//   the HOLLOWFEN   a low, wide arm out to the east-south-east, its coast fraying into lagoons, bars and a
//                   drowned delta corner.
// The seas between the arms: the GREYWATER GULF (north-west, Greenwood | Rimewater, its head at the hub's west:
// Kestrel), the HOARFIRTH (narrow, opening into the Hoarsea, Rimewater | Hollowfen, its head at the hub's
// north-east: Blackcliff), the SUNWARD BAY (broad, south, Greenwood | Hollowfen, its head the hub's south coast
// with the Aldwater's estuary: Brinewick, Ironmouth).
// The Aldwater rises at the Ald glacier at the head of the Rime arm, runs down the Ald valley, cuts the Rimewall
// at the Kingsgate Gorge, splits round Kingshold's island and reaches the Sunward Bay by an estuary.
//
// THE BORDERS
//   Crownlands | Rimewater   the Rimewall, an arch of two ranges (the Hollin Edge, the Ice Teeth) with the
//                            Kingsgate Gorge between them
//   Crownlands | Greenwood   the Eldscarp, a wooded escarpment (the Eldwood) from the gulf's head to the bay
//   Crownlands | Hollowfen   the Sallow Marsh, the one soft blend, along the Wend
//   Greenwood | Rimewater    the Greywater Gulf (crossed at its head: the Warrens' ferry to Frostwake)
//   Rimewater | Hollowfen    the Hoarfirth (the Jarl's Ferry)
//   Greenwood | Hollowfen    never meet: the Sunward Bay lies between
//
// THE MARCH (the story's order). Greenwood: out from the Eldscarp along the south shore to the cape, back along
// the north shore to the Warrens in the hills over the gulf's head. Rimewater: over the gulf's head to Frostwake,
// up the west coast's fjords, over the arm's head under the glacier, down the east coast to the Jarl's Fjord
// at the Hoarfirth. Hollowfen: over the Jarl's Ferry to the Grave Road, east along the firth shore, round the
// drowned tip, back west along the lagoons to the Throne of Dust on the Wend. Crownlands: the King's Road in
// from the marsh, a ring round the capital (the estuary, the Eldscarp, the gulf's head, under the Rimewall, the
// firth's head) and in to the Citadel on its island.

const blob = (x, y, r, k = 0, sx = 1.2, sy = 0.8) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.7 + 0.6 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * sx), Math.round(y + Math.sin(a) * s * sy)];
});

const COAST = [
  // ---- the Greywater Gulf's head (the Crownlands' short gulf shore: Kestrel), then the Rime arm's west coast ----
  [582, 645], [586, 618], [562, 594], [540, 580],
  // Frostwake Ness, then the wide Skerry Bay (the skerries in its mouth)
  [510, 580], [470, 585], [436, 572], [424, 552], [440, 540], [470, 535], [495, 518], [512, 500], [500, 490], [490, 480],
  [470, 470], [440, 466], [410, 462], [390, 450],
  // the Ice Fjord: long and winding, the Ice river at its head
  [382, 432], [420, 425], [455, 432], [485, 424], [515, 432], [540, 427], [552, 433], [530, 414], [505, 407], [475, 412],
  [445, 402], [415, 404], [385, 394],
  // the outer coast slanting in to the short Whale notch
  [410, 374], [460, 364], [510, 356], [552, 348], [578, 340], [560, 328], [530, 316], [500, 300], [470, 282],
  // the Hrafn Fjord, cut south-east
  [480, 258], [510, 244], [540, 232], [578, 222], [605, 215], [584, 200], [552, 192], [530, 172],
  [560, 148], [600, 134], [650, 118], [700, 100], [735, 92],
  // Wolf Sound
  [745, 112], [752, 130], [758, 142], [770, 128], [785, 100], [800, 80],
  // the glacier coast, then the Seal Bay
  [840, 70], [875, 72], [895, 96], [915, 112], [940, 96], [965, 98],
  // the Salt Reach
  [985, 108], [990, 132], [985, 158], [1005, 150], [1030, 128], [1060, 110],
  // the Kraken Ness: a long finger out north-east
  [1110, 92], [1170, 66], [1236, 42], [1286, 36], [1300, 50], [1280, 66], [1232, 92], [1180, 124], [1130, 165],
  // the east coast: the Drake's mouth, the Kraken Firth
  [1100, 205], [1092, 238], [1070, 256], [1042, 270], [1066, 282], [1090, 292], [1098, 318], [1076, 338], [1050, 366], [1080, 372], [1112, 376],
  // Skald Bay, then IN along the Hoarfirth's north shore to its head
  [1140, 392], [1118, 428], [1070, 448], [1035, 462], [1015, 482], [998, 500], [970, 520], [940, 535], [918, 548], [904, 560],
  // OUT along its south shore (the Hollowfen's north coast), then the fen's coast bending south-east
  [914, 578], [936, 592], [970, 598], [1005, 590], [1045, 582], [1090, 575], [1140, 580], [1190, 606], [1240, 632],
  [1290, 664], [1330, 694], [1350, 716],
  // ---- the Hollowfen's east tip: Mourn Point and the Mourn Inlet ----
  [1378, 752], [1404, 792], [1424, 826], [1414, 846], [1392, 846], [1374, 850], [1386, 866], [1404, 884],
  [1408, 914], [1392, 950], [1398, 984], [1378, 1004], [1356, 996], [1336, 982], [1342, 1006], [1360, 1030],
  // the drowned south corner: lagoons, the Drown's and the Cairn's mouths
  [1345, 1058], [1305, 1052], [1270, 1062], [1235, 1048], [1205, 1030],
  // the Reed Bight: a long drowned bight cut north into the fen, a bar across its mouth
  [1195, 990], [1196, 950], [1194, 915], [1185, 888], [1170, 872], [1150, 882], [1128, 905], [1118, 940], [1112, 975], [1100, 1008],
  // up the Sunward Bay's east shore
  [1070, 1000], [1040, 980], [1022, 960], [1016, 936], [1004, 956], [988, 966], [972, 952], [946, 966], [905, 958],
  // ---- the Crownlands' south coast: cliffs, Brinewick's harbour, the Ald's estuary ----
  [880, 968], [852, 982], [826, 966], [800, 946], [772, 934], [745, 940], [712, 926], [690, 922], [672, 908],
  [656, 898], [646, 906], [636, 922], [612, 936],
  // ---- the Greenwood's south shore: beaches, coves, river mouths ----
  [586, 940], [540, 950], [488, 978], [456, 994], [432, 1004], [398, 1028], [362, 1058], [330, 1092],
  [290, 1118], [250, 1145], [210, 1170], [170, 1195], [130, 1210], [90, 1200], [60, 1165], [42, 1110],
  // the west coast: the Wolfrun's mouth, then the long sweep north
  [40, 1050], [55, 1012], [58, 990], [48, 960], [50, 920], [42, 870], [48, 810], [40, 750], [52, 680],
  // the Ravenhorn: a cape curling north and east round Raven Bay
  [68, 610], [84, 540], [112, 490], [156, 462], [212, 456], [250, 470], [236, 494], [196, 504], [170, 530],
  [160, 580], [150, 630], [160, 680], [185, 725],
  // the Greenwood's north shore along the gulf: Ravenscar's cliffs, then the hills
  [215, 755], [240, 768], [270, 752], [300, 738], [340, 728], [380, 720], [420, 708], [460, 698], [500, 688],
  [540, 676], [568, 664],
];

// Crownlands | Rimewater: the Rimewall, gulf to firth (the Hollin Edge | Kingsgate Gorge | the Ice Teeth).
const WALL = [[568, 598], [600, 550], [640, 522], [672, 488], [710, 472], [752, 458], [790, 452], [812, 480], [840, 500], [870, 520], [900, 535]];
// Crownlands | Greenwood: the Eldscarp, gulf's head to the bay.
const ELD = [[575, 665], [548, 705], [520, 745], [492, 785], [528, 808], [560, 840], [585, 895], [612, 940], [640, 1020]];
// Crownlands | Hollowfen: the Sallow Marsh, firth's head to the bay.
const MARSH = [[920, 600], [925, 650], [915, 700], [880, 730], [918, 752], [938, 790], [935, 840], [960, 880], [985, 905], [945, 925], [915, 955], [900, 1020]];
// The Hoarfirth's mid-line, head to the open Hoarsea; the Greywater Gulf's, head to the ocean.
const FIRTH = [[915, 565], [960, 568], [1050, 545], [1200, 520], [1580, 480]];
const GULF = [[540, 630], [480, 620], [400, 600], [300, 560], [200, 430], [-60, 300]];

export default {
  name: "Q: three arms",
  note:
    "The Crownlands are the hub in the middle; three unequal arms run out of it at uneven angles. The Greenwood is " +
    "the longest and broadest, out to the west-south-west, ending in the Ravenhorn that curls round Raven Bay. The " +
    "Rimewater is a high arm thrust north, the Ald valley up its spine between two ranges that split from the " +
    "Rimewall and arch apart round the glacier, fjords on both coasts and the Kraken Ness running out north-east. The " +
    "Hollowfen is a low arm out east-south-east, cut almost in two by the Reed Bight behind its bar. Three seas reach in to the hub: " +
    "the Greywater Gulf (Kestrel), the narrow Hoarfirth (Blackcliff) and the broad Sunward Bay with the Aldwater's " +
    "estuary (Brinewick). The story: out along the Greenwood's south shore and back along its north to the Warrens; " +
    "the Warrens' ferry over the gulf's head to Frostwake; round the Rime arm to the Jarl's Fjord; the Jarl's Ferry " +
    "over the Hoarfirth to the Grave Road; round the fen to the Throne of Dust on the Wend; the King's Road in from " +
    "the marsh, a ring round the capital, and in to the Citadel on Kingshold's island.",
  size: { w: 1520, h: 1300 },

  land: [
    COAST,
    // the Skerries off the Skerry Way, where the west coast's spit runs out
    blob(418, 512, 9, 0.4), blob(448, 498, 6, 1.2), blob(372, 448, 6, 2.0),
    // the Seal Rocks off the Seal Bay
    blob(930, 60, 7, 2.1, 1.4, 0.7),
    // Raven Isle off the Ravenhorn's tip
    blob(286, 462, 11, 0.9),
    // the bars and islets of the fen's drowned corner
    [[1440, 940], [1456, 965], [1460, 1000], [1444, 1030], [1436, 1000], [1432, 966]],
    blob(1360, 1086, 10, 1.7, 1.6, 0.6), blob(1270, 1100, 9, 0.2, 1.5, 0.6), blob(1420, 1062, 8, 0.6, 1.6, 0.6),
    [[1100, 1036], [1140, 1030], [1186, 1040], [1210, 1052], [1170, 1050], [1130, 1046]],
  ],

  regions: {
    rime: [[-60, -60], [1580, -60], ...FIRTH.slice().reverse(), [900, 530], ...WALL.slice().reverse().slice(1), ...GULF],
    greenwood: [[578, 640], ...GULF, [-60, 1350], [640, 1350], ...ELD.slice().reverse()],
    crown: [[578, 640], [570, 600], ...WALL, [915, 565], ...MARSH, [640, 1020], ...ELD.slice(0, -1).reverse()],
    hollow: [...FIRTH, [1580, 1350], [900, 1350], ...MARSH.slice().reverse()],
  },

  ranges: [
    // the Rimewall: the Hollin Edge (west of the Kingsgate Gorge) and the Ice Teeth (east of it)
    { pts: [[572, 592], [600, 548], [640, 520], [672, 486], [710, 470], [752, 456], [784, 452]], w: 22 },
    { pts: [[818, 492], [850, 506], [874, 528], [898, 540]], w: 18 },
    // the Hrafnfells: off the Hollin Edge, a long crooked spine bending north-east to the glacier, a spur thrown west
    { pts: [[705, 468], [712, 410], [700, 350], [715, 300], [748, 262], [790, 236]], w: 20 },
    { pts: [[702, 352], [662, 332]], w: 12 },
    // the Drakefells: off the Ice Teeth, shorter, swinging north-east then splitting (a branch east to the Kraken Firth)
    { pts: [[862, 500], [890, 440], [930, 400], [940, 340], [925, 290]], w: 22 },
    { pts: [[930, 400], [985, 395]], w: 14 },
    // the Kingsridge: the Crownlands' ridge pushed east into the fen
    { pts: [[900, 880], [945, 895], [975, 905]], w: 8 },
    // the Ness Ridge, out along the Kraken Ness (the Seal Rocks at its foot)
    { pts: [[1090, 140], [1150, 108], [1210, 76]], w: 12 },
    // the Ravenhorn's spine
    { pts: [[70, 700], [86, 600], [118, 520], [168, 486]], w: 14 },
    // the Thistle Downs, old high ground over the Wolfrun
    { pts: [[110, 940], [130, 880], [170, 830]], w: 10 },
    // the Barrow Rise: the fen's one dry ground
    { pts: [[1235, 1010], [1265, 1020], [1295, 1040]], w: 8 },
    // the Eldscarp: the escarpment under the Eldwood
    { pts: [[566, 680], [540, 722], [514, 762], [500, 790], [528, 812], [562, 848], [592, 900]], w: 8 },
  ],

  rivers: [
    { name: "The Aldwater", w: 7, pts: [[860, 112], [840, 180], [850, 240], [826, 300], [830, 360], [810, 420], [800, 470], [805, 540],
      [800, 600], [765, 640], [752, 700], [770, 765], [785, 790], [745, 825], [700, 850], [660, 870], [652, 900]] },
    { name: "Kingshold's east arm", w: 6, pts: [[800, 600], [830, 650], [830, 710], [785, 790]] },
    { name: "The Coldwater", w: 4, pts: [[655, 520], [690, 550], [730, 590], [765, 640]] },
    { name: "The Iron", w: 4, pts: [[650, 690], [630, 708], [610, 730], [590, 770], [598, 820], [628, 855], [660, 870]] },
    { name: "The Ice", w: 4, pts: [[650, 400], [615, 415], [585, 425], [565, 430], [552, 433]] },
    { name: "The Drake", w: 4, pts: [[975, 290], [990, 305], [1005, 320], [1040, 332], [1090, 328]] },
    { name: "The Thornbrook", w: 4, pts: [[440, 845], [455, 880], [465, 905], [475, 940], [488, 978]] },
    { name: "The Millrace", w: 4, pts: [[320, 955], [338, 985], [350, 1010], [358, 1035], [362, 1058]] },
    { name: "The Wolfrun", w: 4, pts: [[190, 1010], [155, 995], [120, 990], [85, 988], [58, 990]] },
    { name: "The Wend", w: 5, pts: [[1060, 845], [1025, 825], [990, 795], [965, 750], [972, 715], [985, 690], [978, 660],
      [970, 635], [962, 612], [958, 598]] },
    { name: "The Bellwater", w: 4, pts: [[1200, 710], [1195, 688], [1190, 665], [1160, 648], [1120, 630], [1105, 605], [1098, 578]] },
    { name: "The Lantern", w: 4, pts: [[1270, 820], [1285, 800], [1300, 775], [1325, 740], [1340, 720], [1347, 712]] },
    { name: "The Drown", w: 4, pts: [[1270, 950], [1282, 975], [1290, 1000], [1298, 1025], [1305, 1052]] },
    { name: "Cairn Water", w: 4, pts: [[1265, 880], [1245, 892], [1225, 900], [1196, 908]] },
  ],

  lakes: [
    { name: "Foxmere", x: 310, y: 1080, rx: 14, ry: 8 },
    { name: "Oakmere", x: 240, y: 1120, rx: 14, ry: 8 },
    { name: "Bramble Tarn", x: 165, y: 1162, rx: 12, ry: 7 },
    { name: "Ford Mere", x: 630, y: 745, rx: 12, ry: 7 },
    { name: "The Muster Tanks", x: 848, y: 880, rx: 12, ry: 7 },
    { name: "Undercliff Tarn", x: 880, y: 670, rx: 12, ry: 7 },
    { name: "Frostmere", x: 662, y: 262, rx: 14, ry: 8 },
    { name: "Bergwater", x: 1000, y: 225, rx: 14, ry: 8 },
    { name: "Saltgrave Pool", x: 1065, y: 620, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1135, y: 648, rx: 12, ry: 7 },
    { name: "Bell Pool", x: 1210, y: 650, rx: 10, ry: 6 },
    { name: "The Stillmere", x: 1275, y: 735, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1315, y: 790, rx: 9, ry: 6 },
    { name: "Abbeymere", x: 1355, y: 870, rx: 14, ry: 8 },
    { name: "Wight Pool", x: 1360, y: 955, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 1140, y: 820, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1045, y: 845, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 990, y: 745, rx: 10, ry: 6 },
  ],

  woods: [
    // the Eldwood: the hanging wood down the Eldscarp, a belt between the Greenwood and the hub
    { x: 548, y: 700, rx: 18, ry: 24 }, { x: 520, y: 752, rx: 20, ry: 26 }, { x: 508, y: 800, rx: 16, ry: 20 },
    { x: 548, y: 838, rx: 18, ry: 22 }, { x: 578, y: 890, rx: 16, ry: 22 },
    // the Greenwood proper: the Thornwood, the deep wood inside the march's loop, the Ravenhorn's wood
    { x: 330, y: 870, rx: 90, ry: 50 }, { x: 250, y: 960, rx: 50, ry: 40 }, { x: 420, y: 800, rx: 40, ry: 24 },
    { x: 110, y: 640, rx: 30, ry: 60 }, { x: 200, y: 520, rx: 30, ry: 14 },
    // the King's Chase
    { x: 700, y: 800, rx: 26, ry: 22 },
    // the Wightwood (dead), the fen's alders
    { x: 1305, y: 925, rx: 24, ry: 20 }, { x: 1230, y: 790, rx: 36, ry: 24 },
    // Rime taiga
    { x: 620, y: 470, rx: 30, ry: 22 }, { x: 600, y: 230, rx: 26, ry: 22 }, { x: 990, y: 400, rx: 30, ry: 26 },
  ],

  places: [
    { name: "Kingshold", x: 792, y: 688, kind: "capital" },
    { name: "Kingsgate Gorge", x: 800, y: 455, kind: "pass" },
    { name: "The Warrens' Ferry", x: 520, y: 640, kind: "pass" },
    { name: "The Jarl's Ferry", x: 952, y: 556, kind: "pass" },
    { name: "Glacier of the Ald", x: 872, y: 100, kind: "ruin" },
    { name: "Jarlshall", x: 1040, y: 420, kind: "hall" },
    { name: "Gullhaven", x: 520, y: 935, kind: "port" },
    { name: "Kestrel Keep", x: 600, y: 630, kind: "fort" },
    { name: "Ravenhorn Light", x: 236, y: 476, kind: "ruin" },
    { name: "Saltmouth", x: 1390, y: 1000, kind: "port" },
    { name: "Mourn Abbey", x: 1372, y: 820, kind: "ruin" },
    { name: "Brine Harbour", x: 760, y: 926, kind: "port" },
  ],

  labels: [
    { t: "THE GREENWOOD", x: 300, y: 940, size: 12 },
    { t: "THE RIMEWATER", x: 800, y: 300, size: 12 },
    { t: "THE CROWNLANDS", x: 760, y: 770, size: 9 },
    { t: "THE HOLLOWFEN", x: 1250, y: 760, size: 11 },
    { t: "The Greywater Gulf", x: 330, y: 610, size: 9 },
    { t: "The Hoarfirth", x: 1080, y: 530, size: 7 },
    { t: "The Hoarsea", x: 1330, y: 400, size: 10 },
    { t: "The Sunward Bay", x: 820, y: 1100, size: 10 },
    { t: "The Rimewall", x: 690, y: 470, size: 6 },
    { t: "The Hrafnfells", x: 700, y: 300, size: 6 },
    { t: "The Drakefells", x: 960, y: 360, size: 6 },
    { t: "The Kraken Ness", x: 1200, y: 30, size: 6 },
    { t: "Mourn Inlet", x: 1430, y: 830, size: 5 },
    { t: "Berg Fjord", x: 1090, y: 268, size: 5 },
    { t: "The Ravenhorn", x: 120, y: 450, size: 7 },
    { t: "Raven Bay", x: 205, y: 630, size: 6 },
    { t: "The Eldscarp", x: 545, y: 900, size: 5 },
    { t: "The Sallow Marsh", x: 900, y: 760, size: 5 },
    { t: "The Kingsridge", x: 950, y: 920, size: 5 },
    { t: "The Reed Bight", x: 1160, y: 960, size: 5 },
    { t: "Skerry Bay", x: 440, y: 520, size: 5 },
    { t: "Ice Fjord", x: 420, y: 418, size: 5 },
    { t: "The Western Ocean", x: 160, y: 1280, size: 10 },
    { t: "The Whale Road", x: 420, y: 120, size: 11 },
  ],

  pos: {
    gw1: [515, 845],           // the Vale Road, the outpost under the Eldscarp
    gw2: [465, 905],           // Thornbrook, on its ford
    gullwick: [420, 985],      // Gullwick Sands, a cove on the bay
    millrace: [350, 1010],
    foxmere: [290, 1060],
    gw3: [220, 1100],
    bramblewick: [150, 1140],
    gw4: [100, 1070],          // the Barrowfields, the downs at the arm's end
    wolfrun: [120, 990],
    thistlecrag: [155, 915],
    kingstones: [210, 855],
    ravenscar: [235, 790],     // the sea cliffs over Raven Bay
    blackbriar: [310, 790],
    cinderholt: [385, 760],
    gw5: [460, 730],           // the Warrens, in the hills over the gulf's head
    frostwake: [550, 560],     // where the army first sets foot in the north, over the Warrens' ferry
    skerryway: [505, 478],
    icefjord: [585, 425],
    whalebone: [590, 350],
    frostmere: [640, 280],
    runestead: [700, 220],
    wolfsound: [760, 160],
    glacierfoot: [840, 180],   // under the Ald glacier, the river's source
    sealrocks: [905, 130],
    saltreach: [975, 165],
    bergwater: [985, 245],
    drakesfell: [1005, 320],
    krakenfirth: [1045, 385],
    skaldhold: [1015, 470],
    jarlsfjord: [960, 505],    // on the Hoarfirth's north shore: the ferry over
    hl1: [970, 635],           // the Grave Road, up the Wend from the ferry's south landing
    saltgrave: [1045, 605],
    hl2: [1120, 630],
    bellmarsh: [1190, 665],
    stillmere: [1250, 715],
    lanternfen: [1300, 775],
    abbeymere: [1335, 850],
    hl3: [1340, 935],          // Wightwood, the drowned keep-town at the arm's tip
    drownholm: [1290, 1000],
    barrowdowns: [1245, 975],
    hl4: [1225, 900],
    reedmaze: [1160, 840],
    lichgate: [1090, 880],
    deadweir: [1025, 825],
    hl5: [965, 750],           // the Throne of Dust, on the Wend at the marsh's edge
    ir1: [895, 815],           // the King's Road, in from the Sallow Marsh
    muster: [835, 860],
    ir2: [770, 870],
    brinewick: [712, 905],     // the harbour on the Sunward Bay
    ironmouth: [660, 870],     // where the Iron meets the Ald's estuary
    gallowscross: [625, 800],
    ir3: [610, 730],           // Ironford
    kestrel: [595, 660],       // Kestrel Head, the sea-keep at the gulf's head
    ir4: [630, 595],           // Greyhelm, under the Hollin Edge
    coldwater: [690, 550],
    crowstair: [760, 535],
    wardenmoor: [830, 545],
    blackcliff: [888, 572],    // the cliffs at the Hoarfirth's head
    undercliff: [860, 650],
    ir5: [785, 700],           // the Citadel Gate, on Kingshold's island
  },
};
