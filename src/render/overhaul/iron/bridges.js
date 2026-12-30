// Ironford's bridges (builder W; ported from concept/ovi5-water.js, the owner's picks).
//   - an ACROSS crossing is the gorge's humpback: one solid, battered, ray-cast and baked per sun (two layers: back,
//     under the walkers; front, the near parapet, sorted with the actors).
//   - the UP-SCREEN (middle) crossing is today's own bridge (src/render/bridge.js) with its side pieces clipped off and
//     plain paving; walkers on it stay level with the deck (deckLift returns 0 there).
// Slots: bridgesBack, bridgeFronts, deckLift, drawnSpans. Export ovhBridgePiers for the live water's foam.
// Bake: per sun and board, lazily, a whole span at a time (~15-40 ms).
import { register, ovhFlags } from "../index.js";
import { DAY, onBoard } from "../../../data/sun.js";
import { BRIDGES, bridgeLift, endsOver as engineEndsOver } from "../../../data/terrain.js";
import { REALM } from "../../../data/maps.js";
import { posAt } from "../../../engine/path.js";
import { groundLayer } from "../../world.js";
import { drawBridge } from "../../bridge.js";
import { releaseDeep } from "../../release.js";
import { probe, clamp, hs } from "../field.js";
import { hex, pal, lerp, SLATE, MOSS, hour, faceTone } from "./water-kit.js";

let ROAD = pal("#4a4438", "#675f4e", "#82796a", "#9a907c", "#b0a58e", "#c8bda4");

// The humpback, one solid: `u` along the road, `v` across it, `z` up. All it asks of `u` alone (is the span there, how high is the deck,
// where is the vault's roof) is a SLICE: a whole pixel column of an across span is one slice, so its rays only compare numbers.
// (the concept's other kinds, a gate tower, a fallen arch, a skew vault, were never picked: concept/ovi5-water.js has them)
const NO_ARCH = -99;
function makeSolid(sp) {
  const U = sp.U, Wd = sp.W, Hc = sp.Hc, k = sp.up ? 0.8 : 0.1;
  const zd = (u) => (Math.abs(u) >= U / 2 ? 0 : Hc * Math.cos((u / U) * Math.PI));
  // the vault's roof height at u (NO_ARCH outside every arch)
  const roof = (u) => { for (const a of sp.arches) { const f = (u - a.c) / a.ua; if (Math.abs(f) < 1) { const r = Math.min(a.Ha * Math.sqrt(1 - f * f), zd(u) - 2.4); return r > 0.2 ? r : NO_ARCH; } } return NO_ARCH; };
  const slice = (u) => ({ on: Math.abs(u) <= U / 2 + 0.01, top: zd(u), ar: roof(u) });
  const solid = (c, v, z) => {
    if (z <= 0.05 || !c.on) return false;
    const av = Math.abs(v);
    if (av > Wd / 2 + k * Math.max(0, c.top - z)) return false;                 // past the battered flank
    if (z > c.top) return av >= Wd / 2 - 2.2 && z <= c.top + 2.4;               // the parapet along both edges
    return !(z < c.ar);                                                         // the vault runs under the deck's whole width
  };
  return { solid, slice, zd };
}

// shade one pixel of the solid: its face (top / S / E / W / N), its point, the top's slope, the parapet's coping, the arch's ring
function shadeHit(sp, HR, face, X, Y, z, u, v, slope, coping, vous) {
  const tone = (face === "top" ? 3.35 : face === "S" ? faceTone(0, 1) : faceTone(face === "E" ? 1 : -1, 0) - 0.2);
  let c;
  if (face === "top") {
    // paving: staggered flags in the span's own (u, v) so the pitch opens and closes with the slope
    // the road's own larger flags (14 x 20 art px, staggered), a lighter crown band, darker ramps
    const FU = 14, FV = 20, uu = u * 2, vv = v * 2, row = Math.floor(uu / FU), off = (row & 1) * FV * 0.5, col = Math.floor((vv + off) / FV);
    const joint = ((uu % FU) + FU) % FU < 1 || (((vv + off) % FV) + FV) % FV < 1;
    const au = Math.abs(u), crown = au < 5 ? 0.7 * (1 - au / 5) : 0, ramp = clamp(au / (sp.U / 2) - 0.55, 0, 1) * 1.6;
    if (Math.abs(v) > sp.W / 2) return SLATE[clamp(Math.round(tone + 0.8), 2, 5)];
    const ti = clamp(Math.round(tone + (hs(col, row, 61) - 0.5) * 1.1 + slope + crown - ramp), 1, 5);
    c = coping ? SLATE[5] : joint ? ROAD[Math.max(0, ti - 2)] : ROAD[ti];
    if (hs(Math.floor(uu / 2), Math.floor(vv / 2), 62) > 0.96) c = lerp(c, WORN, 0.4);  // a worn patch
    return c;
  }
  // masonry faces: rubble courses in (along, z)
  const along = face === "S" || face === "N" ? X : Y, a2 = along * 2, z2 = z * 2, row = Math.floor(z2 / 4.4), off = (row & 1) * 5, blw = 9 + (hs(row, 1, 4) > 0.5 ? 3 : 0), bl = Math.floor((a2 + off) / blw);
  const joint = ((z2 % 4.4) + 4.4) % 4.4 < 1 || (((a2 + off) % blw) + blw) % blw < 1;
  const ti = clamp(Math.round(tone + (hs(bl, row, 71) - 0.5) * 1.9 - (z < 1.6 ? 0.6 : 0)), 1, 5);
  c = joint ? SLATE[Math.max(0, ti - 2)] : SLATE[ti];
  if (!joint && hs(bl, row, 72) > 0.94) c = lerp(c, STAIN, 0.3);
  if (z < 1.8) c = lerp(c, MOSS, 0.5 * (1 - z / 1.8));                       // the wet foot
  // voussoirs: a lit ring round each arch mouth, stones radial, a keystone
  if (vous) c = vous.key ? SLATE[5] : SLATE[clamp(Math.round(tone + (Math.floor(vous.ang * 9) % 2 === 0 ? 1.1 : 0.2)), 1, 5)];
  return c;
}
const WORN = hex("#6a5a3a"), STAIN = hex("#8a5a34");

// Bake one span, both layers in ONE cast of the rays: the front is the near parapet (sorted with the actors), the back all the
// rest, its thrown shadow and the gloom under its arches. An up-screen span has no front (its parapets stand either side of the road).
function bakeSpan(sp) {
  const { solid, slice, zd } = sp.solidFns || (sp.solidFns = makeSolid(sp));
  const HR = hour(), L = DAY.L, ll = Math.hypot(L[0], L[1]) || 1, up = sp.up, CX = sp.cx, CY = sp.cy;
  const ex = up ? sp.W / 2 + 12 : sp.U / 2 + 14, ey = up ? sp.U / 2 + 10 : sp.W / 2 + 12, top = sp.top + 6;
  const x0 = Math.floor(CX - ex), x1 = Math.ceil(CX + ex), y0 = Math.floor(CY - ey - top), y1 = Math.ceil(CY + ey);
  const w = (x1 - x0) * 2, h = (y1 - y0) * 2, back = new ImageData(w, h), front = up ? null : new ImageData(w, h);
  const S = (X, y, z) => (up ? solid(slice(y - CY), X - CX, z) : solid(slice(X - CX), y - CY, z));
  // is the ground at (X, Y) in the span's thrown shadow? (the sun's own long shadow: DAY.fall x DAY.len a unit of height)
  const fx = DAY.fall[0] * (DAY.len || 1), fy = DAY.fall[1] * (DAY.len || 1), zTop = Math.min(sp.top, sp.Hc + 2.5), uMax = sp.U / 2 + 0.01, vMax = sp.W / 2 + 0.8 * sp.Hc;
  const shadowed = (X, Y) => {
    for (let z = 0.8; z < zTop; z += 0.9) { const a = X - fx * z - CX, b = Y - fy * z - CY, u = up ? b : a, v = up ? a : b; if (Math.abs(u) <= uMax && Math.abs(v) <= vMax && solid(slice(u), v, z)) return true; }
    return false;
  };
  const E = 0.34;
  for (let px = 0; px < w; px++) {
    const X = x0 + (px + 0.5) / 2; let c = up ? null : slice(X - CX);
    for (let py = 0; py < h; py++) {
      const Y = y0 + (py + 0.5) / 2, o = (py * w + px) * 4;
      let hit = -1, hy = 0, passedVoid = false;
      // down the ray (nothing stands above the parapet: a column starts there)
      if (up || c.on) for (let z = up ? top : top - 0.25 * Math.max(0, Math.floor((top - c.top - 2.4) * 4) - 1); z >= 0; z -= 0.25) {
        const y = Y + z, v = up ? X - CX : y - CY; if (up) c = slice(y - CY);
        if (solid(c, v, z)) { hit = z; hy = y; break; }
        if (z < c.ar && z < top - 1 && Math.abs(v) < sp.W / 2 + 0.5) passedVoid = true;
      }
      let col, alpha = 255, P = back.data;
      if (hit >= 0) {
        const z = hit, u = up ? hy - CY : X - CX, v = up ? X - CX : hy - CY;
        const face = !solid(c, v, z + E) ? "top" : !S(X, hy + E, z) ? "S" : !S(X + E, hy, z) ? "E" : !S(X - E, hy, z) ? "W" : !S(X, hy - E, z) ? "N" : "top";
        let slope = 0, coping = false, vous = null;
        if (face === "top") {   // the deck's slope to the sun; the parapet's coping
          slope = (up ? -(zd(hy + 0.5 - CY) - zd(hy - 0.5 - CY)) * L[1] : -(zd(X + 0.5 - CX) - zd(X - 0.5 - CX)) * L[0]) / ll * 2.6;
          coping = Math.abs(v) >= sp.W / 2 - 2.2 && z > c.top + 0.5;
        } else if (z < c.top - 0.2) {   // the stones ringing an arch mouth
          const roofed = z - 1.5 < c.ar;
          if (roofed || z < slice(u - 1.5).ar || z < slice(u + 1.5).ar) {
            let best = null; for (const a of sp.arches) if (!best || Math.abs(u - a.c) < Math.abs(u - best.c)) best = a;
            vous = { ang: Math.atan2(z / best.Ha, (u - best.c) / best.ua) / 0.33, key: Math.abs(u - best.c) < 0.8 && roofed };
          }
        }
        col = shadeHit(sp, HR, face, X, hy, z, u, v, slope, coping, vous);
        if (!up && v > 0 && z > c.top - 0.2 && v >= sp.W / 2 - 1.8) P = front.data;
      } else if (passedVoid) { col = GLOOM; alpha = 120; }     // water under the arch: a gloom over what is there
      else if (DAY.on && shadowed(X, Y)) { col = THROWN; alpha = 82; }
      else continue;
      P[o] = col[0]; P[o + 1] = col[1]; P[o + 2] = col[2]; P[o + 3] = alpha;
    }
  }
  const lay = (im) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; cv.getContext("2d").putImageData(im, 0, 0); return { cv, x0, y0, w: w / 2, h: h / 2, bytes: w * h * 4 }; };
  return { back: lay(back), front: front && lay(front) };
}
const GLOOM = [12, 24, 36], THROWN = [14, 18, 34];

// ---------------------------------------------------------------------------------------------------
// the span plans, the slots, the bake

function planSpans() {
  const o = {}, out = [];
  BRIDGES.forEach((b) => {
    const up = Math.abs(Math.sin(b.a)) > 0.7;
    const pr = probe(b.x, b.y, o), hw = pr.B ? pr.hw : 17;
    const clear = hw * 2, n = clear > 48 ? 3 : 1, PW = 3.2, ua = n === 1 ? hw + 3 : (clear - 2 * PW) / 3 / 2 + 3.2;
    const U = Math.max(b.d1 - b.d0, n === 1 ? 2 * ua + 22 : n * 2 * ua + (n - 1) * PW + 18);
    const Hc = n === 1 ? 10 : 11.5, Ha = Hc - 3.6;
    const arches = [], piers = [];
    // three arches: the middle (the boats', art/BRIDGES.md section 5) clearly the widest, the two beside it mirrored
    // (owner, 2026-11-30: "the widest space centered and symmetrical arches on either side"): 40% / 30% / 30%
    if (n === 1) arches.push({ c: 0, ua, Ha });
    else {
      const uaM = ua * 1.2, uaS = ua * 0.9, cS = uaM + PW + uaS;
      arches.push({ c: -cS, ua: uaS, Ha: Ha + 0.6 }, { c: 0, ua: uaM, Ha: Ha + 0.6 }, { c: cS, ua: uaS, Ha: Ha + 0.6 });
      piers.push(-(uaM + PW / 2), uaM + PW / 2);
    }
    const wings = !!pr.B && Math.abs(pr.ux * Math.cos(b.a) + pr.uy * Math.sin(b.a)) > 0.25;
    const sp = { cx: b.x, cy: b.y, up, U, W: 60, Hc, arches, feet: piers, top: Hc + 6 };
    if (wings && up) sp.today = b;   // the skew span is TODAY's bridge, drawn by src/render/bridge.js (round 3, second pass)
    out.push(sp);
  });
  return out;
}


// ---------------------------------------------------------------------------------------------------
// the plan (per realm), the sprites (per sun), the slots
// ---------------------------------------------------------------------------------------------------
// (kept for as long as BRIDGES is the same array: every selectRealm makes a new one, a restart too, and a plan holding the last
// one's bridges drew Ironford's middle span from bridge.js's released sprite: walkers on open water)
let PLAN = { key: null, of: null, sp: [] };
const spans = () => {
  if (PLAN.of !== BRIDGES) {
    const key = `${REALM && REALM.id}|${BRIDGES.length}|${BRIDGES[0] && BRIDGES[0].x}`;
    if (key !== PLAN.key) dropBakes();   // another board under the same sun: its bakes go; a restart keeps them
    PLAN = { key, of: BRIDGES, sp: planSpans() };
  }
  return PLAN.sp;
};
const SPR = new Map(), CLIP = new Map();   // the baked spans { back, front }; the clipped copies of today's span { cv, x, y, w, h } (small, so the blit is cheap)
const dropBakes = () => { releaseDeep(SPR); SPR.clear(); releaseDeep(CLIP); CLIP.clear(); };
onBoard(dropBakes);
let roadFor = null;
const sampleRoad = () => {
  const sps = spans(), key = `${PLAN.key}|${DAY.id}`; if (roadFor === key) return; roadFor = key;
  try {
    const b = BRIDGES.find((_, i) => sps[i] && sps[i].today) || BRIDGES[0], [px, py] = posAt(b.d0 - 44), gl = groundLayer(), R = gl.width / 840;
    const d = gl.getContext("2d").getImageData(Math.round((px - 8) * R), Math.round((py - 8) * R), Math.round(16 * R), Math.round(16 * R)).data; let r = 0, g2 = 0, bl = 0, n = 0;
    for (let k = 0; k < d.length; k += 4) { r += d[k]; g2 += d[k + 1]; bl += d[k + 2]; n++; }
    const m = [r / n, g2 / n, bl / n]; ROAD = [0.62, 0.78, 0.9, 1.0, 1.1, 1.2].map((f) => m.map((c) => Math.min(255, c * f)));
  } catch (e) { /* keep the default ramp */ }
};
const sprite = (i, layer) => {
  const key = `${PLAN.key}${i}${DAY.id}`; let s = SPR.get(key);
  if (!s) { sampleRoad(); SPR.set(key, s = bakeSpan(spans()[i])); }
  return s[layer];
};
export const bridgeMB = () => { let n = 0; for (const s of SPR.values()) n += s.back.bytes + (s.front ? s.front.bytes : 0); return n / 1048576; };

// today's bridge with its side pieces (parapets, newels, the flank strip) clipped away, plain even paving.
// The clip is a SOURCE rectangle on bridge.js's own baked sprite (a ctx.clip over it cost ~4.5 ms a frame): one
// drawBridge call into a scratch canvas per sun makes bridge.js bake it (b._spr), then a blit a frame.
let scratch = null;
const drawToday = (ctx, b, time) => {
  const key = `${DAY.id}|${REALM && REALM.id}|${b.x}|${b.y}`;
  let c = CLIP.get(key);
  if (!c) {
    if (!scratch) scratch = document.createElement("canvas").getContext("2d");
    drawBridge(scratch, b, time);   // makes bridge.js bake its sprite (b._spr)
    const s = b._spr; if (!s) return;
    const e = engineEndsOver(b), half = (e.d1 - e.d0) / 2, k = s.cv.width / s.w;
    const x0 = Math.max(b.x - 32.5, s.x0), y0 = Math.max(e.y - half - 12, s.y0), x1 = Math.min(b.x + 32.5, s.x0 + s.w), y1 = Math.min(e.y + half + 2, s.y0 + s.h);
    const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round((x1 - x0) * k)); cv.height = Math.max(1, Math.round((y1 - y0) * k));
    cv.getContext("2d").drawImage(s.cv, (x0 - s.x0) * k, (y0 - s.y0) * k, cv.width, cv.height, 0, 0, cv.width, cv.height);
    c = { cv, x: x0, y: y0, w: cv.width / k, h: cv.height / k }; CLIP.set(key, c);
  }
  ctx.drawImage(c.cv, c.x, c.y, c.w, c.h);
};
// every foot standing in the water, for the live water's foam
export const ovhBridgePiers = () => spans().flatMap((sp) => {
  const out = [];
  for (const pu of sp.feet || []) for (const sgn of [1, -1]) out.push({ x: sp.up ? sp.cx + sgn * (sp.W / 2) : sp.cx + pu, y: sp.up ? sp.cy + pu : sp.cy + sgn * (sp.W / 2), r: 1.6 });
  return out;
});
ovhFlags("iron").bridgeCast = false;   // each span's thrown shadow is baked into its back layer
register("bridgesReady", function* (ctx) { for (const [i, sp] of spans().entries()) { yield; if (sp.today) drawToday(ctx, sp.today, 0); else sprite(i, "back"); } }, "iron");
register("bridgesBack", (ctx, g) => { spans().forEach((sp, i) => { if (sp.today) { drawToday(ctx, sp.today, g.time); return; } const s = sprite(i, "back"); ctx.drawImage(s.cv, s.x0, s.y0, s.w, s.h); }); }, "iron");
register("bridgeFronts", (list, ctx) => {
  spans().forEach((sp, i) => {
    const s = !sp.today && sprite(i, "front"); if (!s) return;   // (an up-screen span has none)
    list.push({ y: sp.cy + sp.W / 2, fn: () => ctx.drawImage(s.cv, s.x0, s.y0, s.w, s.h) });
  });
}, "iron");
// the middle (up-screen) span reads as a flat deck: walkers keep their feet on it (lift 0, a per-bridge lift factor of 0)
register("deckLift", (x, y) => {
  for (const sp of spans()) {
    if (sp.today) { if (bridgeLift(x, y) && Math.abs(x - sp.today.x) < 45 && Math.abs(y - sp.today.y) < 60) return 0; continue; }
    const { zd } = sp.solidFns || (sp.solidFns = makeSolid(sp)), u = sp.up ? y - sp.cy : x - sp.cx, v = sp.up ? x - sp.cx : y - sp.cy;
    if (Math.abs(u) < sp.U / 2 && Math.abs(v) < sp.W / 2 + 3) return zd(u);
  }
  return 0;
}, "iron");
register("drawnSpans", () => spans().map((sp) => (sp.today ? engineEndsOver(sp.today) : { x: sp.cx, y: sp.cy, a: sp.up ? Math.PI / 2 : 0, d0: -sp.U / 2, d1: sp.U / 2 })), "iron");
