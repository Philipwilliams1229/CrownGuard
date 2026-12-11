// ============ World map rework, round 1, PART A, option C: AN INLAND SEA ============
// Brief: art/briefs/worldmap-round1.md. Format: the header of ./kit.js.
//
// THE IDEA. The realm is a ring of land round an inland sea, the KINGSWATER, with the
// Crownlands an island in the middle of it. The ring is one piece of land, shaped like a C:
// its mouth is the KING'S GATE in the south, a strait 70 wide where the ocean comes in, and
// the capital stands on the island's south shore looking straight down it.
//   - Greenwood: the ring's south-west and west. Rimewater: the whole north, split by a long
//     frozen arm of the Kingswater (the Rimewater Firth, the water the region is named for).
//     Hollowfen: the ring's south-east and east.
//   - Borders are geography: the Frostwall (Greenwood | Rime) and the Mournwall (Rime | Hollowfen)
//     are mountain chains from the ocean to the inland sea; the King's Gate parts Greenwood from
//     the Hollowfen; the Kingswater parts all three from the Crownlands.
//   - THE NARROWS in the north is the hub: the island's long north spur (the Kingsneck), the
//     Greenwood's north horn (the Warrens), the Hollowfen's north horn (the Throne of Dust) and
//     the mouth of the Rimewater Firth (Frostwake Strand) all meet there over 60-90 of water.
//
// HOW EACH MARCH REACHES THE CROWNLANDS (every crossing is named in `places`):
//   - Kingsneck Ferry: the Warrens' shore -> the Kingsneck (King's Road). 64 of water.
//   - Dustwater Ferry: the Throne of Dust's shore -> the Kingsneck. 60 of water.
//   - The Kingsbridge: the capital's west strait -> the Greenwood (the Vale Road outpost). 50.
//   - The Grave Causeway: the capital's east strait -> the Hollowfen (the Grave Road). 40.
//   - The Ice Road: over the frozen Narrows, Kingsneck / the horns -> Frostwake Strand. 85.

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

// ---- the ring: outer coast clockwise from the King's Gate's west jaw, then the inner shore ----
const RING = [
  // Greenwood's south coast, going west
  [706, 1338], [650, 1352], [580, 1338], [520, 1302], [462, 1290], [400, 1306], [330, 1336], [250, 1318], [180, 1262],
  // its ocean coast, going north
  [128, 1180], [135, 1100], [98, 1020], [78, 930], [112, 850], [84, 770], [62, 690], [92, 612],
  // the Rime's west and north coasts
  [70, 530], [112, 450], [100, 360], [150, 270], [215, 195], [300, 140], [385, 102], [440, 140], [470, 95], [550, 70],
  [640, 88], [690, 120], [760, 90], [840, 72], [905, 90], [960, 80], [1030, 86], [1100, 82], [1160, 96], [1230, 118],
  [1290, 160], [1345, 215], [1392, 290], [1412, 365], [1345, 395], [1418, 425],               // the Jarl's Fjord
  [1445, 470], [1452, 560], [1425, 622],
  // the Hollowfen's ocean coast, going south, then its south coast going west
  [1445, 705], [1405, 790], [1448, 880], [1432, 980], [1385, 1060], [1402, 1150], [1345, 1240], [1245, 1292],
  [1140, 1272], [1045, 1312], [975, 1250], [930, 1305], [860, 1352], [794, 1338],              // Saltgrave Bay
  // the King's Gate, east side, going north
  [784, 1262], [788, 1182], [812, 1128],
  // the inner shore: the Hollowfen's, going north
  [880, 1125], [965, 1092], [1060, 1020], [1150, 905], [1170, 810], [1120, 718], [1030, 672], [925, 650], [860, 600],
  [852, 545], [848, 500], [835, 465], [802, 452],
  // the Rimewater Firth: up its east shore, round the head, down its west shore
  [815, 400], [850, 330], [880, 290], [850, 262], [800, 280], [750, 345], [718, 410], [706, 452],
  // the Rime's shore on the Narrows, then the Greenwood's inner shore going south
  [672, 470], [652, 500], [648, 545], [640, 600], [575, 650], [480, 672], [405, 715], [352, 805], [365, 900],
  [430, 990], [525, 1052], [615, 1098], [688, 1132],
  // the King's Gate, west side, going south
  [712, 1182], [716, 1262],
];

// ---- the Crownlands: an island, clockwise from the tip of the Kingsneck ----
const ISLE = [
  [750, 538], [788, 565], [796, 640], [812, 700], [880, 730], [955, 765], [1000, 830], [985, 880], [1000, 925],
  [975, 950], [968, 1015], [925, 1068], [850, 1095], [770, 1100], [690, 1086], [625, 1050], [575, 995], [580, 940],
  [618, 892], [608, 845], [550, 800], [545, 748], [610, 722], [690, 700], [705, 640], [712, 565],
];

export default {
  name: "C: an inland sea",
  note:
    "A ring of land round an inland sea, the Kingswater; the Crownlands are an island in it, the capital on its south " +
    "shore facing the King's Gate, the one strait to the ocean. The Rimewater is the frozen north and the long frozen " +
    "firth that splits it. Every chapter is one sweep: the Greenwood from the outpost by the Kingsbridge round the " +
    "south-west and up to the Warrens at the Narrows; the Rime up the firth and east along the raided coast to the " +
    "Jarl's Fjord; the Hollowfen up the river Wend from the Grave Causeway to its dead source at the Throne of Dust; " +
    "the Crownlands down the King's Road from the Kingsneck, round the island and through the crag line to the Citadel " +
    "Gate. Crossings: Kingsneck Ferry, Dustwater Ferry, the Ice Road over the Narrows, the Kingsbridge, the Grave Causeway.",
  size: { w: 1500, h: 1400 },

  land: [
    RING, ISLE,
    blob(452, 862, 13, 0.4),     // Beacon Isle (the west Kingswater)
    blob(1082, 862, 13, 1.1),    // Abbot's Isle (the east Kingswater)
    blob(782, 392, 5, 0.2), blob(812, 322, 5, 1.7),   // the Skerries, in the firth
    blob(1068, 50, 6, 0.9),      // the Seal Rocks
    blob(750, 1376, 8, 0.5),     // Gatelight, in the mouth of the King's Gate
    blob(42, 1010, 10, 2.2),     // the Holm, off the Greenwood's ocean coast
  ],

  // Every boundary below runs in water or along a mountain chain.
  regions: {
    greenwood: [
      [-60, 642], [105, 634], [200, 618], [310, 591], [430, 554], [540, 534], [632, 511], [678, 515], [682, 600],
      [642, 690], [500, 740], [450, 800], [455, 900], [500, 1000], [575, 1040], [655, 1092], [750, 1135], [750, 1460], [-60, 1460],
    ],
    rime: [
      [-60, -60], [1560, -60], [1560, 470], [1420, 472], [1300, 504], [1190, 539], [1070, 544], [960, 532], [868, 509],
      [800, 495], [700, 495], [632, 509], [540, 532], [430, 552], [310, 589], [200, 616], [105, 632], [-60, 638],
    ],
    hollow: [
      [1560, 476], [1420, 476], [1300, 508], [1190, 543], [1070, 548], [960, 536], [868, 513], [822, 515], [818, 600],
      [858, 690], [1070, 790], [1078, 900], [1012, 1010], [950, 1068], [850, 1112], [750, 1135], [750, 1460], [1560, 1460],
    ],
    crown: [
      [750, 522], [812, 556], [812, 640], [840, 702], [960, 742], [1030, 820], [1035, 930], [1002, 1010], [945, 1066],
      [850, 1110], [750, 1122], [655, 1100], [572, 1045], [522, 990], [540, 930], [580, 890], [560, 842], [506, 800],
      [506, 742], [600, 700], [672, 680], [690, 640], [690, 558],
    ],
  },

  ranges: [
    { pts: [[632, 505], [540, 528], [430, 548], [310, 585], [200, 612], [105, 628]], w: 26 },        // the Frostwall
    { pts: [[868, 505], [960, 528], [1070, 540], [1190, 535], [1300, 500], [1420, 468]], w: 26 },    // the Mournwall
    { pts: [[170, 330], [290, 262], [420, 240], [545, 228]], w: 40 },                                 // the Whitefell (icefield)
    { pts: [[935, 300], [1000, 272], [1065, 292]], w: 28 },                                           // the Icecrown (Glacier Foot's glacier)
    { pts: [[1120, 262], [1195, 268], [1285, 275], [1340, 318]], w: 24 },                             // Drakesfell
    { pts: [[640, 1003], [700, 1022], [790, 1012], [860, 997], [915, 990]], w: 18 },                  // the Crag Line (Greyhelm Crags)
    { pts: [[250, 835], [290, 800], [318, 770]], w: 14 },                                             // Thistlecrag ridge
  ],

  rivers: [
    // Greenwood
    { name: "Thornbrook", w: 4, pts: [[515, 1110], [538, 1160], [552, 1218], [565, 1280], [575, 1338]] },
    { name: "The Millrace", w: 4, pts: [[430, 1120], [416, 1180], [410, 1235], [400, 1306]] },
    { name: "Wolfrun", w: 5, pts: [[335, 930], [300, 915], [262, 900], [185, 875], [112, 850]] },
    // Crownlands
    { name: "The Iron Water", w: 5, pts: [[600, 790], [660, 825], [718, 845], [800, 836], [880, 850], [940, 866], [988, 880]] },
    { name: "Coldwater", w: 4, pts: [[735, 920], [712, 985], [700, 1040], [695, 1088]] },
    // Hollowfen: two fen rivers either side of the Drowned Heart
    { name: "The East Wend", w: 6, pts: [[1320, 495], [1348, 535], [1362, 612], [1378, 690], [1372, 768], [1352, 845], [1350, 915], [1340, 990], [1350, 1080], [1345, 1240]] },
    { name: "The Wend", w: 6, pts: [[940, 510], [900, 548], [930, 566], [965, 560], [1040, 565], [1110, 595], [1165, 640], [1160, 695], [1225, 770], [1200, 845], [1165, 900], [1150, 905]] },
    // Rimewater
    { name: "The Isa (Ice-Fjord)", w: 5, pts: [[560, 235], [650, 268], [742, 296], [776, 312]] },
    { name: "Glacier Water", w: 4, pts: [[1000, 262], [994, 210], [995, 150], [994, 115], [996, 84]] },
    { name: "The Drake", w: 4, pts: [[1235, 272], [1262, 212], [1272, 168], [1268, 142]] },
  ],

  lakes: [
    // Greenwood: the mere country
    { name: "Foxmere", x: 300, y: 1215, rx: 24, ry: 14 },
    { name: "Oakmere", x: 232, y: 1168, rx: 22, ry: 13 },
    { name: "Bramble Tarn", x: 200, y: 1058, rx: 14, ry: 10 },
    // Crownlands
    { name: "The Muster Tanks", x: 742, y: 705, rx: 13, ry: 9 },
    { name: "Ford Pool", x: 712, y: 868, rx: 13, ry: 8 },
    { name: "Undercliff Tarn", x: 870, y: 1022, rx: 11, ry: 7 },
    // Hollowfen
    { name: "The Drowned Heart", x: 1288, y: 810, rx: 36, ry: 62 },
    { name: "Saltgrave Pool", x: 1392, y: 628, rx: 9, ry: 6 },
    { name: "Causeway Mere", x: 1398, y: 700, rx: 11, ry: 7 },
    { name: "Bell Pool", x: 1352, y: 780, rx: 11, ry: 7 },
    { name: "The Stillmere", x: 1412, y: 850, rx: 16, ry: 10 },
    { name: "Lantern Pool", x: 1372, y: 928, rx: 11, ry: 7 },
    { name: "Abbeymere", x: 1298, y: 984, rx: 22, ry: 12 },
    { name: "Wight Pool", x: 1228, y: 942, rx: 12, ry: 8 },
    { name: "The Reedmaze", x: 1118, y: 622, rx: 13, ry: 8 },
    { name: "Weir Pool", x: 975, y: 580, rx: 11, ry: 7 },
    { name: "The Dust Mere", x: 888, y: 566, rx: 12, ry: 8 },
    // Rimewater
    { name: "Frostmere", x: 765, y: 178, rx: 22, ry: 13 },
    { name: "Bergwater", x: 1172, y: 182, rx: 20, ry: 13 },
  ],

  woods: [
    { x: 300, y: 1010, rx: 60, ry: 34 }, { x: 440, y: 1150, rx: 40, ry: 26 }, { x: 180, y: 760, rx: 45, ry: 50 },
    { x: 470, y: 600, rx: 75, ry: 30 }, { x: 560, y: 570, rx: 40, ry: 24 }, { x: 640, y: 1250, rx: 40, ry: 30 },
    { x: 700, y: 775, rx: 40, ry: 22 }, { x: 905, y: 905, rx: 30, ry: 22 }, { x: 640, y: 1040, rx: 26, ry: 16 },
    { x: 1215, y: 980, rx: 40, ry: 26 }, { x: 1320, y: 1160, rx: 50, ry: 36 }, { x: 1010, y: 1120, rx: 36, ry: 20 },
    { x: 560, y: 400, rx: 60, ry: 36 }, { x: 1100, y: 430, rx: 90, ry: 45 }, { x: 300, y: 450, rx: 70, ry: 40 },
  ],

  places: [
    // the Crownlands
    { name: "The Capital", x: 772, y: 1087, kind: "capital" },
    { name: "Northwatch Light", x: 750, y: 556, kind: "fort" },
    { name: "The Collegium", x: 568, y: 768, kind: "hall" },
    { name: "Ironhaven", x: 975, y: 892, kind: "port" },
    { name: "Wardenhold", x: 668, y: 758, kind: "fort" },
    // the crossings
    { name: "Kingsneck Ferry", x: 680, y: 582, kind: "pass" },
    { name: "Dustwater Ferry", x: 822, y: 582, kind: "pass" },
    { name: "The Ice Road", x: 750, y: 492, kind: "pass" },
    { name: "The Kingsbridge", x: 600, y: 1066, kind: "pass" },
    { name: "Grave Causeway", x: 870, y: 1108, kind: "pass" },
    // the Greenwood
    { name: "Greenhythe", x: 372, y: 858, kind: "port" },
    { name: "Mereham", x: 352, y: 1118, kind: "town" },
    { name: "Wolf Stair", x: 255, y: 598, kind: "pass" },
    { name: "Old King's Tower", x: 150, y: 940, kind: "ruin" },
    { name: "Beacon Isle", x: 452, y: 862, kind: "isle" },
    // the Rimewater
    { name: "Northfort", x: 612, y: 408, kind: "ruin" },
    { name: "Hrafnsted", x: 420, y: 345, kind: "hall" },
    { name: "Ulfheim", x: 1080, y: 222, kind: "town" },
    { name: "Jarlshall", x: 1322, y: 408, kind: "hall" },
    // the Hollowfen
    { name: "Lychford", x: 1100, y: 1150, kind: "town" },
    { name: "Saltmouth", x: 1392, y: 1120, kind: "port" },
    { name: "First King's Barrow", x: 1230, y: 1180, kind: "ruin" },
    { name: "Mourn Gap", x: 1352, y: 486, kind: "pass" },
    { name: "Abbot's Isle", x: 1082, y: 862, kind: "isle" },
    { name: "Gatelight", x: 750, y: 1376, kind: "isle" },
  ],

  labels: [
    { t: "THE KINGSWATER", x: 448, y: 800, size: 11 },
    { t: "The Mourning Reach", x: 1085, y: 780, size: 8 },
    { t: "Warren Sound", x: 600, y: 680, size: 7 },
    { t: "Dustwater", x: 905, y: 690, size: 7 },
    { t: "The Narrows", x: 750, y: 512, size: 7 },
    { t: "Rimewater Firth", x: 800, y: 362, size: 7 },
    { t: "The King's Gate", x: 750, y: 1300, size: 8 },
    { t: "Saltgrave Bay", x: 985, y: 1335, size: 7 },
    { t: "Jarl's Fjord", x: 1445, y: 398, size: 7 },
    { t: "The Whale Road", x: 760, y: 36, size: 11 },
    { t: "The Sundering Sea", x: 78, y: 1330, size: 9 },
    { t: "The Grey Deep", x: 1425, y: 1330, size: 9 },
    { t: "THE GREENWOOD", x: 330, y: 1060, size: 12 },
    { t: "The Deepwood", x: 470, y: 610, size: 7 },
    { t: "THE RIMEWATER", x: 1060, y: 360, size: 12 },
    { t: "The Whitefell", x: 330, y: 215, size: 8 },
    { t: "The Frostwall", x: 330, y: 562, size: 8 },
    { t: "The Mournwall", x: 1180, y: 512, size: 8 },
    { t: "THE HOLLOWFEN", x: 1290, y: 1110, size: 12 }, { t: "The Drowned Marches", x: 1050, y: 1180, size: 7 },
    { t: "THE CROWNLANDS", x: 700, y: 800, size: 11 },
    { t: "The Kingsneck", x: 750, y: 650, size: 6 },
    { t: "Greyhelm Crags", x: 760, y: 1028, size: 6 },
  ],

  pos: {
    // ---- Greenwood: from the outpost by the Kingsbridge, round the south-west, north to the Warrens ----
    gw1: [625, 1165],          // the Vale Road: the abandoned outpost guarding the Kingsbridge, a ride from the capital
    gw2: [552, 1218],          // Thornbrook, on its brook
    gullwick: [488, 1276],     // Gullwick Sands: the south coast's beach bay
    millrace: [410, 1235],     // on the Millrace
    foxmere: [335, 1195],
    gw3: [268, 1145],          // Oakmere
    bramblewick: [222, 1075],  // by its tarn
    gw4: [225, 985],           // the Barrowfields: old downland above the ocean
    wolfrun: [262, 900],       // the Wolfrun's valley
    thistlecrag: [305, 828],   // high ground: the ridge between the Wolfrun and the Kingswater
    kingstones: [340, 757],    // the downs' crest
    ravenscar: [402, 694],     // a sea cliff over the Kingswater
    blackbriar: [455, 628],
    cinderholt: [528, 585],    // the Deepwood
    gw5: [600, 548],           // the Warrens: hills under the Frostwall, at the Narrows
    // ---- Crownlands: down the Kingsneck, round the island, through the crags to the capital ----
    ir1: [750, 612],           // the King's Road, on the Kingsneck
    muster: [756, 690],        // the drill plain by its tanks
    ir2: [815, 755],           // Stonewatch
    brinewick: [897, 760],     // the north-east coast
    ironmouth: [880, 850],     // the Iron Water's estuary
    gallowscross: [800, 872],  // the crossroads south of the river
    ir3: [718, 845],           // Ironford, and its pool
    kestrel: [634, 880],       // the sea crag at the head of Kestrel Bight
    ir4: [628, 958],           // Greyhelm: the crag line's west end
    coldwater: [712, 985],     // where the Coldwater cuts the crags
    crowstair: [798, 965],
    wardenmoor: [882, 938],
    blackcliff: [952, 988],    // the crag line meets the sea
    undercliff: [885, 1043],   // round the crags' end, under them, by its tarn
    ir5: [800, 1052],          // the Citadel Gate: the capital's landward gate
    // ---- Hollowfen: in by the Mourn Gap below the Jarl's country, a horseshoe round the Drowned Heart, out to the Narrows ----
    hl1: [1348, 535],          // the Grave Road: down from the Mourn Gap
    saltgrave: [1408, 612],    // Saltgrave Strand, on the ocean
    hl2: [1378, 690],          // the Sunken Causeway
    bellmarsh: [1372, 768],
    stillmere: [1385, 845],
    lanternfen: [1350, 915],
    abbeymere: [1285, 960],    // the horseshoe's foot
    hl3: [1215, 925],          // Wightwood
    drownholm: [1200, 845],
    barrowdowns: [1195, 765],  // the fen's one dry rise, above the Mourning Reach
    hl4: [1160, 695],          // the Cairnfields
    reedmaze: [1100, 640],
    lichgate: [1030, 600],
    deadweir: [965, 560],
    hl5: [900, 548],           // the Throne of Dust: the fen's inner horn at the Narrows, a ferry from the Kingsneck
    // ---- Rimewater: up the firth, over to the north coast, east to the Jarl's Fjord ----
    frostwake: [682, 444],     // Frostwake Strand: the first shore over the Narrows
    skerryway: [716, 372],     // the firth's west shore, the Skerries offshore
    icefjord: [742, 296],      // the Isa
    whalebone: [815, 252],     // the firth's head
    frostmere: [800, 185],
    runestead: [858, 140],
    wolfsound: [930, 100],     // the north coast
    glacierfoot: [995, 150],   // under the Icecrown, on its meltwater
    sealrocks: [1062, 100],
    saltreach: [1135, 102],
    bergwater: [1195, 160],
    drakesfell: [1262, 212],   // under the fell, on the Drake
    krakenfirth: [1325, 215],
    skaldhold: [1372, 282],
    jarlsfjord: [1370, 362],   // the far north-east
  },
};
