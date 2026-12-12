// ============ World map rework, round 2, option P: THE CROWN BASIN (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 2". Format: the header of ./kit.js.
//
// THE IDEA. One great gesture: the Rimewater is a LONG BENT ARM of mountains and fjords hung off the
// continent's north-west, and the HOAR GULF lies under it, opening east to the Sunrise Sea through the
// Jarl's Narrows. The mainland under the gulf is three unequal countries: the Greenwood (west), the big
// drowned Hollowfen (east) and, between them, the Crownlands: a river BASIN ringed by uplands (the gulf's
// cliffs north, Kestrel Water and the Weald Edge west, the Mournfells east, the Black Cliffs south), drained
// by the Aldwater from its spring under the Mournfells round the river island of Kingshold to its mouth on
// the gulf at Ironmouth. A medium bay, the Kingsbay, bites up from the south between the Greenwood and the
// fen to the basin's southern cliffs.
//
// THE BORDERS (each a named thing)
//   Rimewater | Greenwood    the Greyfells, crossed at the Ravengate (the neck between Frostwake Firth and the gulf)
//   Rimewater | Crownlands   the Hoar Gulf
//   Rimewater | Hollowfen    the Jarl's Narrows (the gulf's mouth)
//   Greenwood | Crownlands   Kestrel Water (a sea loch off the gulf's head), then the Weald Edge escarpment
//   Hollowfen | Crownlands   the Mournfells, then a SOFT blend: the Wend levels, where the basin's dry ground
//                            frays into reed and fen along the Wend
//   Greenwood | Hollowfen    the Kingsbay (sea)
//
// THE COASTS (different by region): Greenwood long sandy bays, a cape and the Wolfrun's mouth; the Rimewater
// fjords cut deep from both sides, skerries off its west face; the Crownlands cliffs on the gulf, a sea loch,
// an estuary and the Black Cliffs on the Kingsbay; the Hollowfen low, ragged, lagoons and drowned islets.
//
// THE MARCH (story order): the Greenwood from the Vale Road under the Weald Edge south to the Kingsbay, west
// along the sands, up the west coast to the Warrens under the Ravengate; over the neck to Frostwake Strand and
// out along the firth to the root's skerry coast, then along the arm west to east to the Jarl's Fjord; across the Narrows to the Grave Road; round the fen clockwise
// to the Throne of Dust on the Wend; through the King's Gap and a spiral round the basin in to Kingshold.

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

// A coast is built stretch by stretch: `shore(line, rough, seed, step)` resamples a stretch and pushes it in and out
// by two octaves of seeded noise, so each stretch has its own grain (rough 0 = drawn by hand, as the fjords are).
const hash = (i, sd) => { let t = (i * 374761393 + sd * 668265263) >>> 0; t = Math.imul(t ^ (t >>> 13), 1274126177); return (((t ^ (t >>> 16)) >>> 0) / 4294967296) * 2 - 1; };
const vn = (u, sd) => { const i = Math.floor(u), f = u - i, e = f * f * (3 - 2 * f); return hash(i, sd) * (1 - e) + hash(i + 1, sd) * e; };
function shore(line, rough, sd, step = 18, grain = 0) {       // grain: a mid-scale octave (mud points, creeks)
  const out = [];
  let acc = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, ay] = line[i], [bx, by] = line[i + 1], d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(d / step));
    const nx = -(by - ay) / d, ny = (bx - ax) / d;
    for (let k = 0; k < n; k++) {
      const t = k / n, u = (acc + d * t) / step;
      const fade = (i === 0 && k === 0) ? 0 : 1;
      const o = rough * fade * (0.7 * vn(u / 3.1, sd) + 0.45 * vn(u * 0.9, sd + 7) + grain * 0.8 * vn(u * 0.42, sd + 13));
      out.push([Math.round(ax + (bx - ax) * t + nx * o), Math.round(ay + (by - ay) * t + ny * o)]);
    }
    acc += d;
  }
  return out;                                   // the stretch's last point is left to the next stretch
}

const COAST = [
  // FROSTWAKE FIRTH, a narrow-mouthed firth opening west: its south shore in to the head at Frostwake, north shore out
  ...shore([[62, 566], [44, 520], [52, 470], [96, 440], [150, 446], [206, 464], [242, 482], [262, 474]], 3, 1, 16),
  ...shore([[262, 474], [250, 460], [214, 436], [170, 408], [122, 384], [76, 366], [36, 372]], 4, 2, 16),
  // the Rimewater's west face, shattered and leaning north-east, so the arm's root tapers
  ...shore([[36, 372], [28, 334], [44, 300], [40, 270], [62, 228], [96, 196], [140, 166], [196, 132]], 11, 3, 12),
  ...shore([[196, 132], [226, 104], [250, 88]], 5, 4, 14),
  // Wolfsound, a long fjord bent south-east
  [250, 88], [262, 116], [272, 146], [284, 174], [294, 176], [294, 146], [302, 116], [322, 90],
  ...shore([[322, 90], [380, 74], [428, 66]], 5, 5, 16),
  // Seal Bay, a broad V full of rocks
  [428, 66], [422, 100], [430, 140], [446, 170], [456, 186], [470, 178], [488, 150], [506, 120], [520, 92], [518, 64],
  // the long high cliff coast of the north: smooth, arching up
  ...shore([[518, 64], [600, 44], [690, 32], [770, 44]], 3, 6, 30),
  // Kraken Firth, slanting in from the north-east
  [770, 44], [784, 86], [796, 136], [810, 186], [822, 224], [832, 214], [842, 180], [862, 130], [892, 94], [926, 80],
  // the arm's north-east coast curving down to its hooked tip, then the gulf shore westward
  ...shore([[926, 80], [990, 98], [1050, 130], [1110, 176], [1160, 232], [1196, 296], [1208, 350], [1192, 394], [1150, 410], [1060, 404]], 5, 7, 18),
  // the Jarl's Fjord, short and crooked
  [1060, 404], [1030, 396], [1004, 380], [990, 352], [980, 350], [974, 376], [952, 404], [934, 410],
  // Skald Bay, a broad bowl
  [918, 374], [898, 338], [880, 312], [860, 322], [842, 360], [820, 400], [790, 420],
  ...shore([[790, 420], [770, 426]], 4, 9, 18),
  // the Salt Reach, a long narrow sound slanting north-west into the arm
  [770, 426], [736, 404], [700, 376], [664, 346], [626, 318], [588, 298], [556, 284], [546, 292], [576, 314], [614, 340],
  [652, 370], [688, 402], [712, 432],
  ...shore([[712, 432], [640, 436], [570, 438], [500, 442], [440, 448], [390, 456], [360, 474], [350, 496], [380, 522], [430, 540], [480, 552], [520, 562]], 3, 10, 18),
  // KESTREL WATER, a sea loch bending south into the Crownlands
  [520, 562], [538, 590], [546, 640], [554, 690], [566, 740], [580, 786], [592, 780], [588, 740], [580, 690],
  [576, 640], [580, 600], [600, 578],
  // the Crownlands' gulf cliffs and the Aldwater's mouth at Ironmouth
  ...shore([[600, 578], [650, 570], [704, 566]], 2, 11, 24),
  [704, 566], [712, 552], [726, 552], [736, 568],
  ...shore([[736, 568], [790, 566], [846, 572], [900, 566], [958, 574]], 2, 12, 24),
  // the Hollowfen's north shore out past the Narrows to a low marsh point in the north-east
  ...shore([[958, 574], [1000, 546], [1046, 526], [1072, 500]], 6, 13, 12, 0.6),
  // Grave Head, a low point thrust north that pinches the Narrows
  [1072, 500], [1086, 470], [1104, 452], [1124, 450], [1140, 466], [1150, 492],
  ...shore([[1150, 492], [1220, 486], [1300, 474], [1380, 458], [1440, 472], [1470, 500]], 9, 20, 11, 1),
  // its drowned east coast: a marsh peninsula, a drowned bight full of islets, then the long ragged south-east shore
  ...shore([[1470, 500], [1490, 556], [1508, 612], [1500, 668], [1468, 708]], 13, 14, 9, 1),
  // the drowned bight: a lagoon behind a barrier spit (open to the north), islets in it
  ...shore([[1468, 708], [1432, 748], [1412, 796], [1414, 846], [1440, 884], [1470, 900]], 6, 21, 10),
  [1470, 900], [1474, 860], [1476, 812], [1478, 770], [1484, 748], [1494, 760], [1496, 812], [1500, 862], [1504, 900],
  // the long ragged south-east shore: creeks, mud points
  ...shore([[1504, 900], [1500, 950], [1494, 990], [1450, 1030], [1390, 1066], [1330, 1110], [1270, 1160], [1220, 1210],
    [1170, 1250], [1120, 1290], [1080, 1320]], 13, 14, 9, 1.2),
  // the Kingsbay, a funnel: the fen's reedy east shore up to the head, the Black Cliffs, the Greenwood's sandy west shore
  ...shore([[1080, 1320], [1030, 1290], [990, 1240], [960, 1180], [934, 1120], [912, 1070], [890, 1032], [860, 1010]], 7, 15, 13),
  ...shore([[860, 1010], [800, 1004], [740, 1006], [690, 1014]], 1, 16, 24),
  ...shore([[690, 1014], [656, 1044], [632, 1080], [616, 1130], [604, 1190], [596, 1250], [590, 1310], [606, 1354]], 2, 17, 26),
  // Gull Spit, a sand hook thrown east across the bay's mouth
  [606, 1354], [650, 1370], [710, 1372], [770, 1364], [812, 1350], [822, 1360], [790, 1380], [730, 1394], [660, 1398], [590, 1392],
  // the Greenwood's south coast: one long shallow sandy bay to the round south-west cape
  ...shore([[590, 1392], [530, 1376], [480, 1356], [420, 1362], [360, 1372], [300, 1366], [240, 1350], [190, 1320], [150, 1280],
    [118, 1226], [96, 1184]], 3, 18, 26),
  // the Wolfrun's mouth; the west coast: long beaches, Raven Bay and the Raven Head
  [96, 1184], [80, 1160], [64, 1152], [72, 1136],
  ...shore([[72, 1136], [54, 1070], [58, 1010], [86, 966], [128, 930], [150, 896], [148, 860], [120, 830], [80, 812], [38, 786], [22, 740], [28, 690], [46, 630], [62, 590]], 3, 19, 20),
];

// shared borders
const GREY = [[-60, 540], [62, 556], [130, 586], [200, 594], [250, 580], [285, 572], [318, 566], [350, 540], [392, 506]];   // Greyfells crest, W to E
const GULF = [[392, 506], [470, 492], [560, 496], [700, 490], [850, 484], [960, 478], [1040, 470],
  [1112, 428], [1170, 430], [1250, 410], [1580, 380]];                                          // the Hoar Gulf's mid-line
const LOCHW = [[560, 496], [566, 600], [568, 700], [580, 790]];                                // Kestrel Water's mid-line
const WEALD = [[580, 790], [574, 836], [562, 888], [576, 944], [620, 990], [690, 1040]];       // the Weald Edge, N to S
const BAYC = [[690, 1040], [780, 1080], [840, 1300], [850, 1500]];                                         // down the Kingsbay
const MOURN = [[960, 478], [968, 575], [998, 630], [1010, 690], [986, 740], [958, 770]];                    // the Mournfells, N to S
const SOFT = [[958, 770], [944, 795], [984, 812], [950, 842], [978, 872], [936, 900], [968, 930], [930, 960],
  [956, 990], [910, 1020], [880, 1050], [780, 1080]];                                          // the Wend levels, frayed

export default {
  name: "P: the Crown Basin",
  note:
    "A centre kept, the circle broken. The Rimewater is a long bent arm of mountains and fjords hung off the " +
    "north-west, and the Hoar Gulf lies under it, opening east through the Jarl's Narrows. Under the gulf the " +
    "Crownlands are a river basin ringed by uplands (gulf cliffs, Kestrel Water and the Weald Edge, the Mournfells, " +
    "the Black Cliffs on the Kingsbay), the Aldwater draining it north past Kingshold to Ironmouth. The Greenwood " +
    "holds the west, the big drowned Hollowfen the east; the Kingsbay parts them in the south. Crossings: over the " +
    "neck at the Ravengate into the north, a boat over the Jarl's Narrows down into the fen, the King's Gap into the " +
    "basin.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    blob(12, 318, 8, 0.4), blob(10, 240, 6, 1.7), blob(62, 100, 7, 1.3), blob(1232, 330, 8, 2.0),                 // skerries: the Rime's west face, the NW cape, off the arm's tip
    blob(760, 486, 11, 0.9),                                                            // Gull Holm, in the gulf
    blob(1446, 790, 6, 0.3), blob(1450, 846, 5, 1.6), blob(1528, 960, 6, 0.8), blob(1520, 1010, 5, 2.2), blob(1470, 1080, 6, 1.2),   // the drowned corner's islets
    blob(80, 1300, 11, 1.1),                                                           // Holy Isle off the Greenwood's cape
  ],

  // the Drowned Heart: a ragged mere in the fen's middle, drawn as an outline
  waters: [shore([[1128, 800], [1140, 770], [1170, 752], [1210, 746], [1250, 756], [1280, 780], [1286, 812], [1262, 840],
    [1222, 850], [1180, 846], [1146, 830], [1128, 800]], 7, 22, 9, 1)],

  regions: {
    rime: [[-60, -60], [1580, -60], ...GULF.slice().reverse(), ...GREY.slice(1, -1).reverse(), [-60, 562]],
    greenwood: [...GREY, ...GULF.slice(1, 3), ...LOCHW.slice(1), ...WEALD.slice(1), ...BAYC.slice(1), [-60, 1500]],
    crown: [...GULF.slice(2, 6), ...MOURN.slice(1), ...SOFT.slice(1), [690, 1040], ...WEALD.slice(0, -1).reverse(),
      ...LOCHW.slice(1, -1).reverse()],
    hollow: [...GULF.slice(5), [1580, 1500], [850, 1500], [840, 1300], ...SOFT.slice().reverse(), ...MOURN.slice(1, -1).reverse()],
  },

  ranges: [
    // the Greyfells, with the Ravengate between its two parts
    { pts: [[72, 562], [130, 588], [200, 596], [250, 582]], w: 22 },
    { pts: [[318, 566], [350, 540], [380, 512]], w: 16 },
    // the arm's broken spine: the Hrafnfells, the Ice Crown (the glacier), the Saltfells, the Drakefells, the Jarl's Horns
    { pts: [[190, 300], [240, 316]], w: 16 },
    { pts: [[326, 156], [366, 146], [412, 154]], w: 22 },
    { pts: [[580, 380], [620, 396]], w: 14 },
    { pts: [[650, 170], [700, 160], [760, 176]], w: 24 },
    { pts: [[830, 300], [860, 340]], w: 16 },
    { pts: [[1010, 236], [1060, 262], [1090, 300]], w: 20 },
    // the Crownlands' rim: the gulf downs, the Weald Edge, the Mournfells and the Kingsfells at their south end
    { pts: [[620, 606], [668, 600]], w: 10 },
    { pts: [[880, 610], [930, 604]], w: 10 },
    { pts: [[578, 832], [566, 885], [578, 940]], w: 12 },
    { pts: [[972, 592], [1000, 640], [1006, 696], [984, 740]], w: 18 },
    { pts: [[968, 862], [982, 930]], w: 14 },
    // the Barrow Downs, the fen's one dry rise
    { pts: [[1220, 1132], [1290, 1112], [1330, 1094]], w: 12 },
  ],

  rivers: [
    { name: "The Aldwater", w: 6, pts: [[950, 902], [905, 886], [862, 868], [832, 872], [800, 881], [772, 870], [760, 845], [748, 790], [724, 728], [702, 682], [704, 632], [712, 600], [718, 560]] },
    { name: "Kingshold's north arm", w: 5, pts: [[832, 872], [818, 842], [795, 828], [770, 834], [760, 845]] },
    { name: "The Elder", w: 3, pts: [[700, 770], [668, 748], [645, 738], [625, 730], [604, 722], [584, 716]], even: true },
    { name: "Cold Beck", w: 3, pts: [[668, 878], [652, 905], [642, 940], [645, 975], [656, 1020]], even: true },
    { name: "The Thorn Water", w: 3, pts: [[598, 958], [582, 980], [570, 1000], [548, 1036], [528, 1080]], even: true },
    { name: "The Millrace", w: 4, pts: [[452, 1040], [494, 1064], [528, 1080], [526, 1148], [540, 1200], [570, 1240], [606, 1262]] },
    { name: "Wolfrun", w: 4, pts: [[300, 1104], [244, 1124], [190, 1132], [130, 1142], [76, 1150]] },
    { name: "The Isa", w: 3, pts: [[170, 330], [140, 326], [112, 326], [80, 318], [42, 306]] },
    { name: "The Glacierwater", w: 4, pts: [[364, 176], [368, 252], [378, 320], [400, 390], [420, 448]] },
    { name: "The Drake", w: 4, pts: [[720, 300], [720, 245], [736, 190], [752, 140], [760, 92]] },
    { name: "Grave Water", w: 4, pts: [[1060, 650], [1042, 604], [1030, 560], [1024, 530]] },
    { name: "The Bellwater", w: 4, pts: [[1140, 600], [1175, 525], [1220, 535], [1265, 560], [1320, 575], [1400, 562], [1460, 552]] },
    { name: "The Lantern", w: 4, pts: [[1300, 704], [1340, 716], [1385, 725], [1440, 742], [1476, 744]] },
    { name: "The Drown", w: 4, pts: [[1270, 950], [1310, 976], [1345, 995], [1400, 1014], [1430, 1026]] },
    { name: "Cairn Water", w: 4, pts: [[1172, 960], [1184, 1030], [1190, 1090], [1200, 1150], [1222, 1214]] },
    { name: "The Wend", w: 4, pts: [[1128, 800], [1080, 814], [1040, 824], [1010, 830], [1024, 870], [1040, 910], [1020, 960], [986, 1008], [962, 1056], [940, 1100]] },
  ],

  lakes: [
    { name: "Foxmere", x: 480, y: 1252, rx: 16, ry: 9 },
    { name: "Oakmere", x: 405, y: 1268, rx: 16, ry: 9 },
    { name: "Bramble Tarn", x: 325, y: 1250, rx: 12, ry: 8 },
    { name: "Ford Mere", x: 612, y: 744, rx: 10, ry: 6 },
    { name: "The Muster Tanks", x: 910, y: 720, rx: 10, ry: 6 },
    { name: "Undercliff Tarn", x: 895, y: 914, rx: 10, ry: 6 },
    { name: "Frostmere", x: 150, y: 240, rx: 16, ry: 9 },
    { name: "Bergwater", x: 645, y: 296, rx: 16, ry: 9 },
    { name: "Saltgrave Pool", x: 1100, y: 495, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1185, y: 545, rx: 10, ry: 6 },
    { name: "Bell Pool", x: 1275, y: 580, rx: 9, ry: 6 },
    { name: "The Stillmere", x: 1355, y: 645, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1370, y: 742, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1350, y: 832, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 1365, y: 920, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 1115, y: 1095, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1060, y: 922, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 995, y: 812, rx: 10, ry: 6 },
    { name: "a fen pool", x: 1250, y: 1000, rx: 9, ry: 5 },
    { name: "a fen pool", x: 1120, y: 1200, rx: 8, ry: 5 },
    { name: "a reed pool", x: 1010, y: 1110, rx: 6, ry: 4 },
    { name: "a fen pool", x: 1160, y: 1170, rx: 9, ry: 5 },
  ],

  woods: [
    { x: 470, y: 830, rx: 50, ry: 46 },                                       // the Eldwood, under the Weald Edge
    { x: 330, y: 700, rx: 60, ry: 34 },                                       // the deep wood about the Warrens
    { x: 250, y: 1040, rx: 60, ry: 40 }, { x: 380, y: 1150, rx: 45, ry: 30 }, { x: 160, y: 690, rx: 40, ry: 26 },
    { x: 840, y: 770, rx: 28, ry: 20 },                                       // the King's Chase
    { x: 300, y: 400, rx: 60, ry: 22 }, { x: 150, y: 520, rx: 70, ry: 24 },                                       // taiga on the arm's root
    { x: 1330, y: 950, rx: 40, ry: 30 }, { x: 1140, y: 680, rx: 40, ry: 22 }, { x: 1240, y: 1080, rx: 34, ry: 20 },
  ],

  places: [
    { name: "Kingshold", x: 798, y: 851, kind: "capital" },
    { name: "The Ravengate", x: 285, y: 574, kind: "pass" },
    { name: "The King's Gap", x: 958, y: 790, kind: "pass" },
    { name: "Jarl's Narrows ferry", x: 1112, y: 430, kind: "pass" },
    { name: "The Aldwell", x: 952, y: 904, kind: "ruin" },
    { name: "Glacier of the Ice Crown", x: 360, y: 205, kind: "ruin" },
    { name: "Jarlshall", x: 1040, y: 300, kind: "hall" },
    { name: "Gullhaven", x: 560, y: 1330, kind: "port" },
    { name: "Saltmouth", x: 1400, y: 1040, kind: "port" },
    { name: "Gull Holm light", x: 760, y: 486, kind: "isle" },
    { name: "First King's Barrow", x: 1250, y: 1105, kind: "ruin" },
  ],

  labels: [
    { t: "THE GREENWOOD", x: 300, y: 930, size: 12 },
    { t: "THE RIMEWATER", x: 620, y: 230, size: 12 },
    { t: "THE HOLLOWFEN", x: 1250, y: 900, size: 12 },
    { t: "THE CROWNLANDS", x: 790, y: 740, size: 8 },
    { t: "The Hoar Gulf", x: 800, y: 465, size: 10 },
    { t: "Jarl's Narrows", x: 1180, y: 440, size: 7 },
    { t: "Kestrel Water", x: 530, y: 680, size: 6 },
    { t: "The Kingsbay", x: 780, y: 1160, size: 9 },
    { t: "Frostwake Firth", x: 150, y: 480, size: 6 },
    { t: "The Greyfells", x: 170, y: 622, size: 7 },
    { t: "The Weald Edge", x: 520, y: 960, size: 6 },
    { t: "The Mournfells", x: 1045, y: 690, size: 6 },
    { t: "The Wend levels", x: 925, y: 1000, size: 5 },
    { t: "The Ice Crown", x: 360, y: 160, size: 7 },
    { t: "The Drakefells", x: 700, y: 140, size: 7 },
    { t: "The Barrow Downs", x: 1270, y: 1150, size: 6 },
    { t: "The Whale Road", x: 700, y: 34, size: 11 },
    { t: "The Western Ocean", x: 60, y: 690, size: 9 }, { t: "Raven Bay", x: 92, y: 880, size: 6 },
    { t: "The Sunrise Sea", x: 1330, y: 290, size: 9 },
    { t: "The Southern Sea", x: 800, y: 1400, size: 9 },
  ],

  pos: {
    gw1: [540, 910],            // the Vale Road, the outpost under the Weald Edge
    gw2: [570, 1000],           // Thornbrook, on the Thorn Water
    gullwick: [612, 1088],      // Gullwick Sands, on the Kingsbay's west shore
    millrace: [527, 1148],
    foxmere: [495, 1235],
    gw3: [420, 1250],
    bramblewick: [340, 1232],
    gw4: [262, 1190],           // the Barrowfields, downland
    wolfrun: [190, 1132],
    thistlecrag: [140, 1056],
    kingstones: [150, 972],
    ravenscar: [168, 884],      // the sea cliffs
    blackbriar: [160, 805],
    cinderholt: [220, 740],
    gw5: [278, 668],            // the Warrens, in the hills under the Ravengate
    frostwake: [270, 462],      // at the head of Frostwake Firth, over the neck
    skerryway: [182, 400],
    icefjord: [112, 326],
    whalebone: [58, 290],
    frostmere: [135, 225],
    runestead: [215, 258],
    wolfsound: [290, 198],
    glacierfoot: [368, 252],    // under the Ice Crown's glacier
    sealrocks: [457, 204],
    saltreach: [544, 266],      // at the head of the Salt Reach
    bergwater: [628, 282],
    drakesfell: [721, 250],     // in the Drakefells, on the Drake
    krakenfirth: [822, 240],
    skaldhold: [880, 292],      // at the head of Skald Bay
    jarlsfjord: [972, 330],     // the Jarl's Fjord, near the arm's tip
    hl1: [1033, 570],           // the Grave Road, over the Narrows on the fen's north shore
    saltgrave: [1092, 478],     // Saltgrave Strand, on Grave Head facing the Narrows
    hl2: [1175, 525],
    bellmarsh: [1265, 560],
    stillmere: [1340, 625],
    lanternfen: [1385, 722],
    abbeymere: [1365, 815],
    hl3: [1380, 905],           // Wightwood
    drownholm: [1345, 995],
    barrowdowns: [1275, 1060],
    hl4: [1190, 1090],
    reedmaze: [1105, 1075],
    lichgate: [1055, 1000],
    deadweir: [1040, 910],
    hl5: [1010, 830],           // the Throne of Dust, where the Wend leaves the Drowned Heart
    ir1: [925, 785],            // the King's Road, through the King's Gap
    muster: [895, 705],
    ir2: [850, 640],
    brinewick: [785, 586],
    ironmouth: [712, 600],
    gallowscross: [655, 650],   // the crossroads where the gulf road meets the Kestrel road
    ir3: [625, 730],            // Ironford, on the Elder
    kestrel: [602, 796],        // Kestrel Head, at the head of Kestrel Water
    ir4: [618, 875],            // Greyhelm, on the Weald Edge
    coldwater: [642, 940],
    crowstair: [720, 965],
    wardenmoor: [795, 945],
    blackcliff: [862, 990],     // on the Black Cliffs over the Kingsbay
    undercliff: [880, 900],
    ir5: [798, 851],            // the Citadel Gate, Kingshold on its river island
  },
};
