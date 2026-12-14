// ============ THE WORLD MAP: the Kingsgate Wall (the Crownlands; 2026-12-14) ============
// The owner: "Let's put a similar fortified wall at the opening in the mountains where the river comes through." The
// Aldwater leaves the Rimewater through the Kingsgate Gorge in a fall; below the fall and its pool, where the gorge is
// narrow, the crown has walled it cliff to cliff:
//   THE WATER GATE: the wall carried OVER the river on one stone arch (voussoirs, a dark reveal, an iron grille hanging
//     in it with its spikes clear of the water, a crenellated fighting deck over it, wet stone and cutwaters at its
//     foot). The river runs in under the arch and out of its downstream side: only the short stretch under the arch is
//     covered. Two tall water towers (the crown's blue cones, a banner) stand with their feet at the banks.
//   THE WINGS: a curtain 1.6x the long wall's height climbing each side of the gorge, a drum tower at every step up the
//     slope, out until the ground turns to a steep face or stands ~20 above the bank (at most 45 units a side), ending in
//     a broader tower bonded into the crag, so there is no walking round it.
// No routed road passes through the gorge (the march crosses the Drake and the Aldwater upstream, east of the fall): no
// road gate. Same masonry as the Marshal's Wall (the kit's crown stone darkened toward slate, blue-roofed drums), so
// the two read as one kingdom's works; the banners stay the crown's blue.
//
// Placed by WORLD QUERIES at build time: the layout's `pts` (place "The Kingsgate Wall", kind "ruin" so world.js and
// settle never treat it as a town) only say roughly where; the painter finds the river there, its flow and banks.
import { LIFT, R, hx, tint, clamp, h2, INK } from "../kit/core.js";
import { sprite, sset, cached, sunLeft } from "../kit/stamp.js";
import { emit } from "../kit/sites.js";
import { curtain, drum, drumsAlong, alongAt, STONE as MSTONE } from "./crown-masonry.js";

const OWN = "place:crown-kingsgate";
const GUIDE = [[955, 566], [981, 614]];    // fallback if the layout entry is missing
const FALL = [992, 575];                   // the fall (water.js); the wall stands downstream of it and its pool
const WALL_H = 16;                         // the curtain's height (art px at 4 px a unit): 1.6x the long wall's 10
const SLATE = hx("#24222c");
const CROWNB = hx("#2c4a9a");
const STONE = MSTONE;                      // the walls' one masonry ramp (crown-masonry.js); slate() tints the sprite
const IRON = R("#16161c", "#2a2a32", "#44444e", "#6a6a78");
const IRONHI = hx("#9a9cac");
const WET = R("#1c2226", "#2c3438", "#3e484a");
const rp = (ramp, t) => ramp[clamp(Math.round(t * (ramp.length - 1)), 0, ramp.length - 1)];

function guide(W) {
  const pl = W.L && (W.L.places || []).find((p) => p.name === "The Kingsgate Wall");
  return pl && Array.isArray(pl.pts) && pl.pts.length > 1 ? pl.pts : GUIDE;
}

// ---------------------------------------------------------------- the plan (once per world)
function plan(W) {
  const G = guide(W), A = G[0], B = G[G.length - 1], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
  const river = (x, y) => W.waterAt(x, y) === "river";
  // the river's samples near the guide's middle: their mean is the crossing, their main axis the flow
  let n = 0, sx = 0, sy = 0; const S = [];
  for (let dy = -14; dy <= 14; dy += 0.5) for (let dx = -14; dx <= 14; dx += 0.5) {
    if (dx * dx + dy * dy > 196) continue;
    const x = mx + dx, y = my + dy; if (river(x, y)) { S.push([x, y]); sx += x; sy += y; n++; }
  }
  if (n < 12) return null;
  const cx = sx / n, cy = sy / n;
  let xx = 0, xy = 0, yy = 0; for (const [x, y] of S) { xx += (x - cx) ** 2; xy += (x - cx) * (y - cy); yy += (y - cy) ** 2; }
  const th = 0.5 * Math.atan2(2 * xy, xx - yy); let fx = Math.cos(th), fy = Math.sin(th);
  if (fx * (cx - FALL[0]) + fy * (cy - FALL[1]) < 0) { fx = -fx; fy = -fy; }   // downstream
  let px = -fy, py = fx; if (py > 0) { px = -px; py = -py; }                   // p points north(-ish): side 0 north, 1 south
  const H = (x, y) => W.heightAt(x, y);
  const sides = [];
  for (const sg of [1, -1]) {
    const ux = px * sg, uy = py * sg;
    let t = 0; while (t < 20 && river(cx + ux * t, cy + uy * t)) t += 0.25;
    const tb = t, hb = H(cx + ux * (tb + 1), cy + uy * (tb + 1));
    // up the gorge side until the ground turns to a sheer face (rising > 3 a unit, once ~12 up) or stands 20 above the
    // bank, at most 45 units out
    t = tb + 1.5;
    while (t < 45) {
      const h = H(cx + ux * t, cy + uy * t), dh = H(cx + ux * (t + 1), cy + uy * (t + 1)) - h;
      if (h - hb >= 20 || (h - hb >= 12 && dh > 3)) break;
      t += 0.5;
    }
    const te = Math.min(t + 1, 46), t0 = tb + 2.7;
    const pts = [];
    for (let s = t0; s < te; s += 2) pts.push([cx + ux * s, cy + uy * s]);
    pts.push([cx + ux * te, cy + uy * te]);
    sides.push({ ux, uy, tb, te, rise: H(cx + ux * te, cy + uy * te) - hb, foot: [cx + ux * (tb + 2.7), cy + uy * (tb + 2.7)],
      pts: pts.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]) });
  }
  const mid = (sides[0].tb - sides[1].tb) / 2, c = [cx + px * mid, cy + py * mid];
  const rhw = (sides[0].tb + sides[1].tb) / 2;
  return { c, f: [fx, fy], p: [px, py], rhw, sides, fallD: Math.hypot(c[0] - FALL[0], c[1] - FALL[1]) };
}

export function build(W, M) {
  const P = plan(W);
  W.kingsgate = P;
  if (!P) { console.warn("kingsgate: no river found at the guide"); return; }
  for (const sd of P.sides) {
    const a = sd.pts[0], b = sd.pts[sd.pts.length - 1], nx = -sd.uy * 3.6, ny = sd.ux * 3.6;
    M.claim(W, { pts: [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], noTrees: true }, OWN + ":wall");
    M.claim(W, { x: sd.foot[0], y: sd.foot[1], r: 3.5, noTrees: true }, OWN + ":tower");
  }
}

// ---------------------------------------------------------------- sprites made here
const DARK = new WeakMap();
// the kingdom's wall stone, darkened toward slate as the Marshal's is (its blue roofs and banners kept)
function slate(s, k = 0.3) {
  if (!s) return s;
  let m = DARK.get(s); if (!m) DARK.set(s, (m = new Map()));
  let g = m.get(k); if (g) return g;
  g = { ...s, c: s.c.map((c) => (c ? tint(c, k, SLATE) : c)), lk: s.lk };
  m.set(k, g); return g;
}

// The water gate, rasterised natively at px (so 16 px shows its stones) from a small solid model in the gate's own frame:
// s along the wall (the plan's p), e down the flow (f), z up in art px. Every surface point is projected as the stage
// projects (x px, (y - h LIFT) px - z) and kept if it is the nearest to the camera (largest world y) at its pixel. The
// arch's opening is left EMPTY, so the river shows through it and on both sides of the block.
function waterGate(W, P, px, sun) {
  const k4 = px / 4, rhw = P.rhw, [fx, fy] = P.f, [qx, qy] = P.p, C = P.c, hb = W.heightAt(C[0], C[1]);
  const T = 1.6, SP = rhw + 1.8, deck = 26 * k4, spring = 4 * k4, rad = rhw * px * 1.05, ring = 2 * k4;
  const L = sun.L, lit = (nx, ny, nz = 0) => clamp(0.35 + 0.65 * (nx * L[0] + ny * L[1] + (0.15 + nz) * L[2]));
  const buf = new Map();
  const plot = (s, e, z, c, lk) => {
    const wx = C[0] + qx * s + fx * e, wy = C[1] + qy * s + fy * e;
    const X = Math.floor(wx * px), Y = Math.floor((wy - hb * LIFT) * px - z), key = Y * 1e6 + X, o = buf.get(key);
    if (!o || wy >= o[0] - 1e-6) buf.set(key, [wy, c, lk]);
  };
  const open = (s) => (Math.abs(s) >= rhw ? -1 : spring + Math.sqrt(Math.max(0, rhw * rhw - s * s)) / rhw * rad);
  const ds = 0.3 / px, dz = 0.5;
  // the two long faces (downstream nearer the camera)
  for (const sg of [1, -1]) {
    const e = sg * T, Lt = lit(fx * sg, fy * sg);
    for (let s = -SP; s <= SP; s += ds) {
      const o = open(s);
      for (let z = 0; z <= deck; z += dz) {
        if (z < o) continue;
        const X = Math.floor(s * px), zi = Math.floor(z);
        let t = 0.3 + 0.5 * Lt, c;
        if (o > 0 && z < o + ring) {                                                       // the voussoirs
          const v = Math.floor(Math.atan2(z - spring, s * px) * 7);
          t += (v & 1) ? 0.08 : -0.06; c = rp(STONE, t + 0.05);
        } else {
          if (zi % (3 * k4 | 0 || 1) === 0 && (X + (zi >> 1)) % (4 * k4 | 0 || 2) === 0) t -= 0.12;   // coursing
          c = rp(STONE, t);
        }
        if (z < 3 * k4) c = rp(WET, z < 1.5 * k4 ? 0 : 1 + (h2(X, zi, 61) < 0.5 ? 1 : 0));                  // wet stone at the water
        plot(s, e, z, c, t);
      }
    }
  }
  // the reveal (the arch's inner faces, in shadow) and the soffit's dark seen through the opening
  for (let e = -T; e <= T; e += ds) for (let s = -rhw; s <= rhw; s += ds) {
    const o = open(s); if (o < 0) continue;
    for (let z = Math.max(o - 1.5 * k4, 0); z <= o; z += dz) plot(s, e, z, rp(IRON, 0), 0.05);
  }
  // (the jambs' inner faces are left out: under the grille the river shows running through)
  // the iron grille hanging just inside the arch's downstream mouth (deeper in, the block's own face hides it), its spikes a few px clear of the water
  for (let s = -rhw + ds; s < rhw; s += ds) {
    const o = open(s), X = Math.floor(s * px);
    for (let z = 2.5 * k4; z < o; z += dz) {
      const bar = ((X % Math.max(2, Math.round(2 * k4))) + 2) % Math.max(2, Math.round(2 * k4)) === 0, rail = Math.floor(z) % Math.max(3, Math.round(3 * k4)) === 0;
      if (bar || rail) plot(s, T * 0.8, z, bar && rail ? IRONHI : rp(IRON, 3), 0.45);
    }
  }
  // the fighting deck: the walk, and merlons on both parapets
  for (let s = -SP; s <= SP; s += ds) for (let e = -T; e <= T; e += ds) plot(s, e, deck, rp(STONE, (Math.abs(((s % 1) + 1) % 1) * px < 1 || Math.abs(((e + T) % 0.8)) * px < 1) ? 0.6 : 0.74 + (h2(Math.floor(s), Math.floor((e + T) / 0.8), 977) < 0.3 ? 0.06 : 0)), 0.8);   // the deck's flags
  for (let s = -SP; s <= SP; s += ds) {
    const X = Math.floor(s * px), m = Math.floor(X / Math.max(2, Math.round(2 * k4))) & 1;
    for (const e of [-T, T]) for (let z = deck; z <= deck + (m ? 3 : 1.5) * k4; z += dz) plot(s, e, z, rp(STONE, e > 0 ? 0.3 + 0.5 * lit(fx, fy) + 0.1 : 0.6), 0.75);
  }
  // cutwaters at the piers' feet, on both faces: pointed stone wedges, wet
  for (const ss of [-1, 1]) for (const sg of [1, -1]) {
    const s0 = ss * (rhw + 0.15);
    for (let e = T; e <= T + 1.3; e += ds) {
      const w = 0.75 * (1 - (e - T) / 1.3);
      for (let s = s0 - w; s <= s0 + w; s += ds) for (let z = 0; z <= 5 * k4 * (1 - (e - T) / 1.6); z += dz)
        plot(s, sg * e, z, z < 2 * k4 ? rp(WET, 1) : rp(STONE, 0.3 + 0.45 * lit(fx * sg, fy * sg) + (s > s0 ? 0.08 : -0.08)), 0.3);
    }
  }
  // to a sprite, the ink as the stage draws it (a tinted rim, darker on the shade side and the foot)
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const key of buf.keys()) { const Y = Math.floor(key / 1e6), X = key - Y * 1e6; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  const X0 = Math.floor(C[0] * px), Y0 = Math.floor((C[1] - hb * LIFT) * px);
  const s = sprite(x1 - x0 + 1, y1 - y0 + 1, X0 - x0, Y0 - y0), side = L[0] <= 0 ? 1 : -1;
  for (const [key, [, c, lk]] of buf) {
    const Y = Math.floor(key / 1e6), X = key - Y * 1e6, e = (dx, dy) => !buf.has((Y + dy) * 1e6 + X + dx);
    let cc = c; if (e(0, 1) || e(side, 0)) cc = tint(c, 0.6, INK); else if (e(0, -1) || e(-side, 0)) cc = tint(c, 0.25, INK);
    sset(s, X - x0, Y - y0, cc, lk);
  }
  s.noInk = true;
  return s;
}

// ---------------------------------------------------------------- the sprite pass
const ITEMS = new Map();
function kingsgateSprites(Q, W) {
  const P = W.kingsgate; if (!P || Q.px < 1) return;
  const xs = [], ys = []; for (const sd of P.sides) for (const [x, y] of sd.pts) { xs.push(x); ys.push(y); }
  if (Math.max(...xs) < Q.x0 - 4 || Math.min(...xs) > Q.x1 + 4 || Math.max(...ys) < Q.y0 - 4 || Math.min(...ys) > Q.y1 + 4) return;
  const sun = Q.sun, key = `${Q.px}:${sunLeft(sun) ? 1 : 0}`;
  let items = ITEMS.get(key);
  if (!items) {
    items = [];
    // every tower, the crag towers, the water towers and the water gate are made FIRST and handed to both wings'
    // curtains as `front`: each wing is cut away wherever a tower stands, so the towers stand whole ON the wall's line
    // and the wall-walk runs into them (before, a curtain piece whose foot lay south of a drum sorted after it and
    // painted its face over the drum's body, and the drums were set out on a straight chord while the wall followed
    // the ground's bends, so they stood beside the wall at an angle)
    const k4 = Q.px / 4, lw = sunLeft(sun), front = [], walls = [];
    const gate = { x: P.c[0], y: P.c[1], s: slate(waterGate(W, P, Q.px, sun)), foot: 0.4, native: true, onRoad: true, id: "kingsgate:watergate" };
    front.push(gate);
    P.sides.forEach((sd, i) => {
      const L = drumsAlong(sd.pts, 0).slice(-1)[0];
      const dA = []; for (let a = 9; a < L - 4.5; a += 9) dA.push(a);
      for (const a of dA) {
        const [x, y] = alongAt(sd.pts, a);
        front.push({ x, y: y + 0.05, s: slate(drum(k4, { r: 5, h: 26, top: "cone", seed: i * 7 + a }, lw)), foot: 1.2, native: true, id: "kingsgate:tower" });
      }
      const [ex, ey] = sd.pts[sd.pts.length - 1];
      front.push({ x: ex, y: ey + 0.05, s: slate(drum(k4, { r: 7, h: 28, top: "cone", door: true }, lw)), foot: 1.6, native: true, id: "kingsgate:crag" });
      front.push({ x: sd.foot[0], y: sd.foot[1] + 0.2, s: slate(drum(k4, { r: 7, h: 36, top: "cone", wet: true, banner: CROWNB }, lw), 0.26), foot: 1.6, shadow: 0.6, native: true, id: "kingsgate:watertower" });
      walls.push({ sd, i, L, dA });
    });
    for (const { sd, i, L, dA } of walls) {
      const towers = [{ a: 0, r: 2 }, { a: L, r: 2 }, ...dA.map((a) => ({ a, r: 1.5 }))];
      for (const it of curtain(W, sd.pts, { px: Q.px, sun, key: "kingsgate:curtain" + i, id: "kingsgate:wall" + i, h: WALL_H, thick: 1.5, towers, butEvery: 0, slitEvery: 3.6, seed: 31 + i, front }))
        items.push({ ...it, s: slate(it.s) });
    }
    items.push(...front);
    ITEMS.set(key, items);
  }
  emit(Q, items);
}

export default {
  id: "crown-kingsgate", region: "crown",
  build,
  sprites: kingsgateSprites,
};
