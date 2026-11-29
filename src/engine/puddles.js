// Standing water on the road in a storm, as ENGINE truth (2026-11-29, the puddle strike:
// art/briefs/iron-puddle-strike.md). Moved verbatim from render/weatherfx.js so the rules and the
// picture read the same puddles: where each lies (`puddles()`, `bridgePools()`), how wide it is at a
// fill level (`puddleW`), and the fill level itself, `w.pud` on the weather state, ticked by
// engine/weather.js after `w.wet` (it rises with the wet at once and drains only PUD_DRY-slowly, and
// only while a wave is fought). A leaf: data and path only, never a render module.
//
// The decks no puddle may lie on are the spans AS DRAWN. Today's bridges are drawn by endsOver
// (data/terrain.js); an overhaul board draws its own (render/overhaul drawnSpans): the render hands
// that in with setDeckSource() at load, so the game and its pictures agree. Headless sims have no
// render: they use endsOver, which is the same answer on every board but an overhaul one.

import { REALM } from "../data/maps.js";
import { W, WALL_W } from "../data/constants.js";
import { BRIDGES, BRIDGE_HALF, endsOver } from "../data/terrain.js";
import { TOTAL_LEN, lanePos } from "./path.js";

// the pure hash the picture's placement always used (render/weatherbake.js h2, copied: a leaf may not import render)
const h2 = (x, y, s = 0) => {
  let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
};
const clamp01 = (v) => Math.max(0, Math.min(1, v));

let DECK_SOURCE = null;
// the render's drawn decks (weatherfx.js sets it to its own DECKS source); null = endsOver
export const setDeckSource = (fn) => { DECK_SOURCE = fn; MEMO.clear(); };

const MEMO = new Map();
const realmKey = () => `${REALM?.id || "?"}|${REALM?.seed || 0}|${TOTAL_LEN | 0}`;
const memo = (k, fn) => {
  const key = `${k}|${realmKey()}`;
  if (!MEMO.has(key)) { if (MEMO.size > 24) MEMO.clear(); MEMO.set(key, fn()); }
  return MEMO.get(key);
};

export const decks = () => memo("decks", () => (DECK_SOURCE ? DECK_SOURCE() : BRIDGES.map(endsOver)));
// within `pad` of a bridge's deck (its span along the road, rail to rail)
export const onDeck = (x, y, pad = 0) => decks().some((b) => {
  const dx = x - b.x, dy = y - b.y, c = Math.cos(b.a), s = Math.sin(b.a);
  return Math.abs(dx * c + dy * s) < (b.d1 - b.d0) / 2 + pad && Math.abs(-dx * s + dy * c) < BRIDGE_HALF + pad;
});

// puddles: where they lie on this board (a stretch of road each, a few at its
// edges), each with the wetness `th` it opens at and its full size `wu`
export const puddles = () => memo("puds3", () => {
  const out = [], n = 30;
  for (let i = 0; i < n; i++) {
    const d = TOTAL_LEN * ((i + 0.5 + (h2(i, 1, 200) - 0.5) * 0.8) / n);
    if (d < 20 || d > TOTAL_LEN - 30) continue;
    const edge = i % 5 === 4;
    const [x, y] = lanePos(d, edge ? (h2(i, 4, 200) < 0.5 ? -1 : 1) * 27 : (h2(i, 2, 200) - 0.5) * 30);
    if (x > W - WALL_W - 10 || x < 4) continue;
    const wu = 2 * Math.round(edge ? 5 + h2(i, 3, 200) * 3 : 7 + h2(i, 3, 200) * 8);
    // never on a bridge, nor so near one that a full-grown puddle laps onto its deck
    if (decks().some((b) => d > b.d0 - wu / 2 - 12 && d < b.d1 + wu / 2 + 12) || onDeck(x, y, wu / 2 + 6)) continue;
    out.push({ x, y, wu, v: i & 3, i, edge, th: 0.05 + 0.57 * h2(i, 5, 200) });
  }
  return out;
});
// the run-off from each arched deck pools at both its ends: a bigger muddy
// pool just off the span and a smaller one beside it, across the lanes;
// they fill early (the arch sheds its water at once) and dry last
export const bridgePools = () => memo("bpools", () => {
  const out = [];
  decks().forEach((b, bi) => {
    [[b.d0, -1], [b.d1, 1]].forEach(([d, dir], ei) => {
      const big = 2 * Math.round(8 + h2(bi, ei, 290) * 3), small = 2 * Math.round(4 + h2(bi, ei, 291) * 2);
      const side = h2(bi, ei, 292) < 0.5 ? -1 : 1;
      for (const [wu, lat, step, th] of [[big, side * (5 + h2(bi, ei, 293) * 5), big / 2 + 5, 0.06], [small, -side * 15, small / 2 + 9, 0.18]]) {
        const dd = d + dir * step;
        if (dd < 20 || dd > TOTAL_LEN - 30) continue;
        const [x, y] = lanePos(dd, lat);
        if (x > W - WALL_W - 10 || onDeck(x, y, wu / 2 + 2)) continue;
        out.push({ x, y, wu, v: (bi * 2 + ei) & 3, i: 900 + bi * 4 + ei * 2 + (wu === big ? 0 : 1), th, mud: true });
      }
    });
  });
  return out;
});
// how big a puddle is at this fill level (even units; 0 = not yet): each opens as a speck at its own
// threshold and swells from its middle over PUD_SPAN of the level (owner's Round 4 pick)
export const PUD_SPAN = 0.34;
export const puddleW = (p, lv) => {
  if (lv <= p.th) return 0;
  const grow = clamp01((lv - p.th) / PUD_SPAN);
  return Math.max(2, 2 * Math.round((p.wu * (0.12 + 0.88 * (grow * grow * (3 - 2 * grow)))) / 2));
};
export const PUD_DRY = 170;     // seconds of fighting for the puddles to drain from full to nothing

// the fill level, ticked by tickWeather after w.wet: rises with the ground's wet at once, falls only
// PUD_DRY-slowly, and (like w.wet) only moves while a wave is being fought
export const tickPuddles = (w, sdt, combat) => {
  const wet = clamp01(w.wet ?? w.k ?? 0);
  if (w.pud == null) { w.pud = wet; return; }
  if (wet >= w.pud) w.pud = wet;
  else if (combat) w.pud = Math.max(wet, w.pud - sdt / PUD_DRY);
};

// The puddle a point is IN at this level (its drawn ellipse, rx = w/2 and ry = 0.42 rx, plus `pad`), or null.
// Every puddle and every bridge-foot pool counts.
export const puddleAt = (x, y, lv, pad = 0) => {
  for (const p of [...puddles(), ...bridgePools()]) {
    const wu = puddleW(p, lv);
    if (!wu) continue;
    const rx = wu / 2 + pad, ry = (wu / 2) * 0.42 + pad;
    const dx = (x - p.x) / rx, dy = (y - p.y) / ry;
    if (dx * dx + dy * dy <= 1) return { p, wu };
  }
  return null;
};
// the nearest puddle at least `minW` wide within `reach` of a point (centre to centre), or null
export const puddleNear = (x, y, lv, reach, minW = 10) => {
  let best = null, bd = reach;
  for (const p of [...puddles(), ...bridgePools()]) {
    const wu = puddleW(p, lv);
    if (wu < minW) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d <= bd) { bd = d; best = { p, wu }; }
  }
  return best;
};
