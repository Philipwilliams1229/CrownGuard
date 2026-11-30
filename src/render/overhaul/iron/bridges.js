// Ironford's bridges (builder W; ported from concept/ovi5-water.js, the owner's picks).
//   - an ACROSS crossing is the gorge's humpback: one solid, battered, ray-cast and baked per sun (two layers: back,
//     under the walkers; front, the near parapet, sorted with the actors).
//   - the UP-SCREEN (middle) crossing is today's own bridge (src/render/bridge.js) with its side pieces clipped off and
//     plain paving; walkers on it stay level with the deck (deckLift returns 0 there).
// Slots: bridgesBack, bridgeFronts, deckLift, drawnSpans. Export ovhBridgePiers for the live water's foam.
// Bake: per sun (onDay drops them), lazily, a span a frame at most is not needed (a span bakes in ~10-30 ms).
import { register, ovhFlags } from "../index.js";
import { DAY, onDay } from "../../../data/sun.js";
import { BRIDGES, bridgeLift, endsOver as engineEndsOver } from "../../../data/terrain.js";
import { REALM } from "../../../data/maps.js";
import { posAt } from "../../../engine/path.js";
import { groundLayer } from "../../world.js";
import { drawBridge } from "../../bridge.js";
import { releaseDeep } from "../../release.js";
import { probe, clamp, hs, vn } from "../field.js";
import { hex, pal, lerp, mul, SLATE, WARMST, CAST, MOSS, hour, faceTone } from "./water-kit.js";

let ROAD = pal("#4a4438", "#675f4e", "#82796a", "#9a907c", "#b0a58e", "#c8bda4");

// which solid at (u, v, z)? returns 0 empty, else a material code: 1 masonry, 2 timber, 3 pier, 4 tower, 5 slab (road under a gate)
function makeSolid(sp) {
  const U = sp.U, Wd = sp.W, Hc = sp.Hc, k = sp.up ? 0.8 : 0.1;
  // a skew span: the hump only over the engine's own 64-long centre span, level causeway beyond
  const zd = sp.skew ? (u) => { const t = u - sp.hc; return Math.abs(t) >= 32 ? 0 : Hc * Math.cos((t / 64) * Math.PI); }
    : (u) => (Math.abs(u) >= U / 2 ? 0 : Hc * Math.cos((u / U) * Math.PI));
  const RS = sp.R, rix = (u, v) => { if (!RS) return -1; const iu = Math.round(u - RS.u0), iv = Math.round(v - RS.v0); return iu < 0 || iv < 0 || iu >= RS.nu || iv >= RS.nv ? -1 : iu * RS.nv + iv; };
  const archAt = (u, v = 0) => {
    if (sp.skew) {   // the vault follows the river across the deck: a half-ellipse over the channel's width
      const q = rix(u, v); if (q < 0 || !(RS.f[q] & 1)) return null;
      const lat = RS.lat[q] / 255, r = Math.min(sp.arches[0].Ha * Math.sqrt(Math.max(0, 1 - lat * lat)), zd(u) - 2.4);
      return r > 0.3 ? r : null;
    }                         // the vault's roof height at u (null outside every arch)
    for (const a of sp.arches) { const f = (u - a.c) / a.ua; if (Math.abs(f) < 1) { const r = Math.min(a.Ha * Math.sqrt(1 - f * f), zd(u) - 2.4); return r > 0.2 ? r : null; } }
    return null;
  };
  const ruinAt = (u) => (sp.ruin && Math.abs(u - sp.ruin.c) < sp.ruin.ua + 3.2);
  const zt = sp.ruin ? sp.ruin.zt : 0;
  const solid = (u, v, z) => {
    if (z <= 0.05) return 0;
    const au = Math.abs(u), av = Math.abs(v);
    // the gate tower (fortified kind): a block astride the road at one end, the gate a vault through it
    if (sp.tower) {
      const T = sp.tower, tu = u - T.c, tv = v;
      if (Math.abs(tu) <= T.du / 2 + (sp.up ? 0 : 0.4 * Math.max(0, T.h - z)) && Math.abs(tv) <= T.dv / 2 + 0.12 * Math.max(0, T.h - z)) {
        const ga = Math.abs(tv) < T.gw / 2 && z < T.gh - (Math.abs(tv) / (T.gw / 2)) ** 2 * 3.2;   // the gate's arch
        if (z <= 0.5) return 5;                                                                    // the road under it
        if (ga) return 0;
        if (z > T.h) {                                                                             // battlements ring + the walk's floor
          if (z > T.h + 2.4) return 0;
          const edge = Math.abs(tu) > T.du / 2 - 2.2 || Math.abs(tv) > T.dv / 2 - 2.2;
          if (!edge) return z <= T.h + 0.4 ? 4 : 0;
          const along = Math.abs(tu) > T.du / 2 - 2.2 ? tv : tu;
          return (Math.floor((along + 40) / 3.4) & 1) || z < T.h + 1.2 ? 4 : 0;
        }
        // a slit window on the south face (u+ face for the up span, v+ face for the across span) and the east, west faces' shade
        return 4;
      }
    }
    if (au > U / 2 + 0.01) return 0;
    const top = sp.skew ? Math.max(zd(u), 0.4) : zd(u);
    // the timber patch: a lower deck on trestles where the arch fell
    if (ruinAt(u)) {
      const ru = sp.ruin;
      // the broken stone ends: a ragged stub of masonry steps up from the planks, jagged across the road
      const dua = Math.abs(u - ru.c) - ru.ua;
      if (dua > 0 && av <= Wd / 2 && dua > 3.2 * hs(Math.floor(v / 2.2), 7, 9) && z <= top - 0.6 - hs(Math.floor(v / 2.2), 8, 9) * 1.5 && z > 0.3) return 1;
      if (av <= Wd / 2 + 0.6 && z > zt - 1.9 && z <= zt) return 2;
      for (const pu of [ru.c - ru.ua * 0.78, ru.c, ru.c + ru.ua * 0.78]) if (av > Wd / 2 + 0.6 && av <= Wd / 2 + 3.9 && Math.abs(u - pu) < 1.8 && z > zt - 1.9 && z <= zt - 0.8) return 2;   // cap-beam stubs reaching out to the bents           // the plank deck and its cap beams, a thick fascia
      // two side bents just outside the deck's edge: three raked posts each, an X of braces, a waler; wet feet
      const bv = Wd / 2 + 2.8, sg = v > 0 ? 1 : -1, dv = Math.abs(v - sg * bv);
      if (dv < 1.3 && z <= zt - 1.0) {
        const pus = [ru.c - ru.ua * 0.78, ru.c, ru.c + ru.ua * 0.78];
        for (const pu of pus) if (Math.abs(u - (pu + (pu < ru.c ? -1 : pu > ru.c ? 1 : 0) * 0.12 * (zt - z))) < 1.2) return 2;
        for (let i = 0; i < 2; i++) { const a0 = pus[i], a1 = pus[i + 1], t = z / zt, ul = (i === 0 ? a0 + (a1 - a0) * t : a1 - (a1 - a0) * t); if (Math.abs(u - ul) < 0.8) return 2; }
        if (Math.abs(z - zt * 0.45) < 0.7 && u > pus[0] - 1.2 && u < pus[2] + 1.2) return 2;
      }
      // a knee brace between the outer legs under the deck, and the rail posts and rail
      if (av > Wd / 2 - 1.4 && av <= Wd / 2 && z > zt && z <= zt + 2.6 && (Math.abs(((u - ru.c) % 5.5 + 5.5) % 5.5) < 0.9 || z > zt + 2.0)) return 2;
      return 0;
    }
    // wing walls: the abutment's cheeks stepping down outward, so the water never shows at the deck's corners
    // masonry: |v| within the battered half width
    const hw = Wd / 2 + k * Math.max(0, top - z);
    if (av > hw) {
      // the acute corners: the bank wall dies into the flank; a masonry triangle fills the wedge between flank and quay line, coped at quay height
      if (sp.skew && z <= 3.0) { const q = rix(u, v); if (q >= 0 && (RS.f[q] & 2)) { const lat = RS.lat[q] / 255; if (lat > 0.8 && av - hw < 13 * (lat - 0.6) * 2.5) return 1; } }
      // cutwaters: the pier noses that stand out in the water before and after the piers
      return 0;
    }
    // the parapet: a wall along both edges, 2.2 high, set back 0.5 so its coping reads
    if (z > top) {
      if (av >= Wd / 2 - (sp.skew ? 1.0 : 2.2) && z <= top + (sp.skew ? 1.6 : 2.4) && !sp.ruin) return 1;
      return 0;
    }
    // the vault: void under the deck through the whole width
    const ar = archAt(u, v); if (ar != null && z < ar) return 0;
    // a ruined end: the fallen arch's broken teeth
    if (sp.ruin) {
      const edge = Math.abs(Math.abs(u - sp.ruin.c) - sp.ruin.ua);
      if (edge < 2.6 && z > top - 1 - hs(Math.floor(v / 3), Math.floor(u), 9) * 3.2) return 0;
    }
    return 1;
  };
  return { solid, zd, archAt, ruinAt, zt };
}

// shade one pixel of the solid: material, face (top / S / E / W / N), hit point
function shadeHit(sp, S, hit, HR, front) {
  const { X, Y, z, u, v, mat, face } = hit;
  const along = sp.up ? (face === "S" || face === "N" ? X : Y) : (face === "S" || face === "N" ? X : Y);
  const tone = (face === "top" ? 3.35 : face === "S" ? faceTone(0, 1) : faceTone(face === "E" ? 1 : -1, 0) - 0.2);
  let c;
  if (mat === 2) {                                   // weathered timber (a patch is paler than the stone's age)
    const grain = vn(u * 1.1, v * 1.1, 13);
    const WD = pal("#2a1c14", "#4a3220", "#6a4a2c", "#8a6a3e", "#a88854", "#c8a870");
    c = WD[clamp(Math.round(tone + (grain - 0.5) * 1.5 - 0.4 - (Math.abs(v) > sp.W / 2 + 1.8 ? 1.6 : 0) - (z < 1.2 ? 1.2 : 0)), 0, 5)];
    if (face === "top" && Math.floor((sp.up ? v : u) * 2 / 5) % 2 === 0) c = lerp(c, WD[1], 0.35);   // plank joints
    return c;
  }
  if (face === "top") {
    // paving: staggered flags in the span's own (u, v) so the pitch opens and closes with the slope
    // the road's own larger flags (14 x 20 art px, staggered), a lighter crown band, darker ramps
    const FU = sp.skew ? 20 : 14, FV = sp.skew ? 28 : 20, uu = u * 2, vv = v * 2, row = Math.floor(uu / FU), off = (row & 1) * FV * 0.5, col = Math.floor((vv + off) / FV);
    const joint = ((uu % FU) + FU) % FU < 1 || (((vv + off) % FV) + FV) % FV < 1;
    const au = Math.abs(sp.skew ? u - sp.hc : u), crown = au < 5 ? 0.7 * (1 - au / 5) : 0, ramp = sp.skew ? clamp(au / 32 - 0.5, 0, 1) * 1.2 : clamp(au / (sp.U / 2) - 0.55, 0, 1) * 1.6;
    let ti = tone + (hs(col, row, 61) - 0.5) * 1.1 + hit.slope + crown - ramp;
    if (Math.abs(v) > sp.W / 2) { return SLATE[clamp(Math.round(tone + 0.8), 2, 5)]; }
    c = ROAD[clamp(Math.round(ti), 1, 5)]; if (joint) c = ROAD[Math.max(0, clamp(Math.round(ti), 1, 5) - 2)];
    if (mat === 1 && hit.parapet) c = (hit.parapetTop ? SLATE[5] : SLATE[4]);     // the coping
    if (hs(Math.floor(uu / 2), Math.floor(vv / 2), 62) > 0.96) c = lerp(c, hex("#6a5a3a"), 0.4);  // a worn patch
    if (mat === 5) c = mul(c, 0.55);
    if (mat === 4) c = CAST[clamp(Math.round(tone + 0.4), 1, 5)];
  } else {
    // masonry faces: rubble courses in (along, z); the tower's dressed ashlar is paler and neater
    const tw = mat === 4, ch = tw ? 3.0 : 2.2, a2 = along * 2, z2 = z * 2, row = Math.floor(z2 / (ch * 2)), off = (row & 1) * (tw ? 6 : 5), blw = tw ? 14 : 9 + (hs(row, 1, 4) > 0.5 ? 3 : 0), bl = Math.floor((a2 + off) / blw);
    const joint = ((z2 % (ch * 2)) + ch * 2) % (ch * 2) < 1 || (((a2 + off) % blw) + blw) % blw < 1;
    const PALW = tw ? CAST : (sp.warm ? WARMST : SLATE);
    let ti = tone + (hs(bl, row, 71) - 0.5) * (tw ? 1.0 : 1.9) - (z < 1.6 ? 0.6 : 0);
    c = PALW[clamp(Math.round(ti), 1, 5)]; if (joint) c = PALW[Math.max(0, clamp(Math.round(ti), 1, 5) - 2)];
    if (!joint && hs(bl, row, 72) > 0.94) c = lerp(c, hex("#8a5a34"), 0.3);
    if (z < 1.8) c = lerp(c, MOSS, 0.5 * (1 - z / 1.8));                       // the wet foot
    // voussoirs: a lit ring round each arch mouth, stones radial, a keystone
    if (hit.vous) { const t = hit.vous; c = (Math.floor(t.ang * 9) % 2 === 0) ? PALW[clamp(Math.round(tone + 1.1), 1, 5)] : PALW[clamp(Math.round(tone + 0.2), 1, 5)]; if (t.key) c = PALW[5]; }
    if (hit.slit) c = mul(SLATE[0], 0.7);
  }
  return c;
}

// is the ground at (X, Y) in the span's thrown shadow? (the sun's own long shadow: DAY.fall x DAY.len a unit of height)
function castShadow(solid, local, X, Y, sp, L) {
  const f = DAY.fall, len = DAY.len || 1;
  for (let z = 0.8; z < sp.top; z += 0.9) { const [u, v] = local(X - f[0] * len * z, Y - f[1] * len * z); if (solid(u, v, z)) return true; }
  return false;
}
// bake one layer of one span: returns { cv, x0, y0, w, h } (world units)
function bakeSpan(sp, layer) {
  const { solid, zd, archAt } = sp.solidFns || (sp.solidFns = makeSolid(sp));
  const HR = hour(), L = DAY.L, ll = Math.hypot(L[0], L[1]) || 1;
  const ex = sp.up ? sp.W / 2 + 12 : sp.U / 2 + 14, ey = sp.up ? sp.U / 2 + 10 : sp.W / 2 + 12, top = sp.top + 6;
  const x0 = Math.floor(sp.cx - ex), x1 = Math.ceil(sp.cx + ex), y0 = Math.floor(sp.cy - ey - top), y1 = Math.ceil(sp.cy + ey);
  const w = (x1 - x0) * 2, h = (y1 - y0) * 2, im = new ImageData(w, h), P = im.data;
  const local = (X, Y) => (sp.up ? [Y - sp.cy, X - sp.cx] : [X - sp.cx, Y - sp.cy]);   // [u, v]
  const isFront = (u, v, z, m) => (sp.up ? m === 4 : (m === 1 || m === 2) && v > 0 && z > zd(u) - 0.01 && Math.abs(v) >= sp.W / 2 - 1.8 && !sp.ruinHere?.(u)) || m === 4 && layer === "front";
  const S = (X, y, z) => { const [u, v] = local(X, y); return solid(u, v, z); };
  const E = 0.34;
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const X = x0 + (px + 0.5) / 2, Y = y0 + (py + 0.5) / 2;
    let hit = null, passedVoid = false;
    for (let z = top; z >= 0; z -= 0.25) {
      const y = Y + z, [u, v] = local(X, y), m = solid(u, v, z);
      if (!m) { const ar = archAt(u, v); if (z < top - 1 && ar != null && z < ar && Math.abs(v) < sp.W / 2 + 0.5) passedVoid = true; continue; }
      hit = { X, Y: y, z, u, v, mat: m }; break;
    }
    let col = null, alpha = 255;
    if (hit) {
      const { X: hx, Y: hy, z: hz } = hit, up = !S(hx, hy, hz + E), south = !S(hx, hy + E, hz), north = !S(hx, hy - E, hz), east = !S(hx + E, hy, hz), west = !S(hx - E, hy, hz);
      hit.face = up ? "top" : south ? "S" : east ? "E" : west ? "W" : north ? "N" : "top";
      // surface slope (screen-space normal of the top) and the parapet / voussoir / slit tags
      hit.slope = 0;
      if (hit.face === "top") { const dzx = (zd(local(hx + 0.5, hy)[0]) - zd(local(hx - 0.5, hy)[0])), dzy = (zd(local(hx, hy + 0.5)[0]) - zd(local(hx, hy - 0.5)[0])); const nx = sp.up ? 0 : -dzx, ny = sp.up ? -dzy : 0; hit.slope = (nx * L[0] + ny * L[1]) / ll * 2.6; }
      hit.parapet = hit.face === "top" && hit.mat === 1 && Math.abs(hit.v) >= sp.W / 2 - 2.2 && hit.z > zd(hit.u) + 0.5; hit.parapetTop = true;
      // voussoirs: the stones ringing an arch mouth (the face that holds the opening: a v-face across, the flank of an up span)
      if (hit.face !== "top" && hit.mat === 1 && hit.z < zd(hit.u) - 0.2) {
        const near = (du, dz) => { const [uu, vv] = [hit.u + du, hit.v]; return !solid(uu, vv, hit.z + dz) && (dz !== 0 || true) && archAt(uu, vv) != null && hit.z + dz < archAt(uu, vv); };
        const roof = near(0, -1.5), sideL = near(-1.5, 0), sideR = near(1.5, 0);
        if (roof || sideL || sideR) {
          let best = null; for (const a of sp.arches) if (!best || Math.abs(hit.u - a.c) < Math.abs(hit.u - best.c)) best = a;
          const ang = Math.atan2(hit.z / best.Ha, (hit.u - best.c) / best.ua);
          hit.vous = { ang: ang / 0.33, key: Math.abs(hit.u - best.c) < 0.8 && roof };
        }
      }
      if (sp.tower && hit.mat === 4 && (hit.face === "S" || hit.face === "E" || hit.face === "W")) {
        const T = sp.tower, tu = hit.u - T.c, lat = sp.up ? hit.v : hit.v;
        if (Math.abs(lat - 9) < 0.7 && hit.z > T.gh * 0.55 && hit.z < T.gh * 0.55 + 4 && hit.face === (sp.up ? "S" : "S")) hit.slit = true;
        if (Math.abs(lat + 9) < 0.7 && hit.z > T.gh * 0.55 && hit.z < T.gh * 0.55 + 4 && hit.face === "S") hit.slit = true;
      }
      col = shadeHit(sp, S, hit, HR);
      // the vault's mouth is dark: anything of the ceiling the ray found inside a vault (a face of the solid under a deck)
      if (hit.face === "top" && sp.tower && hit.mat === 5) col = mul(col, 0.8);
      const keep = layer === "front" ? (sp.up ? hit.mat === 4 : (hit.mat === 4 || (hit.mat === 1 && hit.v > 0 && hit.z > zd(hit.u) - 0.2 && hit.v >= sp.W / 2 - 1.8) || (hit.mat === 2 && hit.v > 0 && hit.z > sp.solidFns.zt + 0.2)))
                                       : (sp.up ? hit.mat !== 4 : !(hit.mat === 4 || (hit.mat === 1 && hit.v > 0 && hit.z > zd(hit.u) - 0.2 && hit.v >= sp.W / 2 - 1.8) || (hit.mat === 2 && hit.v > 0 && hit.z > sp.solidFns.zt + 0.2)));
      if (!keep) col = null;
    } else if (layer === "back" && DAY.on && !passedVoid && castShadow(solid, local, X, Y, sp, L)) {
      col = [14, 18, 34]; alpha = 82;
    } else if (passedVoid && layer === "back") {
      // water under the arch: a gloom over what is there (the lit end of a short tunnel peeks as a paler sliver)
      col = [12, 24, 36]; alpha = 120;
    }
    if (col) { const o = (py * w + px) * 4; P[o] = col[0]; P[o + 1] = col[1]; P[o + 2] = col[2]; P[o + 3] = alpha; }
  }
  if (layer === "front" && sp.tower && sp.up) {
    const T = sp.tower, fy = sp.cy + T.c + T.du / 2, put = (xw, yw, c, a = 255) => { const i = Math.floor((xw - x0) * 2), j = Math.floor((yw - y0) * 2); if (i < 0 || j < 0 || i >= w || j >= h) return; const o = (j * w + i) * 4; P[o] = c[0]; P[o + 1] = c[1]; P[o + 2] = c[2]; P[o + 3] = a; };
    const at = (v, z) => [sp.cx + v, fy - z + 0.05];
    for (const sd of [-1, 1]) {            // two torches in iron brackets, lit
      const [tx, ty] = at(sd * (T.gw / 2 + 3.5), 8);
      for (let k = 0; k < 4; k++) put(tx, ty + k * 0.5, [40, 30, 26]);
      for (const [dx, dy, c] of [[0, -0.5, [255, 214, 120]], [0, -1, [255, 150, 50]], [-0.5, -0.5, [255, 150, 50]], [0.5, -0.5, [255, 150, 50]], [0, -1.5, [255, 236, 170]], [0, -2, [230, 90, 40]]]) put(tx + dx, ty + dy, c);
      for (let a = -2; a <= 2; a += 0.5) for (let b = -2; b <= 2; b += 0.5) if (Math.hypot(a, b) < 2.4 && !(Math.abs(a) < 0.6 && b < 0.2 && b > -2.2)) { const i = Math.floor((tx + a - x0) * 2), j = Math.floor((ty + b - 1 - y0) * 2); if (i >= 0 && j >= 0 && i < w && j < h) { const o = (j * w + i) * 4; if (P[o + 3]) { P[o] = Math.min(255, P[o] + 34); P[o + 1] = Math.min(255, P[o + 1] + 20); P[o + 2] += 4; } } }
    }
    // a banner above the gate: crimson cloth, gold edge, swallow-tail, hung from a bar
    for (let bz = 0; bz < 7; bz++) for (let bv = -3.5; bv < 3.5; bv += 0.5) {
      if (bz > 4.5 && Math.abs(bv) < (bz - 4.5) * 1.6) continue;
      const [bx, by] = at(bv, T.gh + 2.5 + (6 - bz)), edge = Math.abs(bv) > 3.1 || bz < 0.5;
      put(bx, by, edge ? [214, 168, 70] : (Math.abs(bv) < 0.5 ? [196, 60, 52] : [168, 38, 36]));
    }
    for (let bv = -4; bv <= 3.5; bv += 0.5) put(sp.cx + bv, fy - T.gh - 9.2, [52, 38, 28]);
  }
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; cv.getContext("2d").putImageData(im, 0, 0);
  return { cv, x0, y0, w: w / 2, h: h / 2 };
}

// ---------------------------------------------------------------------------------------------------
// the span plans, the slots, the bake

function planSpans(kinds) {
  const o = {}, out = [];
  BRIDGES.forEach((b, i) => {
    const up = Math.abs(Math.sin(b.a)) > 0.7, k = kinds[i] || "plain";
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
    const sp = { wings: !!pr.B && Math.abs(pr.ux * Math.cos(b.a) + pr.uy * Math.sin(b.a)) > 0.25, cx: b.x, cy: b.y, up, U, W: 60, Hc, arches, piers: null, feet: piers, pierH: 3.4, kind: k, hw, warm: false, top: Hc + 6 };
    if (k === "ruin") { const m = arches[Math.floor(n / 2)]; sp.ruin = { c: m.c, ua: Math.min(m.ua - 3, 15), zt: Hc - 3.2 }; }
    if (k === "fort") { sp.tower = up ? { c: -(U / 2 + 9), du: 17, dv: 54, h: 26, gw: 26, gh: 15 } : { c: U / 2 + 11, du: 22, dv: 44, h: 18, gw: 28, gh: 12 }; sp.top = 26 + 8; }
    if (sp.wings && up) sp.today = b;   // the skew span is TODAY's bridge, drawn by src/render/bridge.js (round 3, second pass)
    out.push(sp);
  });
  return out;
}


// ---------------------------------------------------------------------------------------------------
// the plan (per realm), the sprites (per sun), the slots
// ---------------------------------------------------------------------------------------------------
let PLAN = { key: null, sp: [] };
const spans = () => {
  const key = `${REALM && REALM.id}|${BRIDGES.length}|${BRIDGES[0] && BRIDGES[0].x}`;
  if (PLAN.key !== key) PLAN = { key, sp: planSpans({}) };
  return PLAN.sp;
};
const SPR = new Map();
onDay(() => { releaseDeep(SPR); SPR.clear(); });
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
  const key = `${PLAN.key}${i}${layer}${DAY.id}`;
  if (!SPR.has(key)) { sampleRoad(); const s = bakeSpan(spans()[i], layer); s.bytes = s.cv.width * s.cv.height * 4; SPR.set(key, s); }
  return SPR.get(key);
};
export const bridgeMB = () => { let n = 0; for (const s of SPR.values()) n += s.bytes; return n / 1048576; };

// today's bridge with its side pieces (parapets, newels, the flank strip) clipped away, plain even paving.
// The clip is a SOURCE rectangle on bridge.js's own baked sprite (a ctx.clip over it cost ~4.5 ms a frame): one
// drawBridge call into a scratch canvas per sun makes bridge.js bake it (b._spr), then a blit a frame.
let scratch = null;
const CLIP = new Map();   // per sun and span: the clipped copy { cv, x, y, w, h } (small, so the blit is cheap)
onDay(() => { releaseDeep(CLIP); CLIP.clear(); });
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
register("bridgesBack", (ctx, g) => { spans().forEach((sp, i) => { if (sp.today) { drawToday(ctx, sp.today, g.time); return; } const s = sprite(i, "back"); ctx.drawImage(s.cv, s.x0, s.y0, s.w, s.h); }); }, "iron");
register("bridgeFronts", (list, ctx) => {
  spans().forEach((sp, i) => {
    if (sp.today) return;
    const s = sprite(i, "front"), key = sp.up ? (sp.tower ? sp.cy + sp.tower.c + sp.tower.du / 2 : sp.cy) : sp.cy + sp.W / 2;
    list.push({ y: key, fn: () => ctx.drawImage(s.cv, s.x0, s.y0, s.w, s.h) });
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
register("drawnSpans", () => spans().map((sp, i) => (sp.today ? engineEndsOver(sp.today) : { x: sp.cx, y: sp.cy, a: sp.up ? Math.PI / 2 : 0, d0: -sp.U / 2, d1: sp.U / 2 })), "iron");
