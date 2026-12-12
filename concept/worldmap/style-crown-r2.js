// ============ World map rework, PART B: the CROWNLANDS close up (concept round 1) ============
// Brief: art/briefs/worldmap-round1.md (PART B, "The owner's pick: L"). A real piece of layout L
// (concept/worldmap/layout-l.js): map units x 668..908, y 550..710 (240 x 160) at 4 art px a unit.
// Kingshold, the capital, on its river island where the Aldwater splits round it (bridged both ways),
// the Aldwater coming out of the Kingsgate Gorge under the Rimewall's snowy feet, the head of the
// Hoarfirth with Blackcliff under its black cliffs, Warden Moor with its beacon, Undercliff under its
// crag by the tarn. Late autumn: stubble and plough behind bare thorn hedges, gold larch, russet beech,
// dark Scots pine on the crag line, a paved road through Crowstair, Warden Moor, Blackcliff, Undercliff
// and the Citadel Gate.
//
// HOW IT IS PAINTED (all per pixel, no image files):
// 1. A height field in art px (the land as the boards' world seen from higher up), a material map
//    (turf, moor, stubble, plough, rock, basalt, scree, snow, road, paving, shingle, quay) and a water map
//    (rivers with their along-stream coordinate, the firth, the tarn, the beck).
// 2. Cast shadows: terrain shadows marched toward the sun over the height field, plus every tree and
//    building's own silhouette projected along the sun's fall (DAY's `fall` and `len` from src/data/sun.js).
// 3. A voxel-style oblique projection (screen y = world y - height): cliffs and bank faces come out as real
//    south faces, ridges occlude what is behind them, and a tinted one-pixel line marks every ridge edge.
// 4. Sculpted sprites (larch, beech, Scots pine, oak, thorn, houses, the walls, the keep, bridges, ships),
//    each lit from the sun's own vector and outlined with outline C, drawn in depth order.
// 5. The living loop: river flow dashes, surf, chimney smoke, the beacon's fire, banners, crows and gulls,
//    a cog sailing the firth, ships bobbing, a cloud shadow, lit windows flickering at low sun.
// The still land is baked once per sun (cached); a frame only stamps the moving bits over it.

export const FRAMES = 16;

export const REPORT = {};
const S = 4;                     // art px per map unit
const W = 960, H = 640;          // the patch, in art px
const WY0 = -300, WY1 = 760;     // world rows sampled (mountains behind the top edge, ground past the bottom)
const WR = WY1 - WY0;
const KZ = 0.5;                  // how much of a height shows as screen rise (the oblique camera)

// the sun, as the game's DAY (src/data/sun.js SUN_POS): toward-the-sun vector L, shadow fall and length
const SUNS = {
  noon:    { L: [-0.6, -0.62, 0.5], fall: [0.93, 0.37], len: 0.55, warm: 0, cool: 0.0, lamps: 0 },
  golden:  { L: [-0.92, -0.26, 0.3], fall: [0.97, 0.24], len: 2.3, warm: 1, cool: 1, lamps: 1, col: [255, 154, 46] },
  sunrise: { L: [0.92, -0.26, 0.3], fall: [-0.97, 0.24], len: 2.3, warm: 0.8, cool: 1, lamps: 0.6, col: [255, 168, 104] },
};

// ---------------------------------------------------------------- small maths
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const INK = hex("#241a26");
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const vn = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
};
const fbm = (x, y, o = 4) => { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x * f + i * 17.3, y * f - i * 9.1); n += a; a *= 0.5; f *= 2.03; } return s / n; };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
let RNG = 1;
const rnd = () => { RNG = (RNG * 1664525 + 1013904223) >>> 0; return RNG / 4294967296; };

// polyline: distance, along-coordinate (smoothed through its points, Catmull-Rom)
const smoothPts = (pts, step = 5) => {
  if (pts.length < 3) return pts; const out = [], n = pts.length, P = (i) => pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    for (let k = 0; k < step; k++) { const t = k / step, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } }
  out.push(pts[n - 1]); return out;
};
const polyInfo = (raw) => { const pts = smoothPts(raw); const bb = [Math.min(...pts.map((p) => p[0])) - 14, Math.min(...pts.map((p) => p[1])) - 14, Math.max(...pts.map((p) => p[0])) + 14, Math.max(...pts.map((p) => p[1])) + 14]; let acc = 0; const L = [0]; for (let i = 1; i < pts.length; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(acc); } return { pts, L, bb }; };
const nearest = (P, x, y) => {
  if (x < P.bb[0] || y < P.bb[1] || x > P.bb[2] || y > P.bb[3]) return [1e9, 0];
  let best = 1e9, s = 0; const p = P.pts;
  for (let i = 0; i + 1 < p.length; i++) {
    const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, l = dx * dx + dy * dy || 1;
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / l), d = Math.hypot(x - ax - t * dx, y - ay - t * dy);
    if (d < best) { best = d; s = P.L[i] + t * Math.sqrt(l); }
  }
  return [best, s];
};
const xAtY = (pts, y) => { for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; if ((y - a[1]) * (y - b[1]) <= 0 && a[1] !== b[1]) return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])); } return null; };
const yAtX = (pts, x) => { for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; if ((x - a[0]) * (x - b[0]) <= 0 && a[0] !== b[0]) return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return null; };
const inPoly = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };

// ---------------------------------------------------------------- the geography (patch units: u = x - 668, v = y - 550)
const MAIN = polyInfo([[96, -90], [97, -50], [98, -20], [99, 0], [99, 22], [99.5, 45], [97, 58], [96, 63]]);
const WARM = polyInfo([[94.4, 62], [86, 72], [75, 84], [65, 96], [57, 108], [52, 120], [52, 132], [54, 140], [56, 158], [60, 185]]);   // the west arm: wide and slow, one bulge
const EARM = polyInfo([[98.4, 62], [108, 70], [120, 79], [130, 90], [134, 101], [141, 107], [143, 118], [145, 134], [146.5, 148], [146, 162], [141, 185]]);   // the east arm: narrow, a tight kink
const BECK = polyInfo([[176, -70], [172, -40], [177, -18], [173, 2], [178, 18], [175, 32], [180, 44], [178, 54], [182, 64]]);
const FN = [[180, 63], [188, 58], [198, 51], [210, 43], [224, 34], [240, 26], [262, 18]];    // the firth's north shore
const FS = [[180, 65], [186, 69], [198, 72.5], [212, 73.5], [226, 72], [242, 69], [262, 67]]; // its south shore
const TARN = { u: 222, v: 151, rx: 9, ry: 5.5 };
// round 2: every stream has a source and an end. The moor beck rises at two springs on Warden Moor (each fed by a
// thread of melt off the Rimewall's snow), the two burns meet in a Y, the beck crosses the road at a stone ford and
// joins the west arm with a bar at its mouth. The Undercliff tarn is fed by a fall down a scree chute in the crag and
// drains south-east out of the patch.
const MBECK_A = polyInfo([[44, 38.5], [49, 42], [55, 45.5], [62.5, 48.2]]);
const MBECK_B = polyInfo([[57, 33.5], [59.5, 39], [61.5, 44], [62.5, 48.2]]);
const MBECK = polyInfo([[62.5, 48.2], [65.4, 50.4], [72, 55.5], [79, 60], [83.5, 66], [84, 71], [83, 75.5]]);
const TIN = polyInfo([[226.2, 129.6], [225.6, 134], [224.2, 139.5], [222.6, 146]]);
const TOUT = polyInfo([[229.5, 154.5], [233, 159], [236.5, 166], [239, 174], [241, 182]]);
const STREAMS = [[MBECK_A, 0.36, 0.38, 600], [MBECK_B, 0.36, 0.38, 700], [MBECK, 0.5, 0.52, 800], [TIN, 0.36, 0.38, 900], [TOUT, 0.36, 0.4, 1000]];   // [course, half-width at the source, at the end, flow offset]
const SPRINGS = [[44, 38.5], [57, 33.5], [226.4, 113.2]];
const FORD = [65.4, 50.4];
// round 3, note 9: everything standing in a river: [u, v, downstream dx, dy, half-length upstream, half-width,
// 1 grass eyot (shingle rim) | 2 shingle bar, seed]; the tail runs 1.7x the head's length downstream
const ISLES = [
  [52.6, 112.6, -0.2, 0.98, 2.4, 1.5, 1, 1],      // the eyot in the west arm's bulge (a willow-ish oak and reeds)
  [70.6, 90.4, -0.64, 0.77, 2.2, 1.15, 2, 2],     // the gravel bar inside its upper bend
  [84.4, 77.0, -0.68, 0.74, 1.0, 0.6, 2, 3],      // a shingle tongue below the fork
  [62, 47.3, 0.25, 0.97, 0.5, 0.5, 2, 4],         // the moor beck's join
  [230.6, 156.2, 0.4, 0.92, 0.4, 0.42, 2, 5],     // the tarn's outflow
];
// falls: threads of white water down rock, world points [u, v] from the top of the drop to its foot
const FALLS = [
  [[41.5, 27.5], [42.4, 30.5], [42.8, 33.5], [43.6, 36.5], [44, 38.5]],          // melt off the moor peak's snow to the first spring
  [[61.5, 25.5], [60.2, 28.5], [58.6, 31], [57, 33.5]],                            // and to the second
  [[226.4, 113.2], [226.3, 117], [226.2, 121], [226.4, 125], [226.2, 129.6]],      // the tarn's feeder over the crag
];
// the two small towns and the ruin (round 2)
const ALDBRIDGE = { u: 113, v: 42, rx: 9.5, ry: 9 };   // a bridge town at the North Bridge, walled on its north and east
const THORNHILL = { u: 190, v: 96, rx: 8, ry: 6.5 };   // a hill town on a knoll by the east fields, a full small ring
const EALDWATCH = { u: 9, v: 52, rx: 7, ry: 5.2 };     // the ruined border fort at the west edge
const TOWNS = [ALDBRIDGE, THORNHILL, EALDWATCH];
const ROCK = { u: 101, v: 100, r: 10.5 };                       // the citadel's rock
const CITY = { u: 101, v: 120, rx: 33, ry: 24 };                // the walled town
// the Rimewall's spines (fix pass): foot [u, v], peak height (art px), length up the spine, west / east half-widths
const RIDGES = [
  { u: -10, v: 40, h: 160, len: 13, ww: 22, we: 17 },   // the front rank: peaks inside the frame
  { u: 40, v: 40, h: 175, len: 13, ww: 25, we: 20 },
  { u: 122, v: 34, h: 150, len: 12, ww: 21, we: 24 },
  { u: 158, v: 36, h: 130, len: 11, ww: 18, we: 16 },
  { u: 210, v: 31, h: 160, len: 12, ww: 24, we: 21 },
  { u: 14, v: 27, h: 112, len: 11, ww: 20, we: 18 },    // the back rank peeking between them
  { u: 76, v: 26, h: 120, len: 11, ww: 22, we: 18 },
  { u: 184, v: 22, h: 104, len: 10, ww: 18, we: 18 },
  { u: 238, v: 20, h: 110, len: 10, ww: 20, we: 18 },
];
const RDX = 0.35, RDY = -0.937, RNX = 0.937, RNY = 0.35;   // up the spine (up-right on the screen), across it (east)
// Undercliff's buttresses: [west u, east u, the face's foot v, height (art px)]
const BUTT = [[182.5, 189, 127.6, 46], [193, 203, 128.8, 68], [207, 211, 127.2, 54], [215, 224, 129.2, 74], [228.5, 241, 128.4, 58], [245.5, 262, 127.8, 50]];
const SUNS_WEST = () => SUN.L[0] < 0;
const SNOWLINE = 104;
const FOOT = ["#4e4630", "#6a5e3a", "#7e7246"].map(hex);   // the foothills' two olive-brown steps (+ shade)
const SKERRY = { u: 229, v: 51, r: 2.6 };
const STOPS = { crowstair: [22, 150], wardenmoor: [57, 55], blackcliff: [157, 68], undercliff: [194, 150], ir5: [101, 152] };
const ROAD = [   // straightish legs, soft corners: bends toward each bridge, hugs a field edge
  polyInfo([[22, 150], [21, 138], [22, 126], [25.5, 106], [26.5, 98], [30, 84], [44, 68], [57, 55]]),
  polyInfo([[57, 55], [70, 48], [80, 43.6], [89, 40], [93, 40], [97, 40], [101, 40], [105, 40], [109, 40], [112.5, 41.1], [128, 50], [143, 60], [157, 68]]),   // round 3: straight from u 93 to 105, square over the Aldwater
  polyInfo([[157, 68], [165, 77], [171, 88], [176, 100], [178.5, 114], [181, 128], [187, 142], [194, 150]]),
  polyInfo([[194, 150], [180, 154], [164, 154.5], [156, 152.3], [152, 152.3], [148, 152.3], [144, 152.3], [140, 152.3], [130, 152.5], [114, 152.5], [101, 152]]),
];
const LANES = [
  polyInfo([[22, 150], [34, 144.5], [41.96, 141.28], [45.84, 140.32], [49.72, 139.36], [53.6, 138.4], [57.48, 137.44], [61.36, 136.48], [65.24, 135.52], [70, 129]]),   // over the West Bridge to the west gate, straight and square across the arm
  polyInfo([[101, 152], [101, 143]]),                                          // the gate stop to the south gate
  polyInfo([[132, 129], [138, 140], [140, 152]]),                              // the east gate down to the road
  polyInfo([[157, 68], [168, 68], [178, 66]]),                                 // Blackcliff to its quay
  polyInfo([[57, 55], [46, 47], [38, 43]]),                                    // the moor track to the beacon
  polyInfo([[19, 132], [8, 120], [-4, 112]]),                                  // a farm lane off west
  polyInfo([[174.9, 97.6], [178.5, 97], [182.2, 96.6]]),                       // round 2: up to Thornhill's gate
  polyInfo([[32, 64], [24, 59], [15, 55.5]]),                                  // a hollow-way up to Ealdwatch's breach
];
// round 3, note 7: a bridge is the road continued. Each names the road it carries and a point in the water; its
// deck is that road's own pixels (same centre line, heading, width), lifted over the water in a hump that starts and
// ends at the road's own height on each bank, its kerbs parapet stone, arches cut in its south face
const BRIDGES = [
  { P: ROAD[1], u: 99, v: 40, hump: 10, half: 1.5 },           // the North Bridge
  { P: LANES[0], u: 53.6, v: 138.4, hump: 10, half: 0.75 },    // the West Bridge
  { P: ROAD[3], u: 146.5, v: 152.3, hump: 7, half: 1.5 },      // the south bridge over the east arm
  { P: ROAD[1], u: FORD[0], v: FORD[1], hump: 3, half: 1.5, culvert: 1 },   // the moor beck's culvert
];
const FIELDS = [   // patch-unit quads, kinds stubble | plough | green | pasture
  { k: "stubble", p: [[28, 86], [47, 83], [49, 100], [30, 104]], rows: 0.25 },
  { k: "plough", p: [[30, 105], [49, 101], [51, 117], [32, 121]], rows: -0.2 },
  { k: "green", p: [[32, 122], [51, 118], [50, 132], [36, 136]], rows: 0.1 },
  { k: "stubble", p: [[155, 96], [170, 92], [173, 108], [158, 113]], rows: 1.2 },
  { k: "plough", p: [[158, 114], [174, 110], [178, 126], [162, 131]], rows: 1.1 },
  { k: "pasture", p: [[-4, 96], [14, 92], [17, 112], [-4, 118]], rows: 0 },
  { k: "plough", p: [[200, 84], [222, 80], [226, 98], [204, 104]], rows: 0.3 },
  { k: "stubble", p: [[227, 79], [248, 76], [248, 96], [229, 98]], rows: 0.35 },
  { k: "stubble", p: [[66, 160], [96, 158], [96, 175], [66, 175]], rows: 0 },
  { k: "plough", p: [[106, 160], [132, 158], [134, 175], [106, 175]], rows: 0 },
];

const MAT = { TRAMP: 19, BANK: 18, GRASS: 1, MOOR: 2, STUB: 3, PLOU: 4, GREEN: 5, ROCK: 6, BAS: 7, SCREE: 8, SNOW: 9, ROAD: 10, PAVE: 11, SHING: 12, QUAY: 13, EARTH: 14, PAST: 15, LANE: 16, BRACK: 17 };
const RAMP = {
  [MAT.GRASS]: ["#3a3e24", "#50562c", "#666c36", "#7e8042", "#96944f"],
  [MAT.BRACK]: ["#4a2a1c", "#6a3c22", "#8a522a", "#a66a34", "#bc8644"],
  [MAT.MOOR]: ["#3a2c2a", "#544036", "#6c5640", "#84704c", "#9a8858"],
  [MAT.STUB]: ["#6a5530", "#8a7040", "#a88e50", "#c0a662", "#d4bc78"],
  [MAT.PLOU]: ["#2c1e18", "#432e22", "#5a3e2e", "#72523a", "#88684a"],
  [MAT.GREEN]: ["#36452a", "#4a5c30", "#5e7238", "#768844", "#8e9e52"],
  [MAT.PAST]: ["#3e4628", "#525e30", "#687438", "#808a44", "#989e52"],
  [MAT.ROCK]: ["#2c2830", "#443e46", "#5e5658", "#7e746c", "#9e9282"],
  [MAT.BAS]: ["#18161e", "#24222c", "#34303c", "#4a4652", "#625c68"],
  [MAT.SCREE]: ["#44403f", "#5e5852", "#7a7268", "#988e7e", "#b0a692"],
  [MAT.SNOW]: ["#6e7ca0", "#94a2c4", "#bcc8e0", "#dde4f0", "#f4f6fb"],
  [MAT.ROAD]: ["#625a52", "#7c7368", "#988e80", "#b2a796", "#c8bdaa"],
  [MAT.LANE]: ["#4e3e2e", "#665038", "#7e6444", "#967a54", "#aa9064"],
  [MAT.PAVE]: ["#4e4844", "#68605a", "#827870", "#9c9184", "#b0a594"],
  [MAT.SHING]: ["#5a564e", "#767064", "#928a7a", "#aca390", "#c2baa4"],
  [MAT.QUAY]: ["#44434a", "#605e62", "#7e7a78", "#9c9690", "#b6aea4"],
  [MAT.TRAMP]: ["#4a4230", "#5e553c", "#746a4a", "#8a7f58", "#9e9264"],
  [MAT.BANK]: ["#2e3220", "#3a3e24", "#444a28", "#50562c", "#5c6232"],
  [MAT.EARTH]: ["#33241a", "#4a3424", "#62462e", "#7a5a3a", "#906e48"],
};
for (const k in RAMP) RAMP[k] = RAMP[k].map(hex);
const WATER = ["#d8e6e2", "#8cbab0", "#5e9894", "#3e7a82", "#2c6274", "#224e66", "#1a3c56"].map(hex);

// ---------------------------------------------------------------- the grade (the hour's colour)
let SUN = SUNS.noon;
const grade = (c, t) => {               // t: how lit (0 shade .. 1 full sun)
  if (!SUN.warm) return c;
  const sc = SUN.col, w = SUN.warm;
  let r = c[0], g = c[1], b = c[2];
  const lit = clamp((t - 0.35) / 0.65);
  const glow = w * (0.35 + 0.65 * lit);
  r = r * (1 + 0.30 * glow) + sc[0] * 0.10 * glow; g = g * (1 + 0.04 * glow) + sc[1] * 0.05 * glow; b = b * (1 - 0.28 * glow);
  const sh = clamp((0.5 - t) / 0.5) * SUN.cool;
  r = lerp(r, r * 0.72 + 14, sh * 0.6); g = lerp(g, g * 0.72 + 8, sh * 0.6); b = lerp(b, b * 0.86 + 34, sh * 0.6);
  return [r, g, b];
};
const pick = (ramp, t, x, y, dith = 0.55) => ramp[Math.round(clamp(t * 4 + (bay(x, y) - 0.5) * dith, 0, 4))];
const lightOf = (nx, ny, nz) => nx * SUN.L[0] + ny * SUN.L[1] + nz * SUN.L[2];

// ---------------------------------------------------------------- sprites
class Sp {
  constructor(w, h, ax, ay) { this.w = w; this.h = h; this.ax = ax; this.ay = ay; this.c = new Float32Array(w * h * 3); this.a = new Uint8Array(w * h); this.cast = new Uint8Array(w * h); }
  set(x, y, c, cast = 1) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.a[i] = 1; this.cast[i] = cast; this.c[i * 3] = c[0]; this.c[i * 3 + 1] = c[1]; this.c[i * 3 + 2] = c[2]; }
  on(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.a[y * this.w + x] === 1; }
  get(x, y) { const i = (y * this.w + x) * 3; return [this.c[i], this.c[i + 1], this.c[i + 2]]; }
  outline(k = 0.62) {                   // outline C: a tinted one-pixel line round the silhouette
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.on(x, y)) continue;
      let n = null;
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) if (this.on(x + dx, y + dy)) { n = this.get(x + dx, y + dy); break; }
      if (n) add.push([x, y, mix(n, INK, k)]);
    }
    for (const [x, y, c] of add) { this.set(x, y, c, 1); this.a[y * this.w + x] = 2; }
  }
}
// a sphere-ish lit blob into a sprite (crowns, clumps)
const blob = (sp, cx, cy, rx, ry, ramp, o = {}) => {
  const lift = o.lift ?? 0, tex = o.tex ?? 0.18, seed = o.seed ?? 0;
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, rr = dx * dx + dy * dy;
    const edge = 1 + (hash(x * 7 + seed, y * 13 - seed) - 0.5) * (o.rag ?? 0.5);
    if (rr > edge) continue;
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, rr))), b = lightOf(dx * 0.9, dy * 0.9, nz);
    let t = 0.32 + 0.55 * b + lift + (hash(x * 3 + seed * 5, y * 5 + seed) - 0.5) * tex * 2;
    sp.set(x, y, grade(pick(ramp, t, x, y, 0.35), t));
  }
};

// ---------------------------------------------------------------- tree kinds (late autumn)
const TREE = {
  larch: { crown: ["#4a2e16", "#7a4c18", "#ad7420", "#d49a30", "#ecc458"].map(hex) },
  larch2: { crown: ["#4c3418", "#7c561c", "#a8822a", "#ccaa3e", "#e6cc66"].map(hex) },
  beech: { crown: ["#3e1c14", "#622a16", "#8c3e1c", "#b45a26", "#d27e38"].map(hex) },
  oak: { crown: ["#2a2c16", "#40421e", "#5c5a28", "#7c7234", "#9a8c44"].map(hex) },
  pine: { crown: ["#141f1a", "#1d2e24", "#2a412e", "#3c583a", "#56704a"].map(hex) },
  thorn: { crown: ["#22161a", "#36242a", "#4e3434", "#684840", "#7e5c4c"].map(hex) },
};
const TRUNK = ["#2a1a14", "#4a2e1e", "#6e4428", "#94603a", "#b07a48"].map(hex);
const PINEBARK = ["#3a1e14", "#6a3420", "#9a5430", "#c07446", "#d89060"].map(hex);
const treeSprite = (kind, s, seed) => {
  RNG = (seed * 2654435761) >>> 0 || 7;
  if (kind === "larch" || kind === "larch2") {        // a narrow gold cone in tiers
    const hgt = Math.round(10 + 4 * s), w = 9, sp = new Sp(w + 2, hgt + 4, 5, hgt + 2), R = TREE[kind].crown;
    for (let y = 0; y < hgt - 2; y++) {
      const t0 = y / (hgt - 2), hw = 0.6 + t0 * 3.1 + ((y % 3) === 2 ? 0.5 : 0);
      for (let x = Math.floor(5 - hw - 0.5); x <= 5 + hw; x++) {
        const dx = (x + 0.5 - 5.5) / (hw + 0.5); if (Math.abs(dx) > 1) continue;
        const b = lightOf(dx * 0.85, -0.25, 0.5), tier = (y % 3) === 0 ? -0.12 : 0;
        const t = 0.35 + 0.6 * b + tier + (hash(x + seed, y * 3 + seed) - 0.5) * 0.35;
        sp.set(x + 0, y + 1, grade(pick(R, t, x, y, 0.3), t));
      }
    }
    for (let y = hgt - 1; y < hgt + 2; y++) sp.set(5, y, grade(TRUNK[1], 0.3));
    sp.outline(0.6); return sp;
  }
  if (kind === "pine") {                                // Scots pine: orange trunk, flat dark umbrella clumps
    const hgt = Math.round(11 + 4 * s), sp = new Sp(15, hgt + 4, 7, hgt + 2), R = TREE.pine.crown;
    for (let y = 4; y < hgt + 2; y++) { sp.set(7, y, grade(pick(PINEBARK, 0.55 + lightOf(-0.8, 0, 0.5) * 0.3, 7, y), 0.5)); if (y > hgt - 2) sp.set(8, y, grade(PINEBARK[1], 0.3)); }
    const n = 2 + (rnd() * 2 | 0);
    for (let i = 0; i < n; i++) {
      const cx = 7.5 + (rnd() - 0.5) * 6, cy = 2.5 + i * 2.6 + rnd(), rx = 3.2 + rnd() * 1.6 - i * 0.4;
      blob(sp, cx, cy + 0.5, rx, 1.9, R, { seed: seed + i * 31, rag: 0.7, tex: 0.25 });
    }
    sp.outline(0.55); return sp;
  }
  if (kind === "thorn") {                               // a hawthorn bush in a hedge: twiggy, dark, a few haws
    const sp = new Sp(8, 7, 4, 6), R = TREE.thorn.crown;
    blob(sp, 4, 3.4, 2.6 + s, 2.3, R, { seed, rag: 1.2, tex: 0.4 });
    for (let k = 0; k < 2; k++) { const x = 2 + (rnd() * 4 | 0), y = 2 + (rnd() * 3 | 0); if (sp.on(x, y)) sp.set(x, y, grade(hex("#a83a2c"), 0.6)); }
    sp.outline(0.5); return sp;
  }
  // beech / oak: a round, lumpy crown of several clumps on a short trunk
  const R = TREE[kind].crown, rr = 3.6 + 1.6 * s, hgt = Math.round(rr * 2 + 5), w = Math.round(rr * 2 + 6);
  const sp = new Sp(w, hgt + 3, w >> 1, hgt + 1);
  for (let y = hgt - 4; y < hgt + 2; y++) sp.set(w >> 1, y, grade(pick(TRUNK, 0.5, w >> 1, y), 0.4));
  const cx = w / 2, cy = rr + 1.5;
  blob(sp, cx, cy, rr, rr * 0.88, R, { seed, rag: 0.5, tex: 0.22, lift: -0.06 });
  for (let i = 0; i < 4; i++) {
    const a = rnd() * 6.28, d = rr * 0.5;
    blob(sp, cx + Math.cos(a) * d - 0.6, cy + Math.sin(a) * d * 0.7 - 0.8, rr * 0.55, rr * 0.5, R, { seed: seed + i * 7, rag: 0.6, tex: 0.25, lift: 0.04 });
  }
  if (kind === "beech") for (let k = 0; k < 3; k++) { const x = (rnd() * w) | 0, y = (rnd() * hgt * 0.6) | 0; if (sp.on(x, y)) sp.set(x, y, grade(R[4], 0.9)); }
  sp.outline(0.58); return sp;
};

// ---------------------------------------------------------------- buildings
const ROOF_TILE = ["#3a1c18", "#5c2a20", "#80402c", "#a0583a", "#bc7450"].map(hex);
const ROOF_SLATE = ["#22242e", "#33374a", "#474e64", "#5f687e", "#7a8498"].map(hex);
const ROOF_THATCH = ["#3e2e1c", "#5e4626", "#806232", "#a07e42", "#b89652"].map(hex);
const WALL_LIME = ["#5a524a", "#80766a", "#a29682", "#c0b4a0", "#d8ceb8"].map(hex);
const WALL_STONE = ["#3c3a40", "#58565a", "#767270", "#958f88", "#b2aba0"].map(hex);
const WALL_TIMBER = ["#3a2a20", "#5a4232", "#7a5e48", "#a08468", "#c0a888"].map(hex);
const WIN_DARK = hex("#2a2028"), WIN_LIT = hex("#ffcc66"), WIN_HOT = hex("#fff0b0");
let WINDOWS = [], CHIMNEYS = [], BANNERS = [], LAMPS = [];
// a gabled house (fix pass): w (x), d (depth, top view), wh (wall height). Ridge along x, or o.gable: ridge along y,
// the gable end to the camera (lit west slope, dark east slope, a 1-px ridge). Flat stepped tones, 2x2 windows,
// a 1-px eave shadow, a 1x2 chimney, o.lean: a lean-to on the east end
const house = (w, d, wh, roof, wall, o = {}) => {
  const rise = o.rise ?? Math.max(2, Math.round(d * 0.4)), lean = o.lean || 0, W2 = w + lean;
  const sp = new Sp(W2 + 2, d + wh + rise + 4, 1, d + wh + rise + 2), top = 2;
  const nL = lightOf(0, -0.7, 0.72), sL = lightOf(0, 0.6, 0.8), fL = lightOf(0, 1, 0.15), eL = lightOf(1, 0, 0.1);
  const wsL = lightOf(-0.7, 0, 0.72), esL = lightOf(0.7, 0, 0.72);
  const roofH = d + rise, half = Math.ceil(roofH / 2), mid = (w - 1) / 2;
  const R = (t) => roof[Math.round(clamp(t * 4, 0, 4))];
  const Wl = (t) => wall[Math.round(clamp(t * 4, 0, 4))];
  for (let y = 0; y < roofH; y++) for (let x = 0; x < w; x++) {
    let t;
    if (o.gable) {
      const gy = y - d;                                   // the gable triangle below the eaves' line at the front
      if (gy >= 0 && Math.abs(x - mid) < (gy + 1) * (mid + 0.5) / (rise + 0.5)) { sp.set(x + 1, y + top, grade(Wl(0.35 + 0.4 * fL), 0.5)); continue; }
      t = Math.abs(x - mid) < 0.6 ? 0.42 + 0.5 * Math.max(wsL, esL) + 0.15 : x < mid ? 0.3 + 0.55 * wsL : 0.1 + 0.45 * esL;
    } else {
      t = y < half ? 0.42 + 0.5 * nL : 0.16 + 0.42 * sL;
      if (y === half - 1) t += 0.18;               // the ridge catches the light
      if (x === w - 1) t = 0.2 + 0.45 * eL;
    }
    if ((x * 3 + y * 5 + w) % 11 === 0) t -= 0.08;  // a few slipped tiles, not speckle
    sp.set(x + 1, y + top, grade(R(t), t));
  }
  if (!o.gable) for (let x = 0; x < w; x++) sp.set(x + 1, top + roofH - 1, grade(roof[0], 0.2));   // eave shadow
  const wy0 = top + roofH;
  for (let y = 0; y < wh; y++) for (let x = 0; x < w; x++) {
    let t = 0.45 + 0.35 * fL; if (x === w - 1) t = 0.22 + 0.45 * eL;
    if (y === 0) t -= 0.22;                                                  // under the eaves
    sp.set(x + 1, wy0 + y, grade(Wl(t), t));
  }
  if (lean) {   // a lean-to: one low slope, a lower wall
    const lt = top + Math.round(roofH * 0.45);
    for (let y = lt; y < wy0 + 1; y++) for (let x = w; x < W2; x++) { const t = 0.12 + 0.4 * sL; sp.set(x + 1, y, grade(R(t), t)); }
    for (let y = wy0 + 1; y < wy0 + wh; y++) for (let x = w; x < W2; x++) { const t = 0.3 + 0.3 * fL; sp.set(x + 1, y, grade(Wl(t), t)); }
  }
  sp.fd = d;                                   // its depth on the ground (round 3: the road check)
  // 2x2 windows and a door on the south face
  sp.win = [];
  if (wh >= 4) for (let x = 2; x + 1 < w - 2; x += 4) {
    const wy = wy0 + Math.max(1, wh - 3);
    if (o.door !== false && Math.abs(x - (w >> 1)) < 2) continue;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) sp.set(x + 1 + dx, wy + dy, WIN_DARK);
    sp.win.push([x + 1, wy]);
  }
  if (o.door !== false && wh >= 3) { const dx = (w >> 1) + 1; for (let y = wy0 + wh - 2; y < wy0 + wh; y++) sp.set(dx, y, grade(hex("#2e2018"), 0.2)); sp.door = [dx, wy0 + wh]; }
  if (o.chimney) { const cx = 1 + Math.max(1, Math.round(w * 0.72)); for (let y = top - 2; y < top + 1; y++) sp.set(cx, y, grade(WALL_STONE[y === top - 2 ? 3 : 2], 0.5)); sp.chim = [cx, top - 2]; }
  sp.outline(o.ol ?? 0.6); return sp;
};
// a round tower: radius r, wall height wh, cone or flat crenellated top
const tower = (r, wh, roof, o = {}) => {
  const cone = o.cone ?? Math.round(r * 1.7), w = r * 2 + 1;
  const sp = new Sp(w + 2, wh + r + cone + 6, r + 1, wh + r + cone + 4), base = wh + r + cone + 3; sp.tower = 1; sp.fd = r + 1;
  for (let y = 0; y < wh; y++) for (let x = -r; x <= r; x++) {
    const nx = x / (r + 0.5), b = lightOf(nx, Math.sqrt(1 - nx * nx), 0.05);
    const t = 0.3 + 0.55 * b + ((y % 4 === 0 && (x + y) % 3) ? -0.06 : 0) + (hash(x + 9, y) - 0.5) * 0.1;
    sp.set(x + r + 1, base - r * 0.4 - y, grade(pick(WALL_STONE, t, x, y, 0.3), t));
  }
  const topY = base - r * 0.4 - wh;
  if (o.flat) {
    for (let y = -Math.ceil(r * 0.55); y <= Math.ceil(r * 0.55); y++) for (let x = -r; x <= r; x++) {
      if ((x / (r + 0.4)) ** 2 + (y / (r * 0.55 + 0.4)) ** 2 > 1) continue;
      const t = 0.55 + 0.25 * lightOf(0, 0, 1);
      sp.set(x + r + 1, topY + y, grade(pick(WALL_STONE, t, x, y, 0.3), t));
    }
    for (let x = -r; x <= r; x += 2) sp.set(x + r + 1, topY - Math.ceil(r * 0.55) - 1 + (Math.abs(x) > r - 2 ? 2 : 0), grade(WALL_STONE[3], 0.7));
  } else {
    for (let y = 0; y < cone + 2; y++) {
      const hw = (y / (cone + 1)) * (r + 0.8);
      for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
        if (Math.abs(x) > hw + 0.3) continue;
        const nx = x / (hw + 0.6), b = lightOf(nx, 0.4, 0.6), t = 0.3 + 0.6 * b + (hash(x, y + 40) - 0.5) * 0.12;
        sp.set(x + r + 1, topY - cone + y, grade(pick(roof, t, x, y, 0.3), t));
      }
    }
  }
  if (o.win) { const wy = topY + Math.round(wh * 0.35); sp.set(r + 1, wy, WIN_DARK); sp.win = [[r + 1, wy]]; }
  sp.top = [r + 1, o.flat ? topY - Math.ceil(r * 0.55) - 1 : topY - cone];
  sp.outline(0.6); return sp;
};
// one stretch of town wall (curtain): a walk on top with merlons, its visible face below
const wallPiece = (len, wh, nx, ny) => {
  const sp = new Sp(len + 2, wh + 6, 1, wh + 4);
  const vis = ny >= 0 ? [nx, ny] : [-nx, -ny];          // the face we see is whichever faces the camera
  const fb = lightOf(vis[0], Math.max(0.3, vis[1]), 0.05), tb = lightOf(0, 0, 1);
  for (let x = 0; x < len; x++) {
    for (let y = 0; y < wh; y++) { const t = 0.3 + 0.55 * fb + ((y % 3 === 1 && (x + (y >> 1)) % 4 === 0) ? -0.12 : 0) + (hash(x, y + 5) - 0.5) * 0.1; sp.set(x + 1, wh + 3 - y, grade(pick(WALL_STONE, t, x, y, 0.3), t)); }
    const t = 0.45 + 0.35 * tb; sp.set(x + 1, 3, grade(pick(WALL_STONE, t, x, 0), t)); sp.set(x + 1, 2, grade(pick(WALL_STONE, t - 0.1, x, 1), t));
    if (x % 3 !== 2) sp.set(x + 1, 1, grade(WALL_STONE[3], 0.7));
  }
  sp.outline(0.6); return sp;
};
// the keep: a great square tower block with corner turrets
const keep = () => {
  const w = 34, d = 18, wh = 30, sp = new Sp(w + 14, d + wh + 34, 7, d + wh + 30), top = 22;
  const fL = lightOf(0, 1, 0.1), eL = lightOf(1, 0, 0.1), tL = lightOf(0, 0, 1);
  for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) {
    const inner = x > 1 && x < w - 2 && y > 1 && y < d - 2;
    if (inner) {   // a lead-and-slate hipped roof inside the parapet walk
      const hx = (x - w / 2) / (w / 2 - 2), hy = (y - d / 2) / (d / 2 - 2), nx = Math.abs(hx) > Math.abs(hy) * 1.6 ? Math.sign(hx) : 0, ny = nx ? 0 : Math.sign(hy) || -1;
      const t = 0.3 + 0.5 * lightOf(nx * 0.7, ny * 0.7, 0.7) + (hash(x, y) - 0.5) * 0.1; sp.set(x + 7, top + y, grade(pick(ROOF_SLATE, t, x, y, 0.3), t));
    } else { const t = 0.55 + 0.3 * tL + (hash(x, y + 3) - 0.5) * 0.1; sp.set(x + 7, top + y, grade(pick(WALL_STONE, t, x, y, 0.3), t)); }
  }
  for (let y = 0; y < wh; y++) for (let x = 0; x < w; x++) { const t = 0.3 + 0.55 * fL + ((y % 4 === 3 && (x + (y >> 2)) % 5 === 0) ? -0.14 : 0) + (hash(x + 4, y) - 0.5) * 0.1; sp.set(x + 7, top + d + y, grade(pick(WALL_STONE, t, x, y, 0.3), t)); }
  for (let x = 0; x < w; x += 2) sp.set(x + 7, top - 1, grade(WALL_STONE[3], 0.7));
  sp.win = [];
  for (let x = 4; x < w - 3; x += 5) for (const yy of [7, 16]) { sp.set(x + 7, top + d + yy, WIN_DARK); sp.set(x + 7, top + d + yy + 1, WIN_DARK); sp.win.push([x + 7, top + d + yy]); }
  sp.outline(0.6);
  return sp;
};
const BANNER_BLUE = hex("#2c4a9a"), BANNER_GOLD = hex("#e8b830");

// ---- the small things that make a place real (round 2). Each returns a sprite anchored at its foot.
// a well-head: a round stone kerb with dark water, two posts and a little tiled roof
const well = () => {
  const sp = new Sp(9, 11, 4, 9); sp.well = 1; sp.fd = 3;
  for (let y = 0; y < 3; y++) for (let x = 1; x < 8; x++) { if (Math.abs(x - 4) > 0.6 + y * 1.3) continue; const t = x < 4 ? 0.3 + 0.5 * lightOf(-0.7, 0, 0.7) : x === 4 ? 0.85 : 0.1 + 0.45 * lightOf(0.7, 0, 0.7); sp.set(x, y + 1, grade(ROOF_TILE[Math.round(clamp(t * 4, 0, 4))], t)); }
  for (let y = 4; y < 7; y++) { sp.set(2, y, grade(WALL_TIMBER[2], 0.4)); sp.set(6, y, grade(WALL_TIMBER[1], 0.3)); }
  for (let y = 6; y < 10; y++) for (let x = 1; x < 8; x++) {
    const dx = (x - 4) / 3.4, dy = (y - 7.6) / 1.9; if (dx * dx + dy * dy > 1) continue;
    const inner = y < 8 && Math.abs(x - 4) < 2;
    sp.set(x, y, inner ? WATER[6] : grade(WALL_STONE[y < 8 ? 3 : 2], y < 8 ? 0.7 : 0.45));
  }
  sp.outline(0.55); return sp;
};
// a stone trough by a well or a farm gate: a long box with a strip of water
const trough = () => { const sp = new Sp(9, 5, 1, 4); sp.fd = 2; for (let x = 0; x < 7; x++) { sp.set(x + 1, 1, grade(WALL_STONE[3], 0.7)); sp.set(x + 1, 2, x > 0 && x < 6 ? WATER[3] : grade(WALL_STONE[3], 0.7)); sp.set(x + 1, 3, grade(WALL_STONE[2], 0.45)); } sp.outline(0.55); return sp; };
// a market cross: a stepped base, a shaft, a little head
const mcross = () => {
  const sp = new Sp(9, 13, 4, 11);
  for (let x = 1; x < 8; x++) { sp.set(x, 10, grade(WALL_STONE[2], 0.45)); sp.set(x, 9, grade(WALL_STONE[3], 0.7)); }
  for (let x = 2; x < 7; x++) sp.set(x, 8, grade(WALL_STONE[4], 0.8));
  for (let y = 2; y < 8; y++) { sp.set(4, y, grade(WALL_STONE[3], 0.7)); sp.set(5, y, grade(WALL_STONE[1], 0.35)); }
  sp.set(3, 3, grade(WALL_STONE[3], 0.7)); sp.set(6, 3, grade(WALL_STONE[1], 0.35));
  sp.outline(0.55); return sp;
};
// a stone: ford stepping stones, fallen blocks round a ruin (w x h px)
const stone = (w = 2, h = 2, seed = 0) => { const sp = new Sp(w + 2, h + 2, 1, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = y === 0 ? 0.75 : x === w - 1 ? 0.3 : 0.5; sp.set(x + 1, y + 1, grade(WALL_STONE[Math.round(t * 4)], t)); } if (hash(seed, 3) < 0.5) sp.set(1, 1, grade(RAMP_IVY[2], 0.5)); sp.outline(0.55); return sp; };
const RAMP_IVY = ["#16241a", "#22382a", "#2e4c32", "#44663e", "#5e7e4a"].map(hex);
// ---- ruins (round 2): read as a RUIN at half size. Grass and ivy on the wall tops, tops stepped down to the breaches.
// a ruined stretch of curtain: hs[] is the wall's height per column (art px); the walk is gone to turf, ivy hangs down
const RUIN_RIM = mix(hex("#d8ceb8"), hex("#f0dcb8"), 0.4), RUIN_RIM2 = hex("#b8ac98");
const ruinWall = (hs, nx, ny, seed) => {
  const len = hs.length, top = Math.max(...hs), sp = new Sp(len + 2, top + 6, 1, top + 4);
  const dark = ny < 0 || nx > 0.55;       // the inner face (far side of the ring) and the east faces are the only dark ones
  const fb = dark ? -0.1 : 0.5 + 0.5 * lightOf(nx, Math.max(0.3, ny), 0.05);
  for (let x = 0; x < len; x++) {
    const hx = hs[x]; if (hx <= 0) continue;
    const ivy = hash(x >> 1, seed) < 0.12 ? 1 + ((hash(x, seed + 1) * hx * 0.7) | 0) : 0;
    for (let y = 0; y < hx; y++) {
      const yy = top + 3 - y;
      const course = (y % 3 === 1 && (x + (y >> 1)) % 4 === 0) ? -0.12 : 0;
      if (hx - y <= ivy) { const t = 0.25 + 0.4 * fb; sp.set(x + 1, yy, grade(RAMP_IVY[Math.round(clamp(t * 4, 0, 4))], t)); }
      else { const t = 0.3 + 0.55 * fb + course; sp.set(x + 1, yy, grade(WALL_STONE[Math.round(clamp(t * 4, 0, 4))], t)); }
    }
    // the broken top: a row of turf, the walk's far edge where the wall still stands full
    const tt = top + 3 - hx; sp.set(x + 1, tt, RUIN_RIM); sp.set(x + 1, tt + 1, RUIN_RIM2);     // every top a 2-px warm light-grey lit rim
  }
  sp.outline(0.6); return sp;
};
// a roofless round tower: its top broken in steps, the far inner wall seen over the near rim, the windows open
// right through (the ground behind shows in them), ivy up one side
const ruinTower = (r, wh, seed) => {
  const w = r * 2 + 1, sp = new Sp(w + 2, wh + r + 6, r + 1, wh + r + 4), base = wh + r + 3, holes = [];
  const brk = (x) => { const k = (x + r) / w; return k < 0.3 ? 0 : k < 0.48 ? 3 : k < 0.66 ? 6 : k < 0.84 ? 9 : 12; };   // stepped down toward the east
  for (let x = -r; x <= r; x++) {
    const nx = x / (r + 0.5), b = lightOf(nx, Math.sqrt(1 - nx * nx), 0.05), hx = wh - brk(x), ivy = x < -r + 2 ? Math.round(hx * 0.5) : 0;
    for (let y = 0; y < hx; y++) {
      const t = (nx > 0.45 ? 0.2 : 0.45) + 0.5 * b + ((y % 4 === 0 && (x + y) % 3) ? -0.08 : 0);
      sp.set(x + r + 1, base - y, y < ivy ? grade(RAMP_IVY[Math.round(clamp(t * 3, 0, 4))], t) : grade(WALL_STONE[Math.round(clamp(t * 4, 0, 4))], t));
    }
    // the far wall's inner face over the broken rim: shaded stone, a little turf on its top
    const rim = Math.max(1, Math.round(r * 0.35));      // only a sliver of the far wall's inner face shows over each broken column
    for (let y = hx; y < hx + rim; y++) { if (Math.abs(x) > r - 1) continue; sp.set(x + r + 1, base - y, grade(WALL_STONE[1], 0.25)); }
    sp.set(x + r + 1, base - hx - rim, RUIN_RIM); sp.set(x + r + 1, base - hx - rim + 1, RUIN_RIM2);
  }
  for (const [hx, hy] of [[-Math.round(r * 0.4), Math.round(wh * 0.5)]]) if (hy < wh - brk(hx) - 3) holes.push([hx + r + 1, base - hy]);
  sp.outline(0.6);
  for (const [x, y] of holes) for (const [dx, dy] of [[0, 0], [0, -1], [0, -2], [1, 0], [1, -1], [1, -2]]) { const i = (y + dy) * sp.w + x + dx; if (i >= 0 && i < sp.a.length && sp.a[i]) sp.set(x + dx, y + dy, dy === 0 ? [118, 150, 186] : [150, 182, 214]); }   // roofless: the light falls in, so the windows read pale, as sky through stone
  return sp;
};

// ---------------------------------------------------------------- build the still land (cached per sun)
const cache = new Map();
function build(sunId) {
  SUN = SUNS[sunId] || SUNS.noon;
  WINDOWS = []; CHIMNEYS = []; BANNERS = []; LAMPS = [];
  const Hf = new Float32Array(W * WR), mat = new Uint8Array(W * WR), wat = new Uint8Array(W * WR), dep = new Float32Array(W * WR), along = new Float32Array(W * WR);
  const tone = new Float32Array(W * WR), rcl = new Uint8Array(W * WR), spr = new Uint8Array(W * WR), isc = new Uint8Array(W * WR), fom = new Uint8Array(W * WR), ealP = new Uint8Array(W * WR);
  const I = (x, wy) => (wy - WY0) * W + x;

  // --- heights, water, materials
  for (let wy = WY0; wy < WY1; wy++) for (let x = 0; x < W; x++) {
    const u = x / S, v = wy / S, i = I(x, wy);
    // water
    let wk = 0, d = 0, s = 0;
    const jit = (fbm(u / 6, v / 6, 2) - 0.5) * 1.6;
    const [dm, sm] = nearest(MAIN, u, v), [dw, sw] = nearest(WARM, u, v), [de, se] = nearest(EARM, u, v);
    const hwMain = v < 30 ? 2.6 + clamp((v + 20) / 50) * 1.0 : 3.6;
    const hwW = 3.2 + 1.5 * Math.exp(-(((v - 113) / 8) ** 2)), hwE = 1.8;
    const rv = Math.min(dm - hwMain, dw - hwW, de - hwE) - jit * 0.3;
    if (rv < 0) { wk = 1; d = -rv; s = dm - hwMain < Math.min(dw - hwW, de - hwE) ? sm : (dw - hwW < de - hwE ? 70 + sw : 400 + se); }
    let isle = 0, icore = 0;
    const [db, sb] = nearest(BECK, u, v), bw = 0.85 + sstep(50, 64, v) * 0.9;
    if (!wk && db < bw) { wk = 4; d = bw - db; s = sb; }
    let sd = 99;      // the nearest stream's bank distance (round 2)
    for (const [P, h0, h1, s0] of STREAMS) {
      const [dq, sq] = nearest(P, u, v); if (dq > 6) continue;
      const hw = lerp(h0, h1, clamp(sq / P.L[P.L.length - 1]));
      sd = Math.min(sd, dq - hw);
      if (!wk && dq < hw) { wk = 4; d = hw - dq; s = s0 + sq; }
    }
    if (wk === 4 && Math.hypot(u - FORD[0], v - FORD[1]) < 2.2) d = Math.min(d, 0.15);     // the ford runs shallow and pale
    let foam = 0;
    if ((wk === 1 && v > 14.5 && v < 19.5 && u < 105) || (wk === 4 && v < 10 && u > 160)) foam = 1;   // rapids at the gorge mouth, the beck's cascade out of the range
    // round 3, note 9: islands, bars and the fork's point are shaped by the flow (a blunt ragged head upstream, a tail
    // tapering downstream), sit in a ring of pale shallows the channel bands follow, and the flow marks part round them
    if (wk === 1 || wk === 4) {
      let best = 99, bk = 0, bc = 0;
      for (const [cu, cv, fx, fy, a, b, kind, seed] of ISLES) {
        const du = u - cu, dv = v - cv, al = du * fx + dv * fy, cr = -du * fy + dv * fx;
        if (Math.abs(al) > a * 2.2 + 2 || Math.abs(cr) > b + 2) continue;
        const tt = al < 0 ? al / a : al / (a * 1.7), rag = 1 + (fbm(tt * 2.6 + seed * 5, cr * 1.4 + seed, 2) - 0.5) * (tt < 0 ? 0.55 : 0.3);
        const w = b * Math.pow(Math.max(0, 1 - tt * tt), tt < 0 ? 0.32 : 0.75) * rag;
        const dd = Math.abs(tt) < 1 ? Math.abs(cr) - w : Math.hypot(Math.abs(cr), (Math.abs(tt) - 1) * (al < 0 ? a : a * 1.7));
        if (dd < best) { best = dd; bk = kind; bc = w > 0 ? clamp(1 - Math.abs(cr) / w) * clamp((1 - Math.abs(tt)) * 3) : 0; }
      }
      // the fork's point: a shingle nose, rounded and ragged, broadening downstream into the land between the arms
      if (wk === 1 && v > 56 && v < 74 && Math.abs(u - 96.2) < 8) {
        const v0 = 58.2 + (fbm(u * 1.2, 3.3, 2) - 0.5) * 0.5, hw = 1.25 * Math.sqrt(Math.max(0, v - v0)) * (1 + (fbm(v * 1.9 + (u < 96.2 ? 7 : 0), 2.2, 2) - 0.5) * 0.9 + (hash(Math.round(v * 2.5), u < 96.2 ? 3 : 4) - 0.5) * 0.18);
        const dd = Math.max(v > v0 ? Math.abs(u - 96.2) - hw : Math.hypot(u - 96.2, v - v0), 1.7 - dw, 1.1 - de);   // it fills the gap between the arms, each arm keeps its channel
        if (dd < best) { best = dd; bk = v - v0 > 2.6 + (hash(Math.round(u * 3), 7) - 0.5) ? 1 : 2; bc = hw > 0 ? clamp(1 - Math.abs(u - 96.2) / hw) * clamp((v - v0) / 1.2) : 0; }
      }
      if (best < 0) { isle = bk; icore = bc; wk = 0; }
      else if (best < 1.8) d = Math.min(d, best * 0.75 + 0.04);      // the pale ring, and the lanes bend round
    }
    const yn = yAtX(FN, u), ys = yAtX(FS, u);
    let fd = -1;
    if (u >= 178 && yn !== null) { const j2 = (fbm(u / 4, v / 4 + 9, 2) - 0.5) * 2.2; fd = Math.min(v - yn - j2 * 0.6, ys - v + j2 * 0.4, (u - 180) * 1.2 + 0.6); const ds = Math.hypot(u - SKERRY.u, (v - SKERRY.v) * 1.3) - SKERRY.r - (fbm(u, v, 2) - 0.5) * 1.2;
      if (fd > 0 && ds > 0) { wk = 2; d = Math.min(fd, ds * 1.3); } else if (fd > 0) { wk = 0; d = 0; } }
    const dt = Math.hypot((u - TARN.u) / TARN.rx, (v - TARN.v) / TARN.ry) + (fbm(u / 3, v / 3, 2) - 0.5) * 0.25;
    if (dt < 1) { wk = 3; d = (1 - dt) * 4; }
    // land height
    let h = 7 + 6 * fbm(u / 26, v / 26, 3);
    const moor = Math.max(0, 1 - ((u - 38) / 46) ** 2 - ((v - 52) / 40) ** 2 + (fbm(u / 8, v / 8 + 20, 3) - 0.5) * 0.9);
    h += 16 * moor * moor;
    // the Rimewall (fix pass): five ridge spines running lower-left to upper-right, each a tent of two flat planes
    // (lit west, dark east), mid-tone gullies where two meet, a scree fan at each foot, an olive foothill apron
    const crest = 36 + 9 * Math.sin(u / 21 + 1.2) + 8 * (fbm(u / 30, 3.3, 2) - 0.5);
    const rw = sstep(crest + 6, crest - 52, v);
    let rc = 0;
    if (rw > 0) {
      let best = 0, second = 0, side = 0, scree = false, bal = 0, bpp = 0, bri = -1;
      for (let ri = 0; ri < RIDGES.length; ri++) {
        const R = RIDGES[ri], pu = u - R.u, pv = v - R.v, al = pu * RDX + pv * RDY, pp = pu * RNX + pv * RNY;
        const t = R.h * sstep(-4, R.len, al) * sstep(R.len + 7, R.len + 1, al) * Math.max(0, 1 - Math.abs(pp) / (pp < 0 ? R.ww : R.we));
        if (t > best) { second = best; best = t; side = pp < 0 ? 1 : 2; bal = al; bpp = pp; bri = ri; } else if (t > second) second = t;
        if (al > -9 && al < 9 && Math.abs(pp) < (9 - al) * 0.55) scree = true;
      }
      best *= sstep(0, 0.3, rw);
      // round 3, note 8: spurs running down each flank from the spine with gullies between them (a ridged noise
      // stretched across the spine), and finer buttress breaks, so the light breaks the flanks into planes of
      // ~10-20 art px instead of two flat triangles
      let spur = 0.5;
      if (bri >= 0 && best > 6) {
        const R = RIDGES[bri];
        spur = 1 - Math.abs(2 * fbm(bal / 2.2 + bri * 7.3, bpp / 6 + bri * 3.1, 3) - 1);
        const fine = fbm(u / 1.2 + 11, v / 1.2, 2) - 0.5;
        best = Math.max(0, best + (best / R.h) * (50 * (spur - 0.55) + 18 * fine) * sstep(4, 34, best));
      }
      // the foothill apron gets its own spurs, running down the screen from the crest
      const aspur = 1 - Math.abs(2 * fbm(u / 1.9 + 40, v / 5.5, 3) - 1);
      const apron = Math.max(0, 46 * rw + rw * (26 * (aspur - 0.55) + 9 * (fbm(u / 1.1, v / 1.1 + 5, 2) - 0.5)));
      spr[i] = Math.round(clamp(best > apron ? spur : aspur) * 255);
      let hm = Math.max(best, apron);
      rc = best > apron + 2 ? (best - second < 5 && second > apron + 10 ? 3 : side) : apron > 8 ? (apron < 24 ? 5 : 6) : 0;
      if (scree && best < 110 && rc !== 0) rc = 4;
      const gu = xAtY(MAIN.pts, Math.max(-89, Math.min(63, v))) ?? 99, du = Math.abs(u - gu), gw = 4.5 + Math.max(0, crest - v) * 0.45;
      const cutG = 0.04 + 0.96 * sstep(gw * 0.45, gw * 2.2, du);
      const bx = xAtY(BECK.pts, Math.max(-69, Math.min(63, v))) ?? 178, bu = Math.abs(u - bx), cutB = 0.55 + 0.45 * sstep(1, 6, bu);
      hm *= cutG * cutB;
      if (rc && cutG < 0.93) rc = (u < gu) === (SUNS_WEST()) ? 8 : 7;   // gorge walls: the one facing the sun lit
      if (rc && cutB < 0.97) rc = (u < bx) === (SUNS_WEST()) ? 8 : 7;
      h += hm;
    }
    // Blackcliff: a black basalt plateau above the firth's head and north shore, sheer to the water
    const edgeV = u < 181 ? 56.5 + (u - 142) * 0.16 : (yn ?? 60) - 0.4;
    const soft = u < 166 ? (166 - u) * 1.1 : 0;   // the plateau runs down in a slope to the west, sheer only over the town and the firth
    const plat = sstep(136, 168, u) * sstep(0.2, 2.6 + soft, edgeV - v + (fbm(u / 3, v / 3, 2) - 0.5) * 1.8);
    const bk = sstep(0.8, 3.5, db);
    h += 42 * plat * bk;
    // the crag line above Undercliff (fix pass): five buttresses of unequal width, scree aprons between them,
    // a pale shelf under the western half of the face
    let ridge = 0;
    {
      const back = sstep(181, 186, u + (fbm(v / 5, 1, 2) - 0.5) * 3) * sstep(110, 116, v);
      if (back > 0) {
        let bi = -1; for (let k = 0; k < BUTT.length; k++) if (u >= BUTT[k][0] && u <= BUTT[k][1]) bi = k;
        if (bi >= 0) {
          const [u0, u1, vf, hb] = BUTT[bi], cut = 1 - sstep(vf - 0.15, vf + 0.15, v + (hash(Math.round(u * 2), 5) - 0.5) * 0.5);
          const add = back * cut * (hb + ((u - u0) / (u1 - u0) - 0.5) * (hash(bi, 4) - 0.5) * 18);   // each cap leans its own way
          if (add > 1) { ridge = back * cut; h += add; rc = 10; }
          else if (u < 214 && v > vf + 0.2 && v < vf + 1.6 + hash(Math.round(u * 1.5), 4) * 1.2) rc = 12;
        } else {
          // a gap: a scree chute climbing from the foot to the cap, no face of its own
          const vEnd = 129 + (hash(Math.round(u), 9) - 0.5), add = back * 34 * clamp((vEnd - v) / 11);
          if (add > 1) { ridge = back; h += add; rc = 11; }
          else if (u < 214 && v > vEnd && v < vEnd + 1.4 + hash(Math.round(u * 1.5), 4) * 1.2) rc = 12;
        }
      }
    }
    { const ds = Math.hypot(u - SKERRY.u, (v - SKERRY.v) * 1.3) / SKERRY.r; if (ds < 1.3 && u > 200) h = 6 + 20 * sstep(1.1, 0.5, ds) * (0.75 + 0.3 * fbm(u * 2, v * 2, 2) + 0.25 * (1 - Math.abs(2 * fbm(u * 1.3 + 4, v * 1.3, 2) - 1))); }   // round 3, note 9: broken into planes
    // knolls: Thornhill's hill, Ealdwatch's fort mound
    { const kt = Math.hypot((u - THORNHILL.u) / 11, (v - THORNHILL.v) / 9); if (kt < 1.2) h += 9 * sstep(1.2, 0.55, kt); }
    { const ke = Math.hypot((u - EALDWATCH.u) / 9, (v - EALDWATCH.v) / 7) + (fbm(u / 2, v / 2, 2) - 0.5) * 0.15; if (ke < 1.25) h += 13 * sstep(1.25, 0.6, ke); }
    // the citadel's rock
    const rr = Math.hypot(u - ROCK.u, (v - ROCK.v) * 1.15) / ROCK.r + (fbm(u / 2.5, v / 2.5, 2) - 0.5) * 0.18;
    if (rr < 1.15) h = Math.max(h, 9 + 48 * sstep(1.0, 0.955, rr) + 6 * sstep(0.9, 0.4, rr));
    // the town's ground: flattened inside the walls
    const cr = Math.hypot((u - CITY.u) / CITY.rx, (v - CITY.v) / CITY.ry);
    if (cr < 1.05 && rr > 1) h = lerp(h, 9, sstep(1.05, 0.95, cr));
    // banks: the land comes down to the water in a low face
    const wd = Math.min(rv, yn !== null ? -fd : 99, db - bw, (dt - 1) * 5, sd * 1.6);
    if (!wk) { const capH = 3.5 + Math.max(0, wd) * 1.6; if (plat < 0.5 && rw < 0.05 && ridge < 0.2 && rr > 1 && Math.hypot(u - SKERRY.u, v - SKERRY.v) > 5) h = Math.min(h, capH); }
    if (wk) h = 0;
    if (isle) h = isle === 1 ? 1.1 + 3.6 * sstep(0.05, 0.75, icore) : 0.5 + 1.3 * sstep(0, 0.8, icore);   // domed, so each takes a lit and a shaded side
    if (!wk && v > 60.5 && v < 67.5 && Math.abs(u - 96.2) < 6) h = lerp(isle ? Math.min(h, 1.2 + 2.2 * sstep(60.5, 62.5, v)) : 3.4, h, sstep(65.5, 67.5, v));   // the fork's nose meets the land between the arms at its height, no seam
    isc[i] = isle ? Math.max(1, Math.round(icore * 250)) : 0;
    Hf[i] = h; wat[i] = wk; dep[i] = d; along[i] = s; rcl[i] = wk ? 0 : rc; fom[i] = foam;
    // materials
    let m = MAT.GRASS;
    const n1 = fbm(u / 9, v / 9, 3), n2 = fbm(u / 3 + 40, v / 3, 2);
    const n3 = fbm(u / 1.6 + 7, v / 1.6, 2);
    if (moor > 0.15 && fbm(u / 3, v / 3 + 50, 3) > 0.56 - moor * 0.25) m = n3 > 0.66 ? MAT.BRACK : MAT.MOOR;
    else if (n1 > 0.58 && n3 > 0.64) m = MAT.BRACK;
    tone[i] = n3;
    if (rw > 0.08 && h > 30) m = n2 > 0.55 ? MAT.SCREE : MAT.ROCK;
    if (plat > 0.4 && bk > 0.5 && !(rw > 0.12 && h > 70)) m = n2 > 0.72 ? MAT.MOOR : MAT.GRASS;
    if (ridge > 0.5) m = n2 > 0.62 ? MAT.BRACK : MAT.GRASS;
    if (rr < 1.05) m = MAT.ROCK;
    if (Math.hypot(u - SKERRY.u, (v - SKERRY.v) * 1.3) < SKERRY.r * 1.3) m = MAT.BAS;
    if (!wk && yn !== null && u > 186 && -fd < 2.6 && -fd > -1 && v > (yn + ys) / 2) m = MAT.SHING;      // the firth's south strand
    if (cr < 0.97 && rr > 1) m = MAT.PAVE;
    if (isle) m = isle === 1 && icore > 0.3 ? MAT.GRASS : MAT.SHING;
    { const r = Math.hypot((u - EALDWATCH.u) / 10, (v - EALDWATCH.v - 0.8) / 7.5) + (fbm(u / 2, v / 2 + 30, 2) - 0.5) * 0.35; if (!wk && r < 1) { m = r < 0.7 ? MAT.GRASS : MAT.TRAMP; tone[i] = 0.62; ealP[i] = 1; } }   // the fort's pale patch
    for (const [su, sv] of SPRINGS) { const r = Math.hypot((u - su) / 2.2, (v - sv) / 1.6) + (fbm(u, v + 70, 2) - 0.5) * 0.5; if (!wk && r < 1 && m !== MAT.ROCK) { m = MAT.GRASS; tone[i] = r < 0.5 ? 0.66 : 0.56; } }   // a wet flush of lush grass, not a field
    mat[i] = m;
  }
  const HAt = (x, wy) => { x = clamp(Math.round(x), 0, W - 1); wy = clamp(Math.round(wy), WY0, WY1 - 1); return Hf[I(x, wy)]; };
  // fields
  const fid = new Uint8Array(W * WR);
  for (const f of FIELDS) {
    const xs = f.p.map((p) => p[0] * S), ys = f.p.map((p) => p[1] * S), poly = f.p.map((p) => [p[0] * S, p[1] * S]);
    for (let wy = Math.floor(Math.min(...ys)); wy <= Math.max(...ys); wy++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(W - 1, Math.max(...xs)); x++) {
      if (wy < WY0 || wy >= WY1 || !inPoly(poly, x, wy)) continue;
      const i = I(x, wy); if (wat[i]) continue;
      mat[i] = f.k === "stubble" ? MAT.STUB : f.k === "plough" ? MAT.PLOU : f.k === "green" ? MAT.GREEN : MAT.PAST;
      const row = ((x * Math.cos(f.rows) + wy * Math.sin(f.rows)) % 4 + 4) % 4; tone[i] = (f.k === "plough" ? (row < 1.3 ? 0.25 : row < 2.6 ? 0.5 : 0.62) : f.k === "stubble" ? (row < 1 ? 0.36 : 0.55) : 0.45 + (row < 1 ? -0.1 : 0.04));
      Hf[i] = Math.min(Hf[i], 11); fid[i] = FIELDS.indexOf(f) + 1;
    }
  }
  // roads and lanes (paved road edged with a darker kerb; earth lanes)
  const paintRoad = (P, half, mm) => {
    for (let wy = Math.max(WY0, Math.floor(P.bb[1] * S)); wy < Math.min(WY1, P.bb[3] * S); wy++) for (let x = Math.max(0, Math.floor(P.bb[0] * S)); x < Math.min(W, P.bb[2] * S); x++) {
      const u = x / S, v = wy / S; const [d] = nearest(P, u, v); if (d > half + 0.25) continue;
      const i = I(x, wy); if (wat[i]) continue;
      if (mat[i] === mm && tone[i] > -1 && d > half) continue;              // never edge over a road already laid
      // the edge: a 1-px lit line on the north-west side, a 1-px shaded line on the south-east
      let tn = (hash((x >> 1) + ((wy >> 2) & 1), wy >> 1) - 0.5) * 0.16;
      if (d > half) tn = nearest(P, u - 0.3, v - 0.3)[0] < d ? -1 : -2;
      mat[i] = mm; tone[i] = tn;
    }
  };
  // each stop: a trampled clearing round the road, one tone of worn ground with a broken edge (never a disc or ring)
  for (const [su, sv] of Object.values(STOPS)) for (let wy = Math.round((sv - 7) * S); wy < (sv + 7) * S; wy++) for (let x = Math.max(0, Math.round((su - 7) * S)); x < Math.min(W, (su + 7) * S); x++) {
    const u = x / S, v = wy / S, i = I(x, wy); if (wy < WY0 || wy >= WY1 || wat[i]) continue;
    const r = Math.hypot((u - su) / 5.6, (v - sv) / 4.4) + (fbm(u / 1.6, v / 1.6 + 40, 2) - 0.5) * 0.7;
    if (r < 1 && mat[i] !== MAT.PAVE && mat[i] !== MAT.QUAY) { mat[i] = MAT.TRAMP; tone[i] = r < 0.6 ? 0.55 : 0.4; }
  }
  for (const P of ROAD) paintRoad(P, 1.5, MAT.ROAD);
  for (const P of LANES) paintRoad(P, 0.75, P === LANES[0] || P === LANES[1] || P === LANES[2] ? MAT.ROAD : MAT.LANE);
  // bridges (round 3, note 7): walk the road's own centre line out of the water both ways, then lift every pixel
  // of the road between the two abutments into a deck; nothing is placed by hand
  const ptAt = (P, sq) => { const L = P.L, p = P.pts; let k = 0; while (k < L.length - 2 && L[k + 1] < sq) k++; const t = clamp((sq - L[k]) / ((L[k + 1] - L[k]) || 1)); return [lerp(p[k][0], p[k + 1][0], t), lerp(p[k][1], p[k + 1][1], t)]; };
  const DECKS = []; REPORT.bridges = [];
  for (const br of BRIDGES) {
    const P = br.P, [, sc] = nearest(P, br.u, br.v), w = br.half + 0.25;
    const wetAt = (sq) => { const a = ptAt(P, sq), b = ptAt(P, sq + 0.05), tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
      for (let o = -w; o <= w; o += 0.25) { const x = Math.round((a[0] - ty / tl * o) * S), wy = Math.round((a[1] + tx / tl * o) * S); if (wat[I(clamp(x, 0, W - 1), wy)]) return true; } return false; };
    let sA = sc, sB = sc; while (sA > sc - 20 && wetAt(sA - 0.1)) sA -= 0.1; while (sB < sc + 20 && wetAt(sB + 0.1)) sB += 0.1;
    const m = br.culvert ? 0.6 : 1.6, eA = sA - m, eB = sB + m, pa = ptAt(P, eA), pb = ptAt(P, eB);
    const HA = HAt(pa[0] * S, pa[1] * S), HB = HAt(pb[0] * S, pb[1] * S);
    const dk = { br, sA, sB, eA, eB, cols: new Map() };
    const x0 = Math.floor(Math.min(pa[0], pb[0]) * S - 12), x1 = Math.ceil(Math.max(pa[0], pb[0]) * S + 12), y0 = Math.floor(Math.min(pa[1], pb[1]) * S - 12), y1 = Math.ceil(Math.max(pa[1], pb[1]) * S + 12);
    for (let wy = y0; wy <= y1; wy++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
      const [d, sq] = nearest(P, x / S, wy / S); if (d > w || sq < eA || sq > eB) continue;
      const i = I(x, wy), f = (sq - eA) / (eB - eA), wet = wat[i];
      const end = Math.min(sstep(0, 0.35, (sq - eA)), sstep(0, 0.35, (eB - sq)));
      Hf[i] = lerp(HA, HB, f) + br.hump * Math.sin(Math.PI * f) + (d > br.half ? 1.5 * end : 0);
      wat[i] = 0; rcl[i] = 0;
      if (d > br.half) { mat[i] = MAT.QUAY; tone[i] = 0.5; }
      else { mat[i] = MAT.ROAD; tone[i] = ((x + (wy >> 2)) % 5 === 0 || wy % 4 === 0 ? -0.08 : 0) + (hash(x >> 1, wy >> 1) - 0.5) * 0.12; }
      // the south face: the deck's nearest row in each column, kept with whether water lies under it
      const c = dk.cols.get(x); if (!c || wy > c.wy) dk.cols.set(x, { wy, H: Hf[i], f, fw: (sq - sA) / ((sB - sA) || 1), wet: wet || wat[I(x, Math.min(WY1 - 1, wy + 2))] ? 1 : 0 });
    }
    DECKS.push(dk);
    const ta = ptAt(P, sA), tb = ptAt(P, sB), hd = Math.atan2(tb[1] - ta[1], tb[0] - ta[0]) * 180 / Math.PI;
    REPORT.bridges.push({ at: [+br.u.toFixed(1), +br.v.toFixed(1)], span: +(sB - sA).toFixed(1), heading: +hd.toFixed(1), HA: +HA.toFixed(1), HB: +HB.toFixed(1) });
  }
  // every place a road or lane still runs into water (it should be none: each crossing above is a bridge)
  REPORT.wetRoads = [];
  [...ROAD, ...LANES].forEach((P, k) => { for (let sq = 0; sq < P.L[P.L.length - 1]; sq += 0.25) { const [u, v] = ptAt(P, sq), wy = Math.round(v * S), x = Math.round(u * S); if (x >= 0 && x < W && wy >= WY0 && wy < WY1 && wat[I(x, wy)]) { REPORT.wetRoads.push([k, +u.toFixed(1), +v.toFixed(1)]); sq += 3; } } });
  // round 3, rule 1: no slivers. Each field's pieces left after the roads, lanes and water cut it are
  // flood-filled; a piece under ~56 x 40 art px (or thinner than 28 px either way) goes back to verge grass
  {
    const isF = (i) => fid[i] && (mat[i] === MAT.STUB || mat[i] === MAT.PLOU || mat[i] === MAT.GREEN || mat[i] === MAT.PAST);
    const seen = new Uint8Array(W * WR), kept = [], dropped = [];
    for (let wy = WY0; wy < WY1; wy++) for (let x = 0; x < W; x++) {
      const i0 = I(x, wy); if (seen[i0] || !isF(i0)) continue;
      const id = fid[i0], st = [[x, wy]], px = []; seen[i0] = 1; let x0 = x, x1 = x, y0 = wy, y1 = wy;
      while (st.length) { const [cx, cy] = st.pop(); px.push(I(cx, cy)); x0 = Math.min(x0, cx); x1 = Math.max(x1, cx); y0 = Math.min(y0, cy); y1 = Math.max(y1, cy);
        for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) { if (nx < 0 || nx >= W || ny < WY0 || ny >= WY1) continue; const j = I(nx, ny); if (!seen[j] && isF(j) && fid[j] === id) { seen[j] = 1; st.push([nx, ny]); } } }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      if (px.length < 1600 || bw < 28 || bh < 28) { for (const j of px) { mat[j] = MAT.GRASS; tone[j] = 0.5; } dropped.push(`f${id} ${bw}x${bh} ${px.length}px`); }
      else kept.push(`f${id} ${bw}x${bh}`);
    }
    REPORT.fields = { kept, dropped };
  }
  // quays: the island and Blackcliff's head get stone embankments
  for (let wy = 0; wy < 640; wy++) for (let x = 0; x < W; x++) {
    const i = I(x, wy); if (wat[i]) continue;
    const u = x / S, v = wy / S;
    const xw = xAtY(WARM.pts, v), xe = xAtY(EARM.pts, v);
    const isl = v > 84 && v < 160 && xw !== null && xe !== null && u > xw && u < xe;   // the island's banks are the city's quays; the outer banks stay grass
    const head = u > 176 && u < 186 && v > 60 && v < 70;
    let near = 99; for (let k = 1; k <= 5 && near > k; k++) for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [0, -k]]) { const xx = x + dx, yy = wy + dy; if (xx >= 0 && xx < W && wat[I(xx, yy)] === 1) near = Math.min(near, k); }
    if ((isl || head) && near <= 3 && !(mat[i] === MAT.SHING)) { mat[i] = MAT.QUAY; Hf[i] = Math.max(Hf[i], 6); }
    else if (near <= 2 && v < 190 && (mat[i] === MAT.GRASS || mat[i] === MAT.MOOR || mat[i] === MAT.BRACK || mat[i] === MAT.PAST)) { mat[i] = MAT.BANK; }
  }

  // --- objects
  const objs = [];
  const stopClear = (u, v, r = 7.5) => Object.values(STOPS).some(([a, b]) => Math.hypot(u - a, v - b) < r);
  const roadNear = (u, v, r) => ROAD.some((P) => nearest(P, u, v)[0] < r) || LANES.some((P) => nearest(P, u, v)[0] < r - 0.6);
  const landAt = (u, v) => { const x = Math.round(u * S), wy = Math.round(v * S); if (x < 0 || x >= W || wy < WY0 || wy >= WY1) return false; return !wat[I(x, wy)]; };
  const waterNear = (u, v, r) => { for (let a = 0; a < 6.28; a += 0.8) if (!landAt(u + Math.cos(a) * r, v + Math.sin(a) * r)) return true; return !landAt(u, v); };
  const inCity = (u, v, k = 1) => Math.hypot((u - CITY.u) / CITY.rx, (v - CITY.v) / CITY.ry) < k;
  let GRP = 0, grp = 0;                        // round 3: a cottage and its yard / wing move together
  const add = (sp, u, v, o = {}) => objs.push({ sp, X: u * S, Y: v * S, g: grp, ...o });
  const place = (kind, u, v, s = rnd()) => add(treeSprite(kind, s, (u * 131 + v * 71) | 0), u, v);
  const fieldAt = (u, v) => FIELDS.some((f) => inPoly(f.p, u, v)) || TOWNS.some((T) => Math.hypot((u - T.u) / (T.rx + 1.5), (v - T.v) / (T.ry + 1.5)) < 1) || FALLS.some((F) => F.some(([a, b]) => Math.hypot(u - a, v - b) < 2.4));
  // woods: by density fields
  RNG = 12345;
  const woods = [
    { u: 74, v: 26, rx: 20, ry: 10, kinds: ["larch", "larch", "larch2", "pine"], n: 120, hmax: 40 },           // gold larch at the gorge's foot
    { u: 8, v: 79, rx: 14, ry: 18, kinds: ["larch", "larch2", "beech", "pine"], n: 80 },             // west edge (round 2: clear of Ealdwatch)
    { u: 6, v: 140, rx: 10, ry: 18, kinds: ["beech", "beech", "oak"], n: 40 },
    { u: 160, v: 160, rx: 16, ry: 12, kinds: ["beech", "beech", "oak", "larch"], n: 60 },             // a russet beech hanger
    { u: 196, v: 34, rx: 44, ry: 14, kinds: ["pine", "pine", "pine", "larch2"], n: 120, hmax: 70 },            // pines on Blackcliff's top
    { u: 220, v: 118, rx: 38, ry: 6.5, kinds: ["pine", "pine", "pine", "larch"], n: 70 },                       // pines on the crag line
    { u: 245, v: 140, rx: 10, ry: 22, kinds: ["beech", "oak", "pine"], n: 40 },
    { u: 128, v: 54, rx: 6, ry: 4, kinds: ["oak", "beech"], n: 0 },
    { u: 66, v: 74, rx: 6, ry: 5, kinds: ["larch", "beech"], n: 0 },
    { u: 160, v: 128, rx: 0.1, ry: 0.1, kinds: ["oak"], n: 0 },
    { u: 82, v: 160, rx: 9, ry: 4, kinds: ["beech", "oak"], n: 0 },
    { u: 132, v: 34, rx: 12, ry: 7, kinds: ["larch", "pine"], n: 30, hmax: 45 },
    { u: 26, v: 30, rx: 24, ry: 8, kinds: ["pine", "larch2", "larch"], n: 0, hmax: 50 },
    { u: 122, v: 128, rx: 0, ry: 0, kinds: ["beech"], n: 0 },
    { u: 168, v: 40, rx: 9, ry: 6, kinds: ["larch", "beech", "larch2"], n: 0 },
    { u: 232, v: 112, rx: 12, ry: 8, kinds: ["beech", "beech", "oak"], n: 0 },
    { u: 30, v: 165, rx: 14, ry: 8, kinds: ["oak", "beech", "beech"], n: 0 },
  ];
  for (const wd of woods) {
    const step = wd.step || 1.55;
    for (let v = wd.v - wd.ry; v <= wd.v + wd.ry; v += step * 0.8) for (let u = wd.u - wd.rx; u <= wd.u + wd.rx; u += step) {
      const uu = u + (rnd() - 0.5) * step * 0.9, vv = v + (rnd() - 0.5) * step * 0.7;
      const r = Math.hypot((uu - wd.u) / wd.rx, (vv - wd.v) / wd.ry) + (fbm(uu / 6, vv / 6, 2) - 0.5) * 0.7;
      if (r > 1 || (r > 0.8 && rnd() < 0.5)) continue;
      if (uu < -2 || uu > 242 || !landAt(uu, vv) || waterNear(uu, vv, 1.8) || stopClear(uu, vv) || roadNear(uu, vv, 2.4) || fieldAt(uu, vv) || inCity(uu, vv, 1.25)) continue;
      if (HAt(uu * S, vv * S) > (wd.hmax || 150)) continue;
      if (HAt(uu * S, (vv + 2.6) * S) < HAt(uu * S, vv * S) - 20) continue;     // keep off a cliff's lip
      const kind = wd.kinds[Math.min(wd.kinds.length - 1, (fbm(uu / 5 + 3, vv / 5, 2) * wd.kinds.length * 1.1 + rnd() * 0.9) | 0)];
      place(kind, uu, vv, 0.3 + rnd() * 0.7);
    }
  }
  // lone trees and the river's alders
  for (let k = 0; k < 320; k++) {
    const u = rnd() * 244 - 2, v = rnd() * 175 - 5;
    if (!landAt(u, v) || stopClear(u, v) || roadNear(u, v, 2.4) || fieldAt(u, v) || inCity(u, v, 1.3) || HAt(u * S, v * S) > 60) continue;
    const nearW = waterNear(u, v, 3.5);
    if (!nearW && rnd() < 0.45) continue;
    if (nearW && waterNear(u, v, 1.6)) continue;
    place(nearW ? "oak" : ["beech", "larch", "oak", "thorn"][(rnd() * 4) | 0], u, v);
  }
  // bare thorn hedges round every field
  for (const f of FIELDS) for (let e = 0; e < 4; e++) {
    const a = f.p[e], b = f.p[(e + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let t = 0; t < L; t += 1.15 + rnd() * 0.5) {
      const u = lerp(a[0], b[0], t / L), v = lerp(a[1], b[1], t / L);
      if (!landAt(u, v) || roadNear(u, v, 1.9) || stopClear(u, v, 6.5) || rnd() < 0.08) continue;
      place(rnd() < 0.06 ? "oak" : "thorn", u, v, rnd() * 0.6);
    }
  }

  // Kingshold: the town wall, its towers, the houses, the cathedral, the citadel on its rock
  const WN = 40, wallPts = [];
  for (let k = 0; k < WN; k++) { const a = (k / WN) * 6.283; wallPts.push([CITY.u + Math.cos(a) * CITY.rx, CITY.v + Math.sin(a) * CITY.ry]); }
  const gates = { south: Math.round(WN * 0.25), west: Math.round(WN * 0.5 - 4), east: 2 };
  for (let k = 0; k < WN; k++) {
    const [u0, v0] = wallPts[k], [u1, v1] = wallPts[(k + 1) % WN];
    const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
    if (Math.hypot(um - ROCK.u, (vm - ROCK.v) * 1.15) < ROCK.r * 0.95) continue;      // the rock is its own wall
    if (k === gates.south - 1 || k === gates.south) continue;
    const len = Math.max(3, Math.round(Math.hypot(u1 - u0, v1 - v0) * S));
    const nx = Math.cos(((k + 0.5) / WN) * 6.283), ny = Math.sin(((k + 0.5) / WN) * 6.283);
    // pieces are drawn horizontally: sample along the segment in 3-px steps
    const steps = Math.max(1, Math.round(len / 3));
    for (let j = 0; j < steps; j++) { const t = (j + 0.5) / steps; add(wallPiece(3, 9, nx, ny), lerp(u0, u1, t) - 0.375, lerp(v0, v1, t), { wall: 1 }); }
  }
  for (let k = 0; k < WN; k += 4) {
    const [u, v] = wallPts[k]; if (Math.hypot(u - ROCK.u, (v - ROCK.v) * 1.15) < ROCK.r * 1.05) continue;
    const big = k === gates.east || k === gates.west;
    add(tower(big ? 5 : 4, big ? 16 : 13, ROOF_SLATE, { win: true, cone: big ? 10 : 8 }), u, v);
  }
  // the south gatehouse: two drum towers and an arch
  add(tower(5, 17, ROOF_SLATE, { win: true, cone: 10 }), CITY.u - 4, CITY.v + CITY.ry + 0.2);
  add(tower(5, 17, ROOF_SLATE, { win: true, cone: 10 }), CITY.u + 4, CITY.v + CITY.ry + 0.2);
  // houses: jittered rows, leaving the high street (south gate to the rock) and the cross street open
  RNG = 777;
  const houses = [];
  for (let v = CITY.v - CITY.ry + 3; v < CITY.v + CITY.ry - 1; v += 2.6) for (let u = CITY.u - CITY.rx + 2; u < CITY.u + CITY.rx - 1; u += 2.5 + rnd() * 0.8) {
    if (!inCity(u, v, 0.93)) continue;
    if (Math.hypot(u - ROCK.u, (v - ROCK.v) * 1.15) < ROCK.r * 1.2) continue;
    if (Math.abs(u - CITY.u) < 2.2 && v > ROCK.v) continue;               // the high street
    if (Math.abs(v - 128) < 1.4) continue;                                   // the cross street
    if (Math.hypot(u - 101, v - 128) < 4.2) continue;                        // the market square
    if (u > 112 && u < 124 && v > 112 && v < 122) continue;                  // the cathedral close
    if (rnd() < 0.04) continue;
    const gable = rnd() < 0.3, w = gable ? 8 + ((rnd() * 2) | 0) : 9 + ((rnd() * 4) | 0), d = gable ? 6 : 4 + ((rnd() * 2) | 0), wh = 4 + ((rnd() * 2) | 0);
    const roof = rnd() < 0.7 ? ROOF_TILE : ROOF_SLATE;
    const sp = house(w, d, wh, roof, rnd() < 0.55 ? WALL_LIME : rnd() < 0.5 ? WALL_TIMBER : WALL_STONE, { chimney: rnd() < 0.3, ol: 0.38, gable });
    houses.push(sp); add(sp, u + (rnd() - 0.5) * 0.8, v + (rnd() - 0.5) * 0.6, { town: 1 });
  }
  // the cathedral: a long slate nave and a west tower
  add(house(36, 9, 12, ROOF_SLATE, WALL_STONE, { rise: 5, door: false }), 114, 120, { big: 1 });
  add(tower(4, 26, ROOF_SLATE, { cone: 16, win: true }), 112.5, 121.5, { spire: 1 });
  // the citadel: a ring wall on the rock's lip, the keep, corner towers, banners
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * 6.283, u = ROCK.u + Math.cos(a) * ROCK.r * 0.72, v = ROCK.v + Math.sin(a) * ROCK.r * 0.62;
    add(wallPiece(5, 7, Math.cos(a), Math.sin(a)), u - 0.6, v, { wall: 1 });
  }
  add(house(26, 8, 10, ROOF_SLATE, WALL_STONE, { rise: 4, door: false }), ROCK.u + 1, ROCK.v - 3.5, { big: 1 });   // the great hall behind
  { const kp = keep(); kp.chim = kp.top ? [kp.top[0] - 6, kp.top[1] + 6] : [kp.w >> 1, 6]; kp.smoke = 1; add(kp, ROCK.u - 2.5, ROCK.v + 2.8, { keep: 1 }); }
  add(tower(5, 46, ROOF_SLATE, { cone: 13, win: true }), ROCK.u - 0.5, ROCK.v + 1.2, { spire: 1 });              // the donjon above it all
  for (const [du, dv] of [[-7, -3], [3.5, -3], [-7, 3.2], [3.5, 3.2]]) add(tower(3, 34, ROOF_SLATE, { cone: 9, win: true }), ROCK.u - 2.5 + du + 1.8, ROCK.v + dv + 0.2, { ctower: 1 });
  // suburbs at the bridge feet, Blackcliff, Undercliff, the farms
  RNG = 4242;
  const GUARD_FROM = objs.length;               // round 3: everything from here on is held off the roads (Kingshold above is not touched)
  // a cottage at the town's edge: 10x7, 14x7 or an L, a third gable-on, each with a lean-to or a hedged yard
  let CK = 0;
  const hedge = (wpx, hpx) => { const sp = new Sp(wpx + 2, hpx + 2, 1, hpx); for (let x = 0; x < wpx; x++) for (const y of [0, hpx - 1]) if ((x * 7 + y) % 9) sp.set(x + 1, y, grade(RAMP[MAT.GRASS][y ? 0 : 1], 0.4)); for (let y = 0; y < hpx; y++) for (const x of [0, wpx - 1]) sp.set(x + 1, y, grade(RAMP[MAT.GRASS][0], 0.4)); sp.fd = hpx; sp.yard = 1; return sp; };
  const cottage = (u, v, roof, wall, ch) => {
    grp = ++GRP;
    const k = CK++ % 6, gable = k === 1 || k === 4, L = k === 3, w = gable ? 9 : k % 2 ? 14 : 10;
    add(house(w, 7, 5, roof, wall, { chimney: ch, ol: 0.45, gable, lean: !gable && k % 2 === 0 ? 4 : 0 }), u, v, { hamlet: 1 });
    if (L) add(house(7, 7, 5, roof, wall, { ol: 0.45, gable: true, door: false }), u - w / (2 * S) + 0.6, v + 1.6, { hamlet: 1 });
    else if (gable || k % 2) add(hedge(9, 6), u - w / (2 * S) - 1.6, v + 0.4);
    grp = 0;
  };
  const hamlet = (list) => { for (const [u, v, w, d, wh, roof, wall, ch] of list) cottage(u, v, roof, wall, ch); };
  hamlet([
    [203, 140.5, 9, 4, 5, ROOF_THATCH, WALL_LIME, 1], [209, 143, 10, 5, 5, ROOF_SLATE, WALL_STONE, 1], [204, 146, 7, 4, 4, ROOF_THATCH, WALL_TIMBER, 0],
    [7, 104, 11, 5, 5, ROOF_THATCH, WALL_LIME, 1], [3, 108, 14, 6, 7, ROOF_TILE, WALL_TIMBER, 0],
    [44, 142, 8, 4, 4, ROOF_TILE, WALL_LIME, 1], [36, 137, 7, 4, 4, ROOF_THATCH, WALL_TIMBER, 1],
    [152, 147, 9, 4, 5, ROOF_TILE, WALL_LIME, 1], [156, 151, 8, 4, 4, ROOF_TILE, WALL_TIMBER, 0],
    [235, 85, 9, 5, 5, ROOF_THATCH, WALL_LIME, 1], [240, 88, 11, 5, 6, ROOF_TILE, WALL_TIMBER, 0],
  ]);
  RNG = 99;
  for (const [u, v] of [[72, 100], [76, 95], [130, 100], [126, 95], [65, 112], [137, 112], [118, 147], [84, 148], [90, 150]]) {
    if (stopClear(u, v, 7)) continue;
    cottage(u, v, rnd() < 0.5 ? ROOF_TILE : ROOF_THATCH, rnd() < 0.5 ? WALL_TIMBER : WALL_LIME, rnd() < 0.5);
  }
  for (let k = 0; k < 26; k++) { const u = 76 + (k % 6) * 2.2 + (rnd() - 0.5) * 0.6, v = 141 + ((k / 6) | 0) * 2.4 + (rnd() - 0.5) * 0.5; if (!inCity(u, v, 1.04) && landAt(u, v) && !waterNear(u, v, 1.5) && !stopClear(u, v, 6.5)) place("oak", u, v, 0.05); }
  // farmsteads in the open country: a house, a barn, a rick, a thorn-hedged paddock
  for (const [u, v] of [[124, 72], [70, 68.5], [226, 102]]) {
    grp = ++GRP;
    add(house(14, 7, 5, ROOF_THATCH, WALL_LIME, { chimney: true, ol: 0.45 }), u, v, { hamlet: 1 });
    add(house(22, 9, 8, ROOF_TILE, WALL_TIMBER, { ol: 0.45, door: false, rise: 4 }), u + 5.6, v - 2.6, { hamlet: 1 });   // the barn, a landmark
    add(trough(), u + 2.6, v + 1.2);
    const rick = new Sp(7, 7, 3, 6); blob(rick, 3.5, 3.5, 2.6, 2.4, ROOF_THATCH, { seed: u, rag: 0.2, tex: 0.1 }); rick.outline(0.5); add(rick, u - 3, v - 1.5);
    for (let a = 0; a < 40; a++) { const e = (a / 10) | 0, t = (a % 10) / 10, cs = [[-7, -4], [9, -4], [9, 6], [-7, 6]], p0 = cs[e], p1 = cs[(e + 1) % 4], uu = u + lerp(p0[0], p1[0], t), vv = v + lerp(p0[1], p1[1], t) + (e === 1 || e === 3 ? 0 : (rnd() - 0.5) * 0.4); if (landAt(uu, vv) && !roadNear(uu, vv, 1.8) && !stopClear(uu, vv, 6.5) && !waterNear(uu, vv, 1.2)) place(rnd() < 0.1 ? "oak" : "thorn", uu, vv, rnd() * 0.6); }
    grp = 0;
  }
  // Blackcliff: a harbour town packed under its black cliff at the firth's head, a pier, a harbour light
  RNG = 31337;
  { let row = 0; for (let v = 60.5; v < 82; v += 3.6, row++) { let col = 0; for (let u = 161 + (row % 2) * 1.3; u < 186; col++) {
    const vv = v + (row % 2 ? 0.6 : 0) + (col % 2) * 0.5, gw = col % 3 === 2 ? 2.2 : 0;    // staggered rows, a lane every third house
    const uu = u; u += 3.4 + gw + rnd() * 0.5;
    if (!landAt(uu, vv) || waterNear(uu, vv, 1.4) || stopClear(uu, vv, 7) || roadNear(uu, vv, 1.8) || HAt(uu * S, vv * S) > 20 || rnd() < 0.1) continue;
    cottage(uu, vv, rnd() < 0.6 ? ROOF_SLATE : ROOF_TILE, rnd() < 0.7 ? WALL_LIME : WALL_TIMBER, rnd() < 0.45);
  } } }
  { const ss = house(24, 8, 8, ROOF_SLATE, WALL_STONE, { ol: 0.5, door: false, chimney: true, rise: 4 }); ss.smoke = 1; add(ss, 172, 61, { hamlet: 1 }); }      // the salt store (its pans smoke)
  { const lt = tower(3, 18, ROOF_SLATE, { flat: true, win: true }); add(lt, 186.5, 57.4, { harbour: 1 }); }
  add(well(), 166.5, 71.6); add(trough(), 168.6, 72.2);

  // ---- round 2: two small towns and a ruin. A town wall ring: pieces along an ellipse between two angles
  // (degrees, 0 = east, 90 = south), a gate gap where `gate` says; returns the points for the towers
  const ringWall = (T, a0, a1, wh, gateAt = null, gap = 14) => {
    const pts = [];
    for (let a = a0; a <= a1; a += 2.2) {
      const r = (a * Math.PI) / 180, u = T.u + Math.cos(r) * T.rx, v = T.v + Math.sin(r) * T.ry;
      pts.push([u, v, a]);
      if (gateAt !== null && Math.abs(a - gateAt) < gap / 2) continue;
      add(wallPiece(3, wh, Math.cos(r), Math.sin(r)), u - 0.375, v, { wall: 1 });
    }
    return pts;
  };
  const at = (T, a, k = 1) => { const r = (a * Math.PI) / 180; return [T.u + Math.cos(r) * T.rx * k, T.v + Math.sin(r) * T.ry * k]; };
  // ALDBRIDGE, the bridge town: the road from the North Bridge is its high street; walled on the north and east
  // (toward the range), open to its gardens on the south; a church, a green with the market cross and the well,
  // a gate where the road leaves east, a few houses over the bridge on the west bank
  RNG = 2024;
  ringWall(ALDBRIDGE, -150, 62, 7, 28, 16);
  for (const a of [-150, -95, -40, 62]) { const [u, v] = at(ALDBRIDGE, a); add(tower(3, 11, ROOF_SLATE, { win: true, cone: 7 }), u, v); }
  for (const da of [-9, 9]) { const [u, v] = at(ALDBRIDGE, 28 + da); add(tower(4, 13, ROOF_SLATE, { win: true, cone: 8 }), u, v); }   // the east gate
  add(house(20, 7, 7, ROOF_SLATE, WALL_STONE, { rise: 4, door: false }), 113.6, 39.6, { big: 1 });                      // the church: nave
  add(tower(3, 17, ROOF_SLATE, { cone: 10, win: true }), 113.2, 40.0, { spire: 1 });                                 // and its west tower
  for (const [u, v, rf, wl, ch] of [
    // round 3: the high street's houses stand back from the road on both sides: a north row whose feet are
    // 2.4 units north of the road's line, a south row far enough south that its roofs (~19 px tall) clear it
    [106.6, 36.8, ROOF_TILE, WALL_LIME, 1], [109.8, 36.2, ROOF_THATCH, WALL_TIMBER, 0], [106, 35.4, ROOF_TILE, WALL_TIMBER, 0], [109.4, 35, ROOF_SLATE, WALL_LIME, 1], [113.2, 35.2, ROOF_TILE, WALL_LIME, 0],
    [106.6, 47.9, ROOF_TILE, WALL_TIMBER, 1], [110.4, 49.4, ROOF_SLATE, WALL_LIME, 0],
    [116.4, 51.4, ROOF_TILE, WALL_LIME, 1], [113.2, 52.4, ROOF_THATCH, WALL_TIMBER, 0],
    [105.8, 52.2, ROOF_THATCH, WALL_LIME, 0], [109.4, 52.6, ROOF_TILE, WALL_TIMBER, 1],
    [88.6, 45.6, ROOF_THATCH, WALL_LIME, 1], [92, 46.4, ROOF_TILE, WALL_TIMBER, 0], [89.8, 49.6, ROOF_THATCH, WALL_TIMBER, 0],
  ]) cottage(u, v, rf, wl, ch);
  add(mcross(), 114.6, 46.4); add(well(), 112.8, 47.6); add(trough(), 116.2, 47.9);

  // THORNHILL, the hill town: a small oval ring on its knoll by the east fields, its gate facing the road, a
  // tower-house hall at the top, a chapel, a green with the well inside the gate, a few houses outside the gate
  RNG = 77;
  ringWall(THORNHILL, -230, 0, 6, -180, 26);   // a half-wall: open to its gardens on the south-east
  for (const a of [-230, -120, -60, 0]) { const [u, v] = at(THORNHILL, a); add(tower(3, 10, ROOF_TILE, { win: true, cone: 6 }), u, v); }
  for (const da of [-11, 11]) { const [u, v] = at(THORNHILL, -180 + da); add(tower(4, 12, ROOF_TILE, { win: true, cone: 7 }), u, v); }
  add(house(16, 8, 7, ROOF_TILE, WALL_STONE, { rise: 4, chimney: true }), 190.6, 92.4, { big: 1 });                 // the hall
  { const th = tower(4, 20, ROOF_SLATE, { flat: true, win: true }); add(th, 194.8, 92.8, { ctower: 1 }); }          // its tower-house
  add(house(13, 6, 6, ROOF_SLATE, WALL_STONE, { rise: 3, door: false }), 191.2, 100.8, { big: 1 });                // the chapel
  for (const [u, v, rf, wl, ch] of [
    [184.8, 94.4, ROOF_TILE, WALL_LIME, 1], [187.4, 95.2, ROOF_THATCH, WALL_TIMBER, 0], [195.4, 96.6, ROOF_TILE, WALL_TIMBER, 1],
    [186.8, 100.4, ROOF_TILE, WALL_LIME, 0], [194.6, 100.2, ROOF_THATCH, WALL_LIME, 0], [189.2, 98.4, ROOF_TILE, WALL_TIMBER, 1],
    [178.6, 95.4, ROOF_THATCH, WALL_LIME, 1], [179.4, 100.4, ROOF_THATCH, WALL_TIMBER, 0],
  ]) cottage(u, v, rf, wl, ch);
  add(well(), 185.3, 97.6); add(trough(), 183.6, 98.4);

  // EALDWATCH, a border fort gone to ruin at the west edge: its curtain broken into stepped stumps with two
  // breaches, a roofless drum tower with the ground showing through its windows, the gatehouse a single stump,
  // fallen blocks in the grass, a thorn grown up inside the ring, crows over it
  RNG = 6060;
  for (let a = -180; a <= 180; a += 2.4) {
    const r = (a * Math.PI) / 180, u = EALDWATCH.u + Math.cos(r) * EALDWATCH.rx, v = EALDWATCH.v + Math.sin(r) * EALDWATCH.ry;
    const breachA = Math.abs(a - 35), breachB = Math.abs(a + 120);          // two breaches; the wall steps down into each
    const k = Math.min(breachA / 26, breachB / 18, 1);
    if (k < 0.25) { if (rnd() < 0.5) add(stone(2 + ((rnd() * 2) | 0), 2, a | 0), u + (rnd() - 0.5) * 1.5, v + (rnd() - 0.2) * 1.2); continue; }
    const hgt = Math.round(3 + 8 * k * k), hs = [hgt, hgt - (k < 0.8 ? 1 : 0), Math.max(1, hgt - (k < 0.8 ? 2 : 0))];
    add(ruinWall(rnd() < 0.5 ? hs : hs.reverse(), Math.cos(r), Math.sin(r), a | 0), u - 0.375, v, { wall: 1, ruin: 1 });
  }
  { const [u, v] = at(EALDWATCH, -60); add(ruinTower(7, 32, 3), u, v, { ruin: 1 }); }
  { const [u, v] = at(EALDWATCH, 130); add(ruinTower(5, 16, 8), u, v, { ruin: 1 }); }
  { const [u, v] = at(EALDWATCH, 200); add(ruinTower(3, 9, 12), u, v, { ruin: 1 }); }                                      // the gate stump
  for (let k = 0; k < 9; k++) add(stone(2 + ((rnd() * 2) | 0), 1 + ((rnd() * 2) | 0), k), EALDWATCH.u - 4 + rnd() * 8, EALDWATCH.v + 2 + rnd() * 3.5);
  place("thorn", EALDWATCH.u + 1.2, EALDWATCH.v + 0.6, 0.9); place("beech", EALDWATCH.u - 1.6, EALDWATCH.v - 0.6, 0.15);

  // wells: a well-head in every village, troughs by the farms
  for (const [u, v] of [[101.6, 131.8], [206.8, 143.6], [5.6, 106.8], [40.2, 140.6], [154.4, 149.4], [237.6, 87.4]]) add(well(), u, v);
  // the ford: stepping stones along both lips where the road wades the moor beck

  // each spring: a mossy stone over the source
  for (const [u, v] of SPRINGS) add(stone(3, 2, u | 0), u - 0.3, v - 0.4);
  { // the pier: a stone mole out from the head, its face to the water
    const L = 38, pier = new Sp(L + 2, 10, 1, 8);
    for (let x = 0; x < L; x++) { for (let y = 2; y < 5; y++) { const t = 0.5 + 0.3 * lightOf(0, 0, 1) + (hash(x, y) - 0.5) * 0.12 + ((x % 4) === 0 ? -0.08 : 0); pier.set(x + 1, y, grade(pick(WALL_STONE, t, x, y), t)); }
      for (let y = 5; y < 8; y++) { const t = 0.3 + 0.5 * lightOf(0, 1, 0.1) + ((x + y) % 3 === 0 ? -0.1 : 0); pier.set(x + 1, y, grade(pick(WALL_STONE, t, x, y), t)); } }
    for (let x = 0; x < L; x += 7) pier.set(x + 2, 1, grade(hex("#3a2a20"), 0.4));
    pier.outline(0.55); add(pier, 182.2, 68.6, { pier: 1 });
  }
  // the beacon on Warden Moor: a stone stump, an iron basket, the fire
  const bea = new Sp(11, 24, 5, 22);
  for (let y = 8; y < 23; y++) for (let x = 1; x < 10; x++) { const nx = (x - 5) / 4.5, t = 0.3 + 0.55 * lightOf(nx, 0.6, 0.2) + (hash(x, y) - 0.5) * 0.15; if (Math.abs(nx) <= 1 - (16 - y) * 0.02) bea.set(x, y, grade(pick(WALL_STONE, t, x, y), t)); }
  for (let x = 1; x < 10; x++) { bea.set(x, 7, grade(hex("#2a2424"), 0.3)); if (x % 2) bea.set(x, 6, grade(hex("#3a3030"), 0.3)); }
  bea.outline(0.6); add(bea, 38, 43, { beacon: 1 });
  // a wayside cross at the crossroads and milestones are left to the game's flags

  // ships at Blackcliff's quay (moored; one sails in the loop)
  const shipSprite = (len, sail) => {
    const sp = new Sp(len + 4, 22, 2, 18);
    for (let x = 0; x < len; x++) { const yb = 17 - Math.round(Math.sin((x / (len - 1)) * Math.PI) * 2.2); for (let y = 13; y <= yb; y++) { const t = 0.25 + 0.4 * (y === 13 ? 1 : 0.3) + (x === 0 || x === len - 1 ? -0.1 : 0); sp.set(x + 2, y, grade(pick(WALL_TIMBER, t, x, y), t)); } }
    for (let y = 2; y < 13; y++) sp.set(2 + (len >> 1), y, grade(WALL_TIMBER[1], 0.3));
    if (sail) for (let y = 3; y < 11; y++) for (let x = -3; x <= 3; x++) { const t = 0.5 + 0.35 * lightOf(0, 1, 0.3) + (x === 3 ? -0.15 : 0); sp.set(2 + (len >> 1) + x, y, grade(pick(["#6a5a48", "#a08e74", "#c8b898", "#e0d2b2", "#f0e6cc"].map(hex), t, x, y), t)); }
    sp.outline(0.6); return sp;
  };
  const SHIP_MOORED = [shipSprite(20, false), shipSprite(16, false)];
  const SHIP_SAIL = shipSprite(13, true);

  place("oak", 52.7, 112.0, 0.15); place("thorn", 52.3, 114.6, 0.4);    // round 3, note 9: the eyot's tree and bush
  // ---- round 3, rule 5: no building, yard fence, well or trough on a road or a lane. Each one's ground
  // footprint (its width x its depth behind its foot) is tested against the painted road mask; one that
  // touches is walked straight away from the road, 1 px at a time, with its yard / wing / farm, until clear
  {
    const isRd = (x, wy) => { if (x < 0 || x >= W || wy < WY0 || wy >= WY1) return false; const m = mat[I(x, wy)]; return m === MAT.ROAD || m === MAT.LANE; };
    const isWet = (x, wy) => x >= 0 && x < W && wy >= WY0 && wy < WY1 && wat[I(x, wy)] > 0;
    const foot = (o) => { const sp = o.sp, x0 = Math.round(o.X - sp.ax), fd = sp.fd ?? 2, y1 = Math.round(o.Y) + 1; return [x0, x0 + sp.w - 1, y1 - fd - 2, y1]; };
    // the road test uses the whole drawn picture (walls and roof rise up the screen over what lies behind),
    // so a house south of a road never covers it; water and neighbours use the ground footprint
    const pic = (o) => { const sp = o.sp, x0 = Math.round(o.X - sp.ax), y1 = Math.round(o.Y) + 1; return [x0, x0 + sp.w - 1, y1 - sp.ay - 1, y1]; };
    const hitsR = (o, dx, dy) => { const [a, b, c, d] = pic(o); let n = 0; for (let y = c + dy; y <= d + dy; y++) for (let x = a + dx; x <= b + dx; x++) if (isRd(x, y)) n++; return n; };
    const hits = (o, dx, dy, f) => { if (f === isRd) return hitsR(o, dx, dy); const [a, b, c, d] = foot(o); let n = 0; for (let y = c + dy; y <= d + dy; y++) for (let x = a + dx; x <= b + dx; x++) if (f(x, y)) n++; return n; };
    const guarded = (o) => !o.sp.tower && (o.sp.fd !== undefined || o.sp.well);
    const solid = (o) => guarded(o) || o.sp.tower || o.wall;
    const townOf = (u, v) => TOWNS.find((T) => Math.hypot((u - T.u) / T.rx, (v - T.v) / T.ry) < 1.05);
    const inTown = (T, X, Y) => !T || Math.hypot((X / S - T.u) / T.rx, (Y / S - T.v) / T.ry) < 0.88;
    const moved = [], stuck = [];
    for (let k = GUARD_FROM; k < objs.length; k++) {
      const o = objs[k]; if (!guarded(o) || !hits(o, 0, 0, isRd)) continue;
      const grpO = o.g ? objs.filter((q) => q.g === o.g) : [o], T0 = townOf(o.X / S, o.Y / S);
      // away from the road: the mean of (footprint centre - road pixel) over the road pixels near it
      const [a, b, c, d] = foot(o), cx = (a + b) / 2, cy = (c + d) / 2; let vx = 0, vy = 0;
      for (let y = c - 8; y <= d + 8; y++) for (let x = a - 8; x <= b + 8; x++) if (isRd(x, y)) { vx += cx - x; vy += cy - y; }
      const L = Math.hypot(vx, vy) || 1; vx /= L; vy /= L;
      // nor onto a neighbour: the other buildings' footprints (not its own yard or wing)
      const occ = new Set();
      for (let j = GUARD_FROM; j < objs.length; j++) { const q = objs[j]; if (!solid(q) || grpO.includes(q)) continue; const [qa, qb, qc, qd] = foot(q); for (let y = qc; y <= qd; y++) for (let x = qa; x <= qb; x++) occ.add(y * 4096 + x); }
      const isOcc = (x, y) => occ.has(y * 4096 + x);
      let done = false;
      for (let t = 1; t <= 14 && !done; t++) for (const tw of [0, 0.6, -0.6, 1.2, -1.2]) {
        if (done) break;
        const ca = Math.cos(tw), sa = Math.sin(tw), ux = vx * ca - vy * sa, uy = vx * sa + vy * ca;
        const dx = Math.round(ux * t), dy = Math.round(uy * t);
        if (grpO.every((q) => !guarded(q) || (!hits(q, dx, dy, isRd) && !hits(q, dx, dy, isWet) && !hits(q, dx, dy, isOcc) && inTown(T0, q.X + dx, q.Y + dy)))) {
          for (const q of grpO) { q.X += dx; q.Y += dy; }
          moved.push(`${(o.X / S).toFixed(1)},${(o.Y / S).toFixed(1)} by ${dx},${dy}px`); done = true;
        }
      }
      // no clear spot straight off the road within 14 px: the nearest clear spot round it, out to 40 px (still
      // beside the road, facing it), else the cottage was never built there and its group goes
      for (let r = 2; r <= 40 && !done; r += 2) for (let a = 0; a < 6.283 && !done; a += 1.2 / r) {
        const dx = Math.round(Math.cos(a) * r), dy = Math.round(Math.sin(a) * r * 0.8);
        if (grpO.every((q) => !guarded(q) || (!hits(q, dx, dy, isRd) && !hits(q, dx, dy, isWet) && !hits(q, dx, dy, isOcc) && HAt(q.X + dx, q.Y + dy) < 20 && inTown(T0, q.X + dx, q.Y + dy)))) { for (const q of grpO) { q.X += dx; q.Y += dy; } moved.push(`${(o.X / S).toFixed(1)},${(o.Y / S).toFixed(1)} by ${dx},${dy}px (re-seated)`); done = true; }
      }
      if (!done) { for (const q of grpO) q.gone = 1; stuck.push(`${(o.X / S).toFixed(1)},${(o.Y / S).toFixed(1)} removed`); }
    }
    for (let k = objs.length - 1; k >= GUARD_FROM; k--) if (objs[k].gone) objs.splice(k, 1);
    const left = []; for (let k = GUARD_FROM; k < objs.length; k++) if (guarded(objs[k]) && hits(objs[k], 0, 0, isRd)) left.push(`${(objs[k].X / S).toFixed(1)},${(objs[k].Y / S).toFixed(1)}`);
    let n = 0; for (let k = GUARD_FROM; k < objs.length; k++) if (guarded(objs[k])) n++;
    REPORT.road = { checked: n, moved, stuck, left };
  }

  // --- shadows (world space): terrain marched toward the sun, then every object's silhouette cast along the fall
  const sh = new Float32Array(W * WR);
  {
    const Lx = SUN.L[0], Ly = SUN.L[1], Lz = SUN.L[2], hl = Math.hypot(Lx, Ly), dx = Lx / hl, dy = Ly / hl, rise = Lz / hl;
    const steps = SUN.len > 1 ? 140 : 50;
    for (let wy = WY0; wy < WY1; wy++) for (let x = 0; x < W; x++) {
      const h0 = Hf[I(x, wy)]; let s = 0;
      for (let k = 1; k <= steps; k++) {
        const t = k * 2, xx = Math.round(x + dx * t), yy = Math.round(wy + dy * t);
        if (xx < 0 || xx >= W || yy < WY0 || yy >= WY1) break;
        if (Hf[I(xx, yy)] > h0 + t * rise + 1.5) { s = 1; break; }
      }
      sh[I(x, wy)] = s;
    }
    const fx = SUN.fall[0], fy = SUN.fall[1], k = SUN.len;
    for (const o of objs) {
      const sp = o.sp, x0 = o.X - sp.ax;
      if (o.ruin) for (let x = 0; x < sp.w; x++) for (let dd = 1; dd <= 3; dd++) { const sx = Math.round(x0 + x + dd), sy = Math.round(o.Y + dd); if (sx >= 0 && sx < W) sh[I(sx, sy)] = Math.max(sh[I(sx, sy)], 0.85); }   // a 3-px shadow lower right
      for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) {
        if (!sp.a[y * sp.w + x]) continue;
        const z = Math.max(0, sp.ay - y), gx = x0 + x, gy = o.Y;
        const n = Math.max(1, Math.ceil(k)) + 1;
        for (let j = 0; j < n; j++) {
          const zz = Math.max(0, z * k - j);
          const sx = Math.round(gx + fx * zz + (k < 1 ? 1 : 0)), sy = Math.round(gy + fy * zz + (k < 1 ? z * 0.35 * k + 1 : 0));
          if (sx >= 0 && sx < W && sy >= WY0 && sy < WY1) sh[I(sx, sy)] = Math.max(sh[I(sx, sy)], 0.85);
        }
      }
    }
  }

  // --- project: voxel columns, south (near) to north (far)
  const pix = new Uint8ClampedArray(W * H * 4), depth = new Int32Array(W * H).fill(1e9), wpx = [];
  for (let x = 0; x < W; x++) {
    let ybuf = H;
    for (let wy = WY1 - 1; wy >= WY0; wy--) {
      const i = I(x, wy), h = Hf[i], top = Math.floor(wy - h * KZ);
      if (top >= ybuf) continue;
      const kk = h > 40 ? 4 : 1, xl = Math.max(0, x - kk), xr = Math.min(W - 1, x + kk), yu = Math.max(WY0, wy - kk), yd = Math.min(WY1 - 1, wy + kk);
      const gx = (Hf[I(xr, wy)] - Hf[I(xl, wy)]) / (xr - xl), gy = (Hf[I(x, yd)] - Hf[I(x, yu)]) / (yd - yu);
      const nl = Math.hypot(gx, gy, 1), b = lightOf(-gx / nl, -gy / nl, 1 / nl);
      const shade = sh[i];
      const wk = wat[i];
      for (let sy = Math.max(0, top); sy < Math.min(ybuf, H); sy++) {
        const run = Math.min(ybuf, H) - top, isFace = sy > top && run >= 4;   // a real face: a run of 4+ px below the top
        let c, t;
        if (wk && !isFace) {
          // shelving water: pale shallows, dark channel; the firth deepens out to sea
          const dd = dep[i], k = wk === 2 ? clamp(dd / 9) : wk === 3 ? clamp(dd / 3.2) : wk === 4 ? clamp(dd / 1.2) * 0.45 : clamp(dd / 3.2);
          let idx = 1 + k * 5 + (bay(x, sy) - 0.5) * 0.9 + (fbm(x / 22, wy / 9, 2) - 0.5) * 0.9;
          if (shade) idx += 0.8;
          c = WATER[clamp(Math.round(idx), 1, 6)]; t = 0.6 - (shade ? 0.3 : 0);
          if (wk === 4 && along[i] >= 600) c = !wat[I(Math.max(0, x - 1), wy)] ? WATER[1] : WATER[shade ? 4 : 3];   // a stream: the river's mid tone, a pale west edge
          // the far bank's reflection: a darker band just below a land face
          if (wy > WY0 + 3 && !wat[I(x, wy - 2)]) c = mix(c, WATER[6], 0.35);
          c = grade(c, t);
          if (SUN.warm && !shade) {
            c = mix(c, [236, 150, 96], 0.12 * SUN.warm);
            const band = 0.5 + 0.5 * Math.sin(sy * 0.9 + fbm(x / 14, sy / 3, 2) * 9);     // glitter on the swell, toward the sun
            if (wk === 2 && band > 0.93 && hash(x >> 1, sy) < 0.5) c = mix(c, [255, 214, 150], 0.65);
            else if (hash(x >> 1, sy) < 0.01 * SUN.warm) c = mix(c, [255, 214, 150], 0.7);
          }
          if (fom[i]) { c = mix(c, [226, 238, 234], hash(x >> 1, wy >> 3) > 0.5 ? 0.6 : 0.12); wpx.push(sy * W + x, 6, dep[i], along[i], wy); }
          else wpx.push(sy * W + x, wk, dep[i], along[i], wy);
        } else {
          const m = wk ? MAT.EARTH : mat[i];
          let R = RAMP[m] || RAMP[MAT.GRASS];
          if (isFace && !rcl[i]) {
            // the face: material by what it is (rock, earth bank, quay), lit by the slope's own facing
            const fm = m === MAT.QUAY || m === MAT.PAVE ? MAT.QUAY : (h > 22 || m === MAT.ROCK || m === MAT.SCREE) ? (x / S > 140 && wy / S < 75 ? MAT.BAS : MAT.ROCK) : m === MAT.ROCK ? MAT.ROCK : MAT.EARTH;
            R = RAMP[fm];
            const gl = Math.hypot(gx, gy) || 1, fb = 0.35 + 0.55 * (-gx / gl) * SUN.L[0] / Math.hypot(SUN.L[0], SUN.L[1]) - (SUN.warm ? 0 : 0.05);
            const strata = (h < 80 && ((sy + (x >> 3)) % 5 === 0)) ? -0.1 : 0;
            t = 0.18 + 0.5 * fb + strata + (hash(x, sy) - 0.5) * 0.12 - (shade ? 0.25 : 0) - (sy - top) * 0.004;
            if (sy === top + 1 && run >= 6) t += 0.2;     // the lip catches the light
            if (fm === MAT.BAS) t += 0.12 + (((x + ((sy >> 3) & 1)) % 3) === 0 ? -0.16 : 0.04);   // basalt columns
          } else if (rcl[i] && !wk && (rcl[i] !== 10 || isFace)) {
            // the Rimewall's planes: flat stepped tones, no dither, no speckle
            const k = rcl[i], west = SUNS_WEST(), shade = k >= 5 && k !== 10 ? sh[i] : 0;   // the planes take their tone from their facing
            let idx, RR = RAMP[MAT.ROCK];
            const sp = spr[i] / 255;
            // the facing read pixel by pixel (the smoothed one above blurs the spurs away)
            const g1x = (Hf[I(Math.min(W - 1, x + 1), wy)] - Hf[I(Math.max(0, x - 1), wy)]) / 2, g1y = (Hf[I(x, Math.min(WY1 - 1, wy + 1))] - Hf[I(x, Math.max(WY0, wy - 1))]) / 2;
            const n1 = Math.hypot(g1x, g1y, 1), b = lightOf(-g1x / n1, -g1y / n1, 1 / n1);
            if (k === 1 || k === 2 || k === 3) {
              // round 3, note 8: each facet takes its step from its own facing (the rock rule: lit / mid / shaded
              // / deep), the spur crests catch a lighter edge, the gully floors drop a step
              idx = b > 0.48 ? 3 : b > 0.12 ? 2 : b > -0.25 ? 1 : 0;
              if (idx === 0) idx = sp > 0.78 ? 2 : sp > 0.42 ? 1 : 0;      // the shaded flank: spurs catch the sky, gullies sink
              else if (sp > 0.8) idx = Math.min(4, idx + 1);
              else if (sp < 0.3) idx--;
              // a steep face seen head-on runs many rows from one ground pixel: ledges and cracks break the run
              if (sy - top > 2) {
                if ((sy + (x >> 2) + ((hash(x >> 2, 9) * 5) | 0)) % 6 === 0) idx = Math.max(0, idx - 1);
                else if (hash(x >> 1, sy >> 2) > 0.84) idx = Math.min(4, idx + 1);
              }
            }
            // the gorge walls keep their sun side, broken into buttresses and chutes with a stratum every 5 px
            else if (k === 7) idx = Math.max(1, Math.min(4, 3 + (sp > 0.82 ? 1 : 0) - (sp < 0.3 ? 1 : 0) - ((sy + (x >> 3)) % 5 === 0 ? 1 : 0)));
            else if (k === 8) idx = Math.max(0, Math.min(2, 1 + (sp > 0.75 ? 1 : 0) - (sp < 0.3 ? 1 : 0) - ((sy + (x >> 3)) % 5 === 0 ? 1 : 0)));
            else if (k === 4 || k === 11) {            // scree: stepped by facing, a speckle of stones, streaks down the fan
              RR = RAMP[MAT.SCREE]; idx = b > 0.35 ? 3 : b > -0.1 ? 2 : 1;
              const hs = hash(x, sy);
              if (hs > 0.9) idx = Math.min(4, idx + 1); else if (hs < 0.08 || (x + (sy >> 2)) % 7 === 0) idx = Math.max(0, idx - 1);
            }
            else if (k === 12) { RR = RAMP[MAT.SCREE]; idx = 3; }
            else if (k === 10) {          // a buttress face: lit cap, mid face, dark east return, one joint
              const u = x / S; let e = 99, w0 = 0; for (const b of BUTT) if (u >= b[0] - 0.3 && u <= b[1] + 0.3) { e = (b[1] - u) * S; w0 = (u - b[0]) * S; }
              idx = sy - top < 3 ? 3 : e < Math.min(6, (e + w0) / 3) ? 1 : 2;
            }
            else if (k === 6 || k === 5) {
              // the foothills under the tree line: olive turf stepped by facing, a dark conifer belt below ~40
              RR = k === 6 ? RAMP[MAT.SCREE] : FOOT; idx = k === 6 ? (b > 0.45 ? 3 : b > 0.1 ? 2 : b > -0.25 ? 1 : 0) : (b > 0.3 ? 2 : b > -0.1 ? 1 : 0);
              if (k === 6 && sp > 0.88) idx = Math.min(4, idx + 1); else if (k === 6 && sp < 0.12 && idx > 0) idx--;
              const xs = x + ((sy >> 2) & 1) * 2 + ((hash(sy >> 2, 61) * 3) | 0), cxp = xs >> 2, cyp = sy >> 2, dx = xs & 3, dy = sy & 3, belt = 40 + 14 * (fbm(x / 30, 5.5, 2) - 0.5);
              if (h < belt && hash(cxp, cyp + 300) < 0.75 * sstep(belt, belt - 10, h) && dx < 3 && dy >= Math.abs(dx - 1)) {
                RR = TREE.pine.crown; idx = (dx === 0) === west ? 2 : dy === 3 ? 0 : 1;
              }
            }
            else { RR = FOOT; idx = h < 26 ? 1 : 2; }
            const lit = idx >= 3;
            if (shade && idx > 0 && k < 5) idx = (k === 1 || k === 2 || k === 3) ? Math.max(0, idx - 1) : Math.min(idx, 1);   // in cast shadow the facets keep their steps, one down
            if (shade && k >= 5) idx = Math.max(0, idx - 1);
            // snow: the sunward planes above one stepped snowline, pale-blue shade on the far planes
            const sl = SNOWLINE + 14 * Math.floor(hash(x >> 4, 77) * 3);
            if ((k === 1 || k === 2 || k === 7 || k === 3) && h > sl) {
              if (lit && !shade) { RR = RAMP[MAT.SNOW]; idx = sp > 0.72 ? 4 : sp > 0.3 ? 3 : 2; }
              else if (h > sl + 20) { RR = RAMP[MAT.SNOW]; idx = sp > 0.75 ? 2 : sp > 0.35 ? 1 : 0; }
            }
            // snow lies on in the gullies well below the line, toned by their facing
            if ((k === 1 || k === 2 || k === 3) && RR !== RAMP[MAT.SNOW] && sp < 0.22 + 0.25 * sstep(sl - 50, sl, h) && h > sl - 46) {
              RR = RAMP[MAT.SNOW]; idx = b > 0.48 ? 3 : b > 0.12 ? 2 : 1;
            }
            c = grade(RR[idx], lit && !shade ? 0.85 : idx >= 2 ? 0.5 : 0.25);
            if (shade && SUN.warm) c = mix(c, [40, 30, 78], 0.18 * SUN.cool);
            const o = (sy * W + x) * 4; pix[o] = c[0]; pix[o + 1] = c[1]; pix[o + 2] = c[2]; pix[o + 3] = 255; depth[sy * W + x] = wy;
            continue;
          } else {
            let mm = m;
            const snowLine = 84 + 36 * (fbm(x / 40, wy / 40, 2) - 0.5);
            const range = wy < 60 * S;
            if (range && h > snowLine && (Math.hypot(gx, gy) < 1.1 || h > snowLine + 110)) mm = MAT.SNOW;
            else if (range && h > snowLine - 18 && Math.hypot(gx, gy) < 0.6) mm = MAT.SNOW;
            R = RAMP[mm];
            t = (mm === MAT.SNOW || mm === MAT.ROCK || mm === MAT.SCREE) ? 0.1 + 1.0 * b + (h > 40 ? (fbm(x / 6, wy / 4, 2) - 0.5) * 0.3 : 0) : 0.2 + 0.58 * b;
            if (mm === MAT.GRASS || mm === MAT.MOOR || mm === MAT.BRACK) t += (tone[i] - 0.5) * 0.1 + (fbm(x / 16, wy / 16, 2) - 0.5) * 0.32 + (ealP[i] ? 0.22 : 0);
            else if (mm === MAT.ROAD || mm === MAT.LANE) t = tone[i] === -1 ? 0.12 + 0.2 * b : tone[i] === -2 ? 0.78 + 0.25 * b : 0.4 + 0.36 * b + tone[i];
            else if (mm === MAT.TRAMP) t = 0.42 + 0.3 * b + (tone[i] - 0.5) * 0.25;
            else if (mm === MAT.STUB || mm === MAT.PLOU || mm === MAT.GREEN || mm === MAT.PAST) t += (tone[i] - 0.5) * 1.1;
            else if (mm === MAT.PAVE) t += ((x % 6 === 0 || wy % 4 === 0) ? -0.1 : 0) + (hash(x >> 2, wy >> 1) - 0.5) * 0.12;
            else if (mm === MAT.BAS && !isFace) t = b > 0.55 ? 0.78 : b > 0.2 ? 0.5 : b > -0.15 ? 0.3 : 0.16;   // the skerry by the rock rule: stepped planes
            else t += (hash(x, wy) - 0.5) * 0.06;
            if (shade) t -= 0.32 * shade;
            // russet leaf-fall dabs and pale grass tussocks on the turf
          }
          c = grade(pick(R, t, x, sy, (R === RAMP[MAT.SNOW] || R === RAMP[MAT.ROCK] || R === RAMP[MAT.SCREE]) ? 0.1 : 0.22), t);
          if (isc[i] && !isFace) {          // round 3, note 9: what an island is made of
            const ic = isc[i] / 250, hs = hash(x, wy * 3 + 1);
            if (ic < 0.16) c = mix(c, grade(WATER[5], 0.3), 0.5);                                   // the wet dark edge
            else if (m === MAT.SHING) { if (hs > 0.88) c = mix(c, [238, 230, 212], 0.4); else if (hs < 0.1 || (hs < 0.16 && ic < 0.5)) c = mix(c, INK, 0.32); }   // gravel, a few stones
            else if (ic < 0.5 && hash(x, wy >> 1) > 0.5) c = mix(c, grade(TREE.pine.crown[hs > 0.6 ? 3 : 2], 0.5), 0.75);   // reeds round the grass
          }
          if (shade && SUN.warm) c = mix(c, [40, 30, 78], 0.18 * SUN.cool);
        }
        const o = (sy * W + x) * 4; pix[o] = c[0]; pix[o + 1] = c[1]; pix[o + 2] = c[2]; pix[o + 3] = 255; depth[sy * W + x] = wy;
      }
      ybuf = Math.max(0, top);
      if (ybuf <= 0) break;
    }
  }
  // high ground: a majority clean-up so the range reads as planes, not as column streaks
  for (let pass = 0; pass < 3; pass++) {
    const src = pix.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const q = y * W + x, dy = depth[q]; if (dy === 1e9 || Hf[I(x, dy)] < 36) continue;
      const o = q * 4, nb = pass === 1 ? [o - W * 4, o + W * 4] : [o - 4, o + 4];
      const same = (a, b) => src[a] === src[b] && src[a + 1] === src[b + 1] && src[a + 2] === src[b + 2];
      if (same(nb[0], nb[1]) && !same(o, nb[0])) { pix[o] = src[nb[0]]; pix[o + 1] = src[nb[0] + 1]; pix[o + 2] = src[nb[0] + 2]; }
    }
  }
  // outline C on the land: where a nearer ridge stands in front of farther ground, the farther pixel just
  // above takes a tinted line
  for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) {
    const d0 = depth[y * W + x], d1 = depth[(y - 1) * W + x];
    if (d0 - d1 > (d0 < 140 ? 60 : 24)) { const o = ((y - 1) * W + x) * 4; const c = mix([pix[o], pix[o + 1], pix[o + 2]], INK, 0.55); pix[o] = c[0]; pix[o + 1] = c[1]; pix[o + 2] = c[2]; }
  }

  // falls (round 2): a two-pixel thread of white water down the rock, a darker wet line beside it, a pool of foam
  // at its foot. Drawn only where the land it lies on is what the camera sees there.
  for (const F of FALLS) {
    const P = polyInfo(F), tot = P.L[P.L.length - 1]; let last = null;
    for (let a = 0; a <= tot; a += 0.08) {
      let k = 0; while (k + 2 < P.L.length && P.L[k + 1] < a) k++;
      const t = clamp((a - P.L[k]) / ((P.L[k + 1] - P.L[k]) || 1)), u = lerp(P.pts[k][0], P.pts[k + 1][0], t), v = lerp(P.pts[k][1], P.pts[k + 1][1], t);
      const wob = Math.round((fbm(a * 0.5, F[0][0], 2) - 0.5) * 3), x = Math.round(u * S) + wob, wy = Math.round(v * S), sy = Math.round(wy - HAt(x, wy) * KZ);   // a thread finds its way down the rock, never ruler-straight
      if (x < 1 || x >= W - 2 || sy < 0 || sy >= H || Math.abs(depth[sy * W + x] - wy) > 6) { last = null; continue; }
      // one unbroken thread: fill the rows between this sample and the last one seen
      const y0 = last && Math.abs(last[1] - sy) < 14 ? last[1] : sy;
      for (let yy = Math.min(y0, sy); yy <= Math.max(y0, sy); yy++) {
        const xx = last && y0 !== sy ? Math.round(lerp(last[0], x, (yy - y0) / (sy - y0))) : x;
        for (const [dx, cc] of [[0, WATER[1]], [1, WATER[3]], [2, WATER[3]]]) { const o = (yy * W + xx + dx) * 4; pix[o] = cc[0]; pix[o + 1] = cc[1]; pix[o + 2] = cc[2]; }
        wpx.push(yy * W + xx, 6, 1, a * 4, wy);
      }
      last = [x, sy];
    }
    const [fu, fv] = F[F.length - 1], fx = Math.round(fu * S), fwy = Math.round(fv * S), fsy = Math.round(fwy - HAt(fx, fwy) * KZ);
    for (let yy = -1; yy <= 2; yy++) for (let xx = -4; xx <= 4; xx++) if ((xx / 4.5) ** 2 + (yy / 2.2) ** 2 < 1) { const o = ((fsy + yy) * W + fx + xx) * 4; if (o >= 0 && o < pix.length) { const cc = (xx + yy) & 1 ? [210, 230, 228] : [150, 196, 196]; pix[o] = cc[0]; pix[o + 1] = cc[1]; pix[o + 2] = cc[2]; wpx.push((fsy + yy) * W + fx + xx, 6, 1, xx * 3 + yy * 7, fwy); } }
  }

  // bridge arches (round 3, note 7): cut into each deck's south face where it stands over water. The face is the
  // projection's own (the deck's kerb stone, lit by its facing); each arch is a dark round opening with a pale
  // voussoir ring, the middle one the widest
  for (const dk of DECKS) {
    const n = dk.br.culvert ? 1 : (dk.sB - dk.sA) > 6 ? 3 : 1, edges = n === 1 ? [0, 1] : [0, 0.3, 0.7, 1];
    for (const [x, c] of dk.cols) {
      if (!c.wet) continue;
      const fw = c.fw; let k = 0; while (k < n - 1 && fw > edges[k + 1]) k++;
      const a = ((fw - edges[k]) / (edges[k + 1] - edges[k])) * 2 - 1, pier = n === 1 ? 0.06 : 0.16;
      if (Math.abs(a) > 1 - pier || fw < -0.02 || fw > 1.02) continue;
      const top = Math.floor(c.wy - c.H * KZ), faceH = c.wy - top, aa = a / (1 - pier), rise = Math.sqrt(Math.max(0, 1 - aa * aa)) * Math.max(1, faceH - 2);
      for (let sy = top + 1; sy <= c.wy + 1 && sy < H; sy++) {
        if (sy < 0 || Math.abs(depth[sy * W + x] - c.wy) > 2) continue;
        const hh = c.wy + 1 - sy, o = (sy * W + x) * 4;
        let col = null;
        if (hh < rise) col = grade(mix(WATER[6], INK, 0.45), 0.2);
        else if (hh < rise + 1 && rise > 1) col = grade(WALL_STONE[3], 0.75);
        if (col) { pix[o] = col[0]; pix[o + 1] = col[1]; pix[o + 2] = col[2]; }
      }
    }
  }
  // --- the objects, in depth order
  const blit = (sp, X, sy, skipWin) => {
    const x0 = Math.round(X - sp.ax), y0 = Math.round(sy - sp.ay);
    for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) {
      const i = y * sp.w + x; if (!sp.a[i]) continue;
      const px = x0 + x, py = y0 + y; if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const o = (py * W + px) * 4; pix[o] = sp.c[i * 3]; pix[o + 1] = sp.c[i * 3 + 1]; pix[o + 2] = sp.c[i * 3 + 2];
    }
    if (sp.win && !skipWin) for (const [wx, wy] of sp.win) WINDOWS.push([x0 + wx, y0 + wy]);
    if (sp.chim) CHIMNEYS.push([x0 + sp.chim[0], y0 + sp.chim[1], sp.smoke ? 1 : 0]);
    return [x0, y0];
  };
  for (const o of objs) o.sy = o.Y - HAt(o.X, o.Y) * KZ;
  objs.sort((a, b) => a.Y - b.Y);
  for (const o of objs) {
    const [x0, y0] = blit(o.sp, o.X, o.sy);
    if (o.keep || o.ctower || o.spire) BANNERS.push([x0 + (o.sp.top ? o.sp.top[0] : 24), y0 + (o.sp.top ? o.sp.top[1] : 20), o.keep ? 2 : 1]);
    if (o.beacon) LAMPS.push([x0 + 5, y0 + 5]);
    if (o.harbour) LAMPS.push([x0 + o.sp.top[0], y0 + o.sp.top[1] + 1, 1]);
  }
  // moored ships at the quay
  blit(SHIP_MOORED[0], 187 * S, 66.4 * S);
  blit(SHIP_MOORED[1], 192 * S, 72.2 * S);

  const crow = [Math.round(EALDWATCH.u * S), Math.round(EALDWATCH.v * S - HAt(EALDWATCH.u * S, EALDWATCH.v * S) * KZ - 44)];
  return { crow, pix, wpx, windows: WINDOWS.slice(), chim: CHIMNEYS.slice(), banners: BANNERS.slice(), lamps: LAMPS.slice(), ship: SHIP_SAIL, sun: SUN };
}

// ---------------------------------------------------------------- the living loop
const put = (d, x, y, c, a = 1) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; d[o] = lerp(d[o], c[0], a); d[o + 1] = lerp(d[o + 1], c[1], a); d[o + 2] = lerp(d[o + 2], c[2], a); };
function animate(d, B, f) {
  SUN = B.sun;
  const ph = f / FRAMES;
  // water: flow dashes slide downstream (one period per loop), surf pulses on the firth's strand
  const wp = B.wpx;
  for (let k = 0; k < wp.length; k += 5) {
    const idx = wp[k], wk = wp[k + 1], dd = wp[k + 2], s = wp[k + 3], wy = wp[k + 4], x = idx % W, y = (idx / W) | 0;
    if (wk === 6) {          // falls and rapids: white streaks running down the screen
      const pos = ((wy * 0.7 - ph * 12 * 2 + hash(x, 7) * 12 + s * 0.1) % 12 + 12) % 12;
      if (pos < 3) put(d, x, y, [244, 250, 248], 0.75);
    } else if (wk === 1 || wk === 4) {
      const lane = Math.round(dd * 2.2), per = 12, spd = s >= 70 && s < 400 ? 1 : 2, pos = ((s * 1.6 - ph * per * spd + lane * 3.7 + hash(lane, 3) * per) % per + per) % per;
      if (pos < (wk === 4 ? 1.6 : 2.2) && hash(lane, (s * 1.6 / per) | 0) > 0.45 && dd > 0.6) put(d, x, y, [190, 222, 218], wk === 4 ? 0.55 : 0.4);
      if (wk === 4 && dd < 0.5 && ((s * 3 - f) & 7) === 0) put(d, x, y, [230, 240, 236], 0.6);
    } else if (wk === 2) {
      if (dd < 2.6) {
        const wave = (dd * 1.1 + ph * 3) % 1;
        if (wave < 0.28) put(d, x, y, [236, 242, 238], (1 - dd / 2.6) * 0.85);
      } else if (((x + y * 3 + f * 2) % 37) === 0 && hash(x >> 3, y >> 2) > 0.6) put(d, x, y, [170, 206, 206], 0.6);
    }
  }
  // a cloud shadow drifting east: it thickens in and thins out over the loop, so the loop never jumps
  const cfade = Math.sin(Math.PI * ph) ** 2, ccx = 300 + f * 9, ccy = 330;
  if (cfade > 0.05) for (let y = ccy - 70; y < ccy + 70; y++) for (let x = ccx - 150; x < ccx + 150; x++) {
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const r = ((x - ccx) / 150) ** 2 + ((y - ccy) / 70) ** 2 + (fbm(x / 30, y / 20, 2) - 0.5) * 0.7;
    if (r < 1 && bay(x, y) < (0.55 * (1 - r) + 0.2) * cfade) { const o = (y * W + x) * 4; d[o] *= 0.84; d[o + 1] *= 0.85; d[o + 2] *= 0.9; }
  }
  // chimney smoke: about one house in six, plus the citadel and the port. Puffs 3x3, 4x4, 5x4 in two solid
  // tones, all drifting east as they rise; never fainter than 70%
  const SM_L = SUN.warm ? [232, 206, 186] : [214, 212, 206], SM_D = SUN.warm ? [176, 150, 146] : [160, 158, 158];
  for (let c = 0; c < B.chim.length; c++) {
    const [cx, cy, force] = B.chim[c];
    if (!force && hash(c, 3) > 0.17) continue;
    for (let k = 0; k < 3; k++) {
      const a = (ph + k / 3 + hash(c, 1) / 3) % 1, pw = a < 0.33 ? 3 : a < 0.66 ? 4 : 5, phh = a < 0.33 ? 3 : 4;
      const x0 = Math.round(cx + a * 10 - pw / 2), y0 = Math.round(cy - 3 - a * 15);
      for (let yy = 0; yy < phh; yy++) for (let xx = 0; xx < pw; xx++) {
        if ((xx === 0 || xx === pw - 1) && (yy === 0 || yy === phh - 1) && pw > 3) continue;   // round the corners
        put(d, x0 + xx, y0 + yy, xx + yy < (pw + phh) / 2 ? SM_L : SM_D, 0.82);
      }
    }
  }
  // the beacon's fire and its glow
  for (const [lx, ly, small] of B.lamps) {
    if (small) { const on = SUN.lamps || hash(f, 5) > 0.5; put(d, lx, ly, on ? [255, 222, 120] : [190, 120, 60], 1); put(d, lx - 1, ly, [255, 170, 80], 0.6); put(d, lx + 1, ly, [255, 170, 80], 0.6);
      if (SUN.lamps) for (let yy = -5; yy <= 5; yy++) for (let xx = -7; xx <= 7; xx++) { const rr = (xx / 7) ** 2 + (yy / 5) ** 2; if (rr < 1 && bay(lx + xx, ly + yy) < (1 - rr) * 0.4) put(d, lx + xx, ly + yy, [255, 190, 110], 0.25); } continue; }
    for (let k = 0; k < 9; k++) { const fx = lx - 2 + (k % 5), fy = ly - 1 - ((k * 7 + f) % 4) - (k > 4 ? 1 : 0); put(d, fx, fy, hash(k, f) > 0.5 ? [255, 210, 90] : [240, 110, 40], 0.95); }
    for (let yy = -9; yy <= 9; yy++) for (let xx = -12; xx <= 12; xx++) { const r = (xx / 12) ** 2 + (yy / 9) ** 2; if (r < 1 && bay(lx + xx, ly + yy) < (1 - r) * 0.45) put(d, lx + xx, ly + yy, [255, 170, 80], 0.25); }
    for (let k = 0; k < 3; k++) { const a = (ph + k / 3) % 1; put(d, lx + a * 6, ly - 6 - a * 14, [120, 110, 110], 0.5 * (1 - a)); put(d, lx + a * 6 + 1, ly - 6 - a * 14, [120, 110, 110], 0.4 * (1 - a)); }
  }
  // banners on the citadel and the spire: blue with the gold crown, the fly flutters
  for (const [bx, by, big] of B.banners) {
    for (let y = by - 7; y < by; y++) put(d, bx, y, [60, 44, 40], 1);
    const L = big === 2 ? 6 : 4;
    for (let x = 1; x <= L; x++) for (let y = 0; y < 3; y++) {
      const wave = Math.round(Math.sin(x * 1.3 - ph * 6.283 * 2) * 0.6);
      put(d, bx + x, by - 7 + y + wave, (y === 1 && x > 1 && x < L) ? BANNER_GOLD : BANNER_BLUE, 1);
    }
  }
  // lit windows at a low sun: 2x2 bright yellow, one orange pixel beside or below, no soft glow
  if (SUN.lamps) for (let k = 0; k < B.windows.length; k++) {
    const [x, y] = B.windows[k];
    if (hash(k, 9) > 0.25 + 0.4 * (1 - SUN.lamps)) {
      const dim = hash(k, f >> 2) > 0.93, c = dim ? [240, 176, 80] : [255, 216, 112];
      put(d, x, y, c); put(d, x + 1, y, c); put(d, x, y + 1, c); put(d, x + 1, y + 1, c);
      if (k & 1) put(d, x + 2, y + 1, [232, 132, 56]); else put(d, x + 1, y + 2, [232, 132, 56]);
    }
  }
  // a cog rides at anchor in the firth roads: she swings on her cable and lifts on the swell (no jump at the loop's end)
  {
    const sp = B.ship, sw = Math.sin(ph * 6.283), sx = Math.round(858 + sw * 2), sy = 236 + Math.round(Math.sin(ph * 6.283 * 2) * 0.6);
    for (let k = 0; k < 5; k++) { const a = (ph + k / 5) % 1; put(d, sx - 16 - a * 10, sy - 1 + (k & 1), [220, 234, 232], 0.75 * (1 - a)); }
    for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) { const i = y * sp.w + x; if (sp.a[i]) put(d, sx - sp.ax + x, sy - sp.ay + y, [sp.c[i * 3], sp.c[i * 3 + 1], sp.c[i * 3 + 2]], 1); }
  }
  // crows wheeling over the moor, gulls over the firth
  const flock = (cx, cy, rx, ry, n, col, spd) => {
    for (let k = 0; k < n; k++) {
      const a = ph * 6.283 * spd + k * 0.55, x = cx + Math.cos(a) * rx + hash(k, 1) * 10, y = cy + Math.sin(a) * ry + hash(k, 2) * 8, up = ((f + k) & 2) === 0;
      put(d, x, y, col); put(d, x - 1, y - (up ? 1 : 0), col); put(d, x + 1, y - (up ? 1 : 0), col);
      if (up) { put(d, x - 2, y - 1, col, 0.8); put(d, x + 2, y - 1, col, 0.8); }
    }
  };
  flock(200, 230, 34, 16, 5, [34, 26, 32], 1);
  flock(B.crow[0], B.crow[1], 16, 7, 4, [30, 22, 28], -1);      // crows over Ealdwatch
  flock(820, 150, 40, 14, 4, [240, 240, 236], -1);
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  cv.width = W; cv.height = H;
  let B = cache.get(sun);
  if (!B) { B = build(sun); cache.set(sun, B); }
  const img = new ImageData(new Uint8ClampedArray(B.pix), W, H);
  animate(img.data, B, frame % FRAMES);
  cv.getContext("2d").putImageData(img, 0, 0);
}

export const note =
  "ROUND 3 (art/briefs/worldmap-look-r3.md): no building, yard, well or trough over a road or lane: every one after Kingshold is tested against the road mask with its whole drawn picture and walked clear (Aldbridge's high street relaid by hand, its back lane gone; five Blackcliff cottages that stood on the quay lane are not built); field slivers under ~56 x 40 px go back to verge grass; the spring flushes are lush grass, not field. " +
  "ROUND 2 (art/briefs/worldmap-look-r2.md): every stream has a source and an end (two moor springs fed by melt threads off the Rimewall, a Y join, a stone ford, a bar at the mouth; the Undercliff tarn fed by a fall down the crag and draining south-east), rapids at the gorge mouth, well-heads and troughs; two small towns, Aldbridge at the North Bridge (half-walled, church, green, market cross) and Thornhill on its knoll (a ring with a tower-house hall); Ealdwatch, a ruined border fort at the west edge. " +
  "FIX PASS (art/briefs/worldmap-patch-fixes.md): the Rimewall as ridge spines in flat planes, Undercliff's buttresses, a wide slow west arm and a narrow kinked east arm, edge-lined road legs, trampled stops, cottages at the brief's scale, two-tone smoke, a cog at anchor. " +
  "The Crownlands in late autumn: a real piece of layout L (map units 668-908 x 550-710). Kingshold on its river " +
  "island where the Aldwater splits, the citadel on its rock, the town wall, three stone bridges; the Aldwater out of " +
  "the Kingsgate Gorge under the Rimewall's snowy feet; the Hoarfirth's head with Blackcliff under its black cliffs; " +
  "Warden Moor and its beacon, Undercliff under its crag by the tarn. Gold larch, russet beech, dark Scots pine on the " +
  "crag line, stubble and plough behind bare thorn. The road runs Crowstair, Warden Moor, Blackcliff, Undercliff, the " +
  "Citadel Gate. Land is a height field projected obliquely (real cliff and bank faces), lit and shadowed by the level's sun.";
