// ============ THE CAMPAIGN MAP'S LAND ============
// The continent is a painting (made by mapgen/, baked by scripts/worldmap-tiles.cjs into 512-px tiles at 1, 2 and 4 art
// pixels a map unit, public/map/noon/<px>/<col>_<row>.webp). `makeLand(canvas, onReady)` draws the part the camera sees on a
// canvas the size of the window: the sharpest level the zoom needs, with the coarse one (always loaded) under any tile
// still on its way, so there is never a hole. Only tiles in view are fetched, and those out of view are dropped.
// Over it lies the land not discovered yet, opened level by level (mapVeil.js; lands.png says whose land each spot is).
// The map's own numbers (its size, the roads, where names and ribbons sit) are here too; the overlay that draws them
// is CampaignMap.jsx. Nothing here is painted at run time, so the map opens at once.

import { LEVELS as ALL_LEVELS } from "../data/campaign.js";
import { drawVeil, warmVeil, dropVeil, readyPatch, onVeil, veilBusy, roseAt } from "./mapVeil.js";
import { drawRose } from "./mapChart.js";
import { ROAD_LINES } from "./mapRoads.js";
import { flagPixels, shieldPixels, FLAG_FRAMES, FLAG_STYLE, SHIELD_STYLE } from "./markerArt.js";
import { starPixels, MAP_STAR } from "./starArt.js";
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
onVeil(landed);
function tile(px, c, r) {
  const key = `${px}/${c}_${r}`;
  let t = TILES.get(key);
  if (!t) {
    const im = new Image();
    t = { im, ok: false, px };
    im.decoding = "async";
    // (unpacked first, off the page's thread: drawImage of a picture still packed unpacks it on the spot, in the middle of a drag)
    // (and shown after a second whatever became of the unpacking)
    im.onload = () => { const here = () => { if (!t.ok) { t.ok = true; landed(); } }; if (im.decode) { im.decode().then(here, here); setTimeout(here, 1000); } else here(); };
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
let WARM = null;   // (the campaign, so the undiscovered land is ready too)
export function warmMap(progress = null) { WARM = progress; coarse(); if (lands().px && WARM) warmVeil(LANDS.px, WARM); sculpt(); }
// ...and sculpts the markers, a piece at a time between the title's frames: all at once they held up the map's first frame
const PIECES = [...["open", "boss", "shut", "bossShut"].map((k) => () => shieldPixels(SHIELD_STYLE, k)), ...Array.from({ length: FLAG_FRAMES }, (_, f) => () => flagPixels(FLAG_STYLE, f)), () => starPixels(MAP_STAR, true), () => starPixels(MAP_STAR, false)];
let chisel = 0;
function sculpt() { if (!chisel && PIECES.length) chisel = setTimeout(() => { chisel = 0; PIECES.shift()(); sculpt(); }, 60); }

// ---- the land not discovered yet (mapVeil.js knows what is hidden; mapChart.js draws it) ----
let LANDS = null;
function lands() {
  if (LANDS) return LANDS;
  LANDS = { im: new Image(), px: null };
  LANDS.im.onload = () => {
    const { width: w, height: h } = LANDS.im, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const c = cv.getContext("2d", { willReadFrequently: true }); c.drawImage(LANDS.im, 0, 0);
    const d = c.getImageData(0, 0, w, h).data, px = new Uint8Array(w * h);
    for (let i = 0; i < px.length; i++) px[i] = d[i * 4];
    release(cv);
    Object.assign(LANDS, { w, h, px, im: null }); landed();
    warmVeil(px, WARM); OWED?.(); OWED = null;
  };
  // (asked for again after a while, as a tile is: with nothing to redraw the map it stood at "Unrolling the map" for good)
  LANDS.im.onerror = () => setTimeout(() => { LANDS = null; landed(); }, 2000);
  LANDS.im.src = url("lands.png");
  return LANDS;
}
// a level was just won: its patch's painting is made ready behind the victory card, at the sharpest the map has been seen at (it
// always opens close in, however far out it was left: at the last seen the paint came out in blocks as big as a name's letters)
let LAST_PX = 0, OWED = null;   // (OWED: a win before lands.png was in, made ready as it lands)
// (or, on a launch that went straight into a kept battle, at the sharpness it will open at: closeZ in CampaignMap.jsx never
// goes under 1.9 px a unit, so a phone's 2x or 3x screen always opens on the sharpest)
export function readyWin(id, progress) { const L = lands(), px = LAST_PX || ((window.devicePixelRatio || 1) >= 2 ? 4 : 0); if (!px) return; if (L.px) readyPatch(id, L.px, progress, px); else OWED = () => readyPatch(id, LANDS.px, progress, px); }

// ---- the window onto it ----
// makeLand(canvas, again): `draw(view, cam, progress, opening)` paints (opening { id, ms }: the patch of a level just won, being painted in: mapVeil.js); `again()` is called when a picture lands and a redraw would show more.
export function makeLand(canvas, again) {
  const g = canvas.getContext("2d", { alpha: false });
  WAIT.add(again);
  return {
    busy: veilBusy,   // pictures of the undiscovered land still to come (scripts/map-identity.mjs waits for them)
    // (a turned phone shuts one map and opens the next in the same breath: only one really closed gives its pictures back)
    stop() { WAIT.delete(again); release(canvas); queueMicrotask(() => { if (!WAIT.size) dropVeil(); }); },
    // true once there is something to see
    // `over(g, at)`: what lies on the land and stands as still as it does (the walked road: mapMarks.js drawRoads)
    draw(v, cam, progress, opening = null, over = null) {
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
      LAST_PX = Math.max(LAST_PX, best);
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
      const L = lands();
      drawRose(g, z, ox, oy, best, roseAt);
      const covered = L?.px && drawVeil(g, { z, ox, oy, cw, ch: chh, best }, { lands: L.px, progress, opening });
      if (L?.px && over) over(g, { z, ox, oy, cw, ch: chh });
      if (!L?.px) return false;   // (never the bare map before we know what is hidden)
      trim();
      return base && covered;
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
