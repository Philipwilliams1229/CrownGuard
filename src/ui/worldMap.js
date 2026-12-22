// ============ THE CAMPAIGN MAP'S LAND ============
// The continent is a painting (made by mapgen/, baked by scripts/worldmap-tiles.cjs into 512-px tiles at 1, 2 and 4 art
// pixels a map unit, public/map/noon/<px>/<col>_<row>.webp). `makeLand(canvas, onReady)` draws the part the camera sees on a
// canvas the size of the window: the sharpest level the zoom needs, with the coarse one (always loaded) under any tile
// still on its way, so there is never a hole. Only tiles in view are fetched, and those out of view are dropped.
// Over it, chapters not reached yet lie under mist (public/map/lands.png says whose land each spot is).
// The map's own numbers (its size, the roads, where names and ribbons sit) are here too; the overlay that draws them
// is CampaignMap.jsx. Nothing here is painted at run time, so the map opens at once.

import { CHAPTERS, LEVELS as ALL_LEVELS, isUnlocked } from "../data/campaign.js";
import { ROAD_LINES } from "./mapRoads.js";
import { hash } from "../render/paint.js";
import { canvasFont, typeEpoch } from "./fonts.js";

export const MAP = { x: 0, y: 0, w: 1520, h: 1430 };
export const LEVELS = ALL_LEVELS.filter((l) => l.pos);
export const ROADS = ROAD_LINES;
const TILE = 512, PXS = [1, 2, 4], KEEP = 48;
const MAP_V = 1;   // bump when the tiles are baked again, so no browser shows an old one
const url = (f) => `${import.meta.env?.BASE_URL || "./"}map/${f}?v=${MAP_V}`;

// ---- the tiles ----
const TILES = new Map();   // key -> { im, ok, at }
let tick = 0;
const WAIT = new Set();    // the open maps, told when a picture lands
const landed = () => WAIT.forEach((f) => f());
function tile(px, c, r) {
  const key = `${px}/${c}_${r}`;
  let t = TILES.get(key);
  if (!t) {
    const im = new Image();
    t = { im, ok: false, px };
    im.decoding = "async";
    im.onload = () => { t.ok = true; landed(); };
    // a tile that failed (no signal) is asked for again the next time it is wanted, after a while
    im.onerror = () => setTimeout(() => { if (TILES.get(key) === t) TILES.delete(key); landed(); }, 4000);
    im.src = url(`noon/${key}.webp`);
    TILES.set(key, t);
  }
  t.at = tick;
  return t;
}
const trim = () => {
  if (TILES.size <= KEEP) return;
  for (const [k, t] of [...TILES].filter(([, t]) => t.px > 1 && t.at < tick - 1).sort((a, b) => a[1].at - b[1].at)) {
    if (TILES.size <= KEEP) break;
    t.im.onload = t.im.onerror = null; TILES.delete(k);
  }
};
const coarse = () => { const out = []; for (let r = 0; r < Math.ceil(MAP.h / TILE); r++) for (let c = 0; c < Math.ceil(MAP.w / TILE); c++) out.push(tile(1, c, r)); return out; };
// the title screen asks for the coarse picture (a few hundred kB) so the map opens at once
export function warmMap() { coarse(); lands(); }

// ---- the mist over chapters not reached yet ----
const LAND_OF = { 1: null, 2: "iron", 3: "rime", 4: "hollow", 5: "greenwood", 6: null };   // lands.png's red -> the chapter
let LANDS = null;
function lands() {
  if (LANDS) return LANDS;
  LANDS = { im: new Image(), px: null };
  LANDS.im.onload = () => {
    const { width: w, height: h } = LANDS.im, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const c = cv.getContext("2d", { willReadFrequently: true }); c.drawImage(LANDS.im, 0, 0);
    const d = c.getImageData(0, 0, w, h).data, px = new Uint8Array(w * h);
    for (let i = 0; i < px.length; i++) px[i] = d[i * 4];
    Object.assign(LANDS, { w, h, px, im: null }); landed();
  };
  LANDS.im.onerror = () => { LANDS = null; };
  LANDS.im.src = url("lands.png");
  return LANDS;
}
const sealedOf = (progress) => CHAPTERS.filter((ch) => !isUnlocked(ch.levels[0].id, progress)).map((ch) => ch.id);
let MIST = { key: null };
// the mist for a set of sealed chapters: a slate veil (1 px = 2 units, drawn smooth, so its edge is soft) and the clouds on it
function mistFor(sealed) {
  const key = sealed.join();
  if (MIST.key === key) return MIST;
  const L = lands();
  if (!L?.px) return null;
  const { w, h, px } = L, a = new Float32Array(w * h), shut = new Set(sealed);
  for (let i = 0; i < a.length; i++) a[i] = shut.has(LAND_OF[px[i]]) ? 1 : 0;
  // three box blurs, a little out over the sea and the border
  const R = 5, tmp = new Float32Array(w * h);
  for (let k = 0; k < 3; k++) {
    for (let y = 0; y < h; y++) { let s = 0; for (let x = -R; x < w; x++) { if (x + R < w) s += a[y * w + x + R]; if (x - R - 1 >= 0) s -= a[y * w + x - R - 1]; if (x >= 0) tmp[y * w + x] = s / (2 * R + 1); } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -R; y < h; y++) { if (y + R < h) s += tmp[(y + R) * w + x]; if (y - R - 1 >= 0) s -= tmp[(y - R - 1) * w + x]; if (y >= 0) a[y * w + x] = s / (2 * R + 1); } }
  }
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d"), im = c.createImageData(w, h);
  for (let i = 0; i < a.length; i++) {
    const open = px[i] > 1 && LAND_OF[px[i]] && !shut.has(LAND_OF[px[i]]);   // never over a country already reached
    const v = Math.min(1, a[i] * 2.2) * (open ? 0.25 : 1);
    im.data[i * 4] = 92; im.data[i * 4 + 1] = 102; im.data[i * 4 + 2] = 128; im.data[i * 4 + 3] = v * 200;
  }
  c.putImageData(im, 0, 0);
  // the clouds lie in banks (a slow wander over the land), of mixed sizes, back to front
  const bank = (x, y) => 0.5 + 0.28 * Math.sin(x / 71 + Math.sin(y / 53) * 1.7) + 0.28 * Math.sin(y / 47 + Math.sin(x / 89) * 1.9 + 1);
  const puffs = [];
  for (let gy = 8; gy < MAP.h; gy += 24) for (let gx = 6; gx < MAP.w; gx += 46) {
    const k = Math.round(gx * 13 + gy * 7), x = gx + (hash(k, 1) - 0.5) * 44 + (Math.round(gy / 24) & 1 ? 23 : 0), y = gy + (hash(k, 2) - 0.5) * 22;
    const i = Math.min(h - 1, y >> 1) * w + Math.min(w - 1, Math.max(0, x >> 1));
    if (shut.has(LAND_OF[px[i]]) && a[i] > 0.55 && bank(x, y) + (hash(k, 3) - 0.5) * 0.35 > 0.5) puffs.push([x, y, Math.floor(hash(k, 4) * 4), 1 + hash(k, 5) * 1.3]);
  }
  puffs.sort((p, q) => p[1] - q[1]);
  return (MIST = { key, cv, puffs });
}
// a puff of cloud: lit balls heaped together, stepped in four tones, a flat underside (2 art px a unit)
const PUFFS = [];
function puff(v) {
  if (PUFFS[v]) return PUFFS[v];
  const w = 60 + v * 14, h = 32, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d"), im = c.createImageData(w, h), balls = [[0.22, 21, 10], [0.45, 19, 13], [0.7, 21, 11], [0.36, 13, 11], [0.58, 12, 9.5]];
  if (v % 2) balls.push([0.86, 22, 7.5]); if (v > 1) balls.push([0.12, 23, 6.5]);
  const TONES = [[112, 118, 146], [146, 152, 178], [180, 186, 206], [208, 213, 228], [230, 234, 243]];
  const on = (x, y) => y < 27 && balls.some(([bx, by, r]) => ((x - bx * w) / r) ** 2 + ((y - by) / (r * 0.86)) ** 2 <= 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!on(x, y)) continue;
    let lit = -9;
    for (const [bx, by, r] of balls) { const dx = (x - bx * w) / r, dy = (y - by) / (r * 0.86), q = dx * dx + dy * dy; if (q <= 1) lit = Math.max(lit, -dx * 0.45 - dy * 0.8 + Math.sqrt(1 - q) * 0.35); }
    const edge = !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1), t = edge && lit < 0.55 ? TONES[0] : TONES[Math.max(1, Math.min(4, Math.round(1.6 + lit * 2.6)))];
    im.data.set([...t, 255], (y * w + x) * 4);
  }
  c.putImageData(im, 0, 0);
  return (PUFFS[v] = cv);
}

// ---- the window onto it ----
// makeLand(canvas, again): `draw(view, cam, progress)` paints; `again()` is called when a picture lands and a redraw would show more.
export function makeLand(canvas, again) {
  const g = canvas.getContext("2d", { alpha: false });
  WAIT.add(again);
  return {
    stop() { WAIT.delete(again); },
    // true once there is something to see
    draw(v, cam, progress) {
      const dpr = Math.min(3, window.devicePixelRatio || 1), cw = Math.round(v.w * dpr), chh = Math.round(v.h * dpr);
      if (canvas.width !== cw || canvas.height !== chh) { canvas.width = cw; canvas.height = chh; }
      tick++;
      const z = cam.z * dpr, ox = Math.round(cw / 2 - cam.x * z), oy = Math.round(chh / 2 - cam.y * z);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = "#14304c"; g.fillRect(0, 0, cw, chh);
      const lay = (px) => {
        const s = (TILE / px) * z, cols = Math.ceil((MAP.w * px) / TILE), rows = Math.ceil((MAP.h * px) / TILE);
        const c0 = Math.max(0, Math.floor(-ox / s)), c1 = Math.min(cols - 1, Math.floor((cw - 1 - ox) / s)), r0 = Math.max(0, Math.floor(-oy / s)), r1 = Math.min(rows - 1, Math.floor((chh - 1 - oy) / s));
        // bigger than life: hard pixels; smaller: smoothed, or the detail crawls as the map moves
        g.imageSmoothingEnabled = z < px * 1.05; g.imageSmoothingQuality = "medium";
        let all = true;
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          const t = tile(px, c, r);
          if (!t.ok) { all = false; continue; }
          const x = Math.round(ox + c * s), y = Math.round(oy + r * s);   // whole pixels, so neighbours meet with no line between
          g.drawImage(t.im, x, y, Math.round(ox + (c + 1) * s) - x, Math.round(oy + (r + 1) * s) - y);
        }
        return all;
      };
      const best = PXS.find((px) => px >= z * 0.8) || 4;
      const base = coarse().every((t) => t.ok);
      // (the coarse picture first, unless the sharp one covers everything)
      if (best === 1) lay(1);
      else if (!lay(best)) { lay(1); lay(best); }
      // a window wider than the map: the sea at its edge runs on out (the outermost pixels of the coarse picture, stretched)
      const R = Math.round(ox + MAP.w * z), B = Math.round(oy + MAP.h * z);
      if (base && (ox > 0 || oy > 0 || R < cw || B < chh)) {
        g.imageSmoothingEnabled = true;
        const each = (n, f) => { for (let i = 0; i * TILE < n; i++) f(i, Math.min(TILE, n - i * TILE)); };
        const ew = MAP.w - 2 * TILE - 2, eh = MAP.h - 2 * TILE - 2;
        each(MAP.h, (r, len) => {
          const y = Math.round(oy + r * TILE * z), hh = Math.round(oy + (r * TILE + len) * z) - y;
          if (ox > 0) g.drawImage(tile(1, 0, r).im, 1, 0, 1, len, 0, y, ox, hh);
          if (R < cw) g.drawImage(tile(1, 2, r).im, ew, 0, 1, len, R, y, cw - R, hh);
        });
        each(MAP.w, (c, len) => {
          const x = Math.round(ox + c * TILE * z), ww = Math.round(ox + (c * TILE + len) * z) - x;
          if (oy > 0) g.drawImage(tile(1, c, 0).im, 0, 1, len, 1, x, 0, ww, oy);
          if (B < chh) g.drawImage(tile(1, c, 2).im, 0, eh, len, 1, x, B, ww, chh - B);
        });
      }
      const sealed = sealedOf(progress);
      if (sealed.length) {
        const m = mistFor(sealed);
        if (m) {
          g.imageSmoothingEnabled = true;
          g.drawImage(m.cv, ox, oy, MAP.w * z, MAP.h * z);
          g.imageSmoothingEnabled = z < 2;
          for (const [px, py, n, big] of m.puffs) {
            const p = puff(n), w = (p.width / 2) * z * big, h = (p.height / 2) * z * big, x = Math.round(ox + px * z - w / 2), y = Math.round(oy + py * z - h / 2);
            if (x > cw || y > chh || x + w < 0 || y + h < 0) continue;
            g.globalAlpha = 0.9; g.drawImage(p, x, y, Math.round(w), Math.round(h));
          }
          g.globalAlpha = 1;
        }
      }
      trim();
      return base;
    },
  };
}

// ---- where the names go ----
// which side of its stop a level's name hangs: b below (the default), a above, l left, r right
// (picked so no two names, stars or markers touch: scripts/worldmap-names.cjs)
export const LABEL_SIDE = { foxmere: "a", bramblewick: "a", wolfrun: "r", sealrocks: "a", drakesfell: "r", krakenfirth: "l", skaldhold: "a", saltgrave: "a",
  stillmere: "a", reedmaze: "a", hl5: "r", ir1: "a", kestrel: "a", undercliff: "a" };
export const LABEL_FONT = 6.8;   // map units
let MEASURE = null, MEASURED = -1;   // (re-fonted when a type option's faces land)
export const textW = (t) => {
  if (MEASURED !== typeEpoch()) { MEASURE = MEASURE || document.createElement("canvas").getContext("2d"); MEASURE.font = canvasFont("map", LABEL_FONT * 10, true); MEASURED = typeEpoch(); }
  return MEASURE.measureText(t).width / 10;
};
export const labelBox = (lv, side = LABEL_SIDE[lv.id] || "b") => {
  const tw = textW(lv.short || lv.name) + 7, th = 10, [x, y] = lv.pos;
  if (side === "a") return { x: x - tw / 2, y: y - 25 - th, w: tw, h: th };
  if (side === "l") return { x: x - 16 - tw, y: y - th / 2 - 4, w: tw, h: th };
  if (side === "r") return { x: x + 16, y: y - th / 2 - 4, w: tw, h: th };
  return { x: x - tw / 2, y: y + 7.5, w: tw, h: th };
};
// the chapters' name ribbons, out at sea off their own coasts
export const BANNER_AT = { greenwood: [165, 1325], rime: [590, 70], hollow: [1310, 1345], iron: [1010, 985] };
