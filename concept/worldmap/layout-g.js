// ============ World map rework, round 1c, option G: F WITHOUT THE RING (the owner's pick, reworked) ============
// Brief: art/briefs/worldmap-round1.md, "Round 1c". Format: the header of ./kit.js.
//
// THE IDEA. One continent. Three long firths reach in from the ocean between the outer regions
// (Frostwake Bay in the west, Mourning Bay in the east, the King's Gulf in the south) and all but
// meet: between their heads lies the Crownlands, a lowland basin. The only ring of water is round
// the CAPITAL: the basin's rivers gather into a loop round the city's rock (the Citadel Gate, the
// campaign's last level), and leave as one river, the Kingsflow, south to the head of the Gulf.
//
// HOW EACH BORDER IS MADE
//   Crownlands | Rimewater   THE FROSTWALL, an alpine chain from firth head to firth head, backed by the
//                            Whitefell icefield. One pass: Frostgate. Its south slopes feed the capital.
//   Crownlands | Greenwood   THE CRAG LINE, the basin's rim: an escarpment from Kestrel's crag at the west
//                            firth's head round to Blackcliff on the Gulf, cliffs facing out over the
//                            Eaveswood, the great forest at its foot. One gap: the Valegate (the Vale Road).
//   Crownlands | Hollowfen   THE WEND: the land sinks east into fen. The Wend rises in the Sallows, a marshy
//                            col a mile from tidewater at the east firth's head, and wanders south-west to
//                            the Gulf, farmland on its right bank, fen on its left.
//   Greenwood | Rimewater    Frostwake Bay and its firth (sea).
//   Rimewater | Hollowfen    Mourning Bay and its firth (sea).
//   Greenwood | Hollowfen    the King's Gulf (sea).
//
// THE WATER (sources first)
//   Off the Frostwall, south: Ford Water and Iron Beck -> the capital's loop -> the Kingsflow -> the Gulf.
//   Off the Crag Line's dip slope, east: Coldwater -> the loop. Off its cliff foot, south: Thornbrook.
//   Off the Whitefell, north: the Isa -> Frostwake Firth; Glacier Water -> the north coast.
//   Off Drakesfell: the Drake -> Mourning Firth.
//   Greenwood: the Thistle Fells shed the Wolfrun west; the Millrace and Thornbrook run to the south coast.
//   Hollowfen: the Drowned Heart, a great mere, spills three ways: Lantern Water north-west to the firth,
//   Weir Stream west to the Wend, Drownwater south to the ocean.

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});
const loop = (x, y, r) => [0, 1, 2, 3, 4, 5, 6, 7, 0].map((i) => [x + Math.cos(i * 0.7854 - 1.5708) * r, y + Math.sin(i * 0.7854 - 1.5708) * r]);

// the three natural borders of the Crownlands, as lines (shared by the ranges / rivers and the regions)
const FROSTWALL = [[598, 628], [650, 578], [750, 552], [850, 578], [902, 628]];
const CRAGLINE = [[572, 690], [545, 760], [555, 840], [600, 915], [665, 965], [700, 985]];
const WEND = [[940, 685], [947, 705], [960, 740], [965, 780], [958, 840], [920, 905], [860, 950], [805, 985], [772, 1003]];
const W_HEAD = [585, 650], E_HEAD = [915, 650];
// the firths' mid-lines, head outward
const W_AXIS = [[490, 615], [410, 592], [320, 580], [220, 575], [-60, 575]];
const E_AXIS = [[1010, 615], [1090, 592], [1180, 580], [1280, 575], [1560, 575]];

const COAST = [
  // the King's Gulf: west shore, head to mouth
  [735, 992], [738, 1040], [725, 1110], [700, 1190], [672, 1265], [655, 1335],
  // the Greenwood's south coast: Gull Head, Gullwick Sands, the long strands, the south-west horn
  [610, 1352], [560, 1330], [505, 1250], [452, 1157], [410, 1240], [385, 1310], [330, 1340], [270, 1322], [215, 1340],
  [165, 1300], [150, 1245], [95, 1228], [75, 1165], [115, 1120], [138, 1060], [100, 1010], [62, 950], [100, 890],
  [112, 835], [70, 790], [82, 730], [60, 690],
  // Frostwake Bay: south shore in to the head, north shore out
  [95, 655], [220, 615], [320, 598], [410, 603], [490, 623], W_HEAD, [490, 607], [410, 581], [320, 562], [220, 535], [95, 495],
  // the Rime: the west coast, Whalebone Fjord, the north coast and its fjords, the slanting north-east
  [80, 440], [120, 385], [180, 345], [240, 318], [320, 372], [392, 412], [335, 350], [275, 295],
  [300, 267], [370, 245], [450, 234], [530, 226], [600, 231], [622, 273], [632, 332], [650, 273], [662, 233],   // Wolfsound
  [720, 226], [775, 231], [790, 278], [803, 336], [870, 338], [882, 278], [896, 235],                            // the Seal Fjord
  [960, 240], [1040, 253], [1120, 273], [1200, 300], [1270, 360], [1340, 425], [1405, 495],
  // Mourning Bay: north shore in (with Kraken Firth, a side arm), south shore out
  [1280, 535], [1180, 562], [1130, 562], [1114, 522], [1096, 566], [1010, 607], E_HEAD, [1010, 623], [1090, 603],
  [1180, 598], [1280, 615], [1405, 655],
  // the Hollowfen: a drowned, ragged coast
  [1440, 700], [1400, 725], [1425, 770], [1395, 800], [1440, 835], [1405, 870], [1450, 915], [1410, 955], [1445, 1010],
  [1395, 1040], [1430, 1085], [1385, 1120], [1420, 1175], [1360, 1195], [1375, 1250], [1310, 1240], [1290, 1295],
  [1235, 1265], [1200, 1320], [1150, 1275], [1120, 1335], [1085, 1290], [1040, 1345], [990, 1300], [950, 1350],
  [900, 1315], [860, 1340],
  // the King's Gulf: east shore, mouth to head
  [835, 1270], [800, 1190], [775, 1110], [762, 1040], [765, 992],
];

export default {
  name: "G: three firths and a basin",
  note:
    "One continent; three long firths reach in between the outer regions and almost meet. The Crownlands are the lowland " +
    "basin between their heads, walled by the Frostwall (north, pass: Frostgate), rimmed by the Crag Line escarpment over " +
    "the Eaveswood (south-west, gap: the Valegate) and open to the fen along the river Wend (south-east). The basin's " +
    "rivers gather in a loop round the capital, the only ring of water, and leave as the Kingsflow to the King's Gulf. " +
    "The story is one clockwise trip round the rim and a spiral inward to the Citadel.",
  size: { w: 1500, h: 1400 },

  land: [
    COAST,
    blob(45, 1285, 11, 0.4), blob(38, 880, 8, 1.2), blob(45, 576, 8, 0.3),                 // Greenwood: the Horn Rocks, the Holm, Baywatch
    blob(150, 268, 10, 2.0), blob(505, 120, 9, 0.7), blob(700, 110, 7, 1.5), blob(1150, 195, 9, 0.9), blob(1290, 300, 6, 2.4),  // Rime skerries
    blob(1456, 576, 8, 1.1),
    blob(1478, 770, 7, 0.2), blob(1485, 965, 8, 1.6), blob(1462, 1140, 6, 0.8), blob(1265, 1350, 8, 2.1), blob(1015, 1380, 6, 0.5),  // drowned fen isles
    blob(752, 1378, 8, 0.5),                                                                // Gatelight
  ],

  // crown FIRST. Every boundary is one of the border lines above, or a firth's mid-line.
  regions: {
    crown: [W_HEAD, ...FROSTWALL, E_HEAD, ...WEND.map(([x, y]) => [x - 5, y]), [750, 994], [735, 994], ...[...CRAGLINE].reverse()],
    greenwood: [...[...W_AXIS].reverse(), W_HEAD, ...CRAGLINE, [735, 994], [750, 1000], [750, 1460], [-60, 1460]],
    rime: [[-60, -60], [1560, -60], ...[...E_AXIS].reverse(), E_HEAD, ...[...FROSTWALL].reverse(), W_HEAD, ...W_AXIS],
    hollow: [...[...E_AXIS].reverse().map(([x, y]) => [x, y + 2]), [915, 652], ...WEND, [752, 1000], [752, 1460], [1560, 1460]],
  },

  ranges: [
    { pts: FROSTWALL, w: 30 },                                                              // the Frostwall
    { pts: [[600, 520], [680, 470], [780, 455], [880, 470], [950, 510]], w: 40 },           // the Whitefell
    { pts: [[1030, 385], [1100, 400], [1160, 440]], w: 20 },                                // Drakesfell
    { pts: CRAGLINE, w: 16 },                                                               // the Crag Line
    { pts: [[235, 735], [300, 750], [360, 790]], w: 12 },                                   // the Thistle Fells
  ],

  rivers: [
    // the Crownlands
    { name: "Ford Water", w: 4, pts: [[680, 578], [675, 625], [700, 690], [730, 750], [744, 791]] },
    { name: "Iron Beck", w: 4, pts: [[845, 580], [835, 622], [815, 690], [785, 750], [766, 782], [758, 792]] },
    { name: "Coldwater", w: 4, pts: [[570, 800], [598, 825], [650, 838], [700, 832], [721, 824]] },
    { name: "The Citadel's loop", w: 5, even: true, pts: loop(750, 820, 30) },
    { name: "The Kingsflow", w: 7, even: true, pts: [[750, 850], [752, 900], [750, 950], [750, 990]] },
    { name: "The Wend", w: 6, pts: WEND },
    // the Greenwood
    { name: "Thornbrook", w: 4, pts: [[580, 930], [545, 1000], [525, 1085], [560, 1170], [600, 1260], [625, 1345]] },
    { name: "The Millrace", w: 4, pts: [[400, 1020], [370, 1105], [345, 1200], [338, 1335]] },
    { name: "Wolfrun", w: 5, pts: [[335, 808], [250, 790], [175, 775], [76, 772]] },
    // the Hollowfen
    { name: "Lantern Water", w: 5, pts: [[1250, 880], [1300, 808], [1262, 790], [1215, 775], [1165, 715], [1090, 680], [1062, 640], [1058, 612]] },
    { name: "Weir Stream", w: 4, pts: [[1132, 910], [1040, 935], [975, 960], [940, 935], [924, 912]] },
    { name: "Drownwater", w: 5, pts: [[1235, 935], [1285, 1040], [1262, 1115], [1195, 1140], [1135, 1100], [1095, 1160], [1088, 1288]] },
    // the Rimewater
    { name: "The Isa", w: 4, pts: [[590, 500], [490, 492], [385, 515], [360, 550], [355, 570]] },
    { name: "Glacier Water", w: 4, pts: [[720, 455], [715, 375], [712, 290], [716, 238]] },
    { name: "The Drake", w: 4, pts: [[1085, 490], [1052, 464], [1030, 442], [1024, 400], [1034, 335], [1046, 268]] },
  ],

  lakes: [
    { name: "Foxmere", x: 275, y: 1090, rx: 20, ry: 12 },
    { name: "Oakmere", x: 205, y: 1025, rx: 20, ry: 12 },
    { name: "Bramble Tarn", x: 177, y: 923, rx: 12, ry: 8 },
    { name: "The Muster Tanks", x: 920, y: 790, rx: 9, ry: 6 },
    { name: "Ford Pool", x: 660, y: 640, rx: 10, ry: 6 },
    { name: "Undercliff Tarn", x: 795, y: 888, rx: 9, ry: 6 },
    { name: "Saltgrave Pool", x: 1030, y: 660, rx: 9, ry: 6 },
    { name: "Causeway Mere", x: 1095, y: 700, rx: 10, ry: 6 },
    { name: "Bell Pool", x: 1175, y: 735, rx: 10, ry: 6 },
    { name: "The Stillmere", x: 1260, y: 735, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1320, y: 795, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1355, y: 900, rx: 18, ry: 11 },
    { name: "Wight Pool", x: 1345, y: 978, rx: 10, ry: 7 },
    { name: "The Drowned Heart", x: 1190, y: 900, rx: 60, ry: 45 },
    { name: "The Reedmaze", x: 1050, y: 1105, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 990, y: 945, rx: 9, ry: 6 },
    { name: "The Dust Mere", x: 938, y: 895, rx: 9, ry: 6 },
    { name: "Frostmere", x: 480, y: 375, rx: 18, ry: 10 },
    { name: "Bergwater", x: 973, y: 378, rx: 18, ry: 10 },
  ],

  woods: [
    // the Eaveswood, at the Crag Line's foot; the Deepwood toward the Warrens; the Greenwood's own woods
    { x: 500, y: 850, rx: 34, ry: 60 }, { x: 560, y: 965, rx: 34, ry: 26 }, { x: 650, y: 1030, rx: 40, ry: 26 },
    { x: 440, y: 730, rx: 40, ry: 22 }, { x: 330, y: 940, rx: 55, ry: 40 }, { x: 250, y: 1210, rx: 45, ry: 26 },
    // the Crownlands: the Kingswood, larch under the wall
    { x: 760, y: 700, rx: 32, ry: 20 }, { x: 850, y: 770, rx: 20, ry: 14 },
    // the Rime: taiga on the Whitefell's seaward side
    { x: 560, y: 440, rx: 50, ry: 20 }, { x: 850, y: 415, rx: 45, ry: 16 }, { x: 1170, y: 490, rx: 40, ry: 22 }, { x: 240, y: 440, rx: 60, ry: 28 },
    // the fen: carr and wightwood
    { x: 1300, y: 1150, rx: 45, ry: 28 }, { x: 900, y: 1130, rx: 45, ry: 40 }, { x: 1080, y: 820, rx: 30, ry: 20 },
  ],

  places: [
    { name: "The Capital", x: 763, y: 807, kind: "capital" },
    // passes, gaps, crossings
    { name: "Frostgate Pass", x: 750, y: 556, kind: "pass" },
    { name: "The Valegate", x: 628, y: 938, kind: "pass" },
    { name: "Frostwake Ferry", x: 548, y: 632, kind: "pass" },
    { name: "Jarl's Crossing", x: 952, y: 648, kind: "pass" },
    { name: "Dust Bridge", x: 898, y: 897, kind: "pass" },
    { name: "Blackcliff Bridge", x: 752, y: 945, kind: "pass" },
    // the Crownlands
    { name: "Northfort", x: 722, y: 592, kind: "fort" },
    { name: "Elmstow Abbey", x: 838, y: 728, kind: "hall" },
    { name: "The Collegium", x: 665, y: 752, kind: "hall" },
    // the Greenwood
    { name: "Greenhythe", x: 128, y: 1128, kind: "port" },
    { name: "Mereham", x: 300, y: 990, kind: "town" },
    { name: "Oldwatch Tower", x: 140, y: 960, kind: "ruin" },
    { name: "Baywatch", x: 250, y: 632, kind: "ruin" },
    // the Rimewater
    { name: "Hrafnsted", x: 300, y: 420, kind: "hall" },
    { name: "Ulfheim", x: 545, y: 300, kind: "town" },
    { name: "Jarlshall", x: 990, y: 562, kind: "hall" },
    { name: "Stormhaven", x: 1210, y: 330, kind: "port" },
    // the Hollowfen
    { name: "Lychford", x: 1015, y: 790, kind: "town" },
    { name: "Saltmouth", x: 1392, y: 1112, kind: "port" },
    { name: "First King's Barrow", x: 1230, y: 1190, kind: "ruin" },
    { name: "Drowned Minster", x: 1330, y: 1228, kind: "ruin" },
    { name: "Gatelight", x: 752, y: 1378, kind: "isle" },
  ],

  labels: [
    { t: "THE GREENWOOD", x: 330, y: 870, size: 12 },
    { t: "THE RIMEWATER", x: 1150, y: 360, size: 12 },
    { t: "THE HOLLOWFEN", x: 1210, y: 1020, size: 12 },
    { t: "THE CROWNLANDS", x: 752, y: 725, size: 10 },
    { t: "The Frostwall", x: 680, y: 540, size: 7 },
    { t: "The Whitefell", x: 790, y: 432, size: 8 },
    { t: "Drakesfell", x: 1110, y: 385, size: 6 },
    { t: "The Crag Line", x: 505, y: 790, size: 7 },
    { t: "The Eaveswood", x: 490, y: 905, size: 7 },
    { t: "The Deepwood", x: 430, y: 722, size: 6 },
    { t: "Thistle Fells", x: 300, y: 735, size: 6 },
    { t: "The Sallows", x: 1005, y: 742, size: 6 },
    { t: "The Wend", x: 990, y: 860, size: 6 },
    { t: "Kingsflow", x: 775, y: 960, size: 5 },
    { t: "The Drowned Heart", x: 1190, y: 903, size: 6 },
    { t: "Frostwake Bay", x: 150, y: 578, size: 8 },
    { t: "Mourning Bay", x: 1345, y: 578, size: 8 },
    { t: "The King's Gulf", x: 752, y: 1290, size: 8 },
    { t: "Gullwick Sands", x: 452, y: 1275, size: 6 },
    { t: "Whalebone Fjord", x: 235, y: 300, size: 6 },
    { t: "Seal Fjord", x: 838, y: 235, size: 6 },
    { t: "Kraken Firth", x: 1150, y: 545, size: 5 },
    { t: "The Whale Road", x: 750, y: 70, size: 11 },
    { t: "The Sundering Sea", x: 95, y: 1372, size: 9 },
    { t: "The Grey Deep", x: 1400, y: 1372, size: 9 },
  ],

  pos: {
    // ---- Greenwood: clockwise from the outpost under the Valegate to the Warrens under the Crag Line ----
    gw1: [595, 1025],          // the Vale Road: the abandoned outpost below the Valegate, a ride from the capital
    gw2: [525, 1085],          // Thornbrook
    gullwick: [450, 1135],     // Gullwick Sands
    millrace: [370, 1105],
    foxmere: [295, 1068],
    gw3: [235, 1010],          // Oakmere
    bramblewick: [200, 935],
    gw4: [185, 855],           // the Barrowfields: downland above the ocean
    wolfrun: [175, 775],
    thistlecrag: [200, 700],   // the Thistle Fells' seaward end
    kingstones: [275, 672],
    ravenscar: [345, 620],     // a sea cliff on Frostwake Bay
    blackbriar: [405, 665],
    cinderholt: [485, 690],    // the Deepwood
    gw5: [520, 755],           // the Warrens: hills under the Crag Line
    // ---- Crownlands: in over the Wend, anticlockwise round the basin, in to the capital ----
    ir1: [870, 875],           // the King's Road
    muster: [905, 800],
    ir2: [900, 730],           // Stonewatch
    brinewick: [897, 662],     // the port at the east firth's head
    ironmouth: [835, 622],     // Iron Beck comes out of the Frostwall
    gallowscross: [755, 645],  // the crossroads under Frostgate
    ir3: [675, 625],           // Ironford, on Ford Water
    kestrel: [603, 662],       // the sea crag at the west firth's head
    ir4: [590, 745],           // Greyhelm: the Crag Line's north end
    coldwater: [598, 825],
    crowstair: [640, 890],
    wardenmoor: [690, 935],    // the moor on the scarp's back
    blackcliff: [726, 975],    // the scarp meets the Gulf
    undercliff: [780, 900],
    ir5: [744, 829],           // the Citadel Gate, inside the river's loop
    // ---- Hollowfen: from the Sallows round the Drowned Heart to the Wend ----
    hl1: [950, 705],           // the Grave Road, on the young Wend
    saltgrave: [1015, 645],    // Saltgrave Strand, on Mourning Firth
    hl2: [1090, 680],
    bellmarsh: [1165, 715],
    stillmere: [1240, 750],
    lanternfen: [1300, 808],
    abbeymere: [1330, 885],
    hl3: [1325, 968],          // Wightwood
    drownholm: [1285, 1040],
    barrowdowns: [1215, 1085], // the fen's one dry rise
    hl4: [1135, 1100],         // the Cairnfields
    reedmaze: [1055, 1080],
    lichgate: [990, 1030],
    deadweir: [975, 960],
    hl5: [923, 907],           // the Throne of Dust, on the Wend's fen bank by the Dust Bridge
    // ---- Rimewater: from the west firth's head round the Whitefell by the fjord heads to the east firth's head ----
    frostwake: [520, 598],
    skerryway: [445, 572],
    icefjord: [385, 515],      // the Isa
    whalebone: [395, 432],     // the head of Whalebone Fjord
    frostmere: [470, 400],
    runestead: [550, 375],
    wolfsound: [632, 352],
    glacierfoot: [715, 375],   // under the Whitefell's glacier
    sealrocks: [798, 355],
    saltreach: [878, 356],
    bergwater: [955, 395],
    drakesfell: [1030, 442],
    krakenfirth: [1096, 510],
    skaldhold: [1036, 578],
    jarlsfjord: [955, 610],    // the Jarl's Fjord: the east firth's head
  },
};
