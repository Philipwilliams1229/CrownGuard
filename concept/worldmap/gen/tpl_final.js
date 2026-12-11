// ============ World map rework: THE CONTINENT (layout L, polished) ============
// The owner picked L (art/briefs/worldmap-round1.md, "The owner's pick: L"); layout-l.js stays as picked. This is
// its polish pass: the same geography with the coast drawn with intent, the Crownlands given their country, the
// delta's tidal creeks woven into it, and the names and places filled in. Format: the header of ./kit.js.
//
// THE WATER. The Aldwater rises at the Glacier of the Ald below the north fjords, cuts the Kingsgate Gorge through
// the Rimewall, splits round the river island of Kingshold (the West and East Bridges) and below it breaks into
// THE ALD DELTA, a fan of small channels to the Southern Sea. Two tidal creeks run up into the delta, the BRINE
// CREEK and the KESTREL CREEK (the Crownlands' southern ports). THE HOARFIRTH, the one bay, comes in from the
// Sunrise Sea between the Rimewater and the Hollowfen to its head by Kingshold (the port of Blackcliff).
//
// THE BORDERS
//   Rimewater | Crownlands   the Rimewall: the Greyhelm Pass and the Kingsgate Gorge
//   Rimewater | Greenwood    the Greyfells, crossed at the Ravengate
//   Rimewater | Hollowfen    the Hoarfirth
//   Greenwood | Crownlands   the Eldwood's edge, then the Marchbrook down to the Kestrel Creek
//   Hollowfen | Crownlands   open country east of the King's Road
//   Greenwood | Hollowfen    no line: the delta, meadow to reed to fen, the border wandering in fingers through it

const blob = (x, y, r, k = 0) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.75 + 0.5 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * 1.2), Math.round(y + Math.sin(a) * s * 0.85)];
});

const COAST = [
@COAST@
];

// The ridge the Rimewater stands behind: the Greyfells and the Rimewall (shared by the regions).
const RIDGE = [[232, 580], [240, 580], [300, 582], [372, 582], [440, 578], [500, 574], [575, 565], [600, 548],
  [660, 524], [720, 512], [765, 508], [810, 512], [870, 524], [930, 548]];
// The Hoarfirth's mid-line, mouth to head; its first five points are the Rimewater | Hollowfen border.
const BAY = [@BAY@];
// The Crownlands' borders: east (to the Hollowfen), south across the delta's head, west (the Eldwood's edge and
// the Marchbrook, to the Greenwood).
const EASTB = [@EASTB@];
const SBW = [@SBW@];
const WESTB = [@WESTB@];
// Greenwood | Hollowfen: fingers through the delta, from the Crownlands' south edge to the sea.
const SOFT = [@SOFT@];

export default {
  name: "The continent (L, polished)",
  note:
    "The old kingdom on one continent. Kingshold, the capital, stands on its island in the Aldwater at the heart of " +
    "the Crownlands, among the King's Fields, with the Hoarfirth's head and the port of Blackcliff a ride to the east. " +
    "The Greenwood's meadows run south-west to sandy bays and Raven Head; the outpost on the Vale Road, at the " +
    "delta's edge, is where the guard's story starts, and the march pushes out to the Goblin Warrens under the " +
    "Ravengate. North, over the Greyfells, the Rimewater's fjords and glaciers end at the Jarl's Fjord on the " +
    "Hoarfirth's mouth; across the firth the Grave Road leads down the Hollowfen's drowned coast and round to the " +
    "Throne of Dust and the necromancers' holdfast at the delta's fen edge. From there the King's Road leads home: " +
    "once round the Crownlands, by the creek ports, the Crowscarp and the firth's head, to the Citadel Gate. " +
    "The Ald Delta has no border line: meadow turns to reed, wet ground and fen across it, and the Greenwood road " +
    "crosses the Kestrel Creek by the Gullwick ferry.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
@ISLES@,
  ],

  // An exact partition: every border is a line two regions share.
  regions: {
    crown: [...RIDGE.slice(6), BAY[4], ...EASTB.slice(1), SOFT[0], ...SBW, ...WESTB],
    rime: [[-60, -60], [1580, -60], [1580, 360], ...BAY.slice(0, 5), ...RIDGE.slice().reverse(), [150, 560], [-60, 560]],
    hollow: [BAY[4], ...EASTB.slice(1), ...SOFT, [1580, 1490], [1580, 360], ...BAY.slice(0, 4)],
    greenwood: [[-60, 560], [150, 560], ...RIDGE.slice(0, 7), ...WESTB.slice().reverse(), ...SBW.slice().reverse(), ...SOFT,
      [-60, 1490]],
  },

  ranges: [
    // the Rimewall: west of the Greyhelm Pass, between the pass and the gorge, east of the gorge to the firth
    { pts: [[578, 562], [620, 534], [668, 520]], w: 26 },
    { pts: [[712, 512], [742, 507]], w: 26 },
    { pts: [[790, 507], [850, 512], [905, 530]], w: 26 },
    // the Greyfells, the wall's lower western spur, with the Ravengate between its two parts
    { pts: [[560, 568], [500, 574], [440, 578], [372, 582]], w: 18 },
    { pts: [[300, 582], [255, 580]], w: 16 },
    // the Rimewater's mountains: the Hrafnfells, the Ice Crown, the Drakefells
    { pts: [[420, 330], [480, 360], [540, 400]], w: 22 },
    { pts: [[800, 310], [880, 325], [960, 345], [1020, 380]], w: 26 },
    { pts: [[905, 255], [955, 262]], w: 14 },
    // the Crownlands' crag line: the Crowscarp (Crowstair) and the Blackscar (Undercliff, Blackcliff)
    { pts: [[660, 735], [668, 700], [680, 668]], w: 9 },
    { pts: [[872, 668], [905, 655], [938, 640]], w: 9 },
    // the Thistle Crags (Thistlecrag) and the Barrow Downs (low), in the south of the fen
    { pts: [[150, 940], [160, 975]], w: 12 },
    { pts: [[1170, 1160], [1240, 1138], [1320, 1118]], w: 12 },
  ],

  rivers: [
@RIVERS@,
  ],

  lakes: [
@LAKES@,
  ],

  woods: [
    { x: 520, y: 705, rx: 62, ry: 52 },                                       // the Eldwood
    { x: 330, y: 630, rx: 70, ry: 28 },                                       // the Darkholt, under the Greyfells
    { x: 360, y: 520, rx: 80, ry: 26 },                                       // the Rimeholt, the snowline taiga
    { x: 300, y: 930, rx: 70, ry: 50 },                                       // Thistlewood
    { x: 420, y: 1080, rx: 50, ry: 34 },                                      // Brackenholt
    { x: 250, y: 1240, rx: 45, ry: 30 },                                      // Oakshaw
    { x: 905, y: 780, rx: 30, ry: 20 },                                       // the King's Chase
    { x: 690, y: 880, rx: 22, ry: 14 },                                       // Gallows Holt
    { x: 1270, y: 1060, rx: 55, ry: 30 },                                     // Barrowholt
    { x: 1300, y: 640, rx: 45, ry: 28 },                                      // Hagwood
    { x: 1330, y: 905, rx: 30, ry: 18 },                                      // Wightwood
    { x: 1040, y: 1240, rx: 40, ry: 30 },                                     // the Alder Carr
    { x: 700, y: 250, rx: 50, ry: 28 },                                       // the Ald Firs
    { x: 1040, y: 410, rx: 40, ry: 20 },                                      // Jarlswood
  ],

  places: [
    { name: "Kingshold", x: 769, y: 678, kind: "capital" },
    { name: "the College of the Ald", x: 788, y: 652, kind: "hall" },
    { name: "West Bridge", x: 722, y: 690, kind: "pass" },
    { name: "East Bridge", x: 816, y: 690, kind: "pass" },
    { name: "Kingsgate Gorge", x: 766, y: 500, kind: "pass" },
    { name: "Greyhelm Pass", x: 690, y: 515, kind: "pass" },
    { name: "Ealdwatch (ruined fort)", x: 612, y: 556, kind: "ruin" },
    { name: "Wealdstow Abbey", x: 940, y: 822, kind: "hall" },
    { name: "Thorn Bridge", x: 744, y: 918, kind: "pass" },
    { name: "the Vale Outpost", x: 756, y: 1092, kind: "ruin" },
    { name: "Gullwick Ferry", x: 650, y: 1232, kind: "pass" },
    { name: "Gullhaven", x: 520, y: 1330, kind: "port" },
    { name: "Beacon Holm light", x: 515, y: 1410, kind: "port" },
    { name: "Aldwin's Tower (ruin)", x: 470, y: 985, kind: "ruin" },
    { name: "The Ravengate", x: 336, y: 582, kind: "pass" },
    { name: "Glacier of the Ald", x: 545, y: 200, kind: "ruin" },
    { name: "Hrafnhaven", x: 286, y: 128, kind: "port" },
    { name: "Jarlshall", x: 1060, y: 300, kind: "hall" },
    { name: "the Old King's Cairn", x: 470, y: 420, kind: "ruin" },
    { name: "Dusthold (the necromancers')", x: 1048, y: 878, kind: "ruin" },
    { name: "the Drowned Abbey", x: 1432, y: 826, kind: "ruin" },
    { name: "Saltmouth", x: 1428, y: 1090, kind: "port" },
    { name: "First King's Barrow", x: 1240, y: 1170, kind: "ruin" },
  ],

  labels: [
    // the regions
    { t: "THE GREENWOOD", x: 330, y: 860, size: 12 },
    { t: "THE RIMEWATER", x: 640, y: 330, size: 12 },
    { t: "THE HOLLOWFEN", x: 1250, y: 820, size: 12 },
    { t: "THE CROWNLANDS", x: 800, y: 830, size: 8 },
    { t: "the King's Fields", x: 700, y: 772, size: 5 },
    { t: "the Muster Field", x: 950, y: 990, size: 5 },
    { t: "THE ALD DELTA", x: 800, y: 1150, size: 8 },
    { t: "reed and wet ground", x: 800, y: 1170, size: 5 },
    // seas, bays, fjords, creeks
    { t: "The Whale Road", x: 760, y: 30, size: 11 },
    { t: "The Western Ocean", x: 70, y: 500, size: 9 },
    { t: "The Sunrise Sea", x: 1350, y: 300, size: 9 },
    { t: "The Southern Sea", x: 900, y: 1418, size: 9 },
    { t: "The Hoarfirth", x: 1090, y: 470, size: 8 },
    { t: "Hrafn Fjord", x: 292, y: 150, size: 5 },
    { t: "Wolfsound", x: 485, y: 110, size: 5 },
    { t: "the Seal Fjord", x: 660, y: 105, size: 5 },
    { t: "the Salt Fjord", x: 738, y: 100, size: 5 },
    { t: "Kraken Firth", x: 1012, y: 105, size: 5 },
    { t: "Skald Bay", x: 1135, y: 200, size: 5 },
    { t: "Whalebone Bay", x: 160, y: 315, size: 5 },
    { t: "Gull Bay", x: 430, y: 1385, size: 5 },
    { t: "the Brine Creek", x: 900, y: 1330, size: 5 },
    { t: "the Kestrel Creek", x: 615, y: 1350, size: 5 },
    // capes and islands
    { t: "Raven Head", x: 88, y: 806, size: 5 },
    { t: "the Raven (sea stack)", x: 70, y: 788, size: 4 },
    { t: "Gull Ness", x: 488, y: 1378, size: 5 },
    { t: "Ealdness", x: 52, y: 1278, size: 5 },
    { t: "Frost Ness", x: 168, y: 352, size: 5 },
    { t: "Salt Ness", x: 1400, y: 1240, size: 5 },
    { t: "Beacon Holm", x: 515, y: 1424, size: 5 },
    { t: "the Skerries", x: 178, y: 488, size: 5 },
    { t: "Wolf Isle", x: 150, y: 440, size: 5 },
    { t: "the Seal Rocks", x: 668, y: 48, size: 5 },
    { t: "Whale Isle", x: 800, y: 54, size: 5 },
    { t: "Kraken Holm", x: 1015, y: 44, size: 5 },
    { t: "Skald Isle", x: 1150, y: 158, size: 5 },
    { t: "Gannet Isle", x: 26, y: 1018, size: 5 },
    { t: "Dunholm", x: 330, y: 1418, size: 5 },
    { t: "the Salt Holms", x: 1484, y: 1036, size: 5 },
    { t: "Wrackholm", x: 1496, y: 978, size: 5 },
    { t: "Fenholm", x: 1495, y: 716, size: 5 },
    { t: "Mere Holm", x: 1232, y: 1418, size: 5 },
    // ranges
    { t: "The Rimewall", x: 830, y: 490, size: 7 },
    { t: "The Greyfells", x: 450, y: 555, size: 7 },
    { t: "The Ice Crown", x: 920, y: 300, size: 7 },
    { t: "The Hrafnfells", x: 470, y: 330, size: 7 },
    { t: "the Drakefells", x: 930, y: 280, size: 5 },
    { t: "the Crowscarp", x: 640, y: 690, size: 5 },
    { t: "the Blackscar", x: 912, y: 628, size: 5 },
    { t: "the Thistle Crags", x: 150, y: 925, size: 5 },
    { t: "The Barrow Downs", x: 1250, y: 1180, size: 6 },
    { t: "the Drowned Heart", x: 1200, y: 962, size: 6 },
    // forests
    { t: "The Eldwood", x: 520, y: 760, size: 7 },
    { t: "the Darkholt", x: 330, y: 655, size: 5 },
    { t: "the Rimeholt", x: 360, y: 545, size: 5 },
    { t: "Thistlewood", x: 300, y: 985, size: 5 },
    { t: "Brackenholt", x: 420, y: 1120, size: 5 },
    { t: "Oakshaw", x: 250, y: 1278, size: 5 },
    { t: "the King's Chase", x: 905, y: 805, size: 5 },
    { t: "Gallows Holt", x: 690, y: 900, size: 5 },
    { t: "Barrowholt", x: 1270, y: 1095, size: 5 },
    { t: "Hagwood", x: 1300, y: 672, size: 5 },
    { t: "Wightwood", x: 1330, y: 885, size: 5 },
    { t: "the Alder Carr", x: 1040, y: 1276, size: 5 },
    { t: "the Ald Firs", x: 700, y: 282, size: 5 },
    { t: "Jarlswood", x: 1040, y: 436, size: 5 },
    // rivers
    { t: "The Aldwater", x: 690, y: 420, size: 6 },
    { t: "the Elder", x: 600, y: 630, size: 5 },
    { t: "the Marchbrook", x: 560, y: 860, size: 5 },
    { t: "the Thorn Water", x: 720, y: 1010, size: 5 },
    { t: "the Wend", x: 1090, y: 960, size: 5 },
    { t: "the Millrace", x: 560, y: 1150, size: 5 },
    { t: "Wolfrun", x: 120, y: 1070, size: 5 },
    { t: "the Isa", x: 330, y: 400, size: 5 },
    { t: "the Drake", x: 975, y: 225, size: 5 },
    { t: "Grave Water", x: 1210, y: 565, size: 5 },
    { t: "the Bellwater", x: 1345, y: 548, size: 5 },
    { t: "the Lantern", x: 1420, y: 780, size: 5 },
    { t: "the Drown", x: 1380, y: 1078, size: 5 },
    { t: "Cairn Water", x: 1112, y: 1250, size: 5 },
  ],

  pos: {
@POS@
  },
};
