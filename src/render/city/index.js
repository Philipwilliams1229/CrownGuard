// ============ RENDER: A CITY IN THE CASTLE'S PLACE ============
// The walled towns (data/city.js says which boards; owner, 2026-12-30). Each is one picture sheet a board, painted ahead of
// time (scripts/build-city.mjs: its 3D pixel renderer takes seconds a picture), a file of its own in the build: tier 0's
// layers whole, then only the 16 px tiles each step of damage changes. render/castle.js, whose exports the rest of the game
// calls, hands over to this wherever `cityNow()` is not null:
//   cityNow()      null: this board has the old castle (or its sheet would not come, three times asked: the old look then);
//                  WAIT: still on its way (nothing is drawn; a battle waits for it, ui/Muster.jsx); else the board's city
//   cityGround     laid with the ground: the shade at its foot, and the gate's floor and dark (foes walk over them)
//   cityStone      the gate's own masonry again, after the hour's shade on the land (draw.js; it must not darken stone)
//   cityWalls      the town, over everyone on the road, so a foe goes in UNDER the arch
//   cityFront      whatever stands before the wall's crews, then what lives in the town, back to front: the townsfolk and hens, the
//                  flags (their poles stand on roofs nearer the viewer than anyone behind them), the smoke, the fires
//   askCity(realm), cityHere(realm), waiveCity(realm)   the sheet's coming (boot.jsx, Muster.jsx)
// It is lit for its level's own sun; Free Play under another hour wears the same picture.
import { BITS, BOARDS } from "./forest/data.js";
import { cityOf, hasCity } from "../../data/city.js";
import { REALM } from "../../data/maps.js";
import { onBoard } from "../../data/sun.js";
import { release } from "../release.js";
import { shadow } from "../paint.js";
import { getArt } from "../../native/artcache.js";

const LAB = typeof document !== "undefined" && new URLSearchParams(location.search).get("oldcastle") === "1";   // (?oldcastle=1: labs)
const URLS = typeof document === "undefined" ? {} : import.meta.glob("./forest/*.webp", { eager: true, query: "?url", import: "default" });
const SHEETS = Object.fromEntries(Object.entries(URLS).map(([p, u]) => [p.replace(/^.*\/|\.webp$/g, ""), u]));
export const CITY_URLS = Object.values(SHEETS);
export const WAIT = { wait: true };

// ---- the sheets ----
const picture = (blob) => new Promise((ok, no) => {
  const im = new Image(), src = URL.createObjectURL(blob), done = (fn) => () => { URL.revokeObjectURL(src); fn(im); };
  im.onload = done(ok); im.onerror = done(() => no(new Error("a bad picture")));
  im.src = src;
});
const SHEET = new Map(), asked = {}, refused = new Set();   // SHEET: the two boards last asked for (a sheet is ~9 MB once unpacked), and the small bits
const fetchSheet = (name) => (SHEET.has(name) ? null : (asked[name] ||= (async () => {
  let im = null;
  for (let i = 0; i < 3 && !im; i++) {
    if (i) await new Promise((ok) => setTimeout(ok, 700 * i));
    try { im = await getArt(SHEETS[name], picture, i > 0); } catch (e) { console.warn("no picture of the city for", name, String(e)); }
  }
  if (im) { SHEET.set(name, im); refused.delete(name); const old = [...SHEET.keys()].filter((k) => k !== "bits" && k !== name && k !== REALM.id); while (old.length > 1) SHEET.delete(old.shift()); }
  delete asked[name];
})()));
export const askCity = (realm) => (hasCity(realm) && !LAB ? Promise.all([fetchSheet("bits"), fetchSheet(realm)]) : Promise.resolve());
export const cityHere = (realm) => !hasCity(realm) || LAB || refused.has(realm) || (SHEET.has(realm) && SHEET.has("bits"));
export const waiveCity = (realm) => { if (!cityHere(realm)) refused.add(realm); };
export const cityNow = () => {
  if (typeof document === "undefined" || LAB || !cityOf() || refused.has(REALM.id)) return null;
  if (!SHEET.has(REALM.id) || !SHEET.has("bits")) { askCity(REALM.id); return WAIT; }
  return BOARDS[REALM.id];
};

// the line of its foot down the board (x by whole y), on a board whose sea comes up to it; null: the old castle's, or no sea
export const cityFoot = () => (typeof document !== "undefined" && !LAB && cityOf() && !refused.has(REALM.id) && BOARDS[REALM.id].foot) || null;

// ---- the board's picture at one step of damage ----
let NOW = { key: "", pics: null };
const drop = () => { if (NOW.pics) for (const k in NOW.pics) release(NOW.pics[k].cv); NOW = { key: "", pics: null }; };
if (typeof document !== "undefined") onBoard(drop);
const T = 16;
const picsOf = (B, tier) => {
  const key = `${REALM.id}|${tier}`;
  if (NOW.key === key) return NOW.pics;
  drop();
  const im = SHEET.get(REALM.id), pics = {};
  for (const k in B.layers) {
    const [sx, sy, w, h, x, y] = B.layers[k], cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    cv.getContext("2d").drawImage(im, sx, sy, w, h, 0, 0, w, h);
    pics[k] = { cv, x: B.x0 + x / 2, y: B.y0 + y / 2, w: w / 2, h: h / 2 };
  }
  let n = 0;   // (the changed tiles lie down the sheet's right-hand columns, every tier's in turn)
  for (let t = 1; t <= tier; t++) for (const k in B.patch[t]) {
    const list = B.patch[t][k];
    if (t < tier) { n += list.length; continue; }
    const c = pics[k].cv.getContext("2d"), per = pics[k].cv.width / T;
    for (const i of list) {
      const x = (i % per) * T, y = Math.floor(i / per) * T;
      c.clearRect(x, y, T, T); c.drawImage(im, B.tx + Math.floor(n / B.per) * T, (n % B.per) * T, T, T, x, y, T, T); n++;
    }
  }
  NOW = { key, pics };
  return pics;
};
export const cityReady = (B) => { if (B && B !== WAIT) picsOf(B, 0); };
const lay = (ctx, P) => { if (P) ctx.drawImage(P.cv, P.x, P.y, P.w, P.h); };
export const cityGround = (ctx, B, tier) => { if (B !== WAIT) lay(ctx, picsOf(B, tier).ground); };
export const cityStone = (ctx, B, tier) => { if (B !== WAIT) lay(ctx, picsOf(B, tier).stone); };
// (what lives on it by its state: each step names only what differs from the whole town)
export const cityLife = (B, tier) => (tier ? { ...B.live[0], ...B.live[tier] } : B.live[0]);

// ---- the small moving things ---- [x, y, w, h, ax, ay] in the bits' sheet; ax, ay in board units
const px2 = (v) => Math.round(v * 2) / 2, mod = (a, n) => ((a % n) + n) % n, cl = Math.floor;
const rnd = (a, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const bit = (ctx, name, x, y, flip, foot = 0) => {   // (foot: units of its lower end left out, and the rest let down by as much: a shorter flagpole)
  const b = BITS[name], im = SHEET.get("bits"); if (!b || !im) return;
  const [sx, sy, w, h, ax, ay] = b;
  if (!flip) return ctx.drawImage(im, sx, sy, w, h - foot * 2, px2(x) - ax, px2(y) - ay + foot, w / 2, h / 2 - foot);
  ctx.save(); ctx.translate(px2(x), px2(y)); ctx.scale(-1, 1); ctx.drawImage(im, sx, sy, w, h, -ax, -ay, w / 2, h / 2); ctx.restore();
};
const plume = (ctx, time, x, y, kind, n, sp, rise, drift, ph) => {
  for (let k = n - 1; k >= 0; k--) { const t = time * sp + k / n + ph, p = mod(t, 1); bit(ctx, `${kind}.${Math.min(5, cl(p * 6))}.${mod(cl(t) * 3 + k, 4)}`, x + Math.sin(p * 5 + k * 2 + ph * 9) * (1 + p * 1.6) + p * drift, y - p * rise); }
};
// a townsman's slow stroll along his short way (w.pts), a rest at each end, and back; the gardener rakes where he stands
const stroll = ({ kind, pts, v, rest, ph }, time) => {
  const end = pts.length - 1;
  if (!end) { const p = mod(time / 3.4 + ph, 1); return [pts[0][0], pts[0][1], p > 0.76 ? 0 : cl(p / 0.0633) % 4, true, kind]; }
  const len = Math.hypot(pts[end][0] - pts[0][0], pts[end][1] - pts[0][1]), go = len / v, leg = go + rest, at = mod(time + ph * 2 * leg, 2 * leg), back = at >= leg, t = back ? at - leg : at;
  const d = Math.min(1, t / go), u = (back ? 1 - d : d) * end, i = Math.min(end - 1, cl(u)), k = u - i;
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k, d < 1 ? 1 + (cl((d * len) / 1.15) % 4) : 0, pts[end][0] > pts[0][0] !== (back !== (d >= 1 && t - go > rest * 0.6)), kind];
};

export const cityWalls = (ctx, B, tier) => lay(ctx, picsOf(B, tier).main);
export const cityFront = (ctx, B, tier, time) => {
  lay(ctx, picsOf(B, tier).front);
  const { L, flags } = cityLife(B, tier);
  if (tier < 2) {   // (indoors once the walls are breaking)
    for (const [x, y, f, flip, kind] of L.walk.map((w) => stroll(w, time)).sort((a, b) => a[1] - b[1])) { shadow(ctx, x, y, 3, 1, 0.3); bit(ctx, `${kind}.${f}`, x, y, flip); }
    for (const [n, x, y, ms, ph, fl, sw] of L.life) {
      const p = mod((time * 1000) / ms + ph, 1), f = n === "duck" ? (p < 0.5 ? 0 : 1) : (p > 0.35 && p < 0.5) || (p > 0.6 && p < 0.75) ? 1 : 0;
      if (sw) { const s = mod(time / sw + ph, 2), out = s < 1; bit(ctx, `${n}.${f}`, x - 6 + 12 * (out ? s : 2 - s), y + Math.sin(time * 0.6 + ph * 9) * 1.5, !out); } else bit(ctx, `${n}.${f}`, x, y, !!fl);
    }
    for (const [x, y] of L.bees) for (let i = 0; i < 6; i++) { const a = time * (1.3 + i * 0.21) + i * 2.1, r = 4 + 5 * Math.abs(Math.sin(time * 0.7 + i * 1.7)); ctx.fillStyle = i % 2 ? "#ffd54a" : "#3a2408"; ctx.fillRect(px2(x + Math.cos(a) * r * 1.2), px2(y - 6 + Math.sin(a * 1.6) * r * 0.7), 1, 0.5); }
  }
  flags.forEach(([x, y, k, foot = 8], i) => bit(ctx, `${k || "pennant"}.${cl(time * 9 + i * 5.1) % 8}`, x, y, false, foot));
  (L.lamps || []).forEach(([x, y], i) => { ctx.globalAlpha = 0.16 + 0.1 * rnd(cl(time * 5), i, 7); ctx.fillStyle = "#ffd879"; for (const [w, h] of [[7, 3], [5, 5], [3, 7]]) ctx.fillRect(px2(x) - w / 2, px2(y) - h / 2, w, h); ctx.globalAlpha = 1; });   // a lantern's glow
  if (tier < 3) {
    if (L.oak) {   // leaves off the great oak
      for (let i = 0; i < 7; i++) { const q = time * 0.09 + i / 7, p = mod(q, 1), wide = cl(p * 30 + i) % 2; ctx.globalAlpha = p > 0.9 ? 0.5 : 1; ctx.fillStyle = i % 3 ? "#86bf52" : "#2f6e31"; ctx.fillRect(px2(L.oak[0] - 34 + rnd(i, cl(q), 5) * 68 + Math.sin(p * 14 + i) * 4 - p * 10), px2(L.oak[1] - 62 + p * 60), wide ? 1.5 : 1, wide ? 0.5 : 1); }
      ctx.globalAlpha = 1;
    }
    L.smoke.forEach(([x, y], i) => plume(ctx, time, x, y, "pale", 5, 0.17, 15, -7, i * 0.29));
  }
  if (tier > 1) L.burn.forEach(([x, y], i) => { if (tier > 2) bit(ctx, `fire.${cl(time * 11 + i * 5) % 12}`, x, y); plume(ctx, time, x + 1, y - (tier > 2 ? 9 : 3), "dark", 6, 0.15, 34, -13, i * 0.37); });
};
