// PIXELLAB MAP TEST (concept only, 2026-12-27; art/maps/README.md). Fills the Greenwood's scenery slots with PixelLab's pictures
// for one lab page (pxl-map-lab.html): the ground and water laid from a PixelLab painting by art/maps/tools/quilt.py, every
// tree, rock, ruin and prop a PixelLab picture stamped at 1 art px = 1 art px, never scaled. Bridges, castle, cave, halls,
// foes: the game's own. Not imported by src/.


let DECOR, forestDepthAt, nearestOnPath, treeLift;   // (handed in: the copies the game itself loaded)
let T = "/art/maps/greenwood/round1/tries/", B = "/art/maps/greenwood/round1/boards/";
const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("missing " + u)); i.src = u; });
const hash = (x, y, s = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
// a picture's LIGHT MAP (PixelLab's create_normal_map: which way each pixel faces; art/maps/greenwood/round1/normals): the level's sun
// turns the painted shading, the heroes' own recipe (src/render/pix/sheetfig.js `relight`), in hard steps so the pixels stay crisp
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((n) => n / l); }, PAINTED = unit([-0.6, 0.62, 0.5]);
const relight = (cv, nm, DAY, flip, K, W = 0.8) => {   // W: the warm edge (less on leaves, or a green wood turns to autumn)
  const x = cv.getContext("2d", { willReadFrequently: true }), I = x.getImageData(0, 0, cv.width, cv.height), d = I.data;
  const m = document.createElement("canvas"); m.width = cv.width; m.height = cv.height; const mx = m.getContext("2d", { willReadFrequently: true }); mx.drawImage(nm, 0, 0); const n = mx.getImageData(0, 0, cv.width, cv.height).data;
  const S = unit([DAY.L[0] * (flip ? -1 : 1), -DAY.L[1], DAY.L[2]]), col = [1, 3, 5].map((i) => parseInt(DAY.col.slice(i, i + 2), 16)), edge = (DAY.rim || 0) * W, sx = Math.sign(S[0]) || 1;
  for (let k = 0; k < d.length; k += 4) {
    if (!d[k + 3] || !n[k + 3]) continue;
    const v = unit([n[k] / 127.5 - 1, n[k + 1] / 127.5 - 1, n[k + 2] / 127.5 - 1]), dot = (a) => v[0] * a[0] + v[1] * a[1] + v[2] * a[2];
    const f = Math.round(Math.max(0.4, Math.min(1.45, 1 + K * (dot(S) - dot(PAINTED)))) * 10) / 10, hx = v[0] * sx, w = hx > 0.3 ? Math.round(Math.min(1, (hx - 0.3) / 0.4) * 3) / 3 * edge : 0;
    for (let c = 0; c < 3; c++) { const q = d[k + c] * f; d[k + c] = q + (col[c] * (0.35 + 0.65 * d[k + 1] / 255) * (0.55 + 0.45 * f) - q) * w; }
  }
  x.putImageData(I, 0, 0);
};
// a picture cut to its pixels, its foot = the middle of its lowest rows
const cut = (im, sun, turn, nm, K, W) => {
  const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true });
  const flip = !!(turn && sun && sun.DAY.side > 0); let src = im;
  if (nm && sun) { src = document.createElement("canvas"); src.width = im.width; src.height = im.height; src.getContext("2d").drawImage(im, 0, 0); relight(src, nm, sun.DAY, flip, K, W); }
  if (flip) { x.translate(im.width, 0); x.scale(-1, 1); } x.drawImage(src, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);   // an eastern sun: the painted light must sit on the right
  const d = x.getImageData(0, 0, c.width, c.height).data; let a = 1e9, b = -1, t = 1e9, l = -1, sx = 0, n = 0;
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 100) { if (i < a) a = i; if (i > b) b = i; if (j < t) t = j; if (j > l) l = j; }
  for (let j = l - 14; j <= l; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 100) { sx += i; n++; }
  if (sun) sun.sunRim(c, sun.DAY.side < 0);   // the low sun's warm edge, the game's own (src/render/sceneryday.js)
  const fx = Math.round(sx / n);
  return { cv: c, l: a, r: b, t, b: l, fx, hw: fx / 2, top: l / 2 };
};
const NEED = { oakA: 4, oakB: 4, pine: 4, birch: 4, willow: 4, rocks: 16, small: 16, ruintower: 4, ruincastle: 4, cottage: 4, mill: 4 };
// the showpiece forest mouths (tries/wood): m = the middle of the opening; front = the parts nearer than the road, [x0, y0, x1, y1, foot y] in art px, drawn over the goblins behind them
const MOUTH = [{ m: [128, 168], front: [[0, 0, 104, 232, 224], [104, 0, 256, 84, 224]] }, { m: [166, 146], front: [[0, 0, 138, 232, 226], [138, 0, 256, 92, 226]] }, { m: [148, 150], front: [[0, 0, 92, 232, 214], [92, 0, 178, 78, 214], [178, 0, 256, 232, 226]] }];
// the wide entrances (tries/gate, art/maps/tools/gate.py; lab wood=5|6|7): cy = the road's middle in the picture, foot = the near trunk's foot; <i>f.png = the parts in front
const GATE = [{ cy: 250, foot: 322 }, { cy: 246, foot: 322 }, { cy: 246, foot: 322 }];
// pieces set by hand, [kind, index, foot x, foot y] in board units
const PLACES = {
  millrace: [["cottage", 3, 596, 66], ["small", 9, 566, 92], ["small", 10, 646, 58], ["small", 10, 664, 48], ["small", 12, 556, 68], ["small", 15, 576, 116], ["small", 15, 604, 116], ["small", 13, 622, 88], ["small", 0, 630, 76], ["small", 4, 260, 474], ["small", 4, 274, 482], ["small", 3, 330, 60], ["small", 2, 128, 180],
    ["small", 5, 460, 250], ["small", 6, 698, 470], ["small", 8, 556, 250], ["small", 8, 478, 184], ["small", 8, 553, 330], ["small", 1, 700, 232], ["ruincastle", 3, 696, 268]],
  greenwood: [["cottage", 2, 672, 58], ["small", 9, 640, 66], ["small", 12, 712, 40], ["small", 10, 716, 66], ["small", 15, 672, 84], ["ruincastle", 0, 298, 152], ["small", 6, 344, 168], ["small", 0, 250, 146], ["small", 1, 380, 60], ["small", 4, 540, 40], ["small", 4, 554, 48], ["small", 3, 526, 30],
    ["ruintower", 2, 500, 232], ["small", 0, 474, 240], ["small", 2, 530, 238], ["small", 14, 300, 250], ["small", 4, 280, 180], ["small", 5, 230, 520], ["small", 11, 460, 452], ["small", 7, 344, 232]],
  gullwick: [["cottage", 0, 690, 206], ["ruintower", 0, 692, 288], ["small", 9, 722, 216], ["small", 12, 716, 196], ["small", 15, 700, 316], ["small", 14, 700, 346], ["small", 6, 404, 306], ["small", 4, 680, 50], ["small", 4, 694, 58], ["small", 0, 400, 150], ["small", 1, 186, 26], ["small", 2, 372, 226], ["small", 5, 240, 190], ["ruincastle", 1, 566, 70]],
};
const DROP = { millrace: new Set(["rock@700"]), greenwood: new Set(), gullwick: new Set() };
export async function install(I, o) {
  ({ DECOR, forestDepthAt, nearestOnPath, treeLift } = o.game);
  // tone=1|2: the whimsy pass (art/maps/tools/tone.py), shadows as darker shades of the same colour; 3|4: calmer too
  const tn = Number(o.q.get("tone") || 0), W = tn === 2 ? 0.55 : tn ? 0.72 : 1, FEW = tn === 3 ? 0.5 : tn === 4 ? 0.8 : tn > 4 ? 0.3 : 0, INK = tn ? "14,74,40" : "18,44,40"; if (tn) { T = `/art/maps/greenwood/round1/tone${tn}/tries/`; B = `/art/maps/greenwood/round1/tone${tn}/boards/`; }
  const SUN = o.sun, lit = !!(SUN && SUN.DAY.on);
  const wn = Number(o.q.get("wood")), gate = wn > 4 ? GATE[wn - 5] : null; if (wn > 1 && !gate) NEED.wood = 3;
  const LEAFY = new Set(["oakA", "oakB", "pine", "willow", "small"]);
  const S = {}, relit = o.q.get("relight") !== "0";   // relight=0: the painted shading stays put
  await Promise.all(Object.entries(NEED).flatMap(([k, n]) => Array.from({ length: n }, async (_, i) => { (S[k] = S[k] || [])[i] = cut(await load(`${!tn && ["birch", "oakB", "willow"].includes(k) ? T.replace("tries", "recoloured") : T}${k}/${i}.png`), lit ? SUN : null, k !== "mill" && k !== "cottage", lit && relit ? await load(`/art/maps/greenwood/round1/normals/${k}/${i}.png`).catch(() => null) : null, Number(o.q.get("k") || 1.1), LEAFY.has(k) ? 0.3 : 0.8); })));
  const GP = gate ? [await load(`${T}gate/${wn - 5}.png`), await load(`${T}gate/${wn - 5}f.png`)] : null;
  if (GP && lit && relit) { const nm = await load(`/art/maps/greenwood/round1/normals/gate/${wn - 5}.png`).catch(() => null); if (nm) for (let i = 0; i < 2; i++) { const c = document.createElement("canvas"); c.width = c.height = 320; c.getContext("2d").drawImage(GP[i], 0, 0); relight(c, nm, SUN.DAY, false, 1.1, 0.3); GP[i] = c; } }
  const ground = await load(o.q.get("gnd") || `${B}${o.realm}.png`);
  const wat = []; for (let i = 0; i < o.water; i++) wat.push(await load(`${B}${o.realm}_w${i}.png`));
  const pickOf = (d) => {
    const r = hash(d.x | 0, d.y | 0), at = (a) => a[Math.floor(hash(d.x | 0, d.y | 0, 3) * a.length)];
    if (d.t === "pine") return S.pine[at([0, 1, 2, 3])];
    if (d.t === "willow") return S.willow[at([0, 1, 2])];
    if (d.t === "rock") return S.rocks[at([0, 1, 2, 4, 5, 6, 9, 12, 13, 15])];
    if (d.t === "watermill") return S.mill[tn > 4 ? 3 : 0];   // (owner: "I actually like that 4th mill house!")
    if (d.t === "skeps") return S.small[13]; if (d.t === "haywain") return S.small[11]; if (d.t === "marram") return S.small[3];
    if (d.t === "tree") return d.forest ? (r < 0.6 ? S.oakA[at([0, 1, 2, 3])] : S.oakB[at([0, 1, 3])]) : (r < 0.72 ? S.oakA[at([0, 1, 3])] : S.oakB[at([0, 1])]);
    return null;
  };
  // a stepped, dithered contact shadow down-right of the foot
  const SH = new Map(), shade = (w) => { w = Math.max(10, Math.round(w / 4) * 4); let c = SH.get(w); if (c) return c; const h = Math.round(w * 0.36); c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = tn ? `rgba(14,70,34,${0.36 * (0.5 + W / 2)})` : "rgba(24,40,34,0.36)";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = ((i - w / 2 + .5) / (w / 2)) ** 2 + ((j - h / 2 + .5) / (h / 2)) ** 2; if (e < 0.72 || (e < 1 && (i + j) % 2)) x.fillRect(i, j, 1, 1); } SH.set(w, c); return c; };
  const WIDE = new Set(["ruincastle", "cottage", "mill"]);
  const stamp = (ctx, s, x, y) => { ctx.drawImage(s.cv, Math.round(x * 2 - s.fx) / 2, Math.round(y * 2 - s.b) / 2, s.cv.width / 2, s.cv.height / 2); };
  const under = (ctx, s, x, y) => { if (lit) return; const c = shade((s.r - s.l) * 0.92); ctx.drawImage(c, Math.round(x * 2 - c.width / 2 + 5) / 2, Math.round(y * 2 - c.height * 0.62) / 2, c.width / 2, c.height / 2); };
  // calmer (tone 3, 4): fewer small pieces lying about; the ruins, houses and mills stay
  const P = (PLACES[o.realm] || []).filter(([k, i, x, y]) => k !== "small" || [9, 10, 15].includes(i) || hash(x, y, 11) >= FEW).map(([k, i, x, y]) => ({ s: S[k][i], x, y, k }));
  // wood=1: no cave; the road comes out of dense forest (owner, 2026-12-27: "dense forest entrances instead of the caves"). Trees stand close along both
  // sides of the road's first stretch; the near side's crowns hang right over it, so the goblins walk out from behind the leaves.
  const wood = o.q.get("wood"), [ax, ay] = o.game.posAt(0), [bx, by] = o.game.posAt(70), wl = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / wl, uy = (by - ay) / wl, DEEP = 74;
  const gx = 0, gy = gate ? Math.round(ay - gate.cy / 2) : 0, inGate = (x, y) => gate && x < gx + 160 && y > gy - 20 && (y < gy + 176 || (x < gx + 104 && y < gy + 206));
  const mi = gate ? -1 : Number(wood) - 2, GM = mi >= 0 ? { s: S.wood[mi], x: Math.round(ax + ux * [46, 46, 30][mi] - MOUTH[mi].m[0] / 2), y: Math.round(ay + uy * [46, 46, 30][mi] - MOUTH[mi].m[1] / 2) } : null;
  if (wood) {
    const put = (a, off, seed) => { const x = ax + ux * a - uy * off + (hash(a, off, seed) - .5) * 9, y = ay + uy * a + ux * off + (hash(a, off, seed + 1) - .5) * 6, r = hash(a, off, seed + 2), i = Math.floor(hash(a, off, seed + 3) * 4);
      if (inGate(x, y) || y < 4 || y > 590 || nearestOnPath(x, y - 2).d < 33 || (GM && x > GM.x - 6 && x < GM.x + 134 && y > GM.y + 40 && y < GM.y + 186)) return;
      P.push({ s: r < .45 ? S.oakB[[0, 1, 3, 1][i]] : r < .85 ? S.oakA[i] : S.pine[i], x, y, k: "wood", o: 1 }); };
    // near side (its crowns cover the road), then the far side, then the thicket behind each
    for (const [off, a0, a1, st] of [[39, -34, DEEP - 8, 17], [58, -34, DEEP + 4, 21], [80, -30, DEEP - 6, 24], [104, -30, DEEP - 24, 27], [-37, -34, DEEP + 2, 19], [-56, -34, DEEP + 10, 21], [-78, -30, DEEP, 24], [-102, -30, DEEP - 16, 27]]) for (let a = a0; a <= a1; a += st) put(a, off, 21);
  }
  const mine = new Map(); for (const d of DECOR) { const s = pickOf(d); if (s) mine.set(d, s); }
  const foot = (d) => (d.t === "rock" || d.t === "marram" ? 6 : d.t === "watermill" ? 14 : 10);
  // a lone tree whose crown would hang over the lanes is left out of this test
  for (const [d, s] of mine) if (!d.forest && d.t !== "watermill" && d.t !== "rock" && nearestOnPath(d.x, d.y + 10 - 34).d < 32 + (s.r - s.l) / 4 * 0.8) mine.set(d, d.t === "pine" ? null : S.small[Math.floor(hash(d.x, d.y, 8) * 3)]);
  if (gate) for (const [d] of mine) if (inGate(d.x, d.y)) mine.set(d, null);
  if (FEW) for (const [d] of mine) if (!d.forest && d.t !== "watermill" && d.t !== "tree" && hash(d.x | 0, d.y | 0, 12) < FEW * 0.8) mine.set(d, null);
  const R = I.register, none = () => {};
  R("frame", none); R("ground", none); R("groundMarks", none); R("over", none); R("overCastle", none);
  // castle=A|B|C: a PixelLab castle over the game's own. A, B: the one picture (344 board units of wall, its gate on the road's middle); C: cut to this board's whole
  // wall by art/maps/tools/castle_run.py. works=1: every crew on it (the upper ballista steps down 14 onto C's deck: its spot moves when this goes in)
  // castle=D|E|F|G|H (the fresh round): whole castles seen from the front, one picture each, their gate stood on the road's end; our wood fills the rest of the strip for now
  const NEW = { D: [195, 445, 30, [[218, 208], [343, 186], [168, 528], [308, 600]]], E: [135, 570, 60, [[110, 385], [180, 308], [198, 415], [230, 478]]], F: [190, 440, 44, [[242, 188], [193, 290], [350, 222], [312, 335]]],
    G: [180, 465, 40, [[210, 205], [155, 528], [320, 600], [352, 180]]], H: [185, 440, 6, [[247, 135], [230, 232], [242, 490], [240, 590]]] }[o.q.get("castle")];
  if (NEW) { const [gx, gy, sx, decks] = NEW, cv = await load(`${T}castle2/${o.q.get("castle")}.png`), cy = o.game.PTS[o.game.PTS.length - 1][1], X = 1296 + sx, Y = Math.round(cy * 2 - gy + 14), men = await Promise.all([0, 1, 2, 3].map((i) => load(`/art/halls/game/archer/clips/briar1_idle/0${i}.png`)));
    const back = [], front = []; for (let i = 0; i < 90; i++) { const x = 746 + (i % 6) * 18 + (hash(i, 3, 41) - 0.5) * 12, y = Math.floor(i / 6) * 42 - 8 + (i % 2) * 18 + (hash(i, 5, 42) - 0.5) * 10, r = hash(i, 9, 43); (y * 2 < Y + 150 ? back : y * 2 > Y + ({ E: 660, F: 640, H: 700 }[o.q.get("castle")] || 690) ? front : []).push([r < 0.4 ? S.pine[i % 4] : r < 0.8 ? S.oakA[i % 4] : S.oakB[[0, 1, 3, 0][i % 4]], x, y]); }
    for (const p of P) if (p.x > 704 && p.x < 760 && p.y < Y / 2 + 170) back.push([p.s, p.x, p.y]);
    for (const [d, k] of mine) if (k && k.cv && d.x > 700 && d.x < 760 && d.y < Y / 2 + 170) back.push([k, d.x, d.y + (o.game.treeLift ? 0 : 0)]);   // the strip's fresh ground must not slice what stands beside it
    if ("DFG".includes(o.q.get("castle"))) for (const [k, x, dy] of (o.q.get("castle") === "F" ? [["pine", 733, 628], ["pine", 744, 650], ["oakB", 760, 668]] : [["pine", 741, 706], ["oakB", 757, 722], ["pine", 730, 730]])) front.push([S[k][1], x, (Y + dy) / 2]);
    for (const l of [back, front]) l.sort((a, b) => a[2] - b[2]); if (o.q.get("bare")) back.length = front.length = 0;
    R("overCastle", (ctx, g) => { ctx.save(); ctx.imageSmoothingEnabled = false; const gr = o.realm === "gullwick" && wat.length ? wat[Math.floor((g.time * 1000 + o.at) / 190) % wat.length] : ground;
      ctx.drawImage(gr, 1456, 0, 224, 1120, 728, 0, 112, 560); { const y0 = Math.round(cy * 2 - 84); ctx.drawImage(gr, 1408, y0, 48, 168, 704, y0 / 2, 24, 84); } for (const [k, x, y] of back) stamp(ctx, k, x, y); { const hh = o.q.get("castle") === "F" ? 580 : 688; ctx.drawImage(cv, 0, 0, 384, hh, X / 2, Y / 2, 192, hh / 2); }
      const f = men[Math.floor(g.time * 4) % 4]; for (const [dx, dy] of decks) ctx.drawImage(f, (X + dx - f.width / 2) / 2, (Y + dy - 60) / 2, f.width / 2, f.height / 2);
      for (const [k, x, y] of front) stamp(ctx, k, x, y); ctx.restore(); }); }
  const cas = NEW ? null : o.q.get("castle"); if (cas) { const run = cas === "C", im = await load(`${T}castle/${run ? "C_" + o.realm : cas}.png`), cy = o.game.PTS[o.game.PTS.length - 1][1], top = run ? 0 : Math.round((cy - { A: 130, B: 137 }[cas]) * 2) / 2, hh = im.height / 2;
    R("overCastle", (ctx, g) => { ctx.save(); ctx.imageSmoothingEnabled = false; const gr = o.realm === "gullwick" && wat.length ? wat[Math.floor((g.time * 1000 + o.at) / 190) % wat.length] : ground;
      const cx = run ? 734 : 744; ctx.drawImage(gr, cx * 2, top * 2, 1680 - cx * 2, hh * 2, cx, top, 840 - cx, hh); ctx.drawImage(im, 648, top, 192, hh); ctx.restore();
      if (o.q.get("works")) for (const up of run ? [1, 0] : [0]) { ctx.save(); ctx.beginPath(); if (run) { if (up) ctx.rect(740, cy - 125, 50, 41); else { ctx.rect(690, 0, 150, cy - 125); ctx.rect(690, cy - 84, 150, 600); } if (up) ctx.setTransform(ctx.getTransform().translate(0, 14)); if (up) { ctx.beginPath(); ctx.rect(740, cy - 125, 50, 41); } ctx.clip(); } o.game.drawCastleWorks(ctx, g); ctx.restore(); } }); }
  // under a low sun the game's own long shadows are cast from these pictures' silhouettes
  const cast = (s, x, y, k, lift) => ({ sp: s, x, y, lift: lift || 0, mirror: false, round: !WIDE.has(k) });
  R("shadowExtras", () => P.map((p) => cast(p.s, p.x, p.y, p.k)));
  R("shadowItem", (d) => { const s = mine.get(d), up = s && d.forest ? treeLift(d) : 0; return s && up >= 0 ? cast(s, d.x - (d.t === "watermill" ? 9 : 0), d.y + foot(d), d.t === "watermill" ? "mill" : "tree", up) : null; }); R("key", () => "pxl" + Math.random());
  R("bakeWater", (ctx) => {
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(ground, 0, 0, 840, 560);
    if (wood) for (let j = Math.max(0, ay - 150) | 0; j < Math.min(560, ay + 170); j++) for (let i = 0; i < 260; i++) {   // the shade under the leaves, in hard steps
      const a = (i - ax) * ux + (j - ay) * uy, off = -(i - ax) * uy + (j - ay) * ux, e = a + (hash(i >> 1, j >> 1, 9) - .5) * 9 + Math.abs(off) * .12; const n = Math.abs(off); if (n > 118 || e > (n < 32 ? DEEP + 34 : DEEP + 2 - Math.max(0, n - 50) * .7)) continue;
      ctx.fillStyle = `rgba(10,40,30,${e < 22 ? .74 : e < 50 ? .58 : e < DEEP ? .4 : .2})`; ctx.fillRect(i, j, 1, 1);
    }
    // the wood's floor: the same meadow in shade, in three hard steps
    const c = document.createElement("canvas"); c.width = 840; c.height = 560; const x = c.getContext("2d");
    for (let j = 0; j < 560; j += 1) for (let i = 0; i < 260; i += 1) { const f = forestDepthAt(i, j) + (hash(i >> 1, j >> 1, 5) - .5) * 7; if (f <= -4) continue; const n = nearestOnPath; const a = f > 26 ? 0.62 : f > 9 ? 0.46 : 0.24; x.fillStyle = `rgba(${INK},${a * W})`; if (f > 60 || i % 2 === 0 || true) x.fillRect(i, j, 1, 1); }
    ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = 1;
    // never over the road
    ctx.globalCompositeOperation = "source-over"; const road = x; road.globalCompositeOperation = "destination-out"; for (let j = 0; j < 560; j += 2) for (let i = 0; i < 260; i += 2) if (nearestOnPath(i, j).d < 32) road.fillRect(i, j, 2, 2);
    ctx.drawImage(c, 0, 0, 840, 560);
    if (gate) ctx.drawImage(GP[0], gx, gy, 160, 160);
    if (GM) ctx.drawImage(GM.s.cv, GM.x, GM.y, GM.s.cv.width / 2, GM.s.cv.height / 2);
    for (const [d, s] of mine) if (s) under(ctx, s, d.x - (d.t === "watermill" ? 9 : 0), d.y + foot(d));
    for (const p of P) under(ctx, p.s, p.x, p.y);
    ctx.restore();
  });
  R("waterLive", (ctx, g) => { if (wat.length) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(wat[Math.floor(((g && g.time * 1000) + o.at) / 110) % wat.length], 0, 0, 840, 560); ctx.restore(); } });
  // a coast: after the game's own shore lines (drawn with the road marks), so only this sea shows
  const wash = (ctx, g) => { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(wat[Math.floor((g.time * 1000 + o.at) / 190) % wat.length], 0, 0, 840, 560); ctx.restore(); };
  if (o.realm === "gullwick" && wat.length) R("bridgesBack", wash);
  R("owns", () => true);
  R("drawDecor", (ctx, d) => { const s = mine.get(d), up = s && d.forest ? treeLift(d) : 0; if (s && up >= 0) stamp(ctx, s, d.x - (d.t === "watermill" ? 9 : 0), d.y + foot(d) - up); });
  const stand = (list, ctx) => { if (gate) list.push({ y: gy + gate.foot / 2, fn: () => ctx.drawImage(GP[1], gx, gy, 160, 160) }); if (GM) for (const [a, b, c, d, f] of MOUTH[mi].front) list.push({ y: GM.y + f / 2, fn: () => ctx.drawImage(GM.s.cv, a, b, c - a, d - b, GM.x + a / 2, GM.y + b / 2, (c - a) / 2, (d - b) / 2) }); for (const p of P) list.push({ y: p.y, fn: () => stamp(ctx, p.s, p.x, p.y) }); }; R("drawables", stand);
  // the little animals (concept/pixellab-animals.js), with the game's own robins, butterflies, squirrel, owl and fireflies beside them; animals=0: none
  if (o.q.get("animals") !== "0") {
    const A = await import("/concept/pixellab-animals.js"), L = await import("/src/render/overhaul/life.js"), T_ = o.game;
    const clear = (x, y, m) => x > 14 && y > 14 && x < 720 && y < 546 && nearestOnPath(x, y).d > 33 + m && !T_.inRiver(x, y, 6) && !(T_.COAST && T_.inSea(x, y, (T_.COAST.sand || 0) + 8)) && forestDepthAt(x, y) < -8 && !P.some((p) => p.k !== "small" && p.k !== "wood" && Math.abs(p.x - x) < (p.s.r - p.s.l) / 4 + 6 && y > p.y - 34 && y < p.y + 6);
    const edges = []; for (let u = 70; u < 500; u += 23) for (let v = 0; v < 420; v += 2) if (forestDepthAt(v, u) < -14) { if (v > 0) edges.push([v + 12, u, -26, 4]); break; }
    const lone = [...mine].filter(([d, q]) => q && !d.forest && ["tree", "pine", "willow"].includes(d.t) && q.b - q.t > 60).map(([d, q]) => ({ x: d.x, foot: d.y + 10, kind: d.t === "tree" ? "oak" : d.t, crownTop: d.y + 10 - (q.b - q.t) / 2 + 1, crownX: d.x }));
    const DOOR = { 0: [85, 106], 2: [86, 99], 3: [60, 104] }, cp = (PLACES[o.realm] || []).find(([k]) => k === "cottage"), cs = cp && S.cottage[cp[1]], door = cp && DOOR[cp[1]] ? [cp[2] + (DOOR[cp[1]][0] - cs.fx) / 2, cp[3] + (DOOR[cp[1]][1] - cs.b) / 2 + 4, cp[3], cp[2]] : null;
    const B_ = await A.animals(o, { door, clear, edges, lone: lone.map((t) => [t.x, t.foot]), water: (x, y) => T_.inRiver(x, y, -9) && nearestOnPath(x, y).d > 60 });
    const C = L.layLife("pxl" + o.realm, { lone, front: [], edges, clear, road: (x, y) => nearestOnPath(x, y).d, away: (x, y) => [x, y] }); C.deer = []; C.rabbit = [];
    R("drawables", (list, ctx, g) => { stand(list, ctx, g); B_.use(ctx); B_.list(list, g); L.lifeDrawables(list, ctx, g, C); }); R("over", (ctx, g) => L.lifeOver(ctx, g, C)); window.__an = B_.all;
  }
  window.__px = { o, S };
}
