// ============ THE CAMPAIGN MAP'S LAND ============
// The continent is a painting (made by mapgen/, baked by scripts/worldmap-tiles.cjs into 512-px tiles at 1, 2 and 4 art
// pixels a map unit, public/map/noon/<px>/<col>_<row>.webp). `makeLand(canvas, onReady)` draws the part the camera sees on a
// canvas the size of the window: the sharpest level the zoom needs, with the coarse one (always loaded) under any tile
// still on its way, so there is never a hole. Only tiles in view are fetched, and those out of view are dropped.
// Over it, chapters not reached yet lie under clouds (public/map/clouds.webp; lands.png says whose land each spot is).
// The map's own numbers (its size, the roads, where names and ribbons sit) are here too; the overlay that draws them
// is CampaignMap.jsx. Nothing here is painted at run time, so the map opens at once.

import { CHAPTERS, LEVELS as ALL_LEVELS, isUnlocked } from "../data/campaign.js";
import { ROAD_LINES } from "./mapRoads.js";
import { hash } from "../render/paint.js";
import { release } from "../render/release.js";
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
export function warmMap() { coarse(); lands(); sheet(); }

// The Citadel stands clear of the clouds from the first day (owner, 2026-12-21: "that is where the game will start in the
// story"): an oval of clear country round the King's city [x, y, rx, ry], and its stop always shown.
export const CITADEL = "ir5";
const CLEAR = [755, 706, 122, 104];

// ---- the clouds over chapters not reached yet ----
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
// The clouds themselves: four banks drawn in the game's own (PixelLab) style, 128 px squares side by side, their real
// boxes inside those squares below; laid at CLOUD_PX art px a unit (the flags' own pixel size).
const CLOUD_PX = 2.42, CLOUDS = [[0, 0, 128, 128], [128, 0, 128, 128], [256, 0, 128, 128], [384, 0, 128, 128]];
let SHEET = null;
const sheet = () => {
  if (SHEET) return SHEET;
  const im = new Image(), S = (SHEET = { im, ok: false });
  // the same four in five tones, sunlit crest to deep hollow
  im.onload = () => {
    S.tones = ["#ffffff", "#eef0fb", "#d9def4", "#c0c8e8", "#a6b0d8"].map((col) => {
      const cv = document.createElement("canvas"); cv.width = im.width; cv.height = im.height;
      const c = cv.getContext("2d"); c.drawImage(im, 0, 0); c.globalCompositeOperation = "multiply"; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = "destination-in"; c.drawImage(im, 0, 0);
      return cv;
    });
    S.ok = true; landed();
  };
  im.onerror = () => { SHEET = null; };
  im.src = url("clouds.webp");
  return S;
};
let MIST = { key: null };
// the cover for a set of sealed chapters: a slate shade (1 px = 2 units, smooth, so its edge is soft) and the clouds heaped on it
function mistFor(sealed) {
  const key = sealed.join();
  if (MIST.key === key) return MIST;
  const L = lands();
  if (!L?.px) return null;
  const { w, h, px } = L, shut = new Set(sealed), [ex, ey, erx, ery] = CLEAR;
  // how far each spot is from country in the open (units): 0 on a country already reached and round the Citadel
  const far = new Float32Array(w * h).fill(1e6), shutAt = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, land = LAND_OF[px[i]];
    shutAt[i] = shut.has(land) ? 1 : 0;
    if ((land && !shutAt[i]) || ((x * 2 - ex) / erx) ** 2 + ((y * 2 - ey) / ery) ** 2 < 1) { far[i] = 0; if ((x * 2 - ex) ** 2 < erx * erx) shutAt[i] = 0; }
  }
  const spread = (a) => {   // a two-pass distance, 2 units a step
    const D = 2, G = 2.83;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let v = a[i]; if (x) v = Math.min(v, a[i - 1] + D); if (y) { v = Math.min(v, a[i - w] + D); if (x) v = Math.min(v, a[i - w - 1] + G); if (x < w - 1) v = Math.min(v, a[i - w + 1] + G); } a[i] = v; }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; let v = a[i]; if (x < w - 1) v = Math.min(v, a[i + 1] + D); if (y < h - 1) { v = Math.min(v, a[i + w] + D); if (x) v = Math.min(v, a[i + w - 1] + G); if (x < w - 1) v = Math.min(v, a[i + w + 1] + G); } a[i] = v; }
    return a;
  };
  spread(far);
  const near = spread(Float32Array.from(shutAt, (v) => (v ? 0 : 1e6)));   // ...and from the sealed land (out at sea)
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d"), im = c.createImageData(w, h);
  for (let i = 0; i < far.length; i++) {
    const v = Math.min(1, far[i] / 26) * Math.max(0, 1 - near[i] / 13);
    im.data[i * 4] = 104; im.data[i * 4 + 1] = 116; im.data[i * 4 + 2] = 150; im.data[i * 4 + 3] = v * 225;
  }
  c.putImageData(im, 0, 0);
  // the clouds: a heap every few steps, so they overlap into one cover; small ones along a border with open country
  const at = (a, x, y) => a[Math.max(0, Math.min(h - 1, y >> 1)) * w + Math.max(0, Math.min(w - 1, x >> 1))], puffs = [];
  // the cover's own hills, tens of units across: its slopes toward the sun (upper left) are bright, the lee and the hollows shaded
  const hill = (x, y) => { x += Math.sin(y / 61) * 26; y += Math.sin(x / 83) * 20; return Math.sin(x / 39) * Math.sin(y / 29 + 1) + 0.6 * Math.sin(x / 21 + y / 34); };
  const shade = (x, y) => (hill(x + 9, y + 9) - hill(x - 9, y - 9)) * 1.05 - hill(x, y) * 0.45;   // + in shadow
  let row = 0;
  for (let gy = -4; gy < MAP.h + 10; gy += 20, row++) for (let gx = 0; gx < MAP.w; gx += 40) {
    const k = Math.round(gx * 13 + gy * 7), x = gx + (hash(k, 1) - 0.5) * 22 + (row & 1 ? 20 : 0), y = gy + (hash(k, 2) - 0.5) * 12;
    if (at(near, x, y) > 7) continue;
    const big = Math.min(1.05 + hash(k, 5) ** 2 * 0.95 + Math.max(0, hill(x, y)) * 0.25, (at(far, x, y) - 3) / 24, 1.2 + (40 - at(near, x, y)) * 0.02);
    // (the one made of many small bobbles only where the cloud is small)
    const n = big < 0.9 && hash(k, 4) < 0.4 ? 1 : [0, 2, 3][Math.floor(hash(k, 7) * 3)];
    if (big > 0.3) puffs.push([x, y, n, big, Math.max(0, Math.min(4, Math.round(1.5 + shade(x, y) * 1.3 + (hash(k, 8) - 0.5) * 0.4)))]);
  }
  puffs.sort((p, q) => p[1] - q[1]);
  for (const t of MIST.tiles?.values() || []) if (t) release(t);
  return (MIST = { key, cv, puffs, tiles: new Map() });
}
// The cover is heaped up once, into tiles, at the clouds' own pixels (half of them for the far view), so moving the map only
// lays a few pictures down (58 -> a few ms a redraw).
const CTILE = 512, CKEEP = 24;
function cloudTile(m, lv, c, r) {
  const key = `${lv}|${c}|${r}`;
  if (m.tiles.has(key)) return m.tiles.get(key);
  const S = sheet(), side = CTILE / lv, x0 = c * side, y0 = r * side;
  if (!m.puffs.some(([x, y]) => x > x0 - 70 && x < x0 + side + 70 && y > y0 - 70 && y < y0 + side + 70)) { m.tiles.set(key, null); return null; }   // no cloud near it
  const cv = document.createElement("canvas"); cv.width = cv.height = CTILE;
  const g = cv.getContext("2d");
  g.drawImage(m.cv, -x0 * lv, -y0 * lv, MAP.w * lv, MAP.h * lv);
  if (!S.ok) return cv;   // (the shade alone until the picture lands; not kept)
  g.imageSmoothingEnabled = lv < CLOUD_PX;
  for (const [px, py, n, big, tone] of m.puffs) {
    const [sx, sy, sw, sh] = CLOUDS[n], k = (lv / CLOUD_PX) * big, w = Math.round(sw * k), h = Math.round(sh * k);
    const x = Math.round(px * lv - w / 2) - Math.round(x0 * lv), y = Math.round(py * lv - h * 0.55) - Math.round(y0 * lv);
    if (x < CTILE && y < CTILE && x + w > 0 && y + h > 0) g.drawImage(S.tones[tone], sx, sy, sw, sh, x, y, w, h);
  }
  m.tiles.set(key, cv);
  return cv;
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
          const lv = z < 1.5 ? CLOUD_PX / 2 : CLOUD_PX, side = CTILE / lv;   // map units a cloud tile covers
          g.imageSmoothingEnabled = z < CLOUD_PX * 1.05;
          const seen = new Set();
          for (let r = Math.max(0, Math.floor(-oy / z / side)); r * side < MAP.h && oy + r * side * z < chh; r++) for (let c = Math.max(0, Math.floor(-ox / z / side)); c * side < MAP.w && ox + c * side * z < cw; c++) {
            const t = cloudTile(m, lv, c, r), x = Math.round(ox + c * side * z), y = Math.round(oy + r * side * z);
            seen.add(`${lv}|${c}|${r}`);
            if (t) g.drawImage(t, x, y, Math.round(ox + (c + 1) * side * z) - x, Math.round(oy + (r + 1) * side * z) - y);
          }
          if (m.tiles.size > CKEEP) for (const [key, t] of m.tiles) { if (m.tiles.size <= CKEEP) break; if (!seen.has(key)) { if (t) release(t); m.tiles.delete(key); } }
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
export const BANNER_AT = { greenwood: [165, 1325], rime: [590, 70], hollow: [1310, 1345], iron: [1190, 1000] };
