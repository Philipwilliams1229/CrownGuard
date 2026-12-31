// ============ CAMPAIGN MAP ============
// The overworld: one continent, each chapter a country on it, each level a
// waypoint on the road through. The land is a painting in tiles, drawn on a
// canvas the size of the window (worldMap.js, with the chart over countries
// not yet reached, and the gold of the walked road); over it lies a second
// canvas with a flag on every won waypoint, a shield on the next fight, the
// names and the pulse on the front line (mapMarks.js: read its RULE before
// animating anything here), and over that the taps, which draw nothing.
//
// All three share the map's unit space (MAP in worldMap.js, 1520x1430), so the
// same picture works on a phone and on a desktop. On a landscape tablet the
// map takes the height of the screen and the chosen level's card stands
// beside it; on a phone held upright the card drops below.
//
// The continent is big, and the map is a camera over it: it opens close in
// on the front line and, when a level has been won since it was last shown,
// travels from the old front to the new one. One finger or the mouse drags
// it (with a little glide), two fingers pinch, the wheel or a trackpad pinch
// zooms about the pointer; the corner buttons pull back to the whole
// continent and fly back to the front.
//
// Three layouts, from useViewport (ui/fit.jsx):
//  - "wide":  a tablet or desktop on its side. Header on top, map + card.
//  - "short": a phone on its side (under 500px tall). No header row: the
//    map fills the whole height, and the Menu / Works buttons sit over the
//    card beside it. The card is compact; only its text scrolls, the March
//    button stays pinned at its foot.
//  - "stack": a phone held upright. Header, map, card; the map gives up
//    height so the card fits without scrolling the page.

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { useViewport } from "./fit.jsx";
import { music } from "../audio/music.js";
import { mapScore } from "../audio/score.js";
import { CHAPTERS, LEVELS, levelById, isUnlocked, currentLevel } from "../data/campaign.js";
import { REALMS } from "../data/maps.js";
import { W, H } from "../data/constants.js";
import { coastOutline } from "../data/terrain.js";
import WeatherBrief from "./WeatherBrief.jsx";
import { useArm, ARMED } from "./HeroTalents.jsx";
import { sunFor, SUN_POS } from "../data/sun.js";
import { weatherFor } from "../data/weather-plan.js";
import { Star } from "./Glyphs.jsx";
import { MAX_STARS } from "../data/profile.js";
import { FONT, HEAD } from "./theme.js";
import { PARCH, woodBtn, goldBtn, frame } from "./frames.js";
import Studs from "./Studs.jsx";
import { CastleIcon, LockIcon } from "./hud/icons.jsx";
import { MAP, LEVELS as PLACED, makeLand, labelBox } from "./worldMap.js";
import { makeMarks, drawRoads } from "./mapMarks.js";
import { inSight, PAINT_MS } from "./mapVeil.js";

const INK = "#10131a";
const LINE = "#241a26";
const SEA = "#14304c";
const STAR_SLOTS = Array.from({ length: MAX_STARS }, (_, i) => i + 1);

const NEXT_AT = PAINT_MS * 0.6;   // when the paint has reached the next stop

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---- the camera ----
// A view is { x, y, z }: the map point at the middle of the window and the
// zoom in screen px per map unit. Pulled right back, the whole continent
// fits; close in, about 250 units show across (never under 1.9 px a unit,
// so the names stay readable on a phone).
const Z_MAX = 6;
const fitZ = (v) => Math.min(v.w / MAP.w, v.h / MAP.h);
const closeZ = (v) => Math.max(fitZ(v) * 1.05, clamp(v.w / 250, 1.9, 4));
const clampCam = (c, v) => {
  const z = clamp(c.z, fitZ(v), Z_MAX), hw = v.w / 2 / z, hh = v.h / 2 / z;
  const x = MAP.w <= hw * 2 ? MAP.x + MAP.w / 2 : clamp(c.x, MAP.x + hw, MAP.x + MAP.w - hw);
  const y = MAP.h <= hh * 2 ? MAP.y + MAP.h / 2 : clamp(c.y, MAP.y + hh, MAP.y + MAP.h - hh);
  return { x, y, z };
};
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// where the front line stood the last time the map was shown, so a won
// level's march can be shown on the way in
let LAST_FRONT = null;
// a level's waypoint, or (not placed yet) the last placed one before it
const posOf = (lv) => {
  if (!lv) return null;
  if (lv.pos) return lv.pos;
  const i = LEVELS.findIndex((l) => l.id === lv.id);
  for (let k = i - 1; k >= 0; k--) if (LEVELS[k].pos) return LEVELS[k].pos;
  return PLACED[0]?.pos || [MAP.x + MAP.w / 2, MAP.y + MAP.h / 2];
};
// padding that keeps clear of a notch or the home bar
const safePad = (t, r, b, l) =>
  `max(${t}px, var(--safe-top, 0px)) max(${r}px, env(safe-area-inset-right)) max(${b}px, env(safe-area-inset-bottom)) max(${l}px, env(safe-area-inset-left))`;

// The hero is no longer chosen on the level's card (owner, 2026-11-25: on a
// phone the row hid the weather): he is changed in the battle before the
// first horn (the hero's menu, "Change hero"). `onWarRoom` opens the War Room
// (the game lays it over the map).
// `arrive` ({ from, to } level ids, first): a level was just won — the map opens on
// the site just left, the camera travels the road to the next, and its card
// is there to choose from again. `first` false: a level already held was won
// again, so its country stands open and only the camera travels.
// `hushed`: something opaque lies over the whole map (the War Room), so
// nothing on it need move.
export default function CampaignMap({ progress, profile, resume, onResume, onStart, onBack, onWarRoom, arrive, hushed, onQuiet }) {
  const rating = (id) => profile?.stars?.[id] || 0;
  const [selId, setSelId] = useState(() => (arrive && levelById(arrive.to) ? arrive.to : currentLevel(progress).id));
  const [painted, setPainted] = useState(false);
  const arm = useArm(3000);
  const sel = levelById(selId);
  // the open card's realm sets the music; March runs it on into the level
  const selFactionId = sel?.chapter.faction;
  useEffect(() => { music.play(mapScore(selFactionId)); }, [selFactionId]);
  const upTo = currentLevel(progress);
  const front = progress.cleared[upTo.id] ? null : upTo;
  const vp = useViewport();
  const wide = vp.w >= 600 && vp.w / vp.h >= 1.25;   // map and card side by side
  const short = wide && vp.h < 500;                   // ...on a phone on its side
  const compact = short || vp.w < 700;                // a phone: the tight card
  const mode = short ? "short" : wide ? "wide" : "stack";

  // Side by side, the map takes as much of the screen as it can while the
  // whole continent still fits the height; what is left goes to the card.
  const bodyRef = useRef(null);
  const [room, setRoom] = useState(null);
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!wide || !el) return;
    const fit = () => setRoom((o) => (o && o.w === el.clientWidth && o.h === el.clientHeight ? o : { w: el.clientWidth, h: el.clientHeight }));
    fit();
    // a resize is read on the next frame, never inside the observer's own
    // delivery: a size that settles by a pixel back and forth then can't loop
    // React into "Maximum update depth" (seen twice on an iPhone, 2026-11-28)
    let raf = 0;
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); });
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [mode]);
  const GAP = short ? 8 : 12;
  let CARD_W = 320;
  let mapBox = null;
  if (short && room) {
    // a phone on its side: the card column takes a bit under half, the map
    // the rest, both the full height of the screen
    CARD_W = Math.round(clamp(room.w * 0.46, 290, 420));
    mapBox = { width: room.w - CARD_W - GAP, height: room.h };
  } else if (wide && room) {
    // a tablet or desktop: the map is a window onto the continent, so it
    // takes all the room the card leaves
    mapBox = { width: Math.max(240, room.w - CARD_W - GAP), height: room.h };
  }

  // The land (worldMap.js): `painted` once its coarse picture is in.
  const landRef = useRef(null), land = useRef(null), progRef = useRef(progress), paintedRef = useRef(false);
  // what stands on it (mapMarks.js): `lookRef` is the campaign as it is drawn, a new object whenever it changes
  const marksRef = useRef(null), marks = useRef(null), lookRef = useRef(null);
  // the patch of the level just won, still shut when the map opens on it (mapVeil.js)
  const opening = useRef(arrive && arrive.first !== false && progress.cleared[arrive.from] ? { id: arrive.from, ms: 0 } : null);
  const wasOpening = useRef(!!opening.current);
  // the next stop keeps back until the paint has reached it, then its road runs out to it and it pops up (one already held has stood there all along)
  const [nextIn, setNextIn] = useState(!opening.current);
  const late = wasOpening.current && !progress.cleared[arrive.to] ? arrive.to : null, hidden = nextIn ? null : late;
  progRef.current = progress;

  // ---- the camera over the continent ----
  const viewRef = useRef(null), worldRef = useRef(null);
  const cam = useRef(null), vRef = useRef(null), anim = useRef(0), journey = useRef(null);
  const [view, setView] = useState(null);
  const [far, setFar] = useState(false);   // pulled back to the whole continent
  useLayoutEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const fit = () => setView((o) => (o && o.w === el.clientWidth && o.h === el.clientHeight ? o : { w: el.clientWidth, h: el.clientHeight }));
    fit();
    let raf = 0;   // next frame, as the room's above
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); });
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [mode]);
  const due = useRef(0), hush = useRef(false);
  hush.current = !!hushed;
  const restAt = useRef(0), quiet = useRef(null);   // when the map last moved, and what to do with a frame once it lies still
  const apply = () => {
    const el = worldRef.current, v = vRef.current, c = cam.current;
    if (!el || !v || !c) return;
    if (due.current) { cancelAnimationFrame(due.current); due.current = 0; }   // (this draw is the one that was asked for: never two in a frame)
    const tx = Math.round(v.w / 2 - (c.x - MAP.x) * c.z), ty = Math.round(v.h / 2 - (c.y - MAP.y) * c.z);
    el.style.transform = `translate(${tx}px, ${ty}px) scale(${c.z})`;
    const now = performance.now(), st = lookRef.current;
    if (land.current?.draw(v, c, progRef.current, opening.current, st && ((g, at) => drawRoads(g, at, st, now))) && !paintedRef.current) { paintedRef.current = true; setPainted(true); }
    marks.current?.draw(v, c, now);
  };
  // the land's canvas (a new one with each layout); a tile landing redraws it on the next frame
  useLayoutEffect(() => {
    if (!landRef.current) return;
    land.current = makeLand(landRef.current, () => schedule());
    marks.current = makeMarks(marksRef.current);
    if (lookRef.current) marks.current.set(lookRef.current);
    apply();
    // what moves on the map at rest (mapMarks.js paints only when something in view has moved on)
    let beat = requestAnimationFrame(function step(now) {
      beat = requestAnimationFrame(step);
      if (hush.current) { restAt.current = now; return; }
      // (the road running out to the next stop is on the land's canvas; the paint soaking in redraws that already, as a rule)
      if (lookRef.current?.late && now - lookRef.current.lateAt < 700) schedule(); else marks.current?.tick(now);
      // The map at rest: this frame has room for a little of the chosen level's board (CrownguardGame.jsx readyLevel). Never
      // while a finger is down, the camera moves, a tile lands or a won patch soaks in, nor for a third of a second after.
      if (!paintedRef.current || opening.current || journey.current || anim.current || due.current || ptrs.current.size || document.hidden) restAt.current = now;
      else if (now - restAt.current > 350) quiet.current?.();
    });
    return () => { cancelAnimationFrame(beat); cancelAnimationFrame(due.current); due.current = 0; land.current?.stop(); marks.current?.stop(); land.current = marks.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
  const farRef = useRef(false);
  const syncFar = () => {
    const v = vRef.current, c = cam.current;
    if (!v || !c) return;
    const f = c.z <= fitZ(v) * 1.08;
    if (f !== farRef.current) { farRef.current = f; setFar(f); }   // only a real change re-renders
  };
  const setCam = (c) => { cam.current = clampCam(c, vRef.current); apply(); };
  // a finger or the wheel may report several times a frame: the camera follows each, the map is drawn once
  const schedule = () => { if (!due.current) due.current = requestAnimationFrame(() => { due.current = 0; apply(); }); };
  const follow = (c) => { cam.current = clampCam(c, vRef.current); schedule(); };
  const stop = () => { cancelAnimationFrame(anim.current); anim.current = 0; };
  // glide to a view; a long way out rises a little on the way (bump)
  const flyTo = (x, y, z, ms = 700, bump = 0) => {
    stop();
    const v = vRef.current, from = cam.current;
    if (!v || !from) return;
    const to = clampCam({ x, y, z }, v), t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms), e = ease(t);
      const lz = Math.log(from.z) + (Math.log(to.z) - Math.log(from.z)) * e;
      setCam({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, z: Math.exp(lz) * (1 - bump * Math.sin(Math.PI * t)) });
      if (t < 1) anim.current = requestAnimationFrame(step);
      else { anim.current = 0; syncFar(); }
    };
    anim.current = requestAnimationFrame(step);
  };
  const frontPos = posOf(upTo);
  // the window's size known: place the camera the first time, keep it
  // inside the map after a resize or a turned phone
  useLayoutEffect(() => {
    if (!view || view.w < 2 || view.h < 2) return;
    vRef.current = view;
    if (!cam.current) {
      const fromLv = arrive ? levelById(arrive.from) : null, toLv = arrive ? levelById(arrive.to) : null;
      const z = closeZ(view), prev = fromLv ? posOf(fromLv) : LAST_FRONT && LAST_FRONT !== upTo.id && progress.cleared[LAST_FRONT] ? posOf(levelById(LAST_FRONT)) : null;   // (a front not held is an older campaign's, started over since)
      const dest = toLv ? posOf(toLv) : frontPos;
      const at = prev || dest;
      cam.current = clampCam({ x: at[0], y: at[1], z }, view);
      if (prev && (prev[0] !== dest[0] || prev[1] !== dest[1])) journey.current = dest;
      LAST_FRONT = upTo.id;
    } else cam.current = clampCam(cam.current, view);
    apply();
    syncFar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, mode]);
  // a level won since the map was last open: once the land is painted, the
  // camera travels the road from the old front line to the new one (after its country has mostly opened)
  useEffect(() => {
    if (!painted || !journey.current || !vRef.current) return;
    const [x, y] = journey.current, v = vRef.current, c = cam.current;
    const px = Math.hypot(x - c.x, y - c.y) * c.z;
    const id = setTimeout(() => { journey.current = null; flyTo(x, y, closeZ(v), clamp(700 + px * 1.3, 900, 2400), clamp(px / (v.w * 3), 0, 0.4)); }, opening.current ? 1250 : 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [painted, view]);
  useEffect(() => () => stop(), []);
  // ...then its country soaks in, spreading from the flag, while the camera sets off after it (mapVeil.js PAINT_MS)
  useEffect(() => {
    if (!painted || !opening.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { opening.current = null; setNextIn(true); apply(); return; }
    let raf = 0, t0 = 0, shown = false; const { id } = opening.current;
    const step = (now) => {
      if (!t0) t0 = now + 220;   // (from the first frame after the patch was made ready)
      const ms = Math.max(0, now - t0);
      opening.current = ms < PAINT_MS ? { id, ms } : null;
      if (!shown && ms > NEXT_AT) { shown = true; setNextIn(true); }
      if (!anim.current || !opening.current) apply();   // (a camera on the move draws every frame itself)
      if (opening.current) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [painted]);
  if (import.meta.env.DEV) Object.assign(window, { __cgOpening: (o) => { opening.current = o; setNextIn(!o || o.ms > NEXT_AT); apply(); }, __cgLook: (x, y, z) => { stop(); setCam({ x, y, z }); syncFar(); } });   // (labs hold a patch part open)

  // Gestures. Pointers are followed on the window, so a drag may leave the
  // map; a drag that moved is not a tap, so it selects nothing.
  const ptrs = useRef(new Map()), gest = useRef(null);
  const edge = useRef(null);   // the window's corner on the screen, read once a gesture (reading it makes the browser lay the page out)
  const local = (p) => { const r = edge.current || viewRef.current.getBoundingClientRect(); return { x: p.x - r.left, y: p.y - r.top }; };
  const toMap = (p) => { const v = vRef.current, c = cam.current; return { x: c.x + (p.x - v.w / 2) / c.z, y: c.y + (p.y - v.h / 2) / c.z }; };
  const begin = (moved) => {
    const ps = [...ptrs.current.values()].map(local);
    if (!cam.current || !ps.length) { gest.current = ps.length ? gest.current : null; return; }
    if (ps.length === 1) gest.current = { n: 1, p0: ps[0], c0: { ...cam.current }, moved, trail: [{ ...ps[0], t: performance.now() }] };
    else {
      const [a, b] = ps, mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      gest.current = { n: 2, d0: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), z0: cam.current.z, m0: toMap(mid), moved: true };
    }
  };
  const onDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (!cam.current) return;
    stop();
    edge.current = viewRef.current.getBoundingClientRect();
    const was = ptrs.current.size > 0 && gest.current?.moved;
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    begin(!!was);
  };
  useEffect(() => {
    const move = (e) => {
      if (!ptrs.current.has(e.pointerId)) return;
      ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const g = gest.current, v = vRef.current;
      if (!g || !v) return;
      const ps = [...ptrs.current.values()].map(local);
      if (g.n === 1) {
        const p = ps[0], dx = p.x - g.p0.x, dy = p.y - g.p0.y;
        if (!g.moved && Math.hypot(dx, dy) < 6) return;
        g.moved = true;
        const now = performance.now();
        g.trail.push({ ...p, t: now });
        while (g.trail.length > 2 && now - g.trail[0].t > 90) g.trail.shift();
        follow({ x: g.c0.x - dx / g.c0.z, y: g.c0.y - dy / g.c0.z, z: g.c0.z });
      } else if (ps.length >= 2) {
        const [a, b] = ps, mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const z = clamp(g.z0 * (Math.hypot(a.x - b.x, a.y - b.y) / g.d0), fitZ(v), Z_MAX);
        follow({ x: g.m0.x - (mid.x - v.w / 2) / z, y: g.m0.y - (mid.y - v.h / 2) / z, z });
      }
    };
    const up = (e) => {
      if (!ptrs.current.has(e.pointerId)) return;
      const g = gest.current;
      ptrs.current.delete(e.pointerId);
      if (ptrs.current.size) { begin(true); return; }
      edge.current = null;
      // let go of a drag: it glides on and slows
      if (g && g.n === 1 && g.moved && g.trail.length > 1 && e.type === "pointerup") {
        // (the speed is capped, so a flick glides a way, not across the sea)
        const a = g.trail[0], b = g.trail[g.trail.length - 1], dt = Math.max(24, b.t - a.t);
        let vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt, last = performance.now();
        const sp = Math.hypot(vx, vy), cap = 1.5;
        if (sp > cap) { vx *= cap / sp; vy *= cap / sp; }
        if (performance.now() - b.t < 60 && Math.hypot(vx, vy) > 0.08) {
          const glide = (now) => {
            const d = Math.min(40, now - last); last = now;
            const c = cam.current;
            setCam({ x: c.x - (vx * d) / c.z, y: c.y - (vy * d) / c.z, z: c.z });
            const k = Math.exp(-d / 220); vx *= k; vy *= k;
            anim.current = Math.hypot(vx, vy) > 0.02 ? requestAnimationFrame(glide) : 0;
          };
          anim.current = requestAnimationFrame(glide);
        }
      }
      syncFar();
      // the click that follows a drag still needs to see it moved
      setTimeout(() => { if (!ptrs.current.size) gest.current = null; }, 0);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // the wheel (or a trackpad pinch) zooms about the pointer
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const wheel = (e) => {
      e.preventDefault();
      const v = vRef.current, c = cam.current;
      if (!v || !c) return;
      stop();
      const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 400 : 1);
      const z = clamp(c.z * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018)), fitZ(v), Z_MAX);
      const p = local({ x: e.clientX, y: e.clientY }), m = toMap(p);
      follow({ x: m.x - (p.x - v.w / 2) / z, y: m.y - (p.y - v.h / 2) / z, z });
      syncFar();
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
  const panClick = (e) => { if (gest.current?.moved) { e.stopPropagation(); e.preventDefault(); } };
  const whole = () => flyTo(MAP.x + MAP.w / 2, MAP.y + MAP.h / 2, 0, 650);
  const closeIn = (p) => { const v = vRef.current; if (v && p) flyTo(p[0], p[1], Math.max(closeZ(v), cam.current?.z || 0), 750); };
  // a tap on a waypoint chooses it; from far out, the view goes in to it too
  const choose = (lv) => {
    setSelId(lv.id);
    const v = vRef.current, c = cam.current;
    if (v && c && c.z < closeZ(v) * 0.75) closeIn(lv.pos);
  };
  // from far out the markers and ribbons grow so they still read (the whole continent on a phone is ~0.27 px a unit)
  const farK = far && view ? clamp(0.85 / fitZ(view), 1.5, 2.2) : 1;
  // the campaign as the map draws it (mapMarks.js; the roads on the land's canvas too)
  const lateAt = useRef(0), wonAt = useRef(0);
  if (nextIn && late && !lateAt.current) lateAt.current = performance.now();
  if (painted && !wonAt.current) wonAt.current = performance.now();
  const frontId = front?.id || null;
  useLayoutEffect(() => {
    lookRef.current = { progress, rating, sel: selId, far, farK, front, hidden, late, lateAt: lateAt.current, won: wasOpening.current ? arrive.from : null, wonAt: wonAt.current || Infinity,
      still: matchMedia("(prefers-reduced-motion: reduce)").matches };
    marks.current?.set(lookRef.current);
    apply();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, profile, selId, far, farK, frontId, hidden, painted]);
  const clearedCount = LEVELS.filter((l) => progress.cleared[l.id]).length;

  const selUnlocked = sel ? isUnlocked(sel.id, progress) : false;
  quiet.current = selUnlocked && onQuiet ? () => onQuiet(sel) : null;
  const selCleared = sel ? !!progress.cleared[sel.id] : false;
  const selRealm = sel ? REALMS[sel.realm] : null;
  const selBoss = sel ? sel.index === sel.chapter.levels.length - 1 : false;
  // the weather the level will bring (the same call the battle makes; a chapter the plan does not name falls back on the realm's own)
  const selWeather = sel ? (weatherFor(sel) ?? selRealm?.weather ?? null) : null;
  // the level's fixed sun (data/sun.js), named on the card unless it is plain midday or the blood moon's own sunset
  const selSun = sel && selWeather?.kind !== "bloodmoon" ? sunFor(sel) : "noon", selHour = selSun !== "noon" ? SUN_POS[selSun].name : null;

  // ---- the continent ----
  const map = (
    <div style={{
      ...frame, background: SEA, padding: 8, boxSizing: "border-box", position: "relative",
      ...(wide
        ? { ...(mapBox || { height: "100%", width: 0, flexGrow: 1 }), flexShrink: 0 }
        // upright, the map takes whatever height the card below leaves it
        // (down to a floor; the close-up pans, so any shape of window works)
        : { width: "100%", maxWidth: 780, flex: "1 1 0", minHeight: 210, maxHeight: "calc(min(100vw - 20px, 780px) * 1.5)", display: "flex" }),
    }}>
      <Studs />
      <button aria-label={far ? "Look closer" : "Show the whole continent"} title={far ? "Closer" : "The whole continent"}
        onClick={() => (far ? closeIn(sel?.pos || frontPos) : whole())}
        style={{ ...woodBtn, position: "absolute", top: 14, right: 14, zIndex: 3, width: 44, height: 44, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="22" height="22" viewBox="0 0 11 11" style={{ shapeRendering: "crispEdges", display: "block" }} aria-hidden="true">
          <path d="M3,0h3v1h1v1h1v3h-1v1h-1v1h-3v-1h-1v-1h-1v-3h1v-1h1z" fill="#10131a" />
          <path d="M3,1h3v1h1v3h-1v1h-3v-1h-1v-3h1z" fill="#cfe2e6" />
          <rect x="7" y="7" width="2" height="2" fill="#10131a" /><rect x="8" y="8" width="3" height="3" fill="#10131a" />
          <rect x="8" y="8" width="2" height="2" fill="#8a6440" />
          <rect x="2.5" y="3" width="4" height="1" fill="#10131a" />
          {far && <rect x="4" y="1.5" width="1" height="4" fill="#10131a" />}
        </svg>
      </button>
      {/* back to the front line: the crown's banner */}
      <button aria-label="Go to the front line" title="The front line"
        onClick={() => closeIn(frontPos)}
        style={{ ...woodBtn, position: "absolute", top: 64, right: 14, zIndex: 3, width: 44, height: 44, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="22" height="22" viewBox="0 0 11 11" style={{ shapeRendering: "crispEdges", display: "block" }} aria-hidden="true">
          <rect x="1" y="0" width="3" height="11" fill="#10131a" />
          <rect x="2" y="1" width="1" height="10" fill="#8a6440" />
          <path d="M3,0h8v1h-1v1h-1v1h1v1h1v2h-8z" fill="#10131a" />
          <path d="M3,1h6v1h-1v2h1v1h-6z" fill="#2f549b" />
          <rect x="4" y="2" width="3" height="2" fill="#f2cf4a" />
        </svg>
      </button>
      <div ref={viewRef} onPointerDown={onDown} onClickCapture={panClick}
        style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", touchAction: "none", userSelect: "none", WebkitUserSelect: "none", border: `2px solid ${INK}`, boxSizing: "border-box", cursor: "grab", background: SEA }}>
        <canvas ref={landRef} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", imageRendering: "pixelated", opacity: painted ? 1 : 0, transition: "opacity 0.25s" }} />
        <canvas ref={marksRef} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", imageRendering: "pixelated", pointerEvents: "none", opacity: painted ? 1 : 0 }} />
        {/* the taps, one CSS px a map unit, moved and scaled by the camera: every waypoint is a generous target, its name too.
            They draw NOTHING, so moving them costs nothing */}
        <div ref={worldRef} style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0" }}>
          {PLACED.filter((lv) => lv.id !== hidden && inSight(lv, progress)).map((lv) => {
            const [x, y] = lv.pos, b = labelBox(lv), at = (l, t, w, h) => ({ position: "absolute", left: l - MAP.x, top: t - MAP.y, width: w, height: h });
            return (
              <div key={lv.id} role="button" tabIndex={0} aria-label={lv.name}
                onClick={() => choose(lv)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") choose(lv); }}
                style={{ cursor: "pointer", outline: "none", WebkitTapHighlightColor: "transparent" }}>
                <div style={at(x - 13 * farK, y - 24 * farK, 26 * farK, 31 * farK)} />
                <div style={at(b.x - 2, b.y - 1, b.w + 4, b.h + 2)} />
              </div>
            );
          })}
        </div>
        {!painted && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, letterSpacing: 2, color: "#9fb8cc", pointerEvents: "none" }}>
            UNROLLING THE MAP…
          </div>
        )}
      </div>
    </div>
  );

  // ---- the chosen waypoint's card ----
  // a thumbnail of the actual road you'll be defending
  const thumb = (width) => (
    <svg viewBox="0 0 150 100" width={width} style={{ flexShrink: 0, aspectRatio: "3 / 2", height: "auto", border: `3px solid ${LINE}`, boxShadow: `0 0 0 2px ${PARCH.dk}`, imageRendering: "pixelated", boxSizing: "border-box", filter: selUnlocked ? "none" : "grayscale(1) brightness(0.6)" }}>
      <rect x="0" y="0" width="150" height="100" fill={selRealm.GRASS} />
      {/* the sea, where a realm runs down to the coast, with its beach */}
      {selRealm.coast && <polygon points={coastOutline(selRealm).map(([x, y]) => `${x * 150 / W},${y * 100 / H}`).join(" ")} fill={selRealm.water?.deep || "#3a6a7c"} stroke="#dcc48e" strokeWidth="2.5" strokeLinejoin="round" />}
      {(selRealm.rivers || []).map((rv, i) => (rv.ws
        // a river that widens point by point (ws): one stroke per stretch
        ? rv.pts.slice(1).map(([c, r], k) => (
          <line key={`rv${i}-${k}`} x1={rv.pts[k][0] * 10 + 5} y1={rv.pts[k][1] * 10 + 5} x2={c * 10 + 5} y2={r * 10 + 5}
            stroke={selRealm.water?.deep || "#3a6478"} strokeWidth={Math.max(4, (rv.ws[k] + rv.ws[k + 1]) / 10)} strokeLinecap="round" />
        ))
        : <polyline key={`rv${i}`} points={rv.pts.map(([c, r]) => `${c * 10 + 5},${r * 10 + 5}`).join(" ")}
          fill="none" stroke={selRealm.water?.deep || "#3a6478"} strokeWidth={Math.max(4, (rv.w || 32) / 5)}
          strokeLinejoin="round" strokeLinecap="round" />
      ))}
      <polyline points={selRealm.path.map(([c, r]) => `${c * 10 + 5},${r * 10 + 5}`).join(" ")}
        fill="none" stroke={selRealm.PATH_EDGE} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={selRealm.path.map(([c, r]) => `${c * 10 + 5},${r * 10 + 5}`).join(" ")}
        fill="none" stroke={selRealm.PATH_MAIN} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      {(selRealm.ponds || []).map((p, i) => (
        <rect key={i} x={(p.x - p.w / 2) * 150 / W} y={(p.y - p.h / 2) * 100 / H} width={p.w * 150 / W} height={p.h * 100 / H}
          fill={p.t === "lava" ? "#c05a32" : p.t === "ice" ? "#b8d4e0" : p.t === "swamp" ? "#2c4638" : "#4a7a94"} />
      ))}
      <circle cx={selRealm.path[0][0] * 10 + 5} cy={selRealm.path[0][1] * 10 + 5} r="4" fill="#e05248" />
      <rect x={selRealm.path[selRealm.path.length - 1][0] * 10 - 1} y={selRealm.path[selRealm.path.length - 1][1] * 10 - 1} width="12" height="12" fill="#d8b34a" />
    </svg>
  );
  const marchStyle = {
    ...goldBtn, width: "100%", textAlign: "center", padding: "14px 10px", fontSize: 14, letterSpacing: 1, minHeight: 52,
    ...(selUnlocked ? {} : { background: "#8a8274", boxShadow: "inset -3px -3px 0 #6a6258, inset 3px 3px 0 #a8a092", color: "#4a4450", cursor: "not-allowed" }),
  };
  // a battle left unfinished on this level (data/checkpoint.js): picked back up
  // at its wave, or (the lesser button) started over from wave 1
  const resumeHere = !!(resume && sel && selUnlocked && resume.levelId === sel.id);
  const startOver = resumeHere && arm.is("over");   // (two taps, as every button that throws a battle away)
  const start = () => (resumeHere ? arm.tap("over", () => onStart(sel)) : onStart(sel));
  const marchLabel = startOver ? "Tap again to restart" : resumeHere ? "Start Over" : selUnlocked ? (selCleared ? `Ride Out Again` : `March on ${sel.short || sel.name}`) : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><LockIcon size={14} /> Sealed</span>;

  // The frame and its studs stand still; only the facts between them scroll
  // (inside the gold bead, never over it), and the March button stays at
  // the foot.
  const fullCard = sel && (
    <div style={{
      ...frame, background: PARCH.face, color: PARCH.ink, padding: 8, boxSizing: "border-box", position: "relative",
      display: "flex", flexDirection: "column",
      ...(wide ? { width: CARD_W, flexShrink: 0, height: mapBox ? mapBox.height : "100%", overflow: "hidden" } : { width: "100%" }),
    }}>
      <Studs />
      <div style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", overflowX: "hidden", touchAction: "pan-y", scrollbarWidth: "thin", padding: "8px 8px 10px", display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 12, flexWrap: wide ? "wrap" : "nowrap", alignItems: "flex-start" }}>
        {thumb(wide ? "100%" : 132)}
        <div style={{ flex: "1 1 200px", minWidth: 0 }}>
          <div style={{ fontSize: 9, letterSpacing: 2, color: PARCH.red, fontWeight: "bold" }}>
            CHAPTER {sel.chapter.numeral} · LEVEL {sel.index + 1} · {sel.window.count} WAVES{selBoss ? " · BOSS" : ""}
          </div>
          <div style={{ fontFamily: HEAD, fontSize: 17, fontWeight: "bold", color: "#4a2418", margin: "4px 0 4px", lineHeight: 1.2 }}>
            {sel.name}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
            {STAR_SLOTS.map((i) => <Star key={i} size={15} lit={i <= rating(sel.id)} socket="parch" />)}
            {selCleared && <span style={{ fontSize: 9, letterSpacing: 1, color: "#3e6a2a", fontWeight: "bold", marginLeft: 6 }}>✓ HELD</span>}
          </div>
        </div>
      </div>

      <div style={{ fontSize: 12, lineHeight: 1.55, color: "#4a3826" }}>
        {selUnlocked ? sel.blurb : "The road this way is not yours yet. Take the level before it first."}
      </div>
      {selUnlocked && <WeatherBrief key={sel.id} spec={selWeather} hour={selHour} />}
      </div>
      <div style={{ flexShrink: 0, padding: "0 8px 8px", display: "flex", flexDirection: "column", gap: 8 }}>
        {resumeHere && <button style={marchStyle} onClick={onResume}>Resume at wave {resume.wave}</button>}
        <button data-arm="over" data-teach="march" style={resumeHere ? { ...woodBtn, width: "100%", minHeight: 40, fontSize: 12, textAlign: "center", ...(startOver ? ARMED : null) } : marchStyle} disabled={!selUnlocked} onClick={start}>{marchLabel}</button>
      </div>
    </div>
  );

  // The phone card: the same facts, tighter. Its text scrolls inside it if a
  // screen is too short for it; the March button never scrolls away.
  const compactCard = sel && (
    <div style={{
      ...frame, background: PARCH.face, color: PARCH.ink, padding: "12px 12px 11px", boxSizing: "border-box", position: "relative",
      display: "flex", flexDirection: "column", gap: 8, width: "100%",
      ...(short ? { flex: "1 1 0", minHeight: 0 } : { flexShrink: 0 }),
    }}>
      <Studs />
      <div style={{ flex: short ? "1 1 auto" : "0 0 auto", minHeight: 0, overflowY: "auto", overflowX: "hidden", touchAction: "pan-y", scrollbarWidth: "thin", display: "flex", flexDirection: "column", gap: 7 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {thumb(short ? (vp.h >= 375 ? 120 : 92) : 100)}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 8.5, letterSpacing: 1.2, color: PARCH.red, fontWeight: "bold", lineHeight: 1.3 }}>
              CH. {sel.chapter.numeral} · LEVEL {sel.index + 1} · {sel.window.count} WAVES{selBoss ? " · BOSS" : ""}
            </div>
            <div style={{ fontFamily: HEAD, fontSize: 15, fontWeight: "bold", color: "#4a2418", margin: "3px 0", lineHeight: 1.15 }}>
              {sel.name}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
              {STAR_SLOTS.map((i) => <Star key={i} size={13} lit={i <= rating(sel.id)} socket="parch" />)}
              {selCleared && <span style={{ fontSize: 8.5, letterSpacing: 1, color: "#3e6a2a", fontWeight: "bold", marginLeft: 5 }}>✓ HELD</span>}
            </div>
          </div>
        </div>
        <div style={{ fontSize: 11, lineHeight: 1.45, color: "#4a3826" }}>
          {selUnlocked ? sel.blurb : "The road this way is not yours yet. Take the level before it first."}
        </div>
        {selUnlocked && <WeatherBrief key={sel.id} spec={selWeather} hour={selHour} compact />}
      </div>
      <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
        {resumeHere && <button style={{ ...marchStyle, flex: 2, padding: "10px 8px", fontSize: 13, minHeight: 48 }} onClick={onResume}>Resume at wave {resume.wave}</button>}
        <button data-arm="over" data-teach="march" style={resumeHere ? { ...woodBtn, flex: 1, minHeight: 48, fontSize: 12, textAlign: "center", ...(startOver ? { ...ARMED, padding: "0 6px", lineHeight: 1.2 } : null) } : { ...marchStyle, flex: 1, padding: "10px 8px", fontSize: 13, minHeight: 48 }} disabled={!selUnlocked} onClick={start}>{marchLabel}</button>
      </div>
    </div>
  );
  const card = compact ? compactCard : fullCard;

  // ---- the header: back to the menu, the tally, the War Room ----
  const header = (
    <div style={{ width: "100%", maxWidth: short ? "none" : wide ? 1400 : 780, display: "flex", alignItems: "center", gap: short ? 6 : 10, flexShrink: 0 }}>
      <button style={{ ...woodBtn, padding: compact ? "0 11px" : "0 14px", fontSize: compact ? 12 : 13, flexShrink: 0 }} onClick={onBack}>◀ Menu</button>
      <div style={{ flex: 1, textAlign: "center", minWidth: 0 }}>
        <div style={{ fontFamily: HEAD, fontSize: compact ? 13 : 17, fontWeight: "bold", letterSpacing: compact ? 2 : 4, color: "#e8c65a", textShadow: `2px 2px 0 ${INK}`, whiteSpace: "nowrap" }}>THE CAMPAIGN</div>
        <div style={{ fontSize: compact ? 9 : 9.5, letterSpacing: 1.5, opacity: 0.7, marginTop: 2 }}>{clearedCount} of {LEVELS.length} held</div>
      </div>
      <button data-teach="warroom" title="The War Room: the castle's works, the towers' skills, the heroes' talents" aria-label="War Room"
        style={{ ...woodBtn, padding: compact ? "0 10px" : "0 12px", fontSize: 13, display: "flex", alignItems: "center", gap: 7, flexShrink: 0 }} onClick={onWarRoom}>
        <CastleIcon size={18} />
        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.1 }}>
          <span style={{ fontSize: 8, letterSpacing: 1.5, opacity: 0.8 }}>WAR ROOM</span>
          <b style={{ color: "#f2cf4a" }}>{(progress.treasury || 0).toLocaleString("en-US")}</b>
        </span>
      </button>
    </div>
  );

  return (
    <div style={{
      height: "100%", background: "radial-gradient(ellipse at 50% 40%, #243044 0%, #161b24 75%)", color: "#e8e0c8", fontFamily: FONT,
      padding: short ? safePad(6, 8, 6, 8) : wide ? safePad(10, 12, 12, 12) : safePad(8, 10, 10, 10), boxSizing: "border-box", overflow: wide ? "hidden" : "auto",
      display: "flex", flexDirection: "column", alignItems: "center", gap: wide ? 10 : 8,
    }}>
      {short ? (
        // a phone on its side: the map the full height, the header over the card
        <div ref={bodyRef} style={{ flex: 1, minHeight: 0, width: "100%", display: "flex", gap: GAP, justifyContent: "center" }}>
          {map}
          <div style={{ width: CARD_W, flexShrink: 0, minHeight: 0, display: "flex", flexDirection: "column", gap: 6 }}>
            {header}
            {card}
          </div>
        </div>
      ) : wide ? (
        <>
          {header}
          <div ref={bodyRef} style={{ flex: 1, minHeight: 0, width: "100%", maxWidth: 1400, display: "flex", gap: GAP, justifyContent: "center", alignItems: "flex-start" }}>
            {map}
            {card}
          </div>
        </>
      ) : (
        <>
          {header}
          {map}
          <div style={{ width: "100%", maxWidth: 780, flexShrink: 0 }}>{card}</div>
        </>
      )}
    </div>
  );
}
