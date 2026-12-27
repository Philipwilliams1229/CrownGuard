// ============ THE SUN GOING DOWN (2026-11-22; owner's pick: concept C) ============
// Reusable: any painter with a 0..1 "sun clock" can call it (the Blood Moon now; sunsets and night
// maps elsewhere later, notes/wishlist-and-open-threads.md). Nothing here tints the whole board: the sunset is told
// by the WORLD (owner, on a flat orange wash: "someone would think their phone is breaking"):
//   - long shadows: every hall, soldier and ground foe throws a shadow down-right that stretches to
//     ~2.5x as the sun sinks, then draws back in a little and darkens under the moon (owner: "the
//     long shadows should also come back in a bit once the moon goes up")
//   - an amber rim on the figures' sunward edge, strong on the outer line, fading as the moon rises
//     (owner: "a bit more amber, maybe a stronger line on the very outer edge, then have that fade
//     too once the moon rises")
//   - the night (the caller's shade), the lamps and the moon's red come in after.
// Concept and clip: sunset-concepts.html (option C), sunset-anim.html.
import { W, H } from "../data/constants.js";
import { boxOf, boxPad, cutPixels } from "./trim.js";
import { VIEW, isBoardView } from "./view.js";
import { LOD } from "./lod.js";
import { releaseDeep } from "./release.js";
import { onBoard } from "../data/sun.js";

const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// What each part of the scene does at sun clock u (0 day .. 1 full night).
export const sunCurves = (u) => ({
  amber: sm(0, 0.12, u) * (1 - sm(0.5, 0.85, u)),       // the warm rim and rake: up at once, gone as the red takes over
  red: sm(0.45, 1, u),                                   // the moon's red rake, rim and the undead's eyes
  shade: sm(0.3, 0.95, u),                               // the night's shade (ground and actors)
  lamps: sm(0.3, 0.75, u),                               // torches come up as it gets dark
  len: 1 + 1.5 * sm(0, 0.35, u) - 0.9 * sm(0.45, 0.9, u),// shadow length: 2.5x at sunset, 1.6x under the moon
  shadow: sm(0, 0.15, u) * (0.6 + 0.4 * sm(0.45, 0.9, u)), // shadow strength: darker under the moon (it reads on the dark land)
});

// the sun's key light for the figures' rims (pixrigs LIGHTS): far off to the upper left, low
export const SUN_KEY = { x: -170, y: -20, r: 1500, col: "#ff9a2e" };   // deep amber: the burning line must show on pale bone
export const SUN_RIM = 1.8;      // k > 1: past 1 the OUTER LINE alone is stamped again, hot (rigs.js / crews.js; pix.js lightLayer `line`)

// ---- the long shadows: baked per length and width, art-pixel stepped, dithered at the tip ----
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const SHS = new Map();
onBoard(() => { releaseDeep(SHS); SHS.clear(); });   // (cut along the level's own fall)
const DIR = [0.93, 0.37];          // down-right, away from a sun low at the left (the blood moon's sunset)
export const SUN_DIR = DIR;
const BM_RGB = [22, 10, 26];       // the sunset's shadow colour
// The time of day (data/sun.js, render/dayshadows.js) lays the same shadows along any fall F, in its own
// colour; the blood moon's sunset passes neither and gets exactly what it always had.
const shadowSprite = (L, wd, F = DIR, rgb = BM_RGB) => {
  const PERP = [-F[1], F[0]];
  const key = L + "|" + wd + (F === DIR && rgb === BM_RGB ? "" : "|" + F[0] + "," + F[1] + "|" + rgb.join(","));
  let s = SHS.get(key);
  if (s) return s;
  const LA = L * 2, WA = wd * 2, ox = Math.ceil(WA) + 2, oy = Math.ceil(WA) + 2;
  // a shadow falling LEFT is laid from the sprite's right (ox measured from the far side)
  const west = F[0] < 0, ex = Math.ceil(LA * Math.abs(F[0]) + ox + WA + 4), h = Math.ceil(LA * F[1] + oy + WA + 4), w = ex;
  const ox2 = west ? w - ox : ox;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d"), img = c.createImageData(w, h), d = img.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const rx = i + 0.5 - ox2, ry = j + 0.5 - oy, al = rx * F[0] + ry * F[1], ac = rx * PERP[0] + ry * PERP[1];
    if (al < -WA * 0.6 || al > LA) continue;
    const t = Math.max(0, al / LA), half = WA * (1 - 0.82 * t) * (al < 0 ? Math.sqrt(1 + al / (WA * 0.6)) : 1);
    if (Math.abs(ac) > half) continue;
    if (t > 0.62 && BAYER[(j & 3) * 4 + (i & 3)] < (t - 0.62) * 2.2) continue;
    const o = (j * w + i) * 4;
    d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = Math.abs(ac) > half - 1.2 ? 120 : 160;
  }
  c.putImageData(img, 0, 0);
  s = { cv, w, h, ox: ox2, oy };
  SHS.set(key, s);
  if (SHS.size > 120) SHS.delete(SHS.keys().next().value);
  return s;
};

// Lay them under everything standing (call it in a ground pass). len: x the base length; a: strength.
// o (the time of day only): { fall, rgb, unitH, foeK, fliers } (the caster's height x len; fliers' shadows
// on the ground below them, along the fall). Without o: the blood moon's sunset, unchanged.
export const drawLongShadows = (ctx, g, len, a, o = null) => {
  if (a < 0.01) return;
  // enemies.js draws no short foot shadow under a long one (owner, 2026-11-22): who gets a long one this frame
  LOD.long = g.time; LOD.longA = a; if (o) { LOD.longMen = g.time; if (o.fliers) LOD.longFliers = g.time; }
  const pa = ctx.globalAlpha, op = ctx.globalCompositeOperation;
  ctx.globalAlpha = a; ctx.globalCompositeOperation = "source-over";
  const F = o ? o.fall : DIR, rgb = o ? o.rgb : BM_RGB, sxo = F[0] < 0 ? -1 : 1;
  // (since 2026-12-11 the land past the board shows, render/view.js: the cull runs to the VIEW's edges, and a
  // caster past the board's edge fades as its figure does, enemies.js `edgeFade`; a board-only view is as before)
  const bv = isBoardView(), cx0 = bv ? 0 : VIEW.x0, cx1 = bv ? W : VIEW.x1;
  const one = (x, y, L0, wd) => {
    if (x < cx0 - 40 - (o ? L0 * len : 0) || x > cx1 + 40 + (o ? L0 * len : 0)) return;
    let f = 1;
    if (!bv) { const out = Math.max(-x, x - W, -y, y - H); if (out > 0) { f = 1 - out / 25; if (f <= 0) return; ctx.globalAlpha = base * f; } }
    const sp = shadowSprite(Math.max(3, Math.round(L0 * len)), Math.max(1, Math.round(wd)), F, rgb);
    ctx.drawImage(sp.cv, Math.round(x * 2) / 2 - sp.ox / 2, Math.round(y * 2) / 2 - sp.oy / 2, sp.w / 2, sp.h / 2);
    if (f < 1) ctx.globalAlpha = base;
  };
  let base = a;
  for (const b of g.bands || []) for (const u of b.units || []) if (u.x != null && !u.dead && !u.gone && !(o && u.state === "dead")) one(u.x + sxo, u.y + 9, o ? o.unitH : 8, 2.6);
  // the halls' own men (knights, blades; not the River Watch's skiffs, on the water): the time of day only
  if (o) for (const t of g.towers || []) if (t.units && t.kind !== "riverwatch" && !(t.readyAt > g.time)) for (const u of t.units) if (u.x != null && u.state !== "dead") one(u.x + sxo, u.y + 9, o.unitH, 2.6);
  for (const e of g.enemies) if (!e.dead && !e.flying && !e.submerged && e.x != null) one(e.x + (e._ox || 0) + 1.5 * sxo, e.y + e.size * 0.55, e.size * (o ? o.foeK : 0.9), Math.max(1.8, e.size * 0.2));
  // a flier's shadow lies on the ground below it, thrown along the fall (short: only its body, no legs to the ground)
  if (o && o.fliers) {
    ctx.globalAlpha = base = a * 0.6;
    for (const e of g.enemies) if (!e.dead && e.flying && e.x != null) {
      const off = 14 + 9 * len;
      one(e.x + F[0] * off, e.y + 16 + F[1] * off, e.size * 0.45, Math.max(1.8, e.size * 0.22));
    }
  }
  ctx.globalAlpha = pa; ctx.globalCompositeOperation = op;
};

// ---- the halls (owner, 2026-11-22: "make it so that whole side of the tower gets the outline";
// the shadows "start from the outline of the base") ----
// pix/halls.js notes each hall it draws while the sun is down (noteHall); the ground pass then lays
// each hall's OWN silhouette as its shadow, sheared along the ground from its base line (the anchor
// row: rows below it are the base's near face and cast nothing), and the hall stamps a burning amber
// line on its sunward edge (hallRim). Both baked once per hall form and facing.
export const SUN = { t: -1, amber: 0, len: 1, shadow: 0, list: [], P: null, day: -1, board: null, due: null };   // board: the board's own context while it is being drawn, false between frames (draw.js); null: no board here (a lab)
// bloodmoonGround (or any sunset painter) arms it for this frame
export const sunFrame = (time, c) => { SUN.t = time; SUN.amber = c.amber; SUN.len = c.len; SUN.shadow = c.shadow; SUN.P = null; SUN.day = -1; };
// the time of day (render/dayshadows.js) arms it with its own sun P (see dayParams there): while that sun
// stands (DAY.v unchanged and DAY.on), every hall drawn notes itself and takes the edge light, whatever
// time it is drawn at (a hall struck by lightning is drawn at its shock's time and must keep its shadow)
export const dayFrame = (time, P, v) => { SUN.t = NaN; SUN.amber = P.rim; SUN.len = P.len; SUN.shadow = P.a; SUN.P = P; SUN.day = v; };
const armed = (time) => SUN.t === time || (SUN.P && SUN.P.live(SUN.day));
export const sunOn = (time) => SUN.t === time;
// (a hall painted on another canvas, to be measured, cut up, frozen over or shown in a menu, stands nowhere: it throws no shadow)
export const noteHall = (H, x, y, dir, time, a = 1, ctx = null) => { if (ctx && SUN.board !== null && ctx !== SUN.board) return; if (armed(time) && SUN.list.length < 80) SUN.list.push({ H, x, y, dir, a }); };

const opaqueOf = (cv) => { const c = cv.getContext("2d"), d = c.getImageData(0, 0, cv.width, cv.height).data, n = cv.width * cv.height, o = new Uint8Array(n); for (let k = 0; k < n; k++) o[k] = d[k * 4 + 3] > 40 ? 1 : 0; return o; };
// P: the time of day's sun (null: the blood moon's sunset, low in the west, amber, shadows down-right).
// P.side: the sun's side on the board; P.F: the fall as seen in the WEST-sun frame (an eastern sun's shadow is
// baked as its mirror image and laid mirrored, so the owner-approved rule for a shadow falling right is kept)
const bakeHallSun = (H, dir, P = null) => {
  const per = (H.sun ||= {});   // (kept on the hall's record, so pix/halls.js hands them back with it)
  const pk = dir + "|" + SHADOW_TUNE.v + (P ? "|" + P.key : "");
  if (per[pk]) return per[pk];
  const w = H.back.width, h = H.back.height, B = H.box;
  const ob = opaqueOf(H.back), of = H.front ? opaqueOf(H.front) : new Uint8Array(w * h);
  const op = (i, j) => i >= 0 && j >= 0 && i < w && j < h && (ob[j * w + i] || of[j * w + i]);
  const sx = (P ? P.side : -1) * (dir < 0 ? -1 : 1);   // the step TOWARD the sun in the canvas (a mirrored hall is baked flipped)
  const FD = P ? P.F : DIR, SRGB = P ? P.rgb : BM_RGB;
  const mk = () => new Uint8ClampedArray(w * h * 4);
  const back = mk(), front = mk(), sil = mk();
  const put = (d, k, rgb, a) => { if (d[k * 4 + 3] >= a) return; d[k * 4] = rgb[0]; d[k * 4 + 1] = rgb[1]; d[k * 4 + 2] = rgb[2]; d[k * 4 + 3] = a; };
  const LINE = P ? P.line : [255, 168, 70], SOFT = P ? P.soft : [255, 140, 46];
  let top = h;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (op(i, j)) { top = Math.min(top, j); break; }
  // the shadow's root, measured on the base AS DRAWN (Fable, 2026-11-22: the footing in hallfoot.js is the
  // building's footprint with its props, so a root laid from it jutted out under the base's front-left;
  // owner: "that jut is definitely still there"): the front lip below the anchor, and the base's widest
  // row (symmetric about the anchor, so side props don't count) in the 20 rows above it.
  const ox = Math.round(B.ox), oy = Math.round(B.oy);
  let lip = h - 1;
  while (lip > oy && ![-2, -1, 0, 1].some((d) => op(ox + d, lip))) lip--;
  const hw = (j) => { let a = 0; while (op(ox + a, j) && op(ox - 1 - a, j)) a++; return a; };
  let base = lip, best = 0;
  for (let j = lip; j > lip - 20 && j >= 0; j--) best = Math.max(best, hw(j));
  // the LOWEST row near full width (a square plinth's bottom, a round base a little below its middle)
  for (let j = lip; j > lip - 20 && j >= 0; j--) if (hw(j) >= 0.9 * best) { base = j; break; }
  const rx = Math.max(2, best / 2), ry = (lip - base) / 2, cyb = (base - oy) / 2;
  // the shadow's foot (owner, after two tries: no shadow may show under the base's front): a chord from the
  // base's RIGHT side (A, a touch below its middle row) up-left behind the body (B), so the shadow's near
  // edge leaves the base on its far side from the sun and the rest of the foot is hidden by the hall.
  // The chord shortens until B lies on the hall's own picture (behind it); above the foot the shadow
  // flares to the base's width across the light (S) over 16 units of height.
  const T = SHADOW_TUNE, CH = T.ch ? (() => { const l = Math.hypot(T.ch[0], T.ch[1]); return [T.ch[0] / l, T.ch[1] / l]; })() : CH0;
  let A = [0.92 * rx, cyb + 0.4 * ry];   // low on the right side: a square base's front face is tall
  if (T.mode === "lip") {               // on the base's drawn outline, ax of the way from the middle to its right edge
    const ci = Math.round(ox + T.ax * rx * 2);
    let lj = h - 1; while (lj > 0 && !op(ci, lj)) lj--;
    A = [T.ax * rx, (lj + 0.5 - oy) / 2];
  }
  // no higher than a little above the back of the base, or a low wide hall's shadow starts at its roof
  let Lc = Math.min(1.8 * rx, (A[1] - (cyb - ry - 0.6 * rx)) / -CH[1]), Bp;
  for (;;) {
    Bp = [A[0] + Lc * CH[0], A[1] + Lc * CH[1]];
    if ((op(Math.round(ox + Bp[0] * 2), Math.round(oy + Bp[1] * 2)) && op(Math.round(ox + Bp[0] * 2), Math.round(oy + Bp[1] * 2) - 4)) || Lc < 0.6 * rx) break;
    Lc -= 0.1 * rx;
  }
  const across = Lc * Math.abs(CH[0] * FD[1] - CH[1] * FD[0]), S = Math.max(1, ((T.widen ?? 1.8) * rx) / Math.max(1, across));
  // the sprite's x lies along the chord (x = +rx at A), S times as long, its rows narrowed by 1/S at the foot
  const M = [(A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2], col = [-(S * Lc / (2 * rx)) * CH[0], -(S * Lc / (2 * rx)) * CH[1]];
  const k0 = 1 / S;
  const tall = Math.max(1, base - top);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!op(i, j)) continue;
    const k = j * w + i, L = of[k] ? front : back;
    if (!op(i + sx, j)) put(L, k, LINE, 255);                          // the sunward edge: the burning line, two pixels thick
    else if (!op(i + 2 * sx, j)) put(L, k, LINE, 215);
    else if (!op(i + 3 * sx, j)) put(L, k, SOFT, 90);                 // a third, softer
    if (!op(i, j - 1) && (op(i - sx, j) || !op(i + sx, j))) put(L, k, SOFT, 120);   // tops facing up catch the low sun too
  }
  // the sunward quarter of each run of stone in a row takes a stepped amber wash (so the wall matches
  // the crew at board size, not only its edge line)
  for (let j = 0; j < h; j++) {
    let i = sx > 0 ? w - 1 : 0;
    const step = -sx;
    while (i >= 0 && i < w) {
      if (!op(i, j)) { i += step; continue; }
      let e = i; while (e + step >= 0 && e + step < w && op(e + step, j)) e += step;
      const run = Math.abs(e - i) + 1, band = Math.max(0, Math.round(run * 0.25) - 3);
      for (let q = 0; q < band; q++) {
        const x = i + step * (3 + q), k = j * w + x, L = of[k] ? front : back;
        put(L, k, SOFT, [70, 45, 25][Math.min(2, Math.floor((q * 3) / band))]);
      }
      i = e + step;
    }
  }
  // the shadow: the silhouette above the base row, its rows narrowed to k0 of their width at the foot and
  // flaring to full width over the first 16 units up (so it leaves the base inside its outline), stepped
  // by height (a dither stretched into stripes under the shear)
  { const d = sil;
    for (let j = 0; j <= base; j++) {
      const hh = (base - j) / 2, f = k0 + (1 - k0) * Math.min(1, hh / (T.flare ?? 16)), t = (base - j) / tall;
      const a = t < 0.55 ? 160 : t < 0.75 ? 115 : t < 0.9 ? 75 : 40;
      for (let i = 0; i < w; i++) {
        const si = Math.round(ox + (i + 0.5 - ox) / f - 0.5);
        if (!op(si, j)) continue;
        const k = j * w + i; d[k * 4] = SRGB[0]; d[k * 4 + 1] = SRGB[1]; d[k * 4 + 2] = SRGB[2]; d[k * 4 + 3] = a;
      }
    } }
  const pic = (d) => { const b = boxOf(d, w, h); return b && cutPixels(d, w, h, boxPad(b, w, h)); };   // ({ cv, x, y }: the part drawn, or null)
  // the width across the light: the base's widest row (half-width rx) lands on the footing ellipse's two
  // tangent points for this light (where its outline turns away from the sun), so the shadow leaves the
  // base cleanly instead of jutting past its front (owner: "it juts out at the bottom")
  // (the shadow whole: it is laid sheared, and a cut one's pixels fall a hair off where they did)
  return (per[pk] = { back: pic(back), front: pic(front), sil: cutPixels(sil, w, h, [0, 0, w - 1, h - 1]).cv, base, M, col });
};
const layBox = (ctx, s, H, x, y, dir) => {
  const cv = s.cv, ox = (H.box.ox - s.x) / 2, oy = (H.box.oy - s.y) / 2, w = cv.width / 2, h = cv.height / 2;
  if (dir >= 0) { ctx.drawImage(cv, x - ox, y - oy, w, h); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(cv, -ox, -oy, w, h); ctx.restore();
};
// (SUN.due, warm.js: the sun sets in a wave or less, and every hall's edge and shadow is made ready as it is seen; all in one frame they took 50 ms)
export const hallDusk = (H, dir) => { bakeHallSun(H, dir); };
// pix/halls.js, right after the building (side "back") and its front piece (side "front")
export const hallRim = (ctx, H, x, y, dir, side, time) => {
  if (!armed(time) || SUN.amber < 0.02) { if (SUN.due && ctx === SUN.board) SUN.due(H, dir < 0 ? -1 : 1); return; }   // (on the board only: a menu's portrait sees no sunset)
  const s = bakeHallSun(H, dir < 0 ? -1 : 1, SUN.P)[side], pa = ctx.globalAlpha;
  if (!s) return;
  ctx.globalAlpha = pa * Math.min(1, SUN.amber * 1.15);
  layBox(ctx, s, H, x, y, dir);
  ctx.globalAlpha = pa;
};
// the ground pass: last frame's halls, each its own shape, sheared down-right from its base line
export const SHEAR = 0.75;      // shadow length per unit of height, x len (2.5 at sunset)
export const SUN_SHEAR = SHEAR;
const CH0 = (() => { const l = Math.hypot(0.3, 0.95); return [-0.3 / l, -0.95 / l]; })();   // the shadow's foot: up-left from the base's right side
// the shadow foot's shape (sun-try.html tries options on one hall; bump v to rebake)
// owner's pick (2026-11-22, option A of sun-try.html): from the middle of the base's drawn front edge, the foot
// slanting up-right behind the body, widening over 16 units
export const SHADOW_TUNE = { v: 0, mode: "lip", ax: 0, ch: [0.49, -0.63], widen: 1.8, flare: 16 };
export const drawHallShadows = (ctx, len, a, P = null) => {
  const list = SUN.list;
  SUN.list = [];
  if (a < 0.01) return;
  const pa = ctx.globalAlpha, L = P ? P.shear * len : SHEAR * len;
  ctx.globalAlpha = pa * a;
  for (const q of list) {
    const s = bakeHallSun(q.H, q.dir < 0 ? -1 : 1, P), B = q.H.box;
    if (P) ctx.globalAlpha = pa * a * Math.min(1, q.a);   // the time of day: a hall drawn faint (the build ghost) casts as faint
    if (P && P.side > 0) {
      // an eastern sun: the whole picture mirrored about the anchor (the hall's mirror image under a western sun)
      const d = q.dir < 0 ? 1 : -1;
      ctx.save();
      ctx.translate(q.x, q.y); ctx.scale(-1, 1);
      ctx.translate(s.M[0], s.M[1]);
      ctx.transform(s.col[0], s.col[1], -L * P.F[0], -L * P.F[1], 0, 0);
      if (d < 0) ctx.scale(-1, 1);
      ctx.drawImage(s.sil, -B.ox / 2, -s.base / 2, B.w / 2, B.h / 2);
      ctx.restore();
      continue;
    }
    const FD = P ? P.F : DIR;
    ctx.save();
    ctx.translate(q.x + s.M[0], q.y + s.M[1]);
    // a point h above the base falls h*L along DIR; the tower's WIDTH lies across the light (QW, the
    // ground's perpendicular to DIR as the camera sees it), so the shadow is as wide as the tower
    // (owner: "make sure the shadows take the full width of the towers")
    ctx.transform(s.col[0], s.col[1], -L * FD[0], -L * FD[1], 0, 0);
    if (q.dir < 0) ctx.scale(-1, 1);
    ctx.drawImage(s.sil, -B.ox / 2, -s.base / 2, B.w / 2, B.h / 2);
    ctx.restore();
  }
  ctx.globalAlpha = pa;
};
