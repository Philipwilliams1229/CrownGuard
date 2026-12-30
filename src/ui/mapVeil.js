// ============ THE CAMPAIGN MAP'S UNDISCOVERED LAND ============
// Every level owns a patch of the continent (the country nearest its stop and its road, inside its own chapter's land; the
// sea goes with the nearest coast). Winning the level clears its patch; the next stop on the march gets a small clearing of
// its own with the road to it, so there is always somewhere to go (owner, 2026-12-21: "the first mission would clear that
// area, and then as the player advances to the next level, the clouds ( or whatever) clear from the map").
// This file knows what the campaign has opened, asks for the pictures and lays them on the map. The sums are veilCore.js's, done
// by veilWorker.js on a thread of their own; HOW it looks is the painter's (mapChart.js: { name, reach, blank, warm, drop, picture }).
//   - the whole continent is kept coarse (one art px a unit, 9 tiles); a sharp tile still on its way shows the coarse one stretched,
//     so nothing waits and there is never a hole;
//   - tiles come nearest the middle of the window first, two asked for at a time, so a map on the move never queues what it has left.
import { LEVELS as ALL_LEVELS, isUnlocked } from "../data/campaign.js";
import { release } from "../render/release.js";
import painter from "./mapChart.js";
import * as core from "./veilCore.js";
import { PAINT_MS, DRY, BLOCK, TS, MW, MH } from "./veilCore.js";
export { PAINT_MS };

const STOPS = ALL_LEVELS.filter((l) => l.pos), IDX = new Map(STOPS.map((l, i) => [l.id, i]));
// its land stands clear from the first day (veilCore.js CLEAR), and its stop is always shown
export const CITADEL = "ir5";
// a stop shows once the march has reached it (won, or next to fight); the Citadel always
export const inSight = (lv, progress) => lv.id === CITADEL || isUnlocked(lv.id, progress);

// what is discovered, as veilCore.js wants it. `before` = a level's index: the map as it was just before that level was won
function specOf(progress, before = -1) {
  const won = STOPS.map((l, i) => i !== before && !!progress.cleared[l.id]), ahead = STOPS.map((l, i) => i === before || (!won[i] && (before < 0 || i !== before + 1) && isUnlocked(l.id, progress)));
  return { key: won.map((w, i) => (w ? 1 : ahead[i] ? 2 : 0)).join(""), won, ahead };
}
let SEEN = null;   // (the campaign changes far less often than the map is drawn)
const specNow = (progress) => {
  const n = Object.keys(progress.cleared).length;
  if (SEEN?.progress !== progress || SEEN.n !== n) SEEN = { progress, n, spec: specOf(progress) };
  return SEEN.spec;
};

// ---- the back room ----
// ask(message, then): the worker's answer; without one (or if it fails) the same sums here, one piece a turn
let WORK = null, LOCAL = null, SERIAL = 0;
const WAITING = new Map();   // n -> { m, then }
let news = () => {};
export const onVeil = (f) => { news = f; };   // called when a picture has landed
let INIT = null, HEARD = 0;
function start(lands) {
  if (WORK || LOCAL) return;
  INIT = { t: "init", lands, stops: STOPS.map((l) => ({ id: l.id, pos: l.pos, chapter: l.chapter.id })) };
  try {
    WORK = new Worker(new URL("./veilWorker.js", import.meta.url), { type: "module" });
    WORK.onmessage = ({ data: { n, out } }) => { HEARD = performance.now(); answered(n, out); };
    WORK.onerror = (e) => { e.preventDefault?.(); console.warn("the map's worker failed, working here instead:", e.message); local(); };
    WORK.postMessage(INIT);
  } catch { local(); }
}
// no worker (an old browser, its file missing after a push, or it has gone quiet): the sums run here from now on
function local() {
  if (LOCAL) return;
  WORK?.terminate(); WORK = null; core.init(INIT.lands, INIT.stops);
  LOCAL = { queue: [...WAITING.values()].map((w) => w.m), on: 0 };
  pump();
}
const QUIET = 8000;
// gone quiet: a sum still waited for, and not a word from the worker for all of QUIET. (A phone put away stops the worker too, and on
// waking the page may look before the worker has had a turn: a wait that ran far over its time is waited again, or every later sum of
// this launch would run on the page)
const watch = (n) => { const t0 = performance.now(); setTimeout(() => { if (!WORK || !WAITING.has(n)) return; if (HEARD >= t0 || performance.now() - t0 > QUIET + 1500) watch(n); else local(); }, QUIET); };
const answered = (n, out) => { const w = WAITING.get(n); if (!w) return; WAITING.delete(n); w.then(out); };
function pump() {
  if (LOCAL.on || !LOCAL.queue.length) return;
  LOCAL.on = setTimeout(() => {
    LOCAL.on = 0;
    const m = LOCAL.queue.shift();
    if (m?.t === "warm") core.warm();
    else if (m && WAITING.has(m.n)) {
      if (m.t === "tile") answered(m.n, core.tile(m.spec, m.px, m.c, m.r));
      else if (m.t === "rose") answered(m.n, core.rose(m.px));
      else {
        const it = (m.it ??= core.soak(m.spec0, m.spec1, m.i, m.px)), t0 = performance.now(); let s;
        do s = it.next(); while (!s.done && performance.now() - t0 < 8);
        if (s.done) answered(m.n, s.value); else LOCAL.queue.push(m);
      }
    }
    pump();
  }, 0);
}
function tell(m) { if (LOCAL) { if (m.t === "drop") core.drop(); else { LOCAL.queue.push(m); pump(); } } else WORK?.postMessage(m); }
function ask(m, then) {
  const n = m.n = ++SERIAL; WAITING.set(n, { m, then }); tell(m);
  if (WORK) watch(n);
  return n;
}

// ---- a won patch, painted in ----
// (owner, 2026-12-22: "more like droplets that spread out you know rather than brush strokes. I don't want to actually see
// droplets"): colour soaks outward through the paper, as on a wet sheet. It wells up at the won flag, then at a few places
// further along the march, each spreading fast and slowing as it goes, with a soft lobed front; they run together before any
// reads as a blot of its own. A spot is first damp with the chapter's pigment, then the chart fades off it slowly. The sums are veilCore.js's `soak`; here it is played. One picture
// of the patch, anchored to the land: SOAK[o] = the moment (ms) the wet reaches pixel o; a frame only touches the 64-px
// blocks where something is changing.
let JOB = null, MAKING = null;   // { id, n } while it is being worked out
function make(id, progress, px) {
  const i = IDX.get(id);
  const n = ask({ t: "soak", spec0: specOf(progress, i), spec1: specOf(progress), i, px }, (o) => {
    if (MAKING?.n !== n) return;
    MAKING = null;
    if (o.none) JOB = { id, none: true };
    else {
      const cv = document.createElement("canvas"); cv.width = o.RW; cv.height = o.RH;
      const c = cv.getContext("2d"), im = c.createImageData(o.RW, o.RH), out = new Uint32Array(im.data.buffer);
      for (let k = 0; k < out.length; k++) out[k] = o.SOAK[k] ? o.old[k] : o.now[k];
      c.putImageData(im, 0, 0);
      JOB = { id, ...o, damp: DAMP[STOPS[i].chapter.id] || DAMP.greenwood, cv, c, im, out, turn: 0 };
    }
    news();
  });
  MAKING = { id, n };
}
// the job, or null while it is still being worked out
function jobFor(id, progress, px) {
  if (JOB?.id === id) return JOB;
  if (MAKING?.id !== id) make(id, progress, px);
  return null;
}
let READY = 0;
const dropJob = () => { clearTimeout(READY); if (MAKING) WAITING.delete(MAKING.n); MAKING = null; if (JOB?.cv) release(JOB.cv); JOB = null; };
// a level was just won: its painting, and the new map coarse, are made ready behind the victory card
export function readyPatch(id, lands, progress, px) {
  start(lands); dropJob();
  make(id, progress, px); prime(progress);
  READY = setTimeout(dropVeil, 90000);   // (nobody came: the memory goes back)
}
// a spot's life by its age: how far the chart has gone (0..256), and how much pigment sits in the wet (0..256)
const DAMP = { greenwood: [104, 136, 78], rime: [134, 164, 190], hollow: [112, 108, 122], iron: [140, 124, 88] }, DAMPSEA = [92, 152, 178];
const GONE = new Uint16Array(DRY + 1), TINT = new Uint16Array(DRY + 1);
for (let i = 0; i <= DRY; i++) { const k = i / DRY, e = k * k * (3 - 2 * k); GONE[i] = Math.round(e * 16) * 16; TINT[i] = Math.round(Math.min(1, k / 0.14) * (1 - 0.75 * k) * 10) * 13; }
const JIT = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v * 5 - 38);   // (the steps are dithered into each other)
// half the rows of blocks a frame, turn about: a spot changes tone every 40 ms or so, so a row a frame behind shows nowhere, and it is
// the map's dearest moment (the camera on the move over it). After a jump, every one
function soakTo(J, ms) {
  const { RW, RH, old, now, SOAK, wet, out, damp } = J; J.turn ^= 1;
  let rx = -1, ry = 0, rx1 = 0, ry1 = 0;   // the run of neighbouring blocks waiting to be laid down in one go
  const lay = () => { if (rx >= 0) J.c.putImageData(J.im, 0, 0, rx, ry, rx1 - rx, ry1 - ry); };
  for (const B of J.blocks) {
    const bx = B[0], by = B[1], was = B[4] || 0;   // (was: the moment it was last brought up to)
    if (ms === was || (ms > was && (ms < B[2] || was > B[3] + DRY + 40 || (((by / BLOCK) & 1) === J.turn && ms - was < 30)))) continue;
    const x1 = Math.min(RW, bx + BLOCK), y1 = Math.min(RH, by + BLOCK); B[4] = ms;
    for (let y = by; y < y1; y++) for (let x = bx, o = y * RW + bx; x < x1; x++, o++) {
      const t = SOAK[o]; if (!t) continue;
      const age = ms - t;
      if (age < 0) { out[o] = old[o]; continue; }
      const a = age + JIT[((y & 3) << 2) | (x & 3)], n = now[o];
      if (a >= DRY) { out[o] = n; continue; }
      const i = a > 0 ? a | 0 : 0, k = GONE[i], q = TINT[i], c = old[o], d = wet[o] ? DAMPSEA : damp, na = n >>> 24, m = na ? k : 0;
      // the chart's colour, damp with pigment, going over to what will stand here (nothing, or the patch's own soaked edge)
      let r = c & 255, G = (c >> 8) & 255, b = (c >> 16) & 255;
      r += ((d[0] - r) * q) >> 8; G += ((d[1] - G) * q) >> 8; b += ((d[2] - b) * q) >> 8;
      if (m) { r += (((n & 255) - r) * m) >> 8; G += ((((n >> 8) & 255) - G) * m) >> 8; b += ((((n >> 16) & 255) - b) * m) >> 8; }
      const ca = c >>> 24;
      out[o] = (((ca + (((na - ca) * k) >> 8)) << 24) | (b << 16) | (G << 8) | r) >>> 0;
    }
    if (rx < 0 || by !== ry || bx !== rx1) { lay(); rx = bx; ry = by; ry1 = y1; }
    rx1 = x1;
  }
  lay();
}

// ---- the tiles ----
const KEEP = 24, AT_ONCE = 2;
const TILES = new Map(); let TKEY = null, FLIGHT = new Set();   // "px|c|r" -> { cv (null: all discovered there), px }
const wipe = () => { for (const t of TILES.values()) if (t.cv) release(t.cv); TILES.clear(); for (const n of FLIGHT) WAITING.delete(n); FLIGHT = new Set(); };
function rekey(spec) { if (spec.key !== TKEY) { wipe(); TKEY = spec.key; } }
const cols = (px) => Math.ceil((MW * px) / TS), rows = (px) => Math.ceil((MH * px) / TS);
let WANTED = [];   // what is still to come, the most wanted first
function fetchNext(spec) {
  while (FLIGHT.size < AT_ONCE && WANTED.length) {
    const [px, c, r] = WANTED.shift(), k = `${px}|${c}|${r}`;
    if (TILES.has(k)) continue;
    const n = ask({ t: "tile", spec, px, c, r }, (out) => {
      FLIGHT.delete(n);
      const t = { px, cv: null };
      if (out) { t.cv = document.createElement("canvas"); t.cv.width = t.cv.height = TS; t.cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(out.buffer), TS, TS), 0, 0); }
      TILES.set(k, t); fetchNext(spec); news();
    });
    FLIGHT.add(n);
  }
}
const asked = (k) => { for (const n of FLIGHT) { const m = WAITING.get(n)?.m; if (m && `${m.px}|${m.c}|${m.r}` === k) return true; } return false; };
const coarseAll = () => { const o = []; for (let r = 0; r < rows(1); r++) for (let c = 0; c < cols(1); c++) if (!TILES.has(`1|${c}|${r}`) && !asked(`1|${c}|${r}`)) o.push([1, c, r]); return o; };
// the whole continent coarse, ahead of time: first the country the map will open on (the next stop's)
function prime(progress) {
  const spec = specNow(progress), at = STOPS[spec.ahead.indexOf(true)]?.pos || STOPS[0].pos, off = ([, c, r]) => Math.hypot((c + 0.5) * TS - at[0], (r + 0.5) * TS - at[1]);
  rekey(spec); WANTED = coarseAll().sort((a, b) => off(a) - off(b)); fetchNext(spec);
}
// the slow sums, done ahead (the title screen, once lands.png is in)
export function warmVeil(lands, progress) {
  start(lands); tell({ t: "warm" });
  if (progress) { prime(progress); clearTimeout(READY); READY = setTimeout(dropVeil, 90000); }   // (a battle may be next, not the map)
}
// the map is shut: its pictures go back (a battle needs the memory)
export function dropVeil() { wipe(); WANTED = []; TKEY = null; SEEN = null; dropJob(); tell({ t: "drop" }); }
// true once every spot in view shows what it should, sharp or coarse; false while something has nothing to show yet
export function drawVeil(g, { z, ox, oy, cw, ch, best }, { lands, progress, opening }) {
  start(lands); clearTimeout(READY);
  const spec = specNow(progress); rekey(spec);
  // a patch being painted in has a picture of its own; the tiles keep out of it
  if (!opening && (JOB || MAKING)) dropJob();
  const J = opening ? jobFor(opening.id, progress, best) : null;
  let hole = null, ok = !opening || !!J;
  if (J && !J.none) {
    soakTo(J, opening.ms);
    const x = Math.round(ox + J.x0 * z), y = Math.round(oy + J.y0 * z);
    hole = [x, y, Math.round(ox + (J.x0 + J.uw) * z) - x, Math.round(oy + (J.y0 + J.uh) * z) - y];
    g.imageSmoothingEnabled = z < J.px * 1.05;
    g.drawImage(J.cv, ...hole);
    g.save(); g.beginPath(); g.rect(0, 0, cw, ch); g.rect(...hole); g.clip("evenodd");
  }
  const side = TS / best, seen = new Set(), sharp = [], coarse = [];
  const mx = (cw / 2 - ox) / z, my = (ch / 2 - oy) / z;   // the middle of the window
  for (let r = Math.max(0, Math.floor(-oy / z / side)); r * side < MH && oy + r * side * z < ch; r++) for (let c = Math.max(0, Math.floor(-ox / z / side)); c * side < MW && ox + c * side * z < cw; c++) {
    const k = `${best}|${c}|${r}`, x0 = c * side, y0 = r * side; let t = TILES.get(k);
    seen.add(k);
    const x = Math.round(ox + x0 * z), y = Math.round(oy + y0 * z), w = Math.round(ox + (x0 + side) * z) - x, h = Math.round(oy + (y0 + side) * z) - y;
    if (t) { if (t.cv) { g.imageSmoothingEnabled = z < best * 1.05; g.drawImage(t.cv, x, y, w, h); } continue; }
    if (!asked(k)) sharp.push([best, c, r, Math.hypot(x0 + side / 2 - mx, y0 + side / 2 - my)]);
    // the best of the coarser pictures stands in, stretched; plain paper where there is none yet
    let p = best / 2;
    for (; p >= 1; p /= 2) if ((t = TILES.get(`${p}|${Math.floor((x0 * p) / TS)}|${Math.floor((y0 * p) / TS)}`))) break;
    if (t) { if (t.cv) { g.imageSmoothingEnabled = true; g.drawImage(t.cv, (x0 * p) % TS, (y0 * p) % TS, side * p, side * p, x, y, w, h); } }
    else { g.fillStyle = painter.blank; g.fillRect(x, y, Math.round(ox + Math.min(MW, x0 + side) * z) - x, Math.round(oy + Math.min(MH, y0 + side) * z) - y); ok = false; }
  }
  if (hole) g.restore();
  for (const q of coarseAll()) { const [, c, r] = q, inView = ox + (c + 1) * TS * z > 0 && ox + c * TS * z < cw && oy + (r + 1) * TS * z > 0 && oy + r * TS * z < ch; (inView && best > 1 ? sharp : coarse).push([...q, inView ? -1 : 0]); }
  WANTED = [...sharp.sort((a, b) => a[3] - b[3]), ...coarse];
  fetchNext(spec);
  let fine = 0; for (const t of TILES.values()) if (t.px > 1) fine++;
  for (const [k, t] of TILES) { if (fine <= KEEP) break; if (t.px > 1 && !seen.has(k)) { if (t.cv) release(t.cv); TILES.delete(k); fine--; } }
  if (!FLIGHT.size && !MAKING && !WANTED.length) roseAt(best, true);
  return ok;
}
// ---- the compass rose in paint (mapChart.js drawRose) ----
// asked for once it is in view, or as soon as nothing else is wanted (drawVeil's last line), so that it is there before that; another
// sharpness stands in while the right one is on its way
const ROSES = new Map();   // px -> its picture (null: on its way)
export function roseAt(px, inView) {
  const r = ROSES.get(px); if (r) return r;
  if (r === undefined && (WORK || LOCAL) && inView) {
    ROSES.set(px, null);
    ask({ t: "rose", px }, (q) => { const cv = document.createElement("canvas"); cv.width = q.W; cv.height = q.H; cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(q.o.buffer), q.W, q.H), 0, 0); ROSES.set(px, { ...q, o: null, cv }); news(); });
  }
  let near = null; for (const q of ROSES.values()) if (q && (!near || q.px > near.px)) near = q;
  return near;
}
// something still to come
export const veilBusy = () => FLIGHT.size > 0 || !!MAKING || WANTED.length > 0 || [...ROSES.values()].includes(null);
