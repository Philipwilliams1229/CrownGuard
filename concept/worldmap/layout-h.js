// ============ World map rework, round 1c, option H: THE MOUNTAIN CROWN (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 1b" / "Round 1c". Format: the header of ./kit.js.
//
// A broken horseshoe of high ground cradles the Crownlands basin, open to the south:
//   - the WHITECROWN, a high snowy chain against the Rimewater, crossed by one pass (the Frostgate);
//   - the DUNCRAGS, a lower crag escarpment against the Hollowfen, cut by one gap (the Gravegate)
//     where the Dwindle runs out of the basin and loses itself in the fen;
//   - against the Greenwood NO mountains: the ELDWOOD, a great old forest thinning into fields.
// The three bays reach in to the gaps between them: Frostwake Bay (Eldwood | Whitecrown),
// Mourning Bay (Whitecrown | Duncrags), the King's Gulf (Duncrags | Eldwood, the open south).
// Water: the Iron and the Fordwater come down off the Whitecrown into the Crown Mere; the Coldwater
// comes out of the Eldwood; the Mere drains by the Kingswater, which parts round the capital's
// island and runs south as one great river to the head of the King's Gulf.

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

const COAST = [
  // the King's Gulf: its head, then its west shore going south
  [765, 1000], [744, 1030], [738, 1080], [720, 1160], [690, 1250], [660, 1335],
  // the Greenwood: sandy bays (Gullwick's), a cape, the ocean coast going north
  [600, 1345], [540, 1310], [500, 1240], [452, 1142], [405, 1225], [380, 1300], [300, 1325], [235, 1345], [170, 1318], [150, 1262], [95, 1240], [72, 1170],
  [118, 1120], [140, 1050], [95, 1010], [60, 940], [102, 880], [112, 830], [62, 790], [70, 720], [100, 690], [70, 640],
  // Frostwake Bay: south shore in to its head under the Eldwood, north shore back out
  [220, 598], [330, 570], [420, 561], [500, 566], [575, 582], [610, 580], [575, 560], [500, 543], [420, 528], [330, 510],
  [220, 488], [85, 468],
  // the Rimewater: the west coast, then the fjords of the north
  [60, 410], [110, 350], [70, 290], [105, 215], [180, 205], [215, 140], [290, 150], [330, 95], [425, 110],
  [442, 112], [450, 250], [458, 352], [466, 250], [476, 108], [500, 105],              // Whalebone Fjord (narrow)
  [580, 85], [665, 100], [684, 104], [692, 220], [698, 282], [706, 220], [716, 100], [740, 100],  // Wolfsound
  [785, 85], [835, 100], [856, 102], [863, 230], [868, 284], [876, 230], [890, 98],     // the Seal Fjord
  [912, 96], [926, 230], [934, 286], [944, 230], [958, 100],                             // Saltreach Fjord
  [1050, 85], [1120, 120], [1180, 80], [1260, 105], [1290, 170], [1365, 175], [1400, 250], [1365, 320], [1430, 360], [1455, 430], [1440, 468],
  // Mourning Bay: north shore in to its head under the Duncrags, south shore back out
  [1280, 488], [1170, 490], [1090, 515], [1000, 545], [945, 565], [990, 585], [1080, 580], [1170, 585], [1280, 600], [1440, 640],
  // the Hollowfen: a drowned, ragged coast of creeks and holms
  [1460, 700], [1405, 745], [1450, 790], [1400, 830], [1455, 880], [1415, 925], [1450, 975], [1400, 1010], [1440, 1065], [1385, 1095],
  [1430, 1160], [1400, 1240], [1340, 1210], [1300, 1270], [1220, 1250], [1160, 1300], [1090, 1280], [1020, 1335], [950, 1300], [880, 1335],
  [830, 1290],
  // the King's Gulf, east shore going north under the Duncrags' last cliffs
  [815, 1220], [800, 1140], [792, 1070], [800, 1000],
];

export default {
  name: "H: the mountain crown",
  note:
    "One continent. A broken horseshoe cradles the Crownlands basin, open to the south: the snowy Whitecrown against the " +
    "Rimewater (the Frostgate pass), the Duncrags escarpment against the fen (the Gravegate, where the Dwindle runs out), and " +
    "against the Greenwood the Eldwood, an old forest thinning into fields. Three bays reach in to the gaps. The Iron, the " +
    "Fordwater and the Coldwater gather in the Crown Mere; the Kingswater parts round the capital's island and runs south " +
    "to the King's Gulf. The story goes once round the rim clockwise, then in through the Gravegate to the capital.",
  size: { w: 1500, h: 1400 },

  land: [
    COAST,
    blob(45, 1185, 12, 0.4), blob(58, 556, 9, 1.3), blob(60, 255, 10, 2.0), blob(1010, 42, 8, 0.7),
    blob(1488, 850, 9, 1.1), blob(985, 1376, 7, 0.3), blob(1462, 300, 7, 1.9), blob(300, 1385, 9, 0.9),
  ],

  // crown first; each border runs along the feature that makes it
  regions: {
    crown: [
      [610, 580], [600, 500], [680, 455], [760, 440], [840, 450], [910, 490], [945, 565],   // Whitecrown crest
      [950, 600], [980, 690], [985, 770], [985, 840], [950, 920], [880, 972], [800, 1005],   // Duncrags crest
      [766, 998],                                                                            // the Gulf head
      [690, 960], [610, 880], [575, 760], [585, 650],                                        // through the Eldwood
    ],
    rime: [[-60, -60], [1560, -60], [1560, 540], [945, 565], [910, 490], [840, 450], [760, 440], [680, 455], [600, 500], [610, 580], [540, 556], [420, 546], [220, 545], [-60, 540]],
    greenwood: [[-60, 540], [220, 545], [420, 546], [540, 556], [610, 580], [585, 650], [575, 760], [610, 880], [690, 960], [764, 1000], [765, 1460], [-60, 1460]],
    hollow: [[1560, 540], [1560, 1460], [767, 1460], [800, 1005], [880, 972], [950, 920], [985, 840], [985, 770], [980, 690], [950, 600], [945, 565]],
  },

  ranges: [
    { pts: [[600, 500], [650, 470], [705, 452]], w: 40 },                  // the Whitecrown (west), then the Frostgate
    { pts: [[800, 445], [860, 455], [910, 490]], w: 40 },                  // the Whitecrown (east)
    { pts: [[950, 600], [980, 690], [985, 770]], w: 18 },                  // the Duncrags (north), then the Gravegate
    { pts: [[985, 840], [950, 920], [880, 970], [825, 995]], w: 18 },      // the Duncrags (south) to the Gulf
    { pts: [[645, 640], [650, 700]], w: 14 },                              // Greyhelm tor
    { pts: [[652, 790], [665, 850]], w: 14 },                              // the Crow Tor
    { pts: [[560, 430], [470, 420]], w: 24 },                              // Whitecrown foothills, Rime side
  ],

  rivers: [
    // the Crownlands: everything gathers at the Mere, parts round the capital, leaves south
    { name: "The Iron", w: 4, pts: [[860, 480], [845, 585], [810, 660], [785, 712]] },
    { name: "The Fordwater", w: 4, pts: [[700, 490], [690, 570], [720, 650], [762, 712]] },
    { name: "The Coldwater", w: 4, pts: [[530, 720], [600, 750], [670, 775], [746, 800]] },
    { name: "The Kingswater (west arm)", w: 5, pts: [[775, 746], [750, 770], [744, 820], [755, 852], [777, 860]] },
    { name: "The Kingswater (east arm)", w: 5, pts: [[775, 746], [800, 770], [806, 820], [795, 852], [777, 860]] },
    { name: "The Kingswater", w: 7, pts: [[777, 860], [772, 920], [766, 998]] },
    { name: "The Dwindle", w: 5, pts: [[880, 840], [940, 815], [985, 805], [1015, 855], [1005, 900], [1000, 940], [1040, 990], [1080, 1030]] },
    // Greenwood
    { name: "Thornbrook", w: 4, pts: [[470, 1000], [520, 1065], [560, 1140], [600, 1230], [625, 1338]] },
    { name: "The Millrace", w: 4, pts: [[400, 1010], [370, 1085], [340, 1170], [330, 1316]] },
    { name: "Wolfrun", w: 5, pts: [[300, 770], [190, 742], [88, 735]] },
    // Hollowfen
    { name: "The Grave", w: 5, pts: [[1040, 720], [1030, 650], [1035, 610], [1040, 582]] },
    { name: "The Mourn", w: 5, pts: [[1300, 690], [1210, 705], [1150, 650], [1120, 588]] },
    { name: "Lantern Water", w: 4, pts: [[1250, 820], [1335, 810], [1410, 800]] },
    { name: "The Drown", w: 5, pts: [[1250, 950], [1255, 1040], [1200, 1150], [1160, 1298]] },
    { name: "The Cairn Water", w: 4, pts: [[1150, 1000], [1100, 1090], [1092, 1278]] },
    // Rimewater
    { name: "The Isa (Ice-Fjord)", w: 4, pts: [[500, 400], [425, 450], [390, 500], [385, 512]] },
    { name: "Glacier Water", w: 4, pts: [[790, 420], [775, 322], [778, 200], [785, 92]] },
    { name: "The Drake", w: 4, pts: [[1150, 330], [1088, 395], [1075, 470], [1072, 512]] },
  ],

  lakes: [
    { name: "The Crown Mere", x: 775, y: 730, rx: 30, ry: 16 },
    { name: "The Muster Tanks", x: 885, y: 805, rx: 12, ry: 8 },
    { name: "Ford Pool", x: 660, y: 555, rx: 12, ry: 8 },
    { name: "Undercliff Tarn", x: 860, y: 890, rx: 12, ry: 8 },
    { name: "Foxmere", x: 275, y: 1066, rx: 20, ry: 12 },
    { name: "Oakmere", x: 205, y: 1000, rx: 20, ry: 12 },
    { name: "Bramble Tarn", x: 182, y: 893, rx: 12, ry: 8 },
    { name: "Saltgrave Lagoon", x: 1120, y: 620, rx: 14, ry: 9 },
    { name: "Causeway Mere", x: 1175, y: 630, rx: 14, ry: 9 },
    { name: "Bell Pool", x: 1240, y: 690, rx: 14, ry: 9 },
    { name: "The Stillmere", x: 1300, y: 775, rx: 20, ry: 12 },
    { name: "Lantern Pool", x: 1360, y: 828, rx: 12, ry: 8 },
    { name: "Abbeymere", x: 1375, y: 915, rx: 16, ry: 10 },
    { name: "Wight Pool", x: 1345, y: 995, rx: 12, ry: 8 },
    { name: "The Drowned Heart", x: 1160, y: 880, rx: 60, ry: 40 },
    { name: "The Reedmaze", x: 1060, y: 1080, rx: 14, ry: 9 },
    { name: "Weir Pool", x: 1030, y: 955, rx: 12, ry: 8 },
    { name: "The Dust Mere", x: 1045, y: 840, rx: 12, ry: 8 },
    { name: "Frostmere", x: 545, y: 320, rx: 18, ry: 10 },
    { name: "Bergwater", x: 1035, y: 325, rx: 18, ry: 10 },
  ],

  woods: [
    { x: 575, y: 800, rx: 50, ry: 150 },                        // the Eldwood, on the border
    { x: 480, y: 660, rx: 70, ry: 35 },                         // the Blackbriar, its deep north end
    { x: 330, y: 930, rx: 60, ry: 45 }, { x: 250, y: 1180, rx: 45, ry: 30 }, { x: 620, y: 1150, rx: 40, ry: 50 },
    { x: 700, y: 870, rx: 30, ry: 20 },                         // the forest thinning into the heartland
    { x: 1250, y: 1180, rx: 60, ry: 36 }, { x: 960, y: 1150, rx: 50, ry: 40 }, { x: 1080, y: 720, rx: 30, ry: 24 },
    { x: 250, y: 330, rx: 70, ry: 40 }, { x: 1250, y: 330, rx: 70, ry: 45 },
  ],

  places: [
    { name: "Kingsreach", x: 775, y: 815, kind: "capital" },
    { name: "The Frostgate", x: 752, y: 448, kind: "pass" },
    { name: "The Gravegate", x: 985, y: 805, kind: "pass" },
    { name: "Frostwake Ferry", x: 590, y: 572, kind: "pass" },
    { name: "Jarl's Crossing", x: 950, y: 578, kind: "pass" },
    { name: "The Gulf Bridge", x: 768, y: 960, kind: "pass" },
    { name: "Eldhall (the old king's lodge)", x: 520, y: 840, kind: "ruin" },
    { name: "Greenhythe", x: 130, y: 1135, kind: "port" },
    { name: "Hrafnsted", x: 250, y: 300, kind: "hall" },
    { name: "Saltmouth", x: 1395, y: 1100, kind: "port" },
    { name: "The Drowned Abbey", x: 1380, y: 950, kind: "ruin" },
    { name: "Lantern Isle", x: 300, y: 1385, kind: "isle" },
  ],

  labels: [
    { t: "THE GREENWOOD", x: 330, y: 860, size: 12 },
    { t: "THE RIMEWATER", x: 1200, y: 250, size: 12 },
    { t: "THE HOLLOWFEN", x: 1230, y: 1010, size: 12 },
    { t: "THE CROWNLANDS", x: 800, y: 640, size: 9 },
    { t: "The Whitecrown", x: 755, y: 415, size: 8 },
    { t: "The Duncrags", x: 1015, y: 720, size: 7 },
    { t: "The Eldwood", x: 560, y: 960, size: 7 },
    { t: "Frostwake Bay", x: 170, y: 548, size: 8 },
    { t: "Mourning Bay", x: 1370, y: 552, size: 8 },
    { t: "The King's Gulf", x: 770, y: 1300, size: 8 },
    { t: "The Whale Road", x: 760, y: 36, size: 11 },
  ],

  pos: {
    // ---- Greenwood: from the outpost by the Gulf round the sandy south and the ocean coast to the Warrens in the Blackbriar ----
    gw1: [585, 1010], gw2: [520, 1065], gullwick: [450, 1120], millrace: [370, 1085], foxmere: [295, 1045],
    gw3: [235, 985], bramblewick: [205, 905], gw4: [195, 822], wolfrun: [190, 742], thistlecrag: [215, 668],
    kingstones: [285, 640], ravenscar: [350, 588], blackbriar: [415, 625], cinderholt: [480, 655], gw5: [548, 648],
    // ---- Rimewater: from Frostwake Strand behind the Whitecrown by the fjord heads to the Jarl's Fjord on Mourning Bay ----
    frostwake: [540, 538], skerryway: [470, 520], icefjord: [425, 450], whalebone: [455, 372], frostmere: [535, 345],
    runestead: [615, 318], wolfsound: [695, 300], glacierfoot: [775, 322], sealrocks: [860, 300], saltreach: [936, 302],
    bergwater: [1015, 340], drakesfell: [1088, 395], krakenfirth: [1120, 486], skaldhold: [1040, 511], jarlsfjord: [960, 538],
    // ---- Hollowfen: from the Grave Road below Mourning Bay round the drowned coast and back up under the Duncrags ----
    hl1: [1030, 650], saltgrave: [1095, 602], hl2: [1150, 650], bellmarsh: [1210, 705], stillmere: [1275, 750],
    lanternfen: [1335, 810], abbeymere: [1345, 895], hl3: [1320, 975], drownholm: [1255, 1040], barrowdowns: [1180, 1080],
    hl4: [1100, 1090], reedmaze: [1030, 1060], lichgate: [960, 1010], deadweir: [1000, 940], hl5: [1015, 855],
    // ---- Crownlands: in through the Gravegate, round the basin under its rim anticlockwise, in to the island ----
    ir1: [905, 880], muster: [910, 785], ir2: [930, 680], brinewick: [935, 582], ironmouth: [845, 585],
    gallowscross: [765, 560], ir3: [690, 570], kestrel: [628, 592], ir4: [610, 670], coldwater: [600, 750],
    crowstair: [640, 845], wardenmoor: [712, 920], blackcliff: [795, 980], undercliff: [835, 905], ir5: [775, 815],
  },
};
