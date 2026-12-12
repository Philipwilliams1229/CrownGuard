// ============ World map rework, round 2, option N: HEADLAND AND GULF (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 2". Format: the header of ./kit.js.
//
// THE IDEA. One mainland wrapped round ONE deep gulf, the Kingsgulf, that comes in from the south through the
// Narrows and runs north-north-east to a drowned head. The Crownlands are the headland between the gulf and the
// Sunrise Sea, hung on the mainland by a narrow neck (the King's Gap through the Crownscarp) between the gulf's head
// and Mourn Bay. Round the gulf, clockwise, stand the Greenwood (its west shore and the whole south-west), the
// Rimewater (the north, behind the Greyfells and the Rime Edge), the Hollowfen (the drowned ground at the gulf's head
// and east to Mourn Bay) and the Crownlands: the story's march is one clockwise trip round the gulf, from the Vale
// Road outpost at the Narrows to Kingshold, which faces it across the same Narrows.
//
// THE WATER. The Aldwater rises at the Glacier of the Ald under the Ice Crown, runs south-east across the Rimewater,
// cuts the Aldgate Gorge between the Greyfells and the Rime Edge, crosses the fen's west and breaks into a drowned
// delta at the gulf's head. Jarl's Fjord is a long sea loch from the north coast down to the Rime Edge, its head
// (Saltgrave Strand) inside the fen. The Kingswater crosses the headland and splits round Kingshold's island just
// above its mouth at the headland's tip.
//
// THE BORDERS
//   Greenwood | Rimewater    the Greyfells, crossed at the Ravengate
//   Rimewater | Hollowfen    the Rime Edge (an escarpment), cut by the Aldgate Gorge; at the coast, Jarl's Fjord
//   Greenwood | Hollowfen    the soft one: meadow to reed to fen across the Aldwater's lower course and delta
//   Hollowfen | Crownlands   the Crownscarp across the neck (the King's Gap), the gulf's head and Mourn Bay
//   Greenwood | Crownlands   the Kingsgulf itself and the Narrows
//   Rimewater | Crownlands   they never touch
//
// THE COAST, by region: the Rimewater's west and north are shattered fjords with a few skerries; its north-east a
// smooth high cliff sweep. The Hollowfen's east coast is low, ragged and drowned, with two islets. The Crownlands
// are cliff all round (a sweep on the Sunrise Sea, Kestrel Head into the gulf). The Greenwood has a long smooth
// sandy west coast with one cape (Ravenscar), coves and river mouths on the south, beaches on the gulf.

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

const COAST = [
  // the Rimewater's western peninsula, overhanging the Greenwood: from the bay at the Greyfells' foot, west along
  // its south shore, then north up a shattered fjord coast
  [248, 482], [228, 452], [200, 440], [160, 444], [122, 438], [94, 448], [70, 428], [48, 400],
  [56, 372], [100, 358], [148, 340], [100, 347], [58, 352],                                // Skerry Sound
  [40, 320], [52, 296], [36, 270],
  [46, 240], [110, 252], [176, 258], [108, 244], [48, 224],                                // Ice Fjord
  [40, 206], [56, 192], [46, 180],
  [62, 172], [120, 186], [160, 186], [196, 178], [150, 170], [118, 172], [70, 154],                                // Whale Fjord
  [76, 128], [100, 112], [96, 90], [130, 72], [180, 60], [238, 62],
  [282, 100], [322, 146], [300, 96], [278, 58],                                            // Hrafn Fjord, cut south-east
  [320, 46], [362, 40], [410, 30], [438, 36],
  [444, 42], [450, 76], [456, 108], [462, 74], [468, 40],                                  // Wolfsound
  [520, 28], [570, 32], [604, 26],
  [614, 30], [621, 62], [628, 94], [635, 62], [642, 30],                                   // Seal Fjord
  // the Salt Reach: a shallow bay of low shore, then the glacier front bowing north, then Kraken Firth
  [670, 50], [700, 66], [730, 68], [760, 52], [792, 26], [840, 16], [888, 26],
  [914, 40], [924, 90], [932, 132], [940, 88], [950, 42], [996, 40], [1040, 56],          // Kraken Firth
  // JARL'S FJORD: a winding sea loch south to the Rime Edge, its head (Saltgrave Strand) in the fen
  [1036, 130], [1050, 190], [1078, 240], [1086, 290], [1070, 340], [1078, 390], [1110, 425], [1145, 432],
  [1172, 418], [1160, 380], [1128, 340], [1140, 290], [1130, 232], [1098, 180], [1090, 128], [1110, 74],
  // the Rimewater's north-east: one smooth high cliff sweep out to the Ness, a long cape pointing east
  [1170, 60], [1240, 52], [1300, 72], [1352, 110], [1420, 136], [1494, 160], [1486, 192], [1424, 214], [1440, 248], [1470, 276], [1446, 306], [1478, 344], [1452, 376],
  // the Hollowfen's drowned east coast
  [1478, 420], [1452, 448], [1492, 480], [1462, 514], [1494, 548], [1456, 584], [1478, 620], [1442, 650],
  // MOURN BAY, in to the neck
  [1380, 664], [1322, 672], [1262, 686], [1205, 706],
  // the Crownlands: a cliff sweep down the Sunrise Sea, the Iron's mouth, Blackcliff, round to the tip
  [1236, 742], [1300, 774], [1356, 812], [1392, 862], [1404, 910], [1388, 948], [1366, 968], [1384, 1000], [1412, 1040], [1400, 1090],
  [1372, 1128], [1366, 1190], [1318, 1240], [1250, 1284], [1200, 1312], [1160, 1328], [1100, 1336],
  [1040, 1336], [990, 1318], [956, 1284],                                                  // the tip: the Narrows' east side
  // the gulf's east shore (the Crownlands' cliffs), north to the neck; Kestrel Head and its road
  [962, 1222], [972, 1150], [984, 1082], [996, 1012], [1030, 986], [1078, 962], [1092, 936], [1064, 914],
  [1034, 904], [1036, 880], [1052, 812], [1070, 752], [1086, 708],
  // THE GULF'S DROWNED HEAD: ragged, the Aldwater's delta mouths
  [1070, 672], [1046, 656], [1022, 670], [996, 652], [970, 664], [946, 646], [924, 662],
  // the gulf's west shore (the Greenwood's beaches and coves), south to the Narrows
  [904, 702], [876, 762], [856, 830], [834, 890], [806, 918], [794, 952], [812, 990], [800, 1040], [786, 1110], [778, 1180],
  [782, 1240], [812, 1280], [842, 1300],                                                   // the Narrows' west cape
  // the Greenwood's long south-west strand, one diagonal of beaches and dunes: Gullwick's cove, river mouths
  [812, 1326], [760, 1332], [702, 1322], [660, 1335], [606, 1330], [585, 1316], [560, 1326], [515, 1320],
  [470, 1300], [430, 1270], [392, 1238], [356, 1198], [322, 1150], [292, 1098], [270, 1040], [236, 1020], [214, 975], [246, 996], [300, 992], [296, 955], [262, 935],
  [238, 910], [232, 860], [242, 800], [236, 770], [222, 748], [240, 724], [256, 690],     // Ravenscar's cape
  [252, 630], [258, 570], [262, 520],
];

// the shared borders
const GF = [[-60, 470], [-20, 468], [60, 465], [150, 462], [248, 482], [290, 492], [305, 528], [322, 534], [335, 498], [380, 500], [470, 485], [556, 506], [566, 478], [580, 446], [600, 432], [620, 446], [634, 474], [646, 486], [740, 440], [800, 405]];
const RE = [[800, 405], [830, 370], [870, 335], [900, 330], [932, 345], [990, 345], [1050, 342], [1076, 338], [1100, 290], [1110, 240], [1125, 205], [1160, 205], [1230, 190], [1300, 198], [1380, 212], [1424, 214], [1580, 214]];
const SOFT = [[800, 405], [840, 440], [810, 480], [855, 500], [830, 540], [880, 565], [860, 605], [905, 650], [935, 690]];
const GULFMID = [[935, 690], [910, 760], [900, 840], [890, 920], [895, 1000], [890, 1080], [880, 1160], [870, 1240], [897, 1295], [900, 1500]];
const NB = [[935, 690], [1000, 690], [1060, 705], [1100, 716], [1150, 720], [1190, 714], [1220, 704], [1320, 690], [1580, 690]];

export default {
  name: "N: headland and gulf",
  note:
    "One mainland wrapped round one deep gulf, the Kingsgulf, which comes in from the south through the Narrows to " +
    "a drowned head. The Crownlands are the headland between the gulf and the Sunrise Sea, hung on the mainland by a " +
    "narrow neck (the King's Gap). The Greenwood holds the gulf's west shore and the south-west, the Rimewater the " +
    "north behind the Greyfells and the Rime Edge, the Hollowfen the drowned ground at the gulf's head. The story is " +
    "one clockwise trip round the gulf, from the Vale Road at the Narrows to Kingshold across the same Narrows.",
  size: { w: 1520, h: 1400 },

  land: [
    COAST,
    blob(20, 330, 8, 0.4), blob(24, 214, 7, 1.3), blob(90, 30, 7, 2.0),          // skerries off the fjord coast
    blob(902, 1040, 13, 0.7),                                                     // Gull Holm, in the gulf
    blob(1512, 470, 8, 0.3), blob(1512, 604, 7, 1.9),                             // the fen's drowned islets
  ],

  regions: {
    rime: [[-60, -60], [1580, -60], ...RE.slice().reverse(), ...GF.slice(0, -1).reverse()],
    hollow: [...RE, ...NB.slice().reverse(), ...SOFT.slice(1, -1).reverse()],
    crown: [...NB, [1580, 1500], ...GULFMID.slice().reverse().slice(0, -1)],
    greenwood: [...GF, ...SOFT.slice(1), ...GULFMID.slice(1), [-60, 1500]],
  },

  ranges: [
    // FOUR ranges along the Rimewater's south, with real gaps between them:
    // the Greyfells (the Ravengate between its two parts), then the Elk Gap,
    { pts: [[262, 486], [290, 492]], w: 12 },
    { pts: [[338, 497], [380, 500], [470, 485], [556, 504]], w: 20 },
    // the Harrowfells, then the Aldgate Gorge,
    { pts: [[640, 482], [740, 440], [806, 408], [836, 368], [862, 340]], w: 20 },
    // the Rime Edge, west of Jarl's Fjord (the fen reaches far north up the loch's east side),
    { pts: [[938, 348], [990, 345], [1052, 342]], w: 16 },
    // the Frost Teeth, from the loch to the east coast, the Ness behind them
    { pts: [[1168, 202], [1230, 190], [1300, 198], [1404, 212]], w: 18 },
    // the Rimewater's own mountains: the Hrafnfells, the Ice Crown
    { pts: [[300, 322], [360, 302], [420, 292]], w: 18 },
    { pts: [[610, 205], [700, 222], [780, 258], [860, 272], [950, 266], [1010, 244]], w: 26 },
    // the Crownscarp across the neck, the King's Gap between its two parts
    { pts: [[1090, 714], [1132, 720]], w: 10 },
    { pts: [[1168, 720], [1198, 714]], w: 10 },
    // the Greyhelm Edge, the headland's crag line
    { pts: [[1180, 1002], [1250, 1006], [1320, 1016]], w: 12 },
  ],

  rivers: [
    { name: "The Aldwater", w: 7, pts: [[540, 168], [590, 230], [660, 290], [740, 320], [820, 330], [898, 334], [916, 385], [930, 450], [945, 505], [960, 550], [972, 600], [975, 658]] },
    { name: "the Ald's west mouth", w: 2, pts: [[945, 505], [925, 560], [910, 650]], even: true },
    { name: "the Ald's east mouth", w: 3, pts: [[960, 550], [1000, 590], [1030, 610], [1050, 655]], even: true },
    { name: "The Isa", w: 4, pts: [[300, 290], [265, 285], [225, 280], [176, 258]] },
    { name: "The Drake", w: 4, pts: [[880, 250], [870, 225], [860, 200], [865, 160], [880, 110], [905, 90]] },
    { name: "Grave Water", w: 4, pts: [[1250, 215], [1215, 230], [1180, 240], [1136, 238]] },
    { name: "The Bellwater", w: 4, pts: [[1360, 230], [1335, 270], [1320, 310], [1280, 335], [1235, 345], [1190, 350], [1130, 344]] },
    { name: "The Lantern", w: 4, pts: [[1300, 400], [1330, 425], [1360, 440], [1410, 445], [1466, 450]] },
    { name: "The Drown", w: 4, pts: [[1300, 500], [1285, 530], [1280, 560], [1270, 610], [1265, 682]] },
    { name: "Cairn Water", w: 3, pts: [[1200, 420], [1180, 445], [1160, 470], [1140, 520], [1120, 580], [1090, 660]] },
    { name: "The Iron", w: 4, pts: [[1140, 870], [1170, 910], [1215, 960], [1280, 965], [1340, 935], [1368, 962]] },
    { name: "The Kingswater", w: 4, pts: [[1160, 998], [1150, 1080], [1160, 1150], [1180, 1192], [1162, 1215], [1158, 1252], [1172, 1290], [1192, 1312], [1196, 1330]] },
    { name: "Kingshold's east arm", w: 4, pts: [[1180, 1192], [1206, 1210], [1222, 1242], [1212, 1285], [1192, 1312]] },
    { name: "The Thorn", w: 4, pts: [[720, 1080], [680, 1140], [660, 1190], [655, 1240], [665, 1330]] },
    { name: "The Millrace", w: 4, pts: [[540, 1120], [520, 1190], [505, 1250], [514, 1322]] },
    { name: "Wolfrun", w: 4, pts: [[430, 930], [385, 935], [340, 940], [316, 968], [300, 990]] },
    { name: "The Elder", w: 4, pts: [[690, 476], [716, 540], [738, 620], [760, 700], [800, 770], [852, 832]] },
  ],

  lakes: [
    { name: "Foxmere", x: 455, y: 1180, rx: 16, ry: 9 },
    { name: "Oakmere", x: 395, y: 1115, rx: 16, ry: 9 },
    { name: "Bramble Tarn", x: 325, y: 1050, rx: 12, ry: 8 },
    { name: "Frostmere", x: 290, y: 150, rx: 16, ry: 9 },
    { name: "Bergwater", x: 800, y: 165, rx: 16, ry: 9 },
    { name: "The Muster Tanks", x: 1235, y: 810, rx: 10, ry: 6 },
    { name: "Ford Mere", x: 1190, y: 890, rx: 10, ry: 6 },
    { name: "Undercliff Tarn", x: 1290, y: 1172, rx: 10, ry: 6 },
    { name: "Saltgrave Pool", x: 1175, y: 305, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1238, y: 365, rx: 10, ry: 6 },
    { name: "Bell Pool", x: 1322, y: 288, rx: 10, ry: 6 },
    { name: "The Stillmere", x: 1410, y: 385, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1350, y: 460, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1415, y: 535, rx: 12, ry: 7 },
    { name: "Wight Pool", x: 1365, y: 600, rx: 10, ry: 6 },
    { name: "The Drowned Heart", x: 1330, y: 520, rx: 30, ry: 16 },
    { name: "Reedmaze Pool", x: 1075, y: 500, rx: 12, ry: 7 },
    { name: "Weir Pool", x: 945, y: 570, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 1028, y: 600, rx: 10, ry: 6 },
  ],

  woods: [
    // the Eldwood: along the Greyfells' foot, then down the Elder's valley toward the gulf
    { x: 500, y: 555, rx: 95, ry: 28 }, { x: 600, y: 470, rx: 22, ry: 24 }, { x: 706, y: 580, rx: 34, ry: 48 },
    { x: 742, y: 670, rx: 40, ry: 46 }, { x: 778, y: 752, rx: 44, ry: 34 }, { x: 650, y: 690, rx: 44, ry: 30 },
    { x: 300, y: 600, rx: 30, ry: 40 }, { x: 640, y: 1070, rx: 50, ry: 30 }, { x: 520, y: 860, rx: 40, ry: 26 },
    { x: 480, y: 330, rx: 70, ry: 26 }, { x: 880, y: 300, rx: 40, ry: 18 },  // snowline taiga
    { x: 1385, y: 625, rx: 40, ry: 16 },                                     // the dead wood of Wightwood
    { x: 1310, y: 880, rx: 30, ry: 20 },                                     // the King's Chase
  ],

  places: [
    { name: "Kingshold", x: 1190, y: 1240, kind: "capital" },
    { name: "The King's Gap", x: 1150, y: 720, kind: "pass" },
    { name: "The Ravengate", x: 315, y: 494, kind: "pass" },
    { name: "The Aldgate Gorge", x: 900, y: 320, kind: "pass" },
    { name: "Glacier of the Ald", x: 530, y: 150, kind: "ruin" },
    { name: "Gull Holm", x: 902, y: 1040, kind: "isle" },
    { name: "Gullhaven", x: 600, y: 1320, kind: "port" },
    { name: "The Marshal's sea-keep", x: 1060, y: 965, kind: "fort" },
    { name: "Narrows Light", x: 845, y: 1295, kind: "fort" },
    { name: "Gull Bay", x: 772, y: 952, kind: "port" },
    { name: "Saltmouth", x: 1440, y: 640, kind: "port" },
  ],

  labels: [
    { t: "THE GREENWOOD", x: 520, y: 980, size: 12 },
    { t: "THE RIMEWATER", x: 640, y: 330, size: 12 },
    { t: "THE HOLLOWFEN", x: 1230, y: 420, size: 10 },
    { t: "THE CROWNLANDS", x: 1220, y: 1110, size: 10 },
    { t: "The Kingsgulf", x: 900, y: 900, size: 10 },
    { t: "The Narrows", x: 897, y: 1330, size: 7 },
    { t: "Mourn Bay", x: 1340, y: 690, size: 7 },
    { t: "Jarl's Fjord", x: 1080, y: 160, size: 7 },
    { t: "The Greyfells", x: 440, y: 470, size: 7 },
    { t: "The Rime Edge", x: 990, y: 372, size: 7 },
    { t: "The Frost Teeth", x: 1300, y: 180, size: 7 },
    { t: "The Harrowfells", x: 720, y: 425, size: 7 },
    { t: "the Elk Gap", x: 598, y: 505, size: 5 },
    { t: "The Ice Crown", x: 800, y: 300, size: 7 },
    { t: "The Crownscarp", x: 1150, y: 700, size: 6 },
    { t: "The Eldwood", x: 690, y: 640, size: 7 },
    { t: "The Whale Road", x: 700, y: 28, size: 11 },
    { t: "The Western Ocean", x: 110, y: 640, size: 9 },
    { t: "The Sunrise Sea", x: 1470, y: 1100, size: 9 },
    { t: "The Ness", x: 1440, y: 152, size: 6 },
    { t: "The Southern Sea", x: 450, y: 1390, size: 9 },
  ],

  pos: {
    gw1: [735, 1210],          // the Vale Road: the outpost at the Narrows, across the water from Kingshold
    gw2: [655, 1240],          // Thornbrook, on the Thorn
    gullwick: [578, 1298],     // Gullwick Sands
    millrace: [505, 1250],
    foxmere: [440, 1205],
    gw3: [385, 1140],          // Oakmere
    bramblewick: [345, 1065],
    gw4: [410, 1000],          // the Barrowfields: the old downland, a goblin-held burgh
    wolfrun: [340, 940],
    thistlecrag: [300, 870],
    kingstones: [330, 805],
    ravenscar: [250, 748],     // the sea cliff on Ravenscar's cape
    blackbriar: [320, 680],
    cinderholt: [380, 620],
    gw5: [345, 545],           // the Warrens, in the hills under the Greyfells by the Ravengate
    frostwake: [220, 428],     // over the Ravengate, down to the strand at Frostwake Fjord's head
    skerryway: [165, 345],
    icefjord: [225, 280],
    whalebone: [215, 185],
    frostmere: [290, 172],
    runestead: [385, 190],
    wolfsound: [455, 125],
    glacierfoot: [540, 172],   // the jarl's ring-fort under the Glacier of the Ald
    sealrocks: [625, 115],
    saltreach: [710, 82],
    bergwater: [790, 140],
    drakesfell: [860, 200],
    krakenfirth: [935, 145],
    skaldhold: [1032, 195],
    jarlsfjord: [1062, 290],   // on the loch's west shore, under the Rime Edge
    hl1: [1180, 240],          // the Grave Road, across Jarl's Fjord from the jarl, under the Frost Teeth
    saltgrave: [1155, 320],    // Saltgrave Strand, on the loch's fen shore
    hl2: [1235, 345],
    bellmarsh: [1320, 310],
    stillmere: [1390, 360],
    lanternfen: [1360, 440],
    abbeymere: [1420, 510],
    hl3: [1360, 580],          // Wightwood: the half-drowned keep in the dead wood
    drownholm: [1280, 560],
    barrowdowns: [1240, 480],  // the fen's one dry rise
    hl4: [1160, 470],
    reedmaze: [1090, 520],
    lichgate: [1010, 470],
    deadweir: [960, 550],
    hl5: [1030, 610],          // the Throne of Dust, in the delta at the gulf's drowned head
    ir1: [1150, 755],          // the King's Road, up through the King's Gap
    muster: [1225, 790],
    ir2: [1300, 830],
    brinewick: [1375, 875],
    ironmouth: [1340, 935],
    gallowscross: [1250, 925],
    ir3: [1170, 910],          // Ironford
    kestrel: [1110, 935],      // Kestrel Head, the Marshal's sea-keep on the gulf
    ir4: [1100, 1025],         // Greyhelm
    coldwater: [1150, 1080],
    crowstair: [1230, 1060],
    wardenmoor: [1310, 1080],
    blackcliff: [1350, 1150],
    undercliff: [1285, 1195],
    ir5: [1190, 1240],         // the Citadel Gate, on Kingshold's river island
  },
};
