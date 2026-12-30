// ============ THE CRISP FINISH ============ (owner, 2026-12-30: "make the art in the same crispy pixels style of the rest of the game")
// A second way for the small 3D pixel renderer (castle-3d-kit.js) to turn what it sees into pixels: hard flat tones, sparse ordered texture, and a one-pixel
// tinted line where parts meet or a plane turns, as the board's own cottage is drawn. A city asks for it, nothing else changes:
//     import { crisp } from "/concept/castle-crisp.js";      S = scene({ ..., crisp: crisp(2) })
// STRENGTHS   1  the lines and flat tones only, the city's own textures cleaned of lone pixels     2  the textures redrawn too, sparse and on a rhythm (use this)     3  boldest: bigger courses, fewer marks, black lines
// HOW IT WORKS   run() lends the renderer the redrawn materials below while a picture is painted (and gives the old ones back); px() is told every pixel's light and texture step apart;
//   finish() snaps the light to whole steps a plane, squares off cast shadows, drops lone pixels, then draws the lines. Every colour is one of the city's own palettes (PAL).
import { rnd, lump, mod } from "/concept/castle-3d-kit.js";
const fl = Math.floor, SET = {
  1: { mats: false, wear: 1, sil: 0, over: 1, turn: 2 },          // sil / over / turn: the tone of the outline, of the line behind a part, of the line where planes meet
  2: { mats: true, big: 1, sil: 0, over: 0, turn: 1 },
  3: { mats: true, big: 1.5, bold: true, sil: 0, over: 0, turn: 0 },
};

// ---- the redrawn surfaces ---- each returns [palette, whole steps from the face's own tone]; c as in castle-3d-kit.js. k = how big the pattern runs
const moss = (c, amt, s = 6) => amt > 0 && lump(c.W[0] / 2, c.W[1] / 2, s, 61) * 0.8 + lump(c.W[0] / 2, c.W[1] / 2, 2, 62) * 0.2 < amt * 0.9;     // moss lies in whole patches
const green = (c) => ["g2moss", lump(c.W[0] / 2, c.W[1] / 2, 2.4, 63) < 0.36 ? -1 : 0];
const blocks = (c, w, h, quiet = 0.35) => { const row = fl(c.v / h), a = c.u + rnd(row, c.seed, 3) * w, n = fl(a / w), fu = a - n * w, fv = c.v - row * h, r = rnd(n, row, c.seed + 5), q = rnd(n * 3, row, c.seed + 9); return { joint: (fv < c.pv && q > quiet * 0.3) || (fu < c.pu && q > quiet), r, q }; };
const redrawn = (old, k) => {
  const M = {}, orig = (n) => old[n];
  // walls of stone: flat blocks, a joint one step down, here and there a whole block darker or lighter
  M.g2wall = (c) => { const was = orig("g2wall")({ ...c, o: { ...c.o, moss: 0 } }); if (!was || was[0] !== (c.o.pal || "g2stone")) return was && [was[0], Math.round(was[1])]; const skew = Math.min(Math.abs(c.n[0]), Math.abs(c.n[1])) > 0.2 && c.n[2] < 0.5 && !c.o.sw, w = (c.o.sw ?? 9) * k * (skew ? 1.35 : 1), h = (c.o.sh ?? 4.6) * k * (skew ? 1.5 : 1), b = blocks(c, w, h, skew ? 0.55 : 0.35);   // (a wall turned to the screen: its joints climb in steps, so it has fewer)
    if (moss(c, (c.o.moss ?? 0.2) * (c.v < 9 ? 1.15 : c.n[2] > 0.5 ? 1.3 : 0.9))) return b.joint ? ["g2moss", -1] : green(c); return [c.o.pal || "g2stone", b.joint ? -1 : b.r < 0.1 ? -1 : b.r > 0.92 ? 1 : 0]; };
  M.g2cap = (c) => { const was = orig("g2cap")(c); if (!was) return null; return moss(c, (c.o.moss ?? 0.26) * 0.9) ? green(c) : [c.o.pal || "g2pale", 0]; };
  M.g2walk = (c) => { const h = 5 * k, w = 8 * k, row = fl(c.y / h), a = c.x + (row % 2) * w * 0.5, e = mod(c.y, h) < 0.7 || mod(a, w) < 0.5, r = rnd(fl(a / w), row, 68); if (moss({ W: [c.x * 2, c.y * 2] }, 0.27, 9)) return green(c); return ["g2stone", e ? -1 : r < 0.14 ? -1 : 0]; };
  // logs: a light top, a flat side, a dark line between
  M.g2logh = (c) => { const was = orig("g2logh")(c); if (was && was[0] === "g2cut" && c.len / 2 - Math.abs(c.u) >= 1) return was; if (was && !["g2cut", c.o.pal || "g2log"].includes(was[0])) return was; const h = c.o.lh ?? 2.7, r = fl(c.v / h), f = c.v - r * h, e = (c.len || 20) / 2 - Math.abs(c.u); if (f < c.pv) return [e < 1 ? "g2cut" : c.o.pal || "g2log", -2]; if (e < 1) return ["g2cut", -1]; return [c.o.pal || "g2log", f > h - c.pv * 1.02 ? 1 : 0]; };
  M.g2logv = (c) => [c.o.pal || "g2log", Math.round(c.o.t0 || 0) + (c.o.fire && c.v > c.high - 5 ? -2 : 0) + (rnd(c.seed, fl(c.v / 5), 69) < 0.4 && Math.abs(c.u - (rnd(c.seed, fl(c.v / 5), 70) - 0.5) * 2) < 0.3 && mod(c.v, 5) < 3 ? -1 : 0)];
  M.g2tip = () => ["g2cut", 0]; M.g2beam = (c) => [c.o.pal || "g2beam", Math.round((c.o.t0 || 0) + 0.3)]; M.g2flat = (c) => [c.o.pal || "g2cream", Math.round(c.o.t0 || 0)];
  // boards: a line between, one board in six darker, an end joint now and then
  const board = (a, p, b, q, w, c, pal, end = 23) => { const n = fl(a / w), f = a - n * w, r = rnd(n, c.seed, 73); return [pal, f < p ? -2 : mod(b + r * end, end) < q ? -1 : r < 0.17 ? -1 : 0]; };
  M.g2deck = (c) => (moss(c, 0.12, 5) ? green(c) : c.o.along ? board(c.v, c.pv, c.u, c.pu, 2.5 * k, c, c.o.pal || "g2log") : board(c.u, c.pu, c.v, c.pv, 2.5 * k, c, c.o.pal || "g2log"));
  M.g2planks = (c) => board(c.v, c.pv, c.u, c.pu, 2.75, c, "g2log", 18);
  M.g2board = (c) => { const was = orig("g2board")(c); if (was && was[0] !== (c.o.pal || "g2log")) return was; return board(c.u, c.pu, c.v, 0, 2.3 * k, c, c.o.pal || "g2log"); };
  // straw: thick courses, each with a combed dark lip, and short strokes set on a rhythm between
  M.g2thatch = (c) => { const was = orig("g2thatch")({ ...c, o: { ...c.o, moss: 0 } }); const pal = c.o.pal || "g2gold0"; if (!was || was[0] !== pal) return was; if (moss(c, (c.o.moss ?? 0.16) * 0.8, 7)) return green(c);
    const L = 5.6 * k, w = 1.5, col = fl(c.u / w), j = [0, 0.9, 0.3, 1.1][mod(fl(col / 2) * 3 + fl(col / 7), 4)] * (c.pu > 0.62 ? 0 : Math.min(1, 0.6 / c.pv)), v = c.v + j, row = fl(v / L), f = v - row * L, fu = c.u - col * w;
    if (c.v < c.pv * 2 && !c.o.up) return [pal, -2]; if (row > 0 && f < c.pv * 1.3) return [pal, -2]; const s = mod(col * 3 + row * 5, 7), z = f - L * 0.3 - (s % 3) * L * 0.13; return [pal, fu < c.pu && s < (c.pu > 0.62 ? 2 : 3) && z > 0 && z < L * 0.32 ? -1 : 0]; };
  M.g2eave = (c) => [c.o.pal || "g2gold0", mod(fl(c.u / 0.7), 3) ? -1 : -2];
  // slates and shingles: courses with a dark lower edge, the joints only half a slate high
  M.g2shing = (c) => { const pal = c.o.pal || "g2bark0", was = orig("g2shing")({ ...c, o: { ...c.o, moss: 0 } }); if (!was || was[0] !== pal) return was; const h = (c.o.th ?? 2.4) * 1.5 * k, w = 4 * k, row = fl(c.v / h), fv = c.v - row * h, a = c.u / w + (row % 2) * 0.5, n = fl(a), fu = mod(a, 1), r = rnd(n, row, c.seed); if (moss(c, (c.o.moss ?? 0.2) * 0.9, 7)) return fv < c.pv ? ["g2moss", -1] : green(c); return [pal, fv < c.pv ? -2 : fu < c.pu / w && fv < h * 0.62 && r > 0.5 ? -1 : r < 0.07 ? -1 : r > 0.93 ? 1 : 0]; };
  M.g2daub = (c) => { const was = orig("g2daub")(c); return was && [was[0], was[0] === "g2beam" ? 0 : was[0] === (c.o.pl || "g2cream") ? 0 : was[1]]; };
  M.g2wattle = (c) => { const r = fl(c.v / 1.6), a = mod(c.u + (r % 2) * 1.6, 3.2); return ["g2bark0", mod(c.v, 1.6) < c.pv ? -2 : a < 1.6 ? 1 : 0]; };
  // grass in soft-edged flats, tufts of three pixels; a road with a firm edge and a few stones
  M.g2ground = (c) => { const was = orig("g2ground")(c); if (!was) return null; const x = c.W[0], y = c.W[1]; if (was[0] === "g2grass") { const g = lump(x / 2, y / 2, 13, 46), gx = fl(x / 3), y2 = y + gx * 4, gy = fl(y2 / 7), r = rnd(gx, gy, 47), tx = mod(x, 3) - fl(r * 40) % 3, ty = mod(y2, 7) - fl(r * 90) % 4; return ["g2grass", (g < 0.33 ? 0 : 1) + (c.n[2] < 0.93 && c.n[0] < 0 ? -1 : 0) + (r < 0.42 && tx === 0 && ty >= 0 && ty < 4 ? (g < 0.33 ? 1 : -1) : 0)]; }
    if (was[0] === "gold" || was[0] === "snow") return was; if (was[0] === "g2road") { const g = lump(x / 2, y / 1.4, 9, 97), r = rnd(fl(x / 4), fl(y / 3), 98); return was[1] === -1.6 ? ["g2road", -2] : ["g2road", r < 0.03 && mod(x, 4) < 2 && mod(y, 3) < 1 ? -2 : g > 0.62 ? 1 : 0]; } return [was[0], Math.round(was[1])]; };
  M.leaf = (c) => { const was = orig("leaf")(c); if (!was) return null; const q = lump(c.W[0], c.W[1], 3.4, 55); return [was[0], q > 0.62 ? 1 : q > 0.36 ? 0 : -1]; };
  return M;
};

export const crisp = (strength = 2, more = {}) => {
  const Q = { ...SET[strength], ...more }; let Df = null, Dt = null, To = null, lastN = 0;
  return { strength,
    run(render, MATS) { Df = null; if (!Q.mats) return render(); const M = redrawn({ ...MATS }, Q.big), was = {}; for (const n in M) if (MATS[n]) { was[n] = MATS[n]; MATS[n] = M[n]; } try { return render(); } finally { Object.assign(MATS, was); } },
    px(k, n, df, dt, tone) { if (!Df || lastN !== n) { lastN = n; Df = new Float32Array(n); Dt = new Float32Array(n); To = new Float32Array(n); } Df[k] = df; Dt[k] = dt; To[k] = tone; },
    finish: (B) => finish(B, Q, Df || new Float32Array(B.VW * B.VH), Dt || new Float32Array(B.VW * B.VH), To || new Float32Array(B.VW * B.VH)) };
};

const lum = (c) => c[0] * 0.35 + c[1] * 0.5 + c[2] * 0.15;
const finish = ({ VW, VH, Zb, Id, Pl, Tn, Nr, Part, Em, Spr, objs, PAL, names, DAY }, Q, Df, Dt, To) => {
  const n = VW * VH, T = new Int8Array(n).fill(-1), out = new Int32Array(n).fill(-1), key = names.indexOf("g2key"), N4 = [-1, 1, -VW, VW];
  const inside = (k, d) => { const q = k + d, x = k % VW; return q >= 0 && q < n && !(d === -1 && x === 0) && !(d === 1 && x === VW - 1); };
  // ---- every part numbered, measured ----
  const P = new Int32Array(n), at = new Map(), parts = [null]; let lp = null, li = 0;
  for (let k = 0; k < n; k++) { if (Id[k] <= 0) { P[k] = Id[k] < 0 ? -1 : 0; continue; } if (Part[k] !== lp) { lp = Part[k]; li = at.get(lp); if (li === undefined) { li = parts.length; at.set(lp, li); parts.push({ n: 0, l: 0, x0: 1e9, x1: -1, y0: 1e9, y1: -1, o: objs[Id[k]], id: Id[k], face: Part[k] % 16 }); } } P[k] = li; }
  // one surface built in slices (the gate's face over its arch) counts as one part
  const up = parts.map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let k = 0; k < n; k++) if (P[k] > 0) for (const d of [1, VW]) { const q = k + d; if (!inside(k, d) || P[q] <= 0 || P[q] === P[k] || Math.abs(Zb[q] - Zb[k]) > 1.6) continue; const a = parts[P[k]], b = parts[P[q]]; if (a.face !== b.face || a.o.kind !== b.o.kind || a.o.kind === "field" || typeof a.o.o.mat !== "function" || a.o.o.mat !== b.o.o.mat || Nr[k * 3] * Nr[q * 3] + Nr[k * 3 + 1] * Nr[q * 3 + 1] + Nr[k * 3 + 2] * Nr[q * 3 + 2] < 0.995) continue; const x = root(P[k]), y = root(P[q]); if (x !== y) up[Math.max(x, y)] = Math.min(x, y); }
  const whole = new Map(); for (let k = 0; k < n; k++) if (P[k] > 0) { P[k] = root(P[k]); const p = parts[P[k]], x = k % VW, y = fl(k / VW); p.n++; p.l += Df[k]; whole.set(p.id, (whole.get(p.id) || 0) + 1); if (x < p.x0) p.x0 = x; if (x > p.x1) p.x1 = x; if (y < p.y0) p.y0 = y; if (y > p.y1) p.y1 = y; }
  for (const p of parts) if (p) { p.l /= p.n || 1;  p.thin = p.n / Math.max(p.x1 - p.x0 + 1, p.y1 - p.y0 + 1); { const w = whole.get(p.id) || 0; p.shy = (p.thin < 0.9 && p.n > 3 && p.n < 0.3 * w) || (p.n < 5 && w > 40); } p.tiny = p.n < 14 || p.thin < 2.2; p.field = p.o.kind === "field"; }
  const lend = (k, a) => { P[k] = P[a]; Pl[k] = Pl[a]; Df[k] = Df[a]; Dt[k] = Dt[a]; To[k] = To[a]; Zb[k] = Zb[a]; Em[k] = Em[a]; for (let m = 0; m < 3; m++) Nr[k * 3 + m] = Nr[a * 3 + m]; };
  // ---- a face seen so nearly edge-on that only a dotted row of it shows is given to its neighbour ----
  for (let y = 1; y < VH - 1; y++) for (let x = 1; x < VW - 1; x++) { const k = y * VW + x, p = parts[P[k]]; if (P[k] <= 0 || !p || !p.shy || (Em[k] === 1 && p.n > 4)) continue; let b = -1; for (const d of N4) { const a = k + d; if (P[a] > 0 && P[a] !== P[k] && !parts[P[a]].shy && !parts[P[a]].field && Em[a] !== 1 && (b < 0 || parts[P[a]].n > parts[P[b]].n)) b = a; } if (b >= 0) lend(k, b); }
  // ---- a sliver of an end face showing in the seam of one surface (a swept roof is built in slices) joins the surface ----
  for (let y = 1; y < VH - 1; y++) for (let x = 1; x < VW - 1; x++) { const k = y * VW + x; if (P[k] <= 0 || parts[P[k]].thin >= 1.8 || Em[k] === 1) continue; for (const d of [1, VW]) { const a = k - d, b = k + d; if (P[a] <= 0 || P[b] <= 0 || P[a] === P[k] || P[b] === P[k] || Pl[a] !== Pl[b] || names[Pl[a]] === "gold" || Math.abs(Zb[a] - Zb[b]) > 3 || Zb[k] < Math.min(Zb[a], Zb[b]) - 0.8 || Nr[a * 3] * Nr[b * 3] + Nr[a * 3 + 1] * Nr[b * 3 + 1] + Nr[a * 3 + 2] * Nr[b * 3 + 2] < 0.95) continue; lend(k, a); break; } }
  // ---- cast shadows: whole pieces with a clean edge ----
  let Sh = new Uint8Array(n); for (let k = 0; k < n; k++) Sh[k] = Em[k] === 3 ? 1 : 0;
  for (let r = 0; r < 3; r++) { const S2 = Sh.slice(); for (let y = 1; y < VH - 1; y++) for (let x = 1; x < VW - 1; x++) { const k = y * VW + x; if (P[k] <= 0 || Em[k] === 1 || Em[k] === 2) continue; let a = 0, m = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = k + j * VW + i; if (P[q] === P[k]) { m++; a += Sh[q]; } } S2[k] = a * 2 > m ? 1 : a * 2 < m ? 0 : Sh[k]; } Sh = S2; }
  const gold = names.indexOf("gold"), lawn = names.indexOf("g2grass"), FINE = /banner|pen$|carve/, fine = parts.map((p) => p && (FINE.test(p.o.o.mat || "") || p.o.o.mat?.length === 1 || (typeof p.o.o.gmat === "function" && (p.face === 2 || p.face === 3))));
  // ---- the flat tones ----
  for (let k = 0; k < n; k++) { if (Id[k] <= 0 || Pl[k] === key) continue; if (Em[k] === 1) { T[k] = Math.max(1, Math.min(7, Math.round(Tn[k]))); continue; } if (Em[k] === 2) { T[k] = Math.max(0, Math.min(3, Math.round(Tn[k]))); continue; }
    let b = Math.round(1.8 + Df[k] * 4.2 + To[k]); const d = Dt[k], q = d <= -1.5 ? -2 : d <= -0.55 ? -1 : d >= 2.5 ? 2 : d >= 0.65 ? 1 : 0; if (Sh[k]) b = Math.min(b, Math.round(2 + Df[k] * 1.5 + To[k])); const gilt = Pl[k] === gold; if (Pl[k] === lawn && !Sh[k]) b = Math.round(4 + To[k]);   // a lit lawn is the board's own grass at every hour
    const m = b < 4 && !fine[P[k]] ? Math.max(-1, q) : q;      // marks lie lighter on a shaded plane
    T[k] = Math.max(gilt ? 3 : 1, Math.min(7, b + (Sh[k] && !gilt ? Math.min(0, Math.max(-1, m)) : m))); }
  // ---- no lone pixels ---- (not in what is drawn a pixel at a time: a crest, a carved wave)
  for (let r = 0; r < (Q.wear ? 3 : 1); r++) { const T2 = T.slice(); for (let k = 0; k < n; k++) { if (T[k] < 0 || Em[k] === 1 || Em[k] === 2 || fine[P[k]] || (parts[P[k]]?.field && /snow|gold/.test(names[Pl[k]]))) continue; let same = 0, m = 0; const c = {}; for (const d of [-1, 1, -VW, VW, -VW - 1, -VW + 1, VW - 1, VW + 1]) { const q = k + d; if (q < 0 || q >= n || P[q] !== P[k] || T[q] < 0) continue; m++; if (T[q] === T[k] && Pl[q] === Pl[k]) same++; else { const g = T[q] * 256 + Pl[q]; c[g] = (c[g] || 0) + 1; } } if (m < 4 || same > (Q.wear ? 2 : 0)) continue; let b = 0, bg = null; for (const g in c) if (c[g] > b) { b = c[g]; bg = +g; } if (bg !== null && b >= (Q.wear ? 4 : 3)) { T2[k] = bg >> 8; Pl[k] = bg & 255; } } T.set(T2); }
  // ---- the lines ---- 3 the outline, 2 behind a nearer part, 1 where two parts meet or a plane turns: always on ONE side only, the farther or the darker, so a line is one pixel wide
  const flat = new Map(), pair = (a, b) => (a < b ? a * 1e6 + b : b * 1e6 + a), same = (k, q) => Pl[k] === Pl[q] && Nr[k * 3] * Nr[q * 3] + Nr[k * 3 + 1] * Nr[q * 3 + 1] + Nr[k * 3 + 2] * Nr[q * 3 + 2] > 0.96;
  for (let k = 0; k < n; k++) if (P[k] > 0) for (const d of [1, VW]) { if (!inside(k, d)) continue; const q = k + d; if (P[q] <= 0 || P[q] === P[k] || !same(k, q)) continue; const g = pair(P[k], P[q]), e = flat.get(g) || flat.set(g, [0, 0]).get(g); e[0]++; e[1] += Math.abs(Zb[q] - Zb[k]); }   // two pieces of one surface (a leaning chimney, a roof in two lifts): a line all along or none
  const L = new Uint8Array(n), Lp = new Uint8Array(n), col = (k) => PAL[names[Pl[k]]][Math.max(0, T[k])];
  for (let k = 0; k < n; k++) { const p = parts[P[k]] || null; if (!p || P[k] < 0) continue; if (T[k] < 0) continue;
    for (const d of N4) { if (!inside(k, d)) continue; const q = k + d; if (!Id[q]) { if (L[k] < 3 && !p.field) { L[k] = 3; Lp[k] = Pl[k]; } continue; } if (Id[q] < 0 || P[q] === P[k]) continue; const o = parts[P[q]], z = Zb[q] - Zb[k], fp = flat.get(pair(P[k], P[q])); if (fp && fp[1] / fp[0] < 1.3) continue;
      if (z < -2.2) { if ((o.tiny && (o.thin < 1 || (o.o.o.noline && (o.thin < 1.6 || o.n < 40)))) || (p.tiny && !p.field && !(p.thin < 1.6 && p.n > 10))) continue;   // small things keep their colour, a long sliver of what lies behind becomes the line itself
        if (L[k] < 2) { L[k] = 2; Lp[k] = Pl[q]; } }
      else if (z <= 2.2 && !L[k]) { if (p.tiny || o.tiny || p.field) continue; const mine = o.field ? true : Math.abs(p.l - o.l) > 0.02 ? p.l < o.l : p.id !== o.id ? p.id > o.id : P[k] > P[q]; if (!mine) continue; if (lum(col(q)) < 62 && lum(col(k)) - lum(col(q)) > 30) continue; L[k] = 1; Lp[k] = Pl[k]; } } }
  // where lines crowd into a black lump the inner ones are let go, and so is a lone dot of line
  const L2 = L.slice(); for (let y = 1; y < VH - 1; y++) for (let x = 1; x < VW - 1; x++) { const k = y * VW + x; if (!L[k] || L[k] === 3) continue; let m = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (L[k + j * VW + i]) m++; if (m === 1 || m > 6 || (m > 5 && L[k] === 1)) L2[k] = 0; }
  const w = DAY.on ? DAY.warm : 0, sun = DAY.on ? [1, 3, 5].map((q) => parseInt(DAY.col.slice(q, q + 2), 16) / 255) : [1, 1, 1], shc = DAY.shade;
  for (let k = 0; k < n; k++) { if (T[k] < 0) continue; let t = T[k], pal = Pl[k]; if (L2[k]) { t = L2[k] === 3 ? Q.sil : L2[k] === 2 ? Q.over : Q.turn; pal = Lp[k]; if (L2[k] === 1) t = Math.min(t, T[k] - 1 < 0 ? 0 : Math.max(Q.turn, 0)); }
    const c = PAL[names[pal]][t]; let v = 0; for (let m = 0; m < 3; m++) { let a = c[m]; if (t && Em[k] !== 1) a = Sh[k] ? a * (1 - 0.14 * w) + shc[m] * 0.14 * w : a * (1 + (sun[m] - 1) * 0.3 * w); v = (v << 8) | Math.max(0, Math.min(255, Math.round(a))); } out[k] = v; }
  // ---- a soft picture standing in the town (a shrunk bush, a log: more than 40 colours) is brought to five flat tones, its leaves in clusters, a dark edge round it; what was drawn hard is left alone ----
  if (Q.mats) { const pic = new Map(); for (let k = 0; k < n; k++) if (Id[k] < 0) (pic.get(Part[k]) || pic.set(Part[k], []).get(Part[k])).push(k);
    for (const ks of pic.values()) { if (new Set(ks.map((k) => Spr[k])).size <= 40 || ks.length > 6000) continue; const rgb = (k) => [Spr[k] >> 16, (Spr[k] >> 8) & 255, Spr[k] & 255], mine = (q) => q >= 0 && q < n && Id[q] < 0 && Part[q] === Part[ks[0]], V = new Map();
      const kind = new Map(), KIND = (c) => { const h = Math.max(...c), l = Math.min(...c); return h - l < h * 0.2 ? 0 : c[1] >= c[0] ? 1 : c[0] > c[1] * 1.45 ? 2 : 3; };      // grey, green, red, brown: each keeps a ramp of its own
      for (const k of ks) { const t = [0, 0, 0, 0]; t[KIND(rgb(k))] += 1.5; for (const d of [-1, 1, -VW, VW, -VW - 1, -VW + 1, VW - 1, VW + 1]) if (mine(k + d)) t[KIND(rgb(k + d))]++; kind.set(k, t.indexOf(Math.max(...t))); }
      for (const k of ks) { let a = lum(rgb(k)) * 2, m = 2; for (const d of [-1, 1, -VW, VW]) if (mine(k + d)) { a += lum(rgb(k + d)); m++; } V.set(k, a / m); }
      for (const h of [0, 1, 2, 3]) { const mk = ks.filter((k) => kind.get(k) === h); if (!mk.length) continue; const o = mk.map((k) => V.get(k)).sort((a, b) => a - b), cut = [0.12, 0.4, 0.7, 0.92].map((f) => o[fl(f * (o.length - 1))]), step = (v) => cut.reduce((a, c) => a + (v > c ? 1 : 0), 0), sum = [0, 1, 2, 3, 4].map(() => [0, 0, 0, 0]);
        for (const k of mk) { const c = rgb(k), g = sum[step(V.get(k))]; g[0] += c[0]; g[1] += c[1]; g[2] += c[2]; g[3]++; } const ramp = sum.map((g, i) => [0, 1, 2].map((m) => Math.min(255, Math.round((g[m] / (g[3] || 1)) * [0.74, 0.88, 1, 1.12, 1.22][i]))));
        for (const k of mk) { const edge = [-1, 1, -VW, VW].some((d) => !mine(k + d)), c = edge ? rgb(k).map((v) => Math.round(v * 0.36)) : ramp[step(V.get(k))]; out[k] = (c[0] << 16) | (c[1] << 8) | c[2]; } } } }
  return out;
};
