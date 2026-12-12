// ============ World map rework, round 3, option R: THE LONG VALE (a sketch) ============
// Brief: art/briefs/worldmap-round1.md, "Round 2" and "Round 3". Format: the header of ./kit.js.
//
// THE IDEA. A long land lying on a slant, north-west to south-east, about twice as long as it is wide. Down its
// middle runs the great vale of the Aldwater: the CROWNLANDS. The river rises at a glacier in the high, broken
// north-west end (the RIMEWATER), breaks out through the Kingsgate Gorge, splits round Kingshold's river island in
// the middle of the land, and drowns at the low south-east end in a delta of channels and meres (the HOLLOWFEN).
// The GREENWOOD lies all along the south-west flank, behind the Eldweald, a belt of old forest. On the north-east
// flank the KINGSFIRTH, a bottle-shaped sea loch, comes in through a narrow mouth (the Narrows) and reaches deep
// into the vale: the Crownlands' sea, with Brinewick on its east shore, Kestrel Head at its head and Blackcliff on
// its west shore. The Rimewater runs a mountain arm east along the north-east coast to the Narrows' west cape (the
// Jarl's Ness); the fen wraps round to the Narrows' east cape.
//
// Authored in (u, v): u along the land (north-west -> south-east), v across it (north-east coast -> south-west
// coast), then turned 38 degrees onto the map by T().
//
// THE BORDERS
//   Rimewater | Crownlands   the Hoar Edge (an arching range along the north-east arm), the Kingsgate Gorge
//                            (the Aldwater), the Ice Crown's east end and the Wyrd Moor (a high gap)
//   Rimewater | Greenwood    the Greyfells, broken at the Ravengate, meeting the sea at Grey Head
//   Rimewater | Hollowfen    the Narrows of the Kingsfirth (the Jarl's ferry)
//   Greenwood | Crownlands   the Eldweald, a forest belt the whole length of the flank
//   Crownlands | Hollowfen   the Sallows: the one SOFT blend, where the vale goes wet below the Wend
//   Greenwood | Hollowfen    the Sedge, a reed river from the forest's end to the sea
//
// THE MARCH (story order): the Greenwood from the Vale Road at its south-east end up the flank to the Warrens
// under the Greyfells; over the Ravengate into the Rimewater, round the fjords of the high north-west end and
// east along the arm to the Jarl's Fjord at the Narrows; the Jarl's ferry over the Narrows to the Grave Road;
// down the fen coast to the delta and back up the Wend to the Throne of Dust; then the King's Road up the vale,
// round the Kingsfirth's head and its west shore, and in to Kingshold on its island.

const ANG = (38 * Math.PI) / 180, C = Math.cos(ANG), S = Math.sin(ANG);
const CX = 770, CY = 730;
const T = ([u, v]) => [Math.round(CX + u * C - v * S), Math.round(CY + u * S + v * C)];
const M = (a) => a.map(T);
const blob = (u, v, r, k = 0, su = 1.3, sv = 0.7) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.7 + 0.6 * (((i * 7 + k * 10) % 5) / 5));
  return T([u + Math.cos(a) * s * su, v + Math.sin(a) * s * sv]);
});

const COAST = [
  // ---- the Rimewater's north-west end: Hrafn Head, Wolf Sound (a long fjord), the Whale Ness ----
  [-890, 30], [-872, 8], [-850, -10], [-835, -28], [-795, -30], [-760, -48], [-730, -62], [-700, -56], [-668, -56], [-644, -66],
  [-662, -88], [-698, -84], [-728, -92], [-762, -84], [-800, -100], [-850, -110],
  [-880, -128], [-905, -150], [-884, -168], [-870, -196], [-840, -206], [-830, -228], [-790, -236], [-760, -240], [-744, -222], [-732, -200], [-722, -222], [-714, -252], [-690, -264], [-660, -264],
  // the Salt Reach, a broad bay
  [-622, -258], [-600, -240], [-578, -220], [-556, -212], [-534, -224], [-518, -252], [-498, -280], [-470, -298],
  [-452, -300], [-443, -282], [-436, -266], [-427, -282], [-418, -306], [-405, -318], [-372, -318],     // the Seal Fjord
  // the Kraken Firth, then the arm's broken north-east coast
  [-354, -314], [-344, -296], [-336, -280], [-326, -292], [-316, -306], [-300, -302], [-276, -308], [-252, -330],
  [-225, -350], [-195, -362], [-160, -368], [-130, -384], [-100, -392], [-75, -396],
  // the Jarl's Ness, then IN through the Narrows along the Kingsfirth's west shore
  [-52, -392], [-40, -374], [-44, -345], [-40, -296], [-30, -260], [-20, -222], [-6, -176], [12, -130],
  [24, -100], [30, -80], [45, -55], [64, -28],
  // the firth's head, then OUT along its east shore
  [82, -32], [97, -58], [117, -92], [132, -135], [138, -180], [130, -225], [108, -262], [68, -292], [22, -318],
  [-12, -360],
  // ---- the Hollowfen's coast: a low, ragged run of lagoons and marsh, south-east to the delta ----
  [-5, -388], [30, -398], [80, -402], [108, -386], [130, -394], [175, -400], [226, -388], [240, -368], [252, -346], [266, -360], [272, -376], [290, -362],
  [300, -352], [316, -326], [342, -308], [370, -306], [390, -296], [404, -304], [422, -322],      // the Mournlagoon [452, -308],
  [465, -290], [470, -262], [478, -246], [492, -252], [500, -278], [522, -300],                                // the Lantern Inlet
  [540, -272], [552, -256], [575, -252], [600, -220], [618, -214], [640, -186], [662, -178], [690, -152],
  [655, -152], [625, -144], [598, -128], [608, -102], [640, -80], [680, -64], [728, -54], [745, -40],      // the Drown Firth [740, -10], [752, 20], [745, 60], [728, 98], [700, 112], [668, 118], [640, 124], [652, 140], [690, 146], [722, 158],
  // the delta's drowned face
  [702, 180], [672, 176], [650, 186], [628, 165], [606, 196], [580, 214], [555, 240], [530, 262],
  [505, 290], [470, 302], [432, 312], [414, 300], [404, 280], [394, 262], [380, 268], [372, 288], [360, 310], [342, 322],    // the Sedge Water
  // ---- the Greenwood's south-west coast: long sandy sweeps, the Gull Ness, the Wolfrun's mouth, cliffs ----
  [330, 326], [270, 320], [210, 316], [175, 312], [120, 318], [80, 325], [45, 332],
  [30, 360], [14, 395], [-2, 432], [-14, 468], [-24, 500], [-32, 522], [-40, 498], [-44, 462], [-52, 424], [-64, 388], [-82, 360], [-110, 342],                // the Gull Ness
  [-150, 328], [-185, 322], [-200, 300], [-216, 292], [-232, 302], [-242, 322],                    // Wolfrun mouth
  [-280, 336], [-305, 332], [-330, 344], [-360, 354], [-378, 346],                                 // Ravenscar cliffs, Grey Head
  // ---- the Rimewater's south-west coast: the Frost Fjord, the Isa's mouth, the Hrafn bight ----
  [-398, 302], [-418, 276], [-430, 250], [-440, 220], [-450, 190], [-458, 165], [-470, 152], [-482, 160], [-490, 185], [-500, 215], [-512, 245], [-528, 268],
  [-560, 266],
  [-588, 256], [-596, 238], [-604, 228], [-612, 240], [-622, 258],
  [-655, 248], [-690, 232], [-718, 205], [-748, 184], [-770, 150], [-790, 142], [-800, 112], [-830, 92], [-862, 58],
];

// borders (u, v)
const HOAR = [[-42, -318], [-62, -312], [-100, -294], [-138, -280], [-170, -284], [-210, -262], [-250, -258], [-292, -236], [-330, -220], [-388, -152], [-396, -110]];
const RIMEWALL = [[-396, -110], [-372, -70], [-392, -30], [-440, 0], [-418, 50], [-396, 72], [-410, 100]];
const GREY = [[-410, 100], [-388, 150], [-398, 205], [-374, 262], [-378, 346], [-372, 520]];
const BELT = [[-410, 100], [-330, 84], [-270, 122], [-200, 104], [-140, 150], [-80, 128], [-20, 178], [40, 150], [100, 182], [160, 150], [220, 182], [280, 158], [340, 172]];
const SEDGE = [[340, 172], [366, 194], [350, 216], [374, 238], [392, 262], [396, 290], [390, 330], [400, 520]];
const SALLOW = [[112, -258], [175, -252], [240, -222], [292, -168], [276, -120], [318, -90], [290, -50], [322, -20], [300, 20], [326, 60], [306, 100], [340, 130], [340, 172]];
const FAR = 1100;

export default {
  name: "R: the long vale",
  note:
    "A long land lying on a slant, north-west to south-east. The Crownlands are the great vale of the Aldwater across " +
    "its middle: the river rises at a glacier in the broken, fjorded north-west end (the Rimewater), cuts the Kingsgate " +
    "Gorge, splits round Kingshold's island and drowns in a delta at the low south-east end (the Hollowfen). The " +
    "Greenwood lies along the whole south-west flank behind the Eldweald, a forest belt; on the north-east flank the " +
    "Kingsfirth, a sea loch with a narrow mouth, reaches deep into the vale and gives the Crownlands their sea. The " +
    "story is one long loop: up the Greenwood's flank, over the Ravengate, round the high north-west end and east " +
    "along the Rimewater's arm, over the Narrows by the Jarl's ferry, down the fen coast to the delta, then up the " +
    "vale, round the firth's head and in to Kingshold.",
  size: { w: 1520, h: 1430 },

  land: [
    M(COAST),
    // the Skerry Isles: the Hrafnfells running out to sea off the north-west tip
    blob(-918, 26, 10, 0.4, 1, 1), blob(-945, 52, 7, 1.3, 1, 1), blob(-930, -4, 6, 2.2, 1, 1), blob(-935, -162, 8, 1.1, 1, 1),
    // Gull Rock in the Kingsfirth, off Kestrel Head
    blob(70, -150, 9, 0.9, 1, 1),
    // a stack off the Gull Ness
    blob(-36, 548, 6, 0.6, 1, 1),
    // sand bars off the fen coast (the Mournlagoon's bar)
    blob(470, -340, 12, 1.7, 1.8, 0.45), blob(560, -296, 9, 0.3, 1.6, 0.5), [[300, -372], [330, -366], [362, -352], [395, -336], [418, -334], [392, -344], [360, -360], [328, -374]].map(T),   // the Mournlagoon's bar
   
    // skerries off the Rimewater's arm
    blob(-445, -340, 8, 0.5, 1, 1), blob(-300, -340, 7, 1.9, 1, 1), blob(-610, -290, 9, 2.4, 1, 1),
  ],

  regions: {
    rime: M([[-FAR, -600], [-28, -600], [-28, -348], ...HOAR, ...RIMEWALL.slice(1), ...GREY.slice(1), [-FAR, 520]]),
    greenwood: M([...BELT, ...SEDGE.slice(1), ...GREY.slice().reverse().slice(0, -1)]),
    crown: M([...SALLOW, ...BELT.slice().reverse().slice(1), ...RIMEWALL.slice().reverse().slice(1), ...HOAR.slice().reverse().slice(1)]),
    hollow: M([[-28, -600], [FAR, -600], [FAR, 520], ...SEDGE.slice().reverse(), ...SALLOW.slice().reverse().slice(1), [-28, -348]]),
  },

  ranges: [
    // the Hoar Edge: arches along the arm, from the gorge to the Jarl's Ness
    { pts: M([[-388, -168], [-336, -228], [-262, -268], [-180, -292], [-110, -308], [-66, -322]]), w: 20 },
    // the Ice Crown: an arc round the glacier, south of the young Aldwater
    { pts: M([[-432, -60], [-472, -30], [-530, -18], [-580, -38], [-604, -76]]), w: 24 },
    // the Hrafnfells: from the Wyrd Moor west to the tip, where they run out to sea as the Skerry Isles
    { pts: M([[-470, 20], [-530, 58], [-600, 74], [-670, 62], [-740, 42], [-800, 22]]), w: 16 },
    // the Greyfells, two runs either side of the Ravengate
    { pts: M([[-380, 330], [-376, 270], [-394, 228]]), w: 20 },
    { pts: M([[-404, 118], [-400, 76], [-428, 30]]), w: 20 },
    // the Kingswold: low hills in the vale west of Kingshold
    { pts: M([[-250, -40], [-210, -10], [-170, 20]]), w: 8 },
    // the Barrow Rise: the fen's one dry ground
    { pts: M([[660, -60], [700, -20], [712, 20]]), w: 8 },
  ],

  rivers: [
    { name: "The Aldwater", w: 8, pts: M([[-765, -170], [-730, -160], [-685, -140], [-630, -130], [-590, -126], [-510, -118], [-450, -112],
      [-396, -110], [-330, -118], [-260, -128], [-200, -128], [-140, -120], [-105, -150], [-65, -152], [-30, -125],
      [-12, -70], [5, -20], [20, 30], [70, 75], [150, 110], [250, 130], [300, 165], [340, 135], [385, 170], [420, 150], [460, 195], [500, 175], [540, 205], [580, 190], [620, 178]]) },
    { name: "Kingshold's south arm", w: 6, pts: M([[-140, -120], [-105, -90], [-65, -82], [-30, -125]]) },
    { name: "The Ald's south mouth", w: 5, pts: M([[500, 175], [522, 228], [542, 251]]) },
    { name: "The Ald's braid", w: 4, pts: M([[385, 170], [412, 202], [460, 195]]) },
    { name: "The Coldwater", w: 4, pts: M([[-230, 60], [-180, 0], [-130, -70], [-112, -98]]) },
    { name: "The Iron", w: 4, pts: M([[235, 40], [185, 0], [145, -40], [106, -72]]) },
    { name: "The Thornbrook", w: 4, pts: M([[245, 170], [230, 215], [215, 260], [205, 314]]) },
    { name: "The Millrace", w: 4, pts: M([[125, 178], [110, 255], [100, 320]]) },
    { name: "The Wolfrun", w: 4, pts: M([[-150, 180], [-160, 255], [-182, 285], [-203, 296]]) },
    { name: "The Sedge", w: 4, pts: M([[338, 178], [366, 194], [350, 216], [374, 238], [392, 262]]) },
    { name: "The Isa", w: 4, pts: M([[-650, 120], [-605, 190], [-604, 228]]) },
    { name: "The Drake", w: 4, pts: M([[-396, -200], [-380, -258], [-386, -316]]) },
    { name: "Grave Water", w: 4, pts: M([[110, -282], [70, -320], [36, -350], [20, -399]]) },
    { name: "The Bellwater", w: 4, pts: M([[330, -250], [280, -320], [190, -350], [170, -398]]) },
    { name: "The Lantern", w: 4, pts: M([[400, -185], [430, -255], [452, -306]]) },
    { name: "The Drown", w: 4, pts: M([[530, -30], [562, -60], [588, -84], [598, -124]]) },
    { name: "Cairn Water", w: 4, pts: M([[560, 40], [610, 70], [660, 88], [725, 92]]) },
    { name: "The Wend", w: 4, pts: M([[330, -90], [340, 10], [400, 70], [420, 150]]) },
  ],

  lakes: [
    ["Foxmere", 30, 220, 14, 9], ["Oakmere", 15, 268, 14, 9], ["Bramble Tarn", -80, 215, 12, 8],
    ["The Muster Tanks", 266, -44, 12, 7], ["Ford Mere", 32, 47, 12, 7], ["Undercliff Tarn", -57, -181, 10, 6],
    ["Frostmere", -680, 108, 14, 9], ["Bergwater", -458, -202, 14, 9],
    ["Saltgrave Pool", 110, -357, 10, 6], ["Causeway Mere", 200, -326, 12, 8], ["Bell Pool", 300, -305, 10, 6],
    ["The Stillmere", 380, -246, 14, 9], ["Lantern Pool", 446, -240, 10, 6], ["Abbeymere", 520, -196, 14, 9],
    ["Wight Pool", 585, -146, 10, 6], ["The Reedmaze", 540, 145, 14, 8], ["Weir Pool", 420, 50, 10, 6],
    ["The Dust Mere", 356, -8, 10, 6],
  ].map(([name, u, v, rx, ry]) => { const [x, y] = T([u, v]); return { name, x, y, rx, ry }; }),

  woods: [
    // the Eldweald: the forest belt down the whole Greenwood | Crownlands border
    ...[[-360, 110], [-290, 118], [-220, 136], [-150, 152], [-80, 160], [-10, 168], [60, 170], [130, 172], [200, 176], [270, 176]]
      .map(([u, v]) => { const [x, y] = T([u, v]); return { x, y, rx: 34, ry: 26 }; }),
    ...[[-270, 230, 40, 26], [-60, 290, 36, 20], [150, 220, 30, 20]].map(([u, v, rx, ry]) => { const [x, y] = T([u, v]); return { x, y, rx, ry }; }),
    // the King's Chase, west of Kingshold
    ...[[-210, -60, 30, 24]].map(([u, v, rx, ry]) => { const [x, y] = T([u, v]); return { x, y, rx, ry }; }),
    // the Wightwood (dead) and the fen's alder carrs
    ...[[555, -125, 28, 20], [470, 40, 26, 18]].map(([u, v, rx, ry]) => { const [x, y] = T([u, v]); return { x, y, rx, ry }; }),
    // Rime taiga
    ...[[-520, 120, 40, 26], [-480, -160, 34, 20], [-260, -300, 30, 16]].map(([u, v, rx, ry]) => { const [x, y] = T([u, v]); return { x, y, rx, ry }; }),
  ],

  places: [
    ["Kingshold", -65, -108, "capital"], ["Kingsgate Gorge", -396, -110, "pass"], ["The Ravengate", -396, 190, "pass"],
    ["The Wyrd Moor", -416, 0, "pass"], ["The Narrows (Jarl's ferry)", -30, -372, "pass"], ["Glacier of the Ald", -770, -175, "ruin"],
    ["Jarlshall", -118, -362, "hall"], ["Kestrel Keep", 34, -100, "fort"], ["Gullhaven", 140, 300, "port"],
    ["Saltmouth", 680, 200, "port"], ["Mourn Abbey", 545, -216, "ruin"],
  ].map(([name, u, v, kind]) => { const [x, y] = T([u, v]); return { name, x, y, kind }; }),

  labels: [
    ["THE RIMEWATER", -600, -10, 12], ["THE GREENWOOD", 120, 260, 10], ["THE CROWNLANDS", 160, -10, 9],
    ["THE HOLLOWFEN", 500, -60, 11], ["The Hoar Edge", -260, -220, 6], ["The Ice Crown", -540, -40, 6],
    ["The Greyfells", -430, 290, 6], ["The Eldweald", -150, 120, 6], ["The Kingsfirth", 70, -230, 7],
    ["The Narrows", -30, -420, 5], ["The Sallows", 300, 80, 6], ["Gull Ness", -30, 540, 6],
    ["The Whale Road", -450, -400, 11], ["The Western Ocean", -200, 480, 10], ["The Sunrise Sea", 520, -420, 10],
  ].map(([t, u, v, size]) => { const [x, y] = T([u, v]); return { t, x, y, size }; }),

  pos: Object.fromEntries(Object.entries({
    // the Greenwood: up the flank, south-east to north-west
    gw1: [290, 190], gw2: [230, 215], gullwick: [175, 294], millrace: [110, 255], foxmere: [50, 210],
    gw3: [-5, 255], bramblewick: [-60, 205], gw4: [-110, 285], wolfrun: [-160, 255], thistlecrag: [-210, 200],
    kingstones: [-250, 265], ravenscar: [-300, 315], blackbriar: [-345, 255], cinderholt: [-300, 190], gw5: [-375, 150],
    // the Rimewater: over the Ravengate, round the north-west end, east along the arm
    frostwake: [-468, 132], skerryway: [-524, 222], icefjord: [-605, 190], whalebone: [-680, 214], frostmere: [-700, 122],
    runestead: [-712, 20], wolfsound: [-630, -48], glacierfoot: [-685, -140], sealrocks: [-655, -245], saltreach: [-560, -195],
    bergwater: [-475, -215], drakesfell: [-380, -258], krakenfirth: [-282, -284], skaldhold: [-190, -340], jarlsfjord: [-85, -372],
    // the Hollowfen: over the Narrows, down the fen coast, round the delta, up the Wend
    hl1: [36, -350], saltgrave: [110, -378], hl2: [190, -350], bellmarsh: [280, -320], stillmere: [362, -262],
    lanternfen: [430, -255], abbeymere: [500, -215], hl3: [570, -165], drownholm: [588, -84], barrowdowns: [650, -15],
    hl4: [610, 70], reedmaze: [530, 125], lichgate: [465, 110], deadweir: [400, 70], hl5: [340, 10],
    // the Crownlands: the King's Road up the vale, round the firth's head, in to Kingshold
    ir1: [280, 60], muster: [245, -25], ir2: [230, -110], brinewick: [150, -135], ironmouth: [145, -40],
    gallowscross: [100, 20], ir3: [20, 30], kestrel: [20, -75], ir4: [-55, -45], coldwater: [-130, -70],
    crowstair: [-150, -150], wardenmoor: [-100, -215], blackcliff: [-35, -235], undercliff: [-45, -165], ir5: [-65, -105],
  }).map(([k, p]) => [k, T(p)])),
};
