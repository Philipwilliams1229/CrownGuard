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
// along the arm west to east to the Jarl's Fjord; across the Narrows to the Grave Road; round the fen clockwise
// to the Throne of Dust on the Wend; through the King's Gap and a spiral round the basin in to Kingshold.

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

// A coast is built stretch by stretch: `shore(line, rough, seed, step)` resamples a stretch and pushes it in and out
// by two octaves of seeded noise, so each stretch has its own grain (rough 0 = drawn by hand, as the fjords are).
const hash = (i, sd) => { let t = (i * 374761393 + sd * 668265263) >>> 0; t = Math.imul(t ^ (t >>> 13), 1274126177); return (((t ^ (t >>> 16)) >>> 0) / 4294967296) * 2 - 1; };
const vn = (u, sd) => { const i = Math.floor(u), f = u - i, e = f * f * (3 - 2 * f); return hash(i, sd) * (1 - e) + hash(i + 1, sd) * e; };
function shore(line, rough, sd, step = 18) {
  const out = [];
  let acc = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, ay] = line[i], [bx, by] = line[i + 1], d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(d / step));
    const nx = -(by - ay) / d, ny = (bx - ax) / d;
    for (let k = 0; k < n; k++) {
      const t = k / n, u = (acc + d * t) / step;
      const fade = (i === 0 && k === 0) ? 0 : 1;
      const o = rough * fade * (0.7 * vn(u / 3.1, sd) + 0.45 * vn(u * 0.9, sd + 7));
      out.push([Math.round(ax + (bx - ax) * t + nx * o), Math.round(ay + (by - ay) * t + ny * o)]);
    }
    acc += d;
  }
  return out;                                   // the stretch's last point is left to the next stretch
}

const COAST = [
  // FROSTWAKE FIRTH, opening west-north-west: its south shore in to the head at Frostwake, its north shore out
  ...shore([[62, 548], [56, 522], [118, 500], [190, 490], [240, 486], [262, 474]], 3, 1, 16),
  ...shore([[262, 474], [250, 462], [200, 452], [140, 434], [88, 414], [50, 394]], 4, 2, 16),
  // the Rimewater's west face: shattered skerry coast, the Ice-Fjord's mouth
  ...shore([[50, 394], [30, 350], [40, 300], [26, 250], [44, 196], [70, 154], [104, 122]], 11, 3, 12),
  ...shore([[104, 122], [160, 94], [226, 82], [250, 84]], 6, 4, 14),
  // Wolfsound, a long fjord bent south-east
  [250, 84], [258, 112], [270, 144], [284, 172], [294, 174], [292, 146], [298, 116], [318, 88],
  ...shore([[318, 88], [380, 72], [430, 66]], 5, 5, 16),
  // the Seal Fjord, short, with a branch east
  [430, 66], [436, 104], [446, 146], [456, 184], [466, 180], [472, 150], [496, 132], [510, 104], [494, 96], [516, 64],
  // the long cliff coast of the north: smooth
  ...shore([[516, 64], [620, 48], [720, 50], [790, 66]], 3, 6, 30),
  // Kraken Firth, coming in from the north-east
  [790, 66], [798, 108], [806, 156], [814, 200], [822, 224], [832, 210], [838, 168], [856, 124], [884, 90],
  // the arm's north-east coast curving round to its hooked tip, then the gulf shore westward
  ...shore([[884, 90], [960, 98], [1040, 128], [1110, 176], [1160, 232], [1196, 296], [1208, 350], [1192, 394], [1150, 410], [1060, 404]], 5, 7, 18),
  // the Jarl's Fjord, short and crooked, near the tip
  [1060, 404], [1030, 396], [1004, 380], [990, 352], [980, 350], [974, 376], [952, 404],
  ...shore([[952, 404], [934, 410]], 0, 8),
  // Skald Bay, a broad bowl
  [934, 410], [918, 374], [898, 338], [880, 312], [860, 322], [842, 360], [820, 400], [790, 420],
  ...shore([[790, 420], [700, 430], [620, 426]], 4, 9, 18),
  // the Salt Reach, a long sound running north into the arm
  [620, 426], [598, 402], [576, 352], [560, 304], [548, 286], [538, 296], [536, 350], [522, 402], [500, 436],
  ...shore([[500, 436], [440, 446], [390, 454], [360, 472], [350, 496], [380, 522], [430, 538], [480, 550], [520, 560]], 3, 10, 18),
  // KESTREL WATER, a sea loch bending into the Crownlands
  [520, 560], [538, 590], [546, 640], [552, 690], [564, 740], [580, 786], [592, 780], [588, 740], [580, 690],
  [574, 640], [578, 600], [600, 578],
  // the Crownlands' gulf cliffs and the Aldwater's mouth at Ironmouth
  ...shore([[600, 578], [650, 570], [704, 566]], 2, 11, 24),
  [704, 566], [712, 552], [726, 552], [736, 568],
  ...shore([[736, 568], [790, 566], [846, 572], [900, 566], [958, 574]], 2, 12, 24),
  // the Hollowfen's north shore out past the Narrows to its rounded north-east corner
  ...shore([[958, 574], [1000, 546], [1060, 520], [1140, 498], [1220, 478], [1300, 474], [1380, 470], [1440, 500]], 6, 13, 16),
  // its drowned east coast: a marsh peninsula, a drowned bight full of islets, a broad southern lobe
  ...shore([[1440, 500], [1482, 556], [1506, 612], [1500, 668], [1468, 708], [1430, 756], [1416, 816], [1438, 872],
    [1482, 920], [1492, 990], [1472, 1062], [1444, 1130], [1420, 1200], [1380, 1262], [1334, 1322], [1290, 1372],
    [1230, 1384], [1160, 1352], [1090, 1362], [1030, 1332], [992, 1300]], 9, 14, 13),
  // the Kingsbay: the fen's reedy east shore up to the head, the Black Cliffs, the Greenwood's smooth sandy west shore
  ...shore([[992, 1300], [962, 1240], [944, 1170], [930, 1110], [912, 1060], [890, 1028], [860, 1010]], 7, 15, 13),
  ...shore([[860, 1010], [800, 1004], [740, 1006], [690, 1014]], 1, 16, 24),
  ...shore([[690, 1014], [652, 1050], [632, 1100], [624, 1160], [630, 1230], [648, 1300], [662, 1352], [646, 1380]], 2, 17, 26),
  // the Greenwood's south coast: one long shallow sandy bay to the round south-west cape
  ...shore([[646, 1380], [600, 1368], [550, 1346], [480, 1352], [420, 1364], [360, 1372], [300, 1366], [240, 1350],
    [190, 1320], [150, 1280], [118, 1226], [96, 1184]], 3, 18, 26),
  // the Wolfrun's mouth, then the broad west coast: long beaches and the Ravenscar cliffs
  [96, 1184], [80, 1160], [64, 1152], [72, 1136],
  ...shore([[72, 1136], [56, 1070], [42, 990], [38, 920], [46, 880], [40, 830], [36, 760], [46, 690], [58, 620], [62, 570]], 3, 19, 28),
];

// shared borders
const GREY = [[-60, 562], [62, 552], [150, 542], [230, 530], [285, 528], [350, 522], [392, 506]];   // Greyfells crest, W to E
const GULF = [[392, 506], [470, 492], [560, 496], [700, 490], [850, 484], [960, 478], [1040, 470],
  [1110, 452], [1170, 440], [1250, 410], [1580, 380]];                                          // the Hoar Gulf's mid-line
const LOCHW = [[560, 496], [566, 600], [568, 700], [580, 790]];                                // Kestrel Water's mid-line
const WEALD = [[580, 790], [592, 830], [588, 880], [600, 950], [650, 1000], [690, 1040]];       // the Weald Edge, N to S
const BAYC = [[690, 1040], [780, 1080], [790, 1500]];                                         // down the Kingsbay
const MOURN = [[960, 478], [962, 575], [966, 650], [962, 720], [958, 760]];                    // the Mournfells, N to S
const SOFT = [[958, 760], [944, 790], [984, 812], [950, 842], [978, 872], [936, 900], [968, 930], [930, 960],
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
    blob(1452, 780, 8, 0.3), blob(1470, 830, 6, 1.6), blob(1446, 860, 5, 2.4), blob(1512, 950, 6, 0.8),   // the drowned bight's islets
    blob(80, 1300, 11, 1.1),                                                           // Holy Isle off the Greenwood's cape
  ],

  regions: {
    rime: [[-60, -60], [1580, -60], ...GULF.slice().reverse(), ...GREY.slice(1, -1).reverse(), [-60, 562]],
    greenwood: [...GREY, ...GULF.slice(1, 3), ...LOCHW.slice(1), ...WEALD.slice(1), ...BAYC.slice(1), [-60, 1500]],
    crown: [...GULF.slice(2, 6), ...MOURN.slice(1), ...SOFT.slice(1), [690, 1040], ...WEALD.slice(0, -1).reverse(),
      ...LOCHW.slice(1, -1).reverse()],
    hollow: [...GULF.slice(5), [1580, 1500], [790, 1500], ...SOFT.slice().reverse(), ...MOURN.slice(1, -1).reverse()],
  },

  ranges: [
    // the Greyfells, with the Ravengate between its two parts
    { pts: [[72, 550], [150, 542], [236, 530]], w: 20 },
    { pts: [[322, 526], [380, 512]], w: 16 },
    // the arm's broken spine: the Hrafnfells, the Ice Crown (the glacier), the Saltfells, the Drakefells, the Jarl's Horns
    { pts: [[180, 332], [236, 318]], w: 18 },
    { pts: [[326, 156], [366, 146], [412, 154]], w: 22 },
    { pts: [[600, 356], [660, 368], [700, 352]], w: 18 },
    { pts: [[650, 170], [700, 160], [760, 176]], w: 24 },
    { pts: [[830, 300], [860, 340]], w: 16 },
    { pts: [[1010, 236], [1060, 262], [1090, 300]], w: 20 },
    // the Crownlands' rim: the gulf downs, the Weald Edge, the Mournfells and the Kingsfells at their south end
    { pts: [[620, 606], [668, 600]], w: 10 },
    { pts: [[880, 610], [930, 604]], w: 10 },
    { pts: [[596, 826], [590, 880], [604, 944]], w: 12 },
    { pts: [[962, 590], [966, 660], [960, 735]], w: 18 },
    { pts: [[968, 862], [982, 930]], w: 14 },
    // the Barrow Downs, the fen's one dry rise
    { pts: [[1220, 1132], [1290, 1112], [1330, 1094]], w: 12 },
  ],

  rivers: [
    { name: "The Aldwater", w: 6, pts: [[950, 902], [905, 886], [862, 868], [832, 872], [800, 881], [772, 870], [760, 845], [748, 790], [724, 728], [702, 682], [704, 632], [712, 600], [718, 560]] },
    { name: "Kingshold's north arm", w: 5, pts: [[832, 872], [818, 842], [795, 828], [770, 834], [760, 845]] },
    { name: "The Elder", w: 3, pts: [[700, 770], [668, 748], [645, 738], [625, 730], [604, 722], [584, 716]], even: true },
    { name: "Cold Beck", w: 3, pts: [[668, 878], [652, 905], [642, 940], [645, 975], [656, 1020]], even: true },
    { name: "The Thorn Water", w: 3, pts: [[590, 962], [566, 980], [553, 992], [536, 1028], [528, 1080]], even: true },
    { name: "The Millrace", w: 4, pts: [[452, 1040], [494, 1064], [528, 1080], [526, 1148], [532, 1222], [548, 1290], [540, 1340]] },
    { name: "Wolfrun", w: 4, pts: [[300, 1104], [244, 1124], [190, 1132], [130, 1142], [76, 1150]] },
    { name: "The Isa", w: 3, pts: [[176, 394], [148, 380], [120, 372], [80, 368], [44, 368]] },
    { name: "The Glacierwater", w: 4, pts: [[364, 176], [368, 252], [378, 320], [400, 390], [420, 448]] },
    { name: "The Drake", w: 4, pts: [[720, 300], [720, 245], [736, 190], [752, 140], [760, 92]] },
    { name: "Grave Water", w: 4, pts: [[1060, 650], [1042, 604], [1030, 560], [1024, 530]] },
    { name: "The Bellwater", w: 4, pts: [[1160, 610], [1205, 540], [1250, 548], [1290, 570], [1340, 580], [1400, 566], [1458, 556]] },
    { name: "The Lantern", w: 4, pts: [[1300, 704], [1340, 716], [1385, 725], [1440, 742], [1476, 744]] },
    { name: "The Drown", w: 4, pts: [[1270, 950], [1310, 976], [1345, 995], [1400, 1014], [1430, 1026]] },
    { name: "Cairn Water", w: 4, pts: [[1172, 960], [1184, 1030], [1190, 1090], [1196, 1180], [1210, 1260], [1222, 1316]] },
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
    { name: "The Drowned Heart", x: 1205, y: 795, rx: 76, ry: 48 },
    { name: "Saltgrave Pool", x: 1118, y: 530, rx: 10, ry: 6 },
    { name: "Causeway Mere", x: 1215, y: 560, rx: 10, ry: 6 },
    { name: "Bell Pool", x: 1300, y: 590, rx: 9, ry: 6 },
    { name: "The Stillmere", x: 1365, y: 660, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1370, y: 742, rx: 10, ry: 6 },
    { name: "Abbeymere", x: 1350, y: 832, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 1365, y: 920, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 1115, y: 1095, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 1060, y: 922, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 995, y: 812, rx: 10, ry: 6 },
    { name: "a fen pool", x: 1250, y: 1000, rx: 9, ry: 5 },
    { name: "a fen pool", x: 1120, y: 1200, rx: 8, ry: 5 },
    { name: "a reed pool", x: 1010, y: 1110, rx: 6, ry: 4 },
    { name: "a fen pool", x: 1300, y: 1210, rx: 9, ry: 5 },
  ],

  woods: [
    { x: 470, y: 830, rx: 50, ry: 46 },                                       // the Eldwood, under the Weald Edge
    { x: 330, y: 700, rx: 60, ry: 34 },                                       // the deep wood about the Warrens
    { x: 250, y: 1040, rx: 60, ry: 40 }, { x: 380, y: 1150, rx: 45, ry: 30 }, { x: 160, y: 690, rx: 40, ry: 26 },
    { x: 840, y: 770, rx: 28, ry: 20 },                                       // the King's Chase
    { x: 300, y: 400, rx: 60, ry: 22 },                                       // taiga on the arm's root
    { x: 1330, y: 950, rx: 40, ry: 30 }, { x: 1140, y: 680, rx: 40, ry: 22 }, { x: 1270, y: 1170, rx: 40, ry: 24 },
  ],

  places: [
    { name: "Kingshold", x: 798, y: 851, kind: "capital" },
    { name: "The Ravengate", x: 286, y: 528, kind: "pass" },
    { name: "The King's Gap", x: 958, y: 790, kind: "pass" },
    { name: "Jarl's Narrows ferry", x: 1040, y: 470, kind: "pass" },
    { name: "The Aldwell", x: 952, y: 904, kind: "ruin" },
    { name: "Glacier of the Ice Crown", x: 360, y: 205, kind: "ruin" },
    { name: "Jarlshall", x: 1040, y: 300, kind: "hall" },
    { name: "Gullhaven", x: 590, y: 1300, kind: "port" },
    { name: "Saltmouth", x: 1420, y: 1090, kind: "port" },
    { name: "Gull Holm light", x: 760, y: 486, kind: "isle" },
    { name: "First King's Barrow", x: 1290, y: 1140, kind: "ruin" },
  ],

  labels: [
    { t: "THE GREENWOOD", x: 300, y: 930, size: 12 },
    { t: "THE RIMEWATER", x: 620, y: 230, size: 12 },
    { t: "THE HOLLOWFEN", x: 1250, y: 900, size: 12 },
    { t: "THE CROWNLANDS", x: 790, y: 740, size: 8 },
    { t: "The Hoar Gulf", x: 800, y: 465, size: 10 },
    { t: "Jarl's Narrows", x: 1150, y: 445, size: 7 },
    { t: "Kestrel Water", x: 530, y: 680, size: 6 },
    { t: "The Kingsbay", x: 780, y: 1160, size: 9 },
    { t: "Frostwake Firth", x: 150, y: 480, size: 6 },
    { t: "The Greyfells", x: 160, y: 572, size: 7 },
    { t: "The Weald Edge", x: 640, y: 830, size: 6 },
    { t: "The Mournfells", x: 1000, y: 680, size: 6 },
    { t: "The Wend levels", x: 925, y: 1000, size: 5 },
    { t: "The Ice Crown", x: 360, y: 160, size: 7 },
    { t: "The Drakefells", x: 700, y: 140, size: 7 },
    { t: "The Barrow Downs", x: 1270, y: 1150, size: 6 },
    { t: "The Whale Road", x: 700, y: 34, size: 11 },
    { t: "The Western Ocean", x: 40, y: 760, size: 9 },
    { t: "The Sunrise Sea", x: 1330, y: 290, size: 9 },
    { t: "The Southern Sea", x: 800, y: 1400, size: 9 },
  ],

  pos: {
    gw1: [540, 910],            // the Vale Road, the outpost under the Weald Edge
    gw2: [553, 992],            // Thornbrook, on the Thorn Water
    gullwick: [618, 1092],      // Gullwick Sands, on the Kingsbay's west shore
    millrace: [527, 1148],
    foxmere: [495, 1235],
    gw3: [420, 1250],
    bramblewick: [340, 1232],
    gw4: [262, 1190],           // the Barrowfields, downland
    wolfrun: [190, 1132],
    thistlecrag: [150, 1045],
    kingstones: [160, 955],
    ravenscar: [64, 872],       // the sea cliffs
    blackbriar: [160, 805],
    cinderholt: [220, 740],
    gw5: [278, 668],            // the Warrens, in the hills under the Ravengate
    frostwake: [270, 462],      // at the head of Frostwake Firth, over the neck
    skerryway: [185, 444],
    icefjord: [120, 372],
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
    hl1: [1030, 560],           // the Grave Road, over the Narrows on the fen's north shore
    saltgrave: [1115, 512],
    hl2: [1205, 540],
    bellmarsh: [1290, 570],
    stillmere: [1350, 640],
    lanternfen: [1385, 725],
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
