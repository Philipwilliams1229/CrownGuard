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
  // ---- the Rimewater's north-west tip: Wolf Sound ----
  [-805, -20], [-795, -58], [-768, -72], [-748, -80], [-772, -96], [-792, -122],
  // the glacier coast, then the north-east fjord coast running east along the arm
  [-770, -170], [-730, -210], [-690, -245], [-650, -262], [-605, -260],
  [-575, -250], [-560, -238], [-548, -232], [-536, -246], [-528, -266], [-500, -282],              // the Salt Reach
  [-460, -288], [-420, -300], [-390, -312], [-360, -308],
  [-330, -304], [-305, -305], [-288, -298], [-270, -306], [-255, -318], [-240, -338],             // the Kraken Firth
  [-225, -352], [-200, -368], [-165, -365], [-140, -380], [-110, -384], [-80, -388],
  // the Jarl's Ness, then IN through the Narrows along the Kingsfirth's west shore
  [-55, -378], [-45, -360], [-46, -330], [-40, -296], [-30, -260], [-20, -222], [-6, -176], [12, -130],
  [24, -100], [30, -80], [45, -55], [64, -28],
  // the firth's head, then OUT along its east shore
  [82, -32], [97, -58], [117, -92], [132, -135], [138, -180], [130, -225], [108, -262], [70, -296], [30, -326],
  [-14, -358],
  // ---- the Hollowfen's coast: a low, ragged run of lagoons and marsh, south-east to the delta ----
  [-5, -386], [30, -398], [80, -402], [130, -392], [175, -400], [230, -386], [290, -362],
  [330, -352], [350, -330], [372, -338], [410, -322], [452, -308],
  [480, -296], [505, -282], [520, -292], [552, -252], [600, -218], [640, -184], [690, -138],
  [705, -118], [726, -92], [745, -40], [740, -10], [752, 20], [740, 60], [720, 100],
  // the delta's drowned face
  [700, 118], [680, 140], [650, 170], [628, 165], [606, 196], [580, 214], [555, 240], [530, 262],
  [505, 290], [470, 302], [420, 316], [385, 326],
  // ---- the Greenwood's south-west coast: long sandy sweeps, one cape, a spit, cliffs ----
  [330, 326], [270, 320], [210, 316], [175, 312], [120, 318], [80, 325], [40, 330],
  [0, 344], [-30, 356], [-60, 338], [-110, 328],                                                   // Gull Ness
  [-155, 322], [-190, 316], [-205, 300], [-200, 286], [-220, 296], [-240, 320],                    // Wolfrun mouth and spit
  [-280, 334], [-305, 330], [-330, 342], [-360, 352], [-375, 346],                                 // Ravenscar cliffs, Grey Head
  // ---- the Rimewater's south-west fjord coast ----
  [-398, 300], [-412, 262], [-424, 236], [-436, 208], [-446, 186], [-458, 196], [-462, 232], [-474, 258],  // Frost Fjord
  [-500, 254], [-530, 250],
  [-545, 228], [-552, 200], [-560, 180], [-572, 196], [-576, 228], [-598, 240],                    // Isa Fjord
  [-626, 220], [-656, 214], [-690, 190], [-722, 150], [-742, 110], [-768, 70], [-792, 30],
];

// borders (u, v)
const HOAR = [[-42, -318], [-62, -312], [-100, -294], [-170, -278], [-250, -254], [-330, -214], [-388, -152], [-396, -110]];
const RIMEWALL = [[-396, -110], [-420, -72], [-416, 0], [-406, 60], [-398, 100]];
const GREY = [[-398, 100], [-396, 190], [-386, 250], [-374, 346], [-372, 520]];
const BELT = [[-398, 100], [-300, 106], [-200, 128], [-100, 148], [0, 160], [100, 164], [200, 166], [300, 166], [340, 172]];
const SEDGE = [[340, 172], [358, 240], [378, 322], [392, 520]];
const SALLOW = [[112, -258], [175, -252], [240, -222], [292, -168], [300, -100], [312, -30], [304, 40], [322, 110], [340, 172]];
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
    blob(-850, 10, 14, 0.4), blob(-835, -60, 9, 1.3), blob(-880, 55, 8, 2.2),
    // Gull Rock in the Kingsfirth, off Kestrel Head
    blob(70, -150, 9, 0.9, 1, 1),
    // sand bars off the fen coast (the Mournlagoon's bar)
    blob(470, -340, 12, 1.7, 1.8, 0.45), blob(540, -300, 9, 0.3, 1.6, 0.5),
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
    { pts: M([[-428, -72], [-488, -56], [-556, -60], [-616, -78], [-660, -98]]), w: 24 },
    // the Hrafnfells: from the Wyrd Moor west to the tip, where they run out to sea as the Skerry Isles
    { pts: M([[-520, 40], [-590, 30], [-650, 22], [-700, -8], [-760, 0]]), w: 16 },
    // the Greyfells, two runs either side of the Ravengate
    { pts: M([[-374, 330], [-384, 270], [-392, 214]]), w: 20 },
    { pts: M([[-398, 166], [-404, 110], [-410, 40]]), w: 20 },
    // the Kingswold: low hills in the vale west of Kingshold
    { pts: M([[-250, -40], [-210, -10], [-170, 20]]), w: 8 },
    // the Barrow Rise: the fen's one dry ground
    { pts: M([[660, -60], [700, -20], [712, 20]]), w: 8 },
  ],

  rivers: [
    { name: "The Aldwater", w: 8, pts: M([[-730, -158], [-680, -148], [-630, -132], [-580, -122], [-510, -118], [-450, -112],
      [-396, -110], [-330, -118], [-260, -128], [-200, -128], [-140, -120], [-105, -150], [-65, -152], [-30, -125],
      [-12, -70], [5, -20], [20, 30], [70, 75], [150, 110], [250, 130], [340, 145], [420, 165], [500, 190], [560, 190], [620, 178]]) },
    { name: "Kingshold's south arm", w: 6, pts: M([[-140, -120], [-105, -90], [-65, -82], [-30, -125]]) },
    { name: "The Ald's south mouth", w: 5, pts: M([[500, 190], [520, 230], [542, 251]]) },
    { name: "The Coldwater", w: 4, pts: M([[-230, 60], [-180, 0], [-130, -70], [-112, -98]]) },
    { name: "The Iron", w: 4, pts: M([[235, 40], [185, 0], [145, -40], [106, -72]]) },
    { name: "The Thornbrook", w: 4, pts: M([[245, 170], [230, 215], [215, 260], [205, 314]]) },
    { name: "The Millrace", w: 4, pts: M([[125, 178], [110, 255], [100, 320]]) },
    { name: "The Wolfrun", w: 4, pts: M([[-150, 180], [-160, 255], [-182, 285], [-203, 296]]) },
    { name: "The Sedge", w: 4, pts: M(SEDGE.slice(0, 3)) },
    { name: "The Isa", w: 4, pts: M([[-585, 100], [-565, 145], [-560, 180]]) },
    { name: "The Drake", w: 4, pts: M([[-392, -205], [-370, -260], [-372, -308]]) },
    { name: "Grave Water", w: 4, pts: M([[110, -282], [75, -318], [30, -360], [22, -394]]) },
    { name: "The Bellwater", w: 4, pts: M([[330, -250], [280, -320], [205, -345], [176, -398]]) },
    { name: "The Lantern", w: 4, pts: M([[400, -185], [430, -255], [452, -306]]) },
    { name: "The Drown", w: 4, pts: M([[565, -50], [600, -75], [630, -100], [692, -136]]) },
    { name: "Cairn Water", w: 4, pts: M([[560, 40], [610, 70], [660, 88], [725, 92]]) },
    { name: "The Wend", w: 4, pts: M([[330, -90], [340, 10], [400, 70], [420, 165]]) },
  ],

  lakes: [
    ["Foxmere", 30, 220, 14, 9], ["Oakmere", 15, 268, 14, 9], ["Bramble Tarn", -80, 215, 12, 8],
    ["The Muster Tanks", 266, -44, 12, 7], ["Ford Mere", 32, 47, 12, 7], ["Undercliff Tarn", -57, -181, 10, 6],
    ["Frostmere", -630, 95, 16, 9], ["Bergwater", -440, -186, 16, 9],
    ["Saltgrave Pool", 120, -350, 10, 6], ["Causeway Mere", 215, -320, 12, 8], ["Bell Pool", 300, -305, 10, 6],
    ["The Stillmere", 375, -270, 16, 10], ["Lantern Pool", 446, -240, 10, 6], ["Abbeymere", 520, -196, 14, 9],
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
    ...[[600, -110, 30, 22], [470, 40, 26, 18]].map(([u, v, rx, ry]) => { const [x, y] = T([u, v]); return { x, y, rx, ry }; }),
    // Rime taiga
    ...[[-520, 120, 40, 26], [-480, -160, 34, 20], [-260, -300, 30, 16]].map(([u, v, rx, ry]) => { const [x, y] = T([u, v]); return { x, y, rx, ry }; }),
  ],

  places: [
    ["Kingshold", -65, -108, "capital"], ["Kingsgate Gorge", -396, -110, "pass"], ["The Ravengate", -396, 190, "pass"],
    ["The Wyrd Moor", -416, 0, "pass"], ["The Narrows (Jarl's ferry)", -30, -372, "pass"], ["Glacier of the Ald", -740, -150, "ruin"],
    ["Jarlshall", -118, -362, "hall"], ["Kestrel Keep", 34, -100, "fort"], ["Gullhaven", 140, 300, "port"],
    ["Saltmouth", 680, 200, "port"], ["Mourn Abbey", 545, -216, "ruin"],
  ].map(([name, u, v, kind]) => { const [x, y] = T([u, v]); return { name, x, y, kind }; }),

  labels: [
    ["THE RIMEWATER", -600, -10, 12], ["THE GREENWOOD", 120, 260, 10], ["THE CROWNLANDS", 160, -10, 9],
    ["THE HOLLOWFEN", 500, -60, 11], ["The Hoar Edge", -260, -220, 6], ["The Ice Crown", -540, -40, 6],
    ["The Greyfells", -430, 290, 6], ["The Eldweald", -150, 120, 6], ["The Kingsfirth", 70, -230, 7],
    ["The Narrows", -30, -420, 5], ["The Sallows", 300, 80, 6], ["Gull Ness", -30, 385, 5],
    ["The Whale Road", -450, -400, 11], ["The Western Ocean", -200, 480, 10], ["The Sunrise Sea", 520, -420, 10],
  ].map(([t, u, v, size]) => { const [x, y] = T([u, v]); return { t, x, y, size }; }),

  pos: Object.fromEntries(Object.entries({
    // the Greenwood: up the flank, south-east to north-west
    gw1: [290, 190], gw2: [230, 215], gullwick: [175, 294], millrace: [110, 255], foxmere: [50, 210],
    gw3: [-5, 255], bramblewick: [-60, 205], gw4: [-110, 285], wolfrun: [-160, 255], thistlecrag: [-210, 200],
    kingstones: [-250, 265], ravenscar: [-300, 315], blackbriar: [-345, 255], cinderholt: [-300, 190], gw5: [-350, 140],
    // the Rimewater: over the Ravengate, round the north-west end, east along the arm
    frostwake: [-452, 170], skerryway: [-505, 238], icefjord: [-565, 145], whalebone: [-625, 200], frostmere: [-650, 112],
    runestead: [-710, 30], wolfsound: [-735, -70], glacierfoot: [-680, -148], sealrocks: [-625, -240], saltreach: [-548, -212],
    bergwater: [-450, -206], drakesfell: [-370, -260], krakenfirth: [-270, -285], skaldhold: [-185, -345], jarlsfjord: [-95, -366],
    // the Hollowfen: over the Narrows, down the fen coast, round the delta, up the Wend
    hl1: [10, -368], saltgrave: [130, -372], hl2: [205, -345], bellmarsh: [280, -320], stillmere: [355, -290],
    lanternfen: [430, -255], abbeymere: [500, -215], hl3: [570, -165], drownholm: [630, -100], barrowdowns: [650, -15],
    hl4: [610, 70], reedmaze: [530, 125], lichgate: [465, 110], deadweir: [400, 70], hl5: [340, 10],
    // the Crownlands: the King's Road up the vale, round the firth's head, in to Kingshold
    ir1: [280, 60], muster: [245, -25], ir2: [230, -110], brinewick: [150, -135], ironmouth: [145, -40],
    gallowscross: [100, 20], ir3: [20, 30], kestrel: [20, -75], ir4: [-55, -45], coldwater: [-130, -70],
    crowstair: [-150, -150], wardenmoor: [-100, -215], blackcliff: [-35, -235], undercliff: [-45, -165], ir5: [-65, -105],
  }).map(([k, p]) => [k, T(p)])),
};
