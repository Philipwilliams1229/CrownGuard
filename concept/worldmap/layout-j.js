// ============ World map rework, round 1d, option J: THE GREAT RIVER, joined by land (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 1d". Format: the header of ./kit.js. J is I (layout-i.js) with
// the two dividing bays filled in: the outer regions now meet across country.
//
// THE RIVER SYSTEM (as in I). The Aldwater rises at a glacier below the north fjords, cuts the Kingsgate Gorge
// through the Rimewall, splits round the river island of Kingshold (bridged both ways) and runs into the head of
// the LONG ESTUARY, the Greenwood | Hollowfen border. The estuary is a drowned valley with THREE heads: the
// Aldwater's own, the KESTREL WATER (the Elder's tidal reach, running up the Crownlands' west side) and the
// BLACKWATER (the Wend's tidal reach, up their east side). Both reaches are narrow tidal rivers inside the
// Crownlands' borders, not bays between regions; they give the Crownlands their three ports
// (Kestrel, Brinewick, Blackcliff).
//
// THE BORDERS
//   Rimewater | Crownlands   the Rimewall: the Greyhelm Pass and the Kingsgate Gorge
//   Rimewater | Greenwood    the Greyfells, the wall's lower western spur running out to the sea, crossed at the
//                            Ravengate; snowline taiga north of it, the Greenwood's deep wood south of it. The
//                            Warrens are in the hills under the pass; Frostwake Strand is the frozen shore below it.
//   Rimewater | Hollowfen    the wall's east end falls to the Hoar Downs and the cold moor; south of them the ground
//                            goes wet. The moor road runs from the Jarl's Fjord (on the Rime's short east coast)
//                            down to the Grave Road.
//   Greenwood | Crownlands   the Eldwood and the Kestrel Water
//   Hollowfen | Crownlands   the Blackwater (the Dust Bridge carries the King's Road over it)
//   Greenwood | Hollowfen    the Long Estuary

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

const COAST = [
  // the Rimewater's west coast, from the Greyfells' foot north (Frostwake Strand, Whalebone Bay), then the fjord coast
  [232, 580], [248, 545], [240, 505], [236, 468], [230, 432], [212, 402], [205, 365], [182, 330], [196, 290],
  [172, 250], [198, 205], [232, 170],
  [262, 140], [282, 178], [296, 222], [306, 176], [322, 122],          // Hrafn Fjord
  [370, 104], [410, 96],
  [455, 92], [470, 138], [485, 176], [500, 138], [515, 92],                     // Wolfsound
  [580, 76], [630, 80], [645, 125], [660, 172], [678, 125], [692, 82],          // the Seal Fjord
  [715, 82], [728, 110], [735, 132], [748, 110], [760, 86],                     // the Salt Fjord
  [820, 70], [890, 80], [940, 84],
  [985, 82], [998, 122], [1010, 158], [1025, 122], [1045, 82],                  // Kraken Firth
  // the Rime's short east coast: Skald Bay, the Jarl's Fjord
  [1062, 90], [1085, 120], [1105, 160], [1090, 200], [1110, 235], [1135, 270], [1150, 310],
  [1140, 330], [1120, 345], [1102, 355], [1125, 365], [1160, 372],
  // the Hoar moor's cold shore, then the Hollowfen's drowned coast
  [1200, 392], [1232, 422], [1250, 448], [1290, 440], [1350, 432], [1405, 455], [1450, 495],
  [1470, 540], [1438, 590], [1475, 640], [1420, 680],
  [1462, 730], [1410, 772], [1455, 820], [1428, 870], [1470, 920], [1410, 962], [1442, 1010], [1400, 1050],
  [1452, 1100], [1400, 1150], [1422, 1210], [1360, 1242], [1372, 1300], [1310, 1322], [1260, 1300],
  [1220, 1352], [1160, 1330], [1100, 1362], [1040, 1336], [980, 1372], [940, 1402],
  // the Long Estuary: east shore going north, with the Blackwater (the Wend's tidal reach) ...
  [905, 1400], [890, 1350], [876, 1280], [866, 1200], [858, 1120],
  [854, 1077], [898, 1042], [938, 988], [968, 922], [988, 851], [994, 775], [990, 700], [981, 644], [977, 641],
  [975, 646], [982, 700], [986, 775], [978, 849], [958, 918], [928, 982], [888, 1034], [846, 1067],
  [842, 990], [830, 945], [812, 912], [802, 902],
  // ... the head (the Aldwater comes in), the Kestrel Water (the Elder's tidal reach), the west shore going south
  [779, 908], [753, 894], [706, 869], [664, 832], [633, 782], [612, 727], [602, 671], [598, 632], [595, 628],
  [592, 632], [594, 673], [604, 729], [623, 786], [656, 840], [700, 879], [747, 906], [773, 920],
  [778, 960], [770, 1020], [762, 1090], [752, 1170], [742, 1250], [732, 1330], [722, 1398],
  // the Greenwood's south coast: Gullwick-side sands, a cape, sandy bays
  [690, 1385], [640, 1372], [600, 1345], [560, 1332], [520, 1352], [482, 1388], [440, 1362], [400, 1332], [350, 1322],
  [300, 1346], [250, 1362], [200, 1342], [150, 1332], [90, 1290],
  // the Greenwood's west coast, south to north (Ravenscar's cape), up to the Greyfells' foot
  [105, 1230], [70, 1180], [60, 1120], [85, 1070], [60, 1020], [70, 960], [100, 900], [120, 850], [140, 810],
  [156, 772], [130, 730], [95, 700], [80, 650], [100, 615], [150, 598], [200, 590],
];

// The Aldwater above the split, the two arms round Kingshold, and below the join.
const SPLIT = [768, 615], JOIN = [772, 772];
const WEST_ARM = [[742, 640], [726, 670], [722, 705], [730, 740], [752, 765]];
const EAST_ARM = [[796, 640], [812, 672], [816, 705], [808, 740], [792, 765]];

// The ridge the Rimewater stands behind: the Greyfells, the Rimewall, the Hoar Downs (shared by the regions).
const RIDGE = [[232, 580], [240, 580], [300, 582], [372, 582], [440, 578], [500, 574], [575, 565], [600, 548],
  [660, 524], [720, 512], [765, 508], [810, 512], [870, 524], [930, 548], [958, 575], [990, 560], [1060, 540],
  [1125, 512], [1185, 478], [1215, 445], [1232, 410]];
// The Kestrel Water and the Blackwater, centrelines from head to estuary (region edges run down them).
const KESTREL = [[595, 628], [598, 672], [608, 728], [628, 784], [660, 836], [703, 874], [750, 900], [776, 914]];
// The Long Estuary's mid-line from the Aldwater's head to the sea.
const ESTUARY = [[776, 914], [795, 940], [805, 1000], [810, 1060], [812, 1100], [806, 1250], [812, 1490]];
const BLACK = [[978, 645], [986, 700], [990, 775], [983, 850], [963, 920], [933, 985], [893, 1038], [850, 1072]];

export default {
  name: "J: the great river, joined by land",
  note:
    "I's great river with the outer regions joined by land. The Aldwater rises in the Rime's glaciers, cuts the " +
    "Kingsgate Gorge, splits round Kingshold's island and runs into the Long Estuary, the Greenwood | Hollowfen " +
    "border. The Rimewall runs on west as the lower Greyfells to the sea (crossed at the Ravengate, taiga to the " +
    "north, deep wood to the south) and falls east to the Hoar Downs and the cold moor before the ground goes wet. " +
    "The estuary has three heads: the Aldwater's and two narrow tidal reaches up the Crownlands' sides, the Kestrel " +
    "Water and the Blackwater, which give the Crownlands their ports. The Crownlands are the smallest region. The " +
    "story is one clockwise trip that ends on the island.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    blob(150, 420, 12, 0.4), blob(800, 36, 10, 1.3), blob(1150, 140, 10, 2.0),              // the Rime's isles
    blob(26, 1000, 10, 0.7), blob(330, 1398, 11, 1.1),                                       // the Greenwood's
    blob(1496, 960, 9, 0.3), blob(1232, 1400, 10, 1.9), blob(1495, 700, 7, 2.4),             // the fen's
  ],

  // An exact partition: every border is a line two regions share (the kit paints later regions on top but
  // checks the first match, so regions must not overlap on land).
  regions: {
    crown: [[595, 628], [585, 600], ...RIDGE.slice(6, 15), [975, 605], ...BLACK, [830, 1080], ...ESTUARY.slice(0, 4).reverse(),
      ...KESTREL.slice(1, -1).reverse()],
    rime: [[-60, -60], [1580, -60], [1580, 380], [1262, 384], ...RIDGE.slice().reverse(), [150, 560], [-60, 560]],
    hollow: [...RIDGE.slice(14), [1262, 384], [1580, 380], [1580, 1490], ...ESTUARY.slice(4).reverse(), [830, 1080],
      ...BLACK.slice().reverse(), [975, 605]],
    greenwood: [[-60, 560], [150, 560], ...RIDGE.slice(0, 7), [585, 600], ...KESTREL, ...ESTUARY.slice(1), [-60, 1490]],
  },

  ranges: [
    // the Rimewall: west of the Greyhelm Pass, between the pass and the gorge, east of the gorge
    { pts: [[578, 562], [620, 534], [668, 520]], w: 26 },
    { pts: [[712, 512], [742, 507]], w: 26 },
    { pts: [[790, 507], [850, 512], [910, 532], [955, 570]], w: 26 },
    // the Greyfells, the wall's lower western spur, with the Ravengate between its two parts
    { pts: [[560, 568], [500, 574], [440, 578], [372, 582]], w: 18 },
    { pts: [[300, 582], [255, 580]], w: 16 },
    // the Hoar Downs (low), the wall's east end falling to the moor; the moor road between the two parts
    { pts: [[985, 562], [1060, 540], [1125, 512]], w: 12 },
    { pts: [[1195, 462], [1222, 425]], w: 12 },
    // the Rimewater's mountains: the Hrafnfells west of the Aldwater, the Ice Crown east of it
    { pts: [[420, 330], [480, 360], [540, 400]], w: 22 },
    { pts: [[800, 310], [880, 325], [960, 345], [1020, 380]], w: 26 },
    // the Barrow Downs (low), in the south of the fen
    { pts: [[1170, 1160], [1240, 1138], [1320, 1118]], w: 12 },
  ],

  rivers: [
    // THE GREAT RIVER: from the glacier, through the gorge, down the west arm, to the estuary's head
    { name: "The Aldwater", w: 7, pts: [[552, 212], [564, 229], [620, 310], [680, 380], [730, 440], [760, 485],
      [765, 525], [767, 565], SPLIT, ...WEST_ARM, JOIN, [778, 830], [786, 872], [800, 900]] },
    { name: "Kingshold's east arm", w: 6, pts: [SPLIT, ...EAST_ARM, JOIN] },
    { name: "The Elder", w: 5, pts: [[455, 662], [520, 645], [560, 636], [590, 629]] },
    { name: "The Iron Brook", w: 3, pts: [[722, 640], [690, 688], [660, 712], [630, 732], [612, 738]] },
    { name: "The Wend", w: 5, pts: [[1142, 948], [1100, 925], [1075, 910], [1050, 882], [1030, 855], [1005, 843], [984, 840]] },
    { name: "The Hoar", w: 4, pts: [[1080, 600], [1040, 612], [1005, 630], [982, 642]] },
    // Greenwood
    { name: "Thornbrook", w: 4, pts: [[560, 1000], [620, 1030], [690, 1060], [730, 1072], [768, 1075]] },
    { name: "The Millrace", w: 4, pts: [[605, 1110], [635, 1158], [650, 1205], [662, 1265], [664, 1368]] },
    { name: "Wolfrun", w: 4, pts: [[335, 1000], [272, 1030], [215, 1050], [150, 1056], [66, 1035]] },
    // Rimewater
    { name: "The Isa", w: 4, pts: [[390, 410], [340, 385], [290, 372], [250, 380], [212, 386]] },
    { name: "The Drake", w: 4, pts: [[985, 320], [962, 262], [945, 232], [925, 210], [915, 150], [920, 82]] },
    // Hollowfen
    { name: "Grave Water", w: 4, pts: [[1118, 532], [1160, 520], [1205, 545], [1250, 575]] },
    { name: "The Bellwater", w: 4, pts: [[1270, 480], [1330, 500], [1365, 535], [1385, 575], [1430, 590], [1450, 585]] },
    { name: "The Lantern", w: 4, pts: [[1300, 718], [1340, 738], [1375, 755], [1420, 762], [1458, 780]] },
    { name: "The Drown", w: 4, pts: [[1256, 972], [1290, 1008], [1320, 1030], [1370, 1060], [1440, 1080]] },
    { name: "Cairn Water", w: 4, pts: [[1180, 1000], [1160, 1060], [1145, 1115], [1130, 1200], [1124, 1345]] },
  ],

  lakes: [
    // Greenwood
    { name: "Foxmere", x: 565, y: 1262, rx: 18, ry: 10 },
    { name: "Oakmere", x: 470, y: 1242, rx: 18, ry: 10 },
    { name: "Bramble Tarn", x: 382, y: 1150, rx: 12, ry: 8 },
    // Crownlands
    { name: "Ford Mere", x: 685, y: 726, rx: 12, ry: 7 },
    { name: "The Muster Tanks", x: 928, y: 925, rx: 10, ry: 6 },
    { name: "Undercliff Tarn", x: 885, y: 710, rx: 10, ry: 6 },
    // Rimewater
    { name: "Frostmere", x: 312, y: 247, rx: 16, ry: 9 },
    { name: "Bergwater", x: 852, y: 196, rx: 16, ry: 9 },
    // Hollowfen
    { name: "The Drowned Heart", x: 1200, y: 960, rx: 58, ry: 36 },
    { name: "Saltgrave Pool", x: 1255, y: 490, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1345, y: 522, rx: 10, ry: 6 },
    { name: "Bell Pool", x: 1405, y: 560, rx: 9, ry: 6 },
    { name: "The Stillmere", x: 1410, y: 690, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1360, y: 775, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1400, y: 870, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 1375, y: 965, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 1070, y: 1100, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1090, y: 932, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 1048, y: 873, rx: 10, ry: 6 },
  ],

  woods: [
    { x: 520, y: 705, rx: 62, ry: 52 },                                       // the Eldwood
    { x: 330, y: 630, rx: 70, ry: 28 },                                       // the deep wood under the Greyfells
    { x: 360, y: 520, rx: 80, ry: 26 },                                       // snowline taiga above them
    { x: 300, y: 930, rx: 70, ry: 50 }, { x: 420, y: 1080, rx: 50, ry: 34 }, { x: 250, y: 1240, rx: 45, ry: 30 },
    { x: 860, y: 640, rx: 26, ry: 18 },                                       // the King's Chase
    { x: 1270, y: 1060, rx: 55, ry: 30 }, { x: 1300, y: 640, rx: 45, ry: 28 }, { x: 1000, y: 1200, rx: 50, ry: 40 },
    { x: 700, y: 250, rx: 50, ry: 28 }, { x: 1060, y: 420, rx: 45, ry: 24 },
  ],

  places: [
    { name: "Kingshold", x: 769, y: 678, kind: "capital" },
    { name: "West Bridge", x: 722, y: 690, kind: "pass" },
    { name: "East Bridge", x: 816, y: 690, kind: "pass" },
    { name: "Kingsgate Gorge", x: 766, y: 500, kind: "pass" },
    { name: "Greyhelm Pass", x: 690, y: 515, kind: "pass" },
    { name: "The Ravengate", x: 336, y: 582, kind: "pass" },
    { name: "The Moor Road", x: 1158, y: 492, kind: "pass" },
    { name: "Dust Bridge", x: 984, y: 842, kind: "pass" },
    { name: "Glacier of the Ald", x: 545, y: 200, kind: "ruin" },
    { name: "Jarlshall", x: 1040, y: 280, kind: "hall" },
    { name: "Gullhaven", x: 520, y: 1330, kind: "port" },
    { name: "Saltmouth", x: 1440, y: 1100, kind: "port" },
    { name: "First King's Barrow", x: 1240, y: 1170, kind: "ruin" },
  ],

  labels: [
    { t: "THE GREENWOOD", x: 330, y: 860, size: 12 },
    { t: "THE RIMEWATER", x: 640, y: 330, size: 12 },
    { t: "THE HOLLOWFEN", x: 1250, y: 820, size: 12 },
    { t: "THE CROWNLANDS", x: 700, y: 620, size: 8 },
    { t: "The Rimewall", x: 870, y: 490, size: 7 },
    { t: "The Greyfells", x: 450, y: 555, size: 7 },
    { t: "The Hoar Downs", x: 1090, y: 505, size: 7 },
    { t: "The Ice Crown", x: 920, y: 300, size: 7 },
    { t: "The Hrafnfells", x: 470, y: 330, size: 7 },
    { t: "The Eldwood", x: 520, y: 760, size: 7 },
    { t: "The Barrow Downs", x: 1250, y: 1180, size: 6 },
    { t: "The Aldwater", x: 690, y: 420, size: 6 },
    { t: "The Kestrel Water", x: 610, y: 860, size: 6 },
    { t: "The Blackwater", x: 1015, y: 990, size: 6 },
    { t: "The Long Estuary", x: 812, y: 1240, size: 8 },
    { t: "The Whale Road", x: 760, y: 30, size: 11 },
    { t: "The Western Ocean", x: 70, y: 500, size: 9 },
    { t: "The Sunrise Sea", x: 1350, y: 300, size: 9 },
    { t: "The Southern Sea", x: 900, y: 1415, size: 9 },
  ],

  pos: {
    // ---- Greenwood: clockwise from the outpost at the estuary's head round to the Warrens under the Ravengate ----
    gw1: [695, 960],           // the Vale Road
    gw2: [700, 1063],          // Thornbrook
    gullwick: [730, 1155],     // Gullwick Sands, on the estuary's west shore
    millrace: [650, 1205],
    foxmere: [560, 1240],
    gw3: [465, 1215],          // Oakmere
    bramblewick: [378, 1172],
    gw4: [290, 1115],          // the Barrowfields
    wolfrun: [215, 1050],
    thistlecrag: [190, 958],
    kingstones: [215, 865],
    ravenscar: [176, 776],     // the cape on the west coast
    blackbriar: [230, 705],
    cinderholt: [318, 672],
    gw5: [400, 630],           // the Warrens, in the hills under the Ravengate
    // ---- Rimewater: from Frostwake Strand below the pass, up the west coast, east along the fjords ----
    frostwake: [258, 505],
    skerryway: [250, 428],
    icefjord: [290, 372],      // on the Isa
    whalebone: [212, 314],
    frostmere: [295, 262],
    runestead: [385, 228],
    wolfsound: [475, 190],
    glacierfoot: [564, 229],   // the Aldwater's source
    sealrocks: [652, 192],
    saltreach: [738, 155],
    bergwater: [835, 178],
    drakesfell: [925, 210],
    krakenfirth: [1012, 180],
    skaldhold: [1090, 238],
    jarlsfjord: [1110, 330],   // on the Rime's east coast; the moor road leads south from here
    // ---- Hollowfen: down the moor road, along the drowned coast, in to the Wend ----
    hl1: [1160, 520],          // the Grave Road
    saltgrave: [1240, 466],
    hl2: [1330, 500],          // the Sunken Causeway
    bellmarsh: [1385, 575],
    stillmere: [1395, 665],
    lanternfen: [1375, 755],
    abbeymere: [1385, 848],
    hl3: [1360, 942],          // Wightwood
    drownholm: [1320, 1030],
    barrowdowns: [1240, 1092],
    hl4: [1145, 1115],         // the Cairnfields
    reedmaze: [1055, 1078],
    lichgate: [1030, 990],
    deadweir: [1075, 910],     // on the Wend
    hl5: [1030, 855],          // the Throne of Dust, on the Wend above the Blackwater
    // ---- Crownlands: over the Dust Bridge, once round the basin, in to the island ----
    ir1: [915, 820],           // the King's Road
    muster: [905, 905],
    ir2: [868, 958],           // Stonewatch
    brinewick: [835, 918],     // the port at the estuary's head
    ironmouth: [785, 850],     // on the Aldwater above its mouth
    gallowscross: [700, 800],
    ir3: [660, 712],           // Ironford, on the Iron Brook
    kestrel: [615, 628],       // the port at the Kestrel Water's head
    ir4: [682, 568],           // Greyhelm, under the pass
    coldwater: [766, 568],     // on the Aldwater below the gorge
    crowstair: [838, 560],
    wardenmoor: [905, 592],
    blackcliff: [958, 632],    // the port at the Blackwater's head
    undercliff: [870, 690],
    ir5: [769, 702],           // the Citadel Gate, on the river island
  },
};
