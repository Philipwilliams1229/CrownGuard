// ============ CAMPAIGN MAP ============
// The overworld: one continent, each chapter a country on it, each level a
// waypoint on the road through. The land is a painting in tiles, drawn on a
// canvas the size of the window (worldMap.js, with the mist over countries
// not yet reached); over it lies an SVG layer for the gold of the walked
// road, a flag on every won waypoint, a shield on the next fight, the names,
// the pulse on the front line, and the taps.
//
// Both share the map's unit space (MAP in worldMap.js, 1520x1430), so the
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
import { sunFor, SUN_POS } from "../data/sun.js";
import { weatherFor } from "../data/weather-plan.js";
import { Star } from "./Glyphs.jsx";
import { starPixels } from "./starArt.js";
import { flagPixels, shieldPixels, FLAG_FRAMES } from "./markerArt.js";
import { crestPixels, CHAPTER_COL } from "./chapterArt.js";
import { MAX_STARS } from "../data/profile.js";
import { FONT, HEAD, MAP as MAP_FONT } from "./theme.js";
import { PARCH, woodBtn, goldBtn, frame } from "./frames.js";
import Studs from "./Studs.jsx";
import { CastleIcon, LockIcon } from "./hud/icons.jsx";
import { MAP, LEVELS as PLACED, ROADS, makeLand, labelBox, LABEL_FONT, BANNER_AT } from "./worldMap.js";
import { inSight, PAINT_MS } from "./mapVeil.js";

const INK = "#10131a";
const LINE = "#241a26";
const SEA = "#14304c";
// where the fen's lights wander: [x, y, delay]
const WISPS = [[1220, 1168, 0], [1172, 1222, 0.7], [1110, 1240, 1.3], [1066, 1302, 0.4], [990, 1306, 1.8], [905, 1268, 1.1], [815, 1306, 2.2],
  [722, 1272, 0.9], [706, 1214, 1.6], [790, 1186, 2.5], [872, 1172, 0.2]];
const STAR_SLOTS = Array.from({ length: MAX_STARS }, (_, i) => i + 1);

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
  `max(${t}px, env(safe-area-inset-top)) max(${r}px, env(safe-area-inset-right)) max(${b}px, env(safe-area-inset-bottom)) max(${l}px, env(safe-area-inset-left))`;

// The stars under a won waypoint (owner, 2026-11-26: the map's canvas stars "look terrible"; make them
// the War Room's small star): the game's own star (starArt.js) at 15 art px, laid in the SVG over the
// map so it stays crisp at every zoom, as two symbols (won, unwon) every waypoint reuses.
const MAP_STAR_N = 15, MAP_STAR_W = 6.2, MAP_STAR_STEP = 5.7;
function StarSymbols() {
  const sym = (lit) => {
    const pix = starPixels(MAP_STAR_N, lit), rects = [];
    pix.px.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        const col = row[x];
        if (!col) { x++; continue; }
        let x2 = x + 1;
        while (x2 < row.length && row[x2] === col) x2++;
        rects.push(<rect key={`${x}.${y}`} x={x} y={y} width={x2 - x} height={1} fill={col} />);
        x = x2;
      }
    });
    return <symbol key={lit ? "on" : "off"} id={lit ? "cg-map-star" : "cg-map-star-off"} viewBox={`0 0 ${pix.w} ${pix.h}`}>{rects}</symbol>;
  };
  return <defs>{sym(true)}{sym(false)}</defs>;
}
function WaypointStars({ lv, n }) {
  const [x, y] = lv.pos, x0 = x - ((MAX_STARS - 1) * MAP_STAR_STEP) / 2 - MAP_STAR_W / 2;
  return (
    <g style={{ pointerEvents: "none" }} shapeRendering="crispEdges">
      {STAR_SLOTS.map((i) => (
        <use key={i} href={i <= n ? "#cg-map-star" : "#cg-map-star-off"} x={x0 + (i - 1) * MAP_STAR_STEP} y={y + 0.5} width={MAP_STAR_W} height={MAP_STAR_W} />
      ))}
    </g>
  );
}

// The walked road, gilded over the painted one: every leg out of a won level; a boat's leg is a line of gold dots.
function WalkedRoads({ progress, hidden, late }) {
  const d = (pts) => "M" + pts.map((p) => p.join(",")).join("L");
  return (
    <g fill="none" strokeLinejoin="round" style={{ pointerEvents: "none" }}>
      {ROADS.filter((r) => progress.cleared[r.from] && r.to !== hidden).map((r) => (r.boat
        ? <g key={r.from} className={r.to === late ? "cg-fade" : undefined} strokeLinecap="round" strokeDasharray="0.1 4.4"><path d={d(r.pts)} stroke="#5a4420" strokeWidth="2.8" /><path d={d(r.pts)} stroke="#f0d27a" strokeWidth="1.7" /></g>
        : <g key={r.from} strokeLinecap="round">{[["#6e4a18", 2.5], ["#e8c65a", 1.3]].map(([c, w]) => <path key={c} className={r.to === late ? "cg-run" : undefined} pathLength={r.to === late ? 1 : undefined} d={d(r.pts)} stroke={c} strokeWidth={w} />)}</g>))}
    </g>
  );
}

// the crown's ribbons: Sir Aldric's royal blue and gold (owner, 2026-12-21; they were red)
const OPEN_CLOTH = { cloth: "#2b4c8e", lt: "#3f6abb", dk: "#1f396b", fold: "#101a35", gold: "#d8b34a", ink: "#f6e2a0" };
const SHUT_CLOTH = { cloth: "#5c5c6c", lt: "#74748a", dk: "#44444f", fold: "#2e2e38", gold: "#8a8a98", ink: "#c8c8d4" };
const GOLDL = "#f2cf4a";

// The waypoint markers, sculpted (markerArt.js) and drawn crisp here: a won level's flag, a shield
// on a post for one still to fight (owner's picks, 2026-11-26: the waving flag, the studded shields).
const FLAG_STYLE = 2, SHIELD_STYLE = 3;
const symRects = (pix) => {
  const rects = [];
  pix.px.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const col = row[x];
      if (!col) { x++; continue; }
      let x2 = x + 1;
      while (x2 < row.length && row[x2] === col) x2++;
      rects.push(<rect key={`${x}.${y}`} x={x} y={y} width={x2 - x} height={1} fill={col} />);
      x = x2;
    }
  });
  return rects;
};
const SHIELD_KINDS = ["open", "boss", "shut", "bossShut"];
// a wisp shows once the fen's stop nearest it is won (none float over undiscovered land)
const wispLit = (x, y, progress) => !!progress.cleared[PLACED.filter((l) => l.chapter.id === "hollow").reduce((a, l) => (Math.hypot(l.pos[0] - x, l.pos[1] - y) < Math.hypot(a.pos[0] - x, a.pos[1] - y) ? l : a)).id];
const NEXT_AT = PAINT_MS * 0.6;   // when the paint has reached the next stop
function MarkerSymbols() {
  const flags = Array.from({ length: FLAG_FRAMES }, (_, f) => flagPixels(FLAG_STYLE, f));
  const fp = flags[0];
  return (
    <defs>
      <style>{`@keyframes cgWave { from { transform: translateX(0); } to { transform: translateX(-${FLAG_FRAMES * fp.w}px); } }
        .cg-wave { animation: cgWave ${FLAG_FRAMES * 0.16}s steps(${FLAG_FRAMES}) infinite; animation-delay: var(--d, 0s); }
        @keyframes cgPop { 0% { transform: scale(0.2); opacity: 0; } 55% { transform: scale(1.14); opacity: 1; } 78% { transform: scale(0.96); } 100% { transform: scale(1); } }
        .cg-pop { animation: cgPop 0.46s ease-out var(--pd, 0s) both; transform-origin: 0 0; }
        @keyframes cgRun { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        .cg-run { stroke-dasharray: 1; animation: cgRun 0.6s ease-in-out both; }
        @keyframes cgFade { from { opacity: 0; } to { opacity: 1; } }
        .cg-fade { animation: cgFade 0.6s ease-out both; }
        @media (prefers-reduced-motion: reduce) { .cg-pop, .cg-run, .cg-fade { animation: none; } }`}</style>
      {flags.map((p, f) => <symbol key={f} id={`cg-mk-flag-${f}`} viewBox={`0 0 ${p.w} ${p.h}`}>{symRects(p)}</symbol>)}
      {SHIELD_KINDS.map((k) => { const p = shieldPixels(SHIELD_STYLE, k); return <symbol key={k} id={`cg-mk-${k}`} viewBox={`0 0 ${p.w} ${p.h}`}>{symRects(p)}</symbol>; })}
    </defs>
  );
}
// springs up out of its own spot on the map (the zero point is moved there, which every browser scales about)
const Pop = ({ at: [x, y], on, d, children }) => (on ? <g transform={`translate(${x} ${y})`}><g className="cg-pop" style={{ "--pd": d }}><g transform={`translate(${-x} ${-y})`}>{children}</g></g></g> : children);
function WaypointMarkers({ progress, k = 1, hidden, late, won: justWon }) {
  const order = PLACED.filter((lv) => lv.id !== hidden && inSight(lv, progress)).sort((a, b) => a.pos[1] - b.pos[1]);
  return (
    <g style={{ pointerEvents: "none" }} shapeRendering="crispEdges">
      {order.map((lv, i) => {
        const won = !!progress.cleared[lv.id], open = isUnlocked(lv.id, progress);
        // (a lieutenant's level wears the boss skull too, for now: art/briefs/mini-bosses.md asks for a marker of its own)
        const boss = lv.index === lv.chapter.levels.length - 1 || !!lv.window?.lieut;
        const kind = won ? "flag" : boss ? (open ? "boss" : "bossShut") : open ? "open" : "shut";
        const p = won ? flagPixels(FLAG_STYLE, 0) : shieldPixels(SHIELD_STYLE, kind), sc = p.sc / k;   // k: bigger from far out
        const [x, y] = lv.pos, X = x - p.ax / sc, Y = y - p.ay / sc, w = p.w / sc, h = p.h / sc;
        if (!won) return <Pop key={lv.id} at={lv.pos} on={lv.id === late} d="0.42s"><use href={`#cg-mk-${kind}`} x={X} y={Y} width={w} height={h} /></Pop>;
        // a won flag waves: its frames side by side in a window one frame wide, slid along in steps,
        // each flag at its own point in the ripple (the animation runs on a real element, not inside
        // a shared symbol, so WebKit plays it too)
        return (
          <Pop key={lv.id} at={lv.pos} on={lv.id === justWon} d="0.2s"><svg x={X} y={Y} width={w} height={h} viewBox={`0 0 ${p.w} ${p.h}`} overflow="hidden">
            <g className="cg-wave" style={{ "--d": `${-((i * 0.37) % 1) * FLAG_FRAMES * 0.16}s` }}>
              {Array.from({ length: FLAG_FRAMES }, (_, f) => <use key={f} href={`#cg-mk-flag-${f}`} x={f * p.w} y={0} width={p.w} height={p.h} />)}
            </g>
          </svg></Pop>
        );
      })}
    </g>
  );
}

// A ribbon (owner's pick, 2026-11-26): red cloth edged in gold, its two ends tucked under the band,
// dropped a little and cut in a V. Slate cloth while sealed. `drop` / `tail` / `cut` size the ends.
// An open outline moved `d` inside its shape (the side toward the points' middle): each edge is pushed
// inward and its neighbours meet where the pushed edges cross; the two ends keep their own edge's push.
function insetPath(pts, d) {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const lines = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], len = Math.hypot(bx - ax, by - ay) || 1;
    let nx = -(by - ay) / len, ny = (bx - ax) / len;
    if ((cx - (ax + bx) / 2) * nx + (cy - (ay + by) / 2) * ny < 0) { nx = -nx; ny = -ny; }
    lines.push([[ax + nx * d, ay + ny * d], [bx + nx * d, by + ny * d]]);
  }
  const cross = ([p1, p2], [p3, p4]) => {
    const d1x = p2[0] - p1[0], d1y = p2[1] - p1[1], d2x = p4[0] - p3[0], d2y = p4[1] - p3[1];
    const den = d1x * d2y - d1y * d2x;
    if (Math.abs(den) < 1e-9) return p2;
    const u = ((p3[0] - p1[0]) * d2y - (p3[1] - p1[1]) * d2x) / den;
    return [p1[0] + d1x * u, p1[1] + d1y * u];
  };
  const out = [lines[0][0]];
  for (let i = 0; i < lines.length - 1; i++) out.push(cross(lines[i], lines[i + 1]));
  out.push(lines[lines.length - 1][1]);
  return out.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ");
}

function Ribbon({ x, y, w, h, k, drop, tail, cut, edge, line = 0.8, sel }) {
  const end = (s) => {
    const e = s < 0 ? x : x + w, t = e + s * tail, ins = e - s * 3;   // e: the band's edge, t: the tail's tip, ins: tucked under
    return (
      <g>
        <path d={`M${ins},${y + drop} L${t},${y + drop} L${t - s * cut},${y + drop + h / 2} L${t},${y + h + drop} L${ins},${y + h + drop} Z`}
          fill={k.dk} stroke={LINE} strokeWidth={line} strokeLinejoin="round" />
        {/* the band's gold trim carried round the tail: along the top, in to the V's point, back along the foot */}
        <path d={insetPath([[ins, y + drop], [t, y + drop], [t - s * cut, y + drop + h / 2], [t, y + h + drop], [ins, y + h + drop]], 0.7 + edge / 2)}
          fill="none" stroke={k.gold} strokeWidth={edge} strokeLinejoin="miter" strokeMiterlimit="8" />
        <path d={`M${e},${y + h} L${ins},${y + h + drop} L${ins},${y + h} Z`} fill={k.fold} stroke={LINE} strokeWidth={line * 0.65} />
      </g>
    );
  };
  return (
    <>
      {end(-1)}{end(1)}
      <rect x={x} y={y} width={w} height={h} fill={k.cloth} stroke={sel ? GOLDL : LINE} strokeWidth={sel ? 1.1 : line} />
      <rect x={x + 0.7} y={y + 0.7} width={w - 1.4} height={edge} fill={k.gold} />
      <rect x={x + 0.7} y={y + h - 0.7 - edge} width={w - 1.4} height={edge} fill={k.gold} />
      <rect x={x + 0.7} y={y + 0.7 + edge} width={w - 1.4} height={edge} fill={k.lt} />
    </>
  );
}

// A level's name on a ribbon, the name in gold; one hung over its waypoint gets a tab pointing down at it.
function Scroll({ lv, open, sel }) {
  const b = labelBox(lv), k = open ? OPEN_CLOTH : SHUT_CLOTH;
  const cx = b.x + b.w / 2, above = b.y < lv.pos[1];
  return (
    <g style={{ pointerEvents: "none" }} shapeRendering="crispEdges">
      {above && <path d={`M${cx - 2.6},${b.y + b.h - 0.4} h5.2 l-2.6,${2.8 + 2.4} z`} fill={sel ? GOLDL : k.dk} stroke={LINE} strokeWidth="0.7" />}
      <Ribbon x={b.x} y={b.y} w={b.w} h={b.h} k={k} drop={2.4} tail={5.5} cut={2.2} edge={0.7} line={0.7} sel={sel} />
      <text x={cx} y={b.y + b.h / 2 + LABEL_FONT * 0.36} textAnchor="middle" fontSize={LABEL_FONT} fontWeight="bold" fontFamily={MAP_FONT}
        fill={k.ink} stroke={LINE} strokeWidth="1.3" paintOrder="stroke">{lv.short || lv.name}</text>
    </g>
  );
}

const pixG = (pix, x, y, s = 1) => <g transform={`translate(${x} ${y}) scale(${s})`}>{symRects(pix)}</g>;

// A chapter's title out at sea (owner's pick, 2026-11-27: C's colours with A's crest): the ribbon in the
// chapter's own colour, gold trimmed, a shield bearing its sigil (chapterArt.js) standing on it, and a
// small "CHAPTER II" under the ribbon. Slate, a padlock and SEALED while the chapter is shut.
function Banner({ ch, open, k: big = 1 }) {
  const [cx, cy] = BANNER_AT[ch.id];
  const text = open ? ch.name.toUpperCase() : "SEALED";
  const w = text.length * 6 + 22, h = 14, x = cx - w / 2, y = cy - h / 2 + 4;
  const c = (CHAPTER_COL[ch.id] || CHAPTER_COL.greenwood).cloth;
  const k = open ? { ...c, gold: "#d8b34a", ink: "#f2dc8a" } : SHUT_CLOTH;
  const crest = crestPixels(ch.id, open, "shield"), cs = 1.5;
  return (
    <g style={{ pointerEvents: "none" }} shapeRendering="crispEdges" transform={big === 1 ? undefined : `translate(${cx} ${cy}) scale(${big}) translate(${-cx} ${-cy})`}>
      <Ribbon x={x} y={y} w={w} h={h} k={k} drop={4.5} tail={16} cut={4.5} edge={1} line={0.9} />
      <text x={cx} y={y + h / 2 + 3.2} textAnchor="middle" fontSize="8.6" fontWeight="bold" letterSpacing="1.3" fontFamily={MAP_FONT}
        fill={k.ink} stroke={LINE} strokeWidth="1.7" paintOrder="stroke">{text}</text>
      {pixG(crest, cx - (crest.w * cs) / 2, y - crest.h * cs + 5, cs)}
      <text x={cx} y={y + h + 11.5} textAnchor="middle" fontSize="5.6" fontWeight="bold" letterSpacing="1" fontFamily={MAP_FONT}
        fill="#f2dc8a" stroke={LINE} strokeWidth="1.4" paintOrder="stroke">{`CHAPTER ${ch.numeral}`}</text>
    </g>
  );
}

// The hero is no longer chosen on the level's card (owner, 2026-11-25: on a
// phone the row hid the weather): he is changed in the battle before the
// first horn (the hero's menu, "Change hero"). `onWarRoom` opens the War Room
// (the game lays it over the map).
// `arrive` ({ from, to } level ids): a level was just won — the map opens on
// the site just left, the camera travels the road to the next, and its card
// is there to choose from again.
export default function CampaignMap({ progress, profile, resume, onResume, onStart, onBack, onWarRoom, arrive }) {
  const rating = (id) => profile?.stars?.[id] || 0;
  const [selId, setSelId] = useState(() => (arrive && levelById(arrive.to) ? arrive.to : currentLevel(progress).id));
  const [painted, setPainted] = useState(false);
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
  const landRef = useRef(null), land = useRef(null), progRef = useRef(progress);
  // the patch of the level just won, still shut when the map opens on it (mapVeil.js)
  const opening = useRef(arrive && progress.cleared[arrive.from] ? { id: arrive.from, ms: 0 } : null);
  const wasOpening = useRef(!!opening.current);
  // the next stop keeps back until the paint has reached it, then its road runs out to it and it pops up
  const [nextIn, setNextIn] = useState(!opening.current);
  const late = wasOpening.current ? arrive.to : null, hidden = nextIn ? null : late;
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
  const apply = () => {
    const el = worldRef.current, v = vRef.current, c = cam.current;
    if (!el || !v || !c) return;
    const tx = Math.round(v.w / 2 - (c.x - MAP.x) * c.z), ty = Math.round(v.h / 2 - (c.y - MAP.y) * c.z);
    el.style.transform = `translate(${tx}px, ${ty}px) scale(${c.z})`;
    if (land.current?.draw(v, c, progRef.current, opening.current)) setPainted(true);
  };
  // the land's canvas (a new one with each layout); a tile landing redraws it on the next frame
  useLayoutEffect(() => {
    if (!landRef.current) return;
    let raf = 0;
    land.current = makeLand(landRef.current, () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(apply); });
    apply();
    return () => { cancelAnimationFrame(raf); land.current?.stop(); land.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { apply(); }, [progress]);
  const farRef = useRef(false);
  const syncFar = () => {
    const v = vRef.current, c = cam.current;
    if (!v || !c) return;
    const f = c.z <= fitZ(v) * 1.08;
    if (f !== farRef.current) { farRef.current = f; setFar(f); }   // only a real change re-renders
  };
  const setCam = (c) => { cam.current = clampCam(c, vRef.current); apply(); };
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
      const z = closeZ(view), prev = fromLv ? posOf(fromLv) : LAST_FRONT && LAST_FRONT !== upTo.id ? posOf(levelById(LAST_FRONT)) : null;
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
  // ...then its country is painted in, stroke by stroke, while the camera sets off after the brush (mapVeil.js PAINT_MS)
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
  const local = (p) => { const r = viewRef.current.getBoundingClientRect(); return { x: p.x - r.left, y: p.y - r.top }; };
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
        setCam({ x: g.c0.x - dx / g.c0.z, y: g.c0.y - dy / g.c0.z, z: g.c0.z });
      } else if (ps.length >= 2) {
        const [a, b] = ps, mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const z = clamp(g.z0 * (Math.hypot(a.x - b.x, a.y - b.y) / g.d0), fitZ(v), Z_MAX);
        setCam({ x: g.m0.x - (mid.x - v.w / 2) / z, y: g.m0.y - (mid.y - v.h / 2) / z, z });
      }
    };
    const up = (e) => {
      if (!ptrs.current.has(e.pointerId)) return;
      const g = gest.current;
      ptrs.current.delete(e.pointerId);
      if (ptrs.current.size) { begin(true); return; }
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
      setCam({ x: m.x - (p.x - v.w / 2) / z, y: m.y - (p.y - v.h / 2) / z, z });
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
  const clearedCount = LEVELS.filter((l) => progress.cleared[l.id]).length;

  const selUnlocked = sel ? isUnlocked(sel.id, progress) : false;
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
        {/* the overlay, one CSS px a map unit, moved and scaled by the camera */}
        <div ref={worldRef} style={{ position: "absolute", left: 0, top: 0, width: MAP.w, height: MAP.h, transformOrigin: "0 0" }}>
          <svg viewBox={`${MAP.x} ${MAP.y} ${MAP.w} ${MAP.h}`} preserveAspectRatio="none"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", opacity: painted ? 1 : 0 }}>
            <WalkedRoads progress={progress} hidden={hidden} late={late} />
            <StarSymbols />
            <MarkerSymbols />
            {CHAPTERS.map((ch) => <g key={ch.id} data-ch={ch.id}><Banner ch={ch} open={isUnlocked(ch.levels[0].id, progress)} k={farK > 1 ? 2 : 1} /></g>)}

            {/* will-o'-wisps drifting over the fen, each once its bit of country is won */}
            {WISPS.map(([x, y, d], i) => wispLit(x, y, progress) && (
              <g key={i} style={{ pointerEvents: "none" }} shapeRendering="crispEdges">
                <animateTransform attributeName="transform" type="translate" values={`0 0; ${i % 2 ? 2 : -2} -2.5; 0 0`} dur={`${3 + (i % 3)}s`} begin={`${d}s`} repeatCount="indefinite" />
                <rect x={x - 1.4} y={y - 1.4} width="2.8" height="2.8" fill="#9ae8b0" opacity="0.35">
                  <animate attributeName="opacity" values="0.1;0.45;0.1" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
                </rect>
                <rect x={x - 0.6} y={y - 0.6} width="1.2" height="1.2" fill="#e8fff0">
                  <animate attributeName="opacity" values="0.3;1;0.3" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
                </rect>
              </g>
            ))}

            {/* the front line: rings spreading out from the next fight, drawn UNDER the markers
                so they pass behind the shield (owner, 2026-11-26), and a gold chevron bobbing over it */}
            {front && front.pos && front.id !== hidden && (
              <g style={{ pointerEvents: "none" }}>
                {[0, 0.8].map((d) => (
                  <ellipse key={d} cx={front.pos[0]} cy={front.pos[1]} rx="6" ry="3" fill="none" stroke="#f2cf4a" strokeWidth="1.2">
                    <animate attributeName="rx" values="5;13" dur="1.6s" begin={`${d}s`} repeatCount="indefinite" />
                    <animate attributeName="ry" values="2.5;6.5" dur="1.6s" begin={`${d}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;0" dur="1.6s" begin={`${d}s`} repeatCount="indefinite" />
                  </ellipse>
                ))}
              </g>
            )}

            <WaypointMarkers progress={progress} hidden={hidden} late={late} won={wasOpening.current ? arrive.from : null} k={farK} />

            {front && front.pos && !far && front.id !== hidden && labelBox(front).y > front.pos[1] - 25 && (
              <g style={{ pointerEvents: "none" }}>
                <animateTransform attributeName="transform" type="translate" values="0 0; 0 -2.2; 0 0" dur="0.9s" repeatCount="indefinite" />
                <path d={`M${front.pos[0] - 3.6},${front.pos[1] - 28} h7.2 l-3.6,4.2 z`} fill="#f2cf4a" stroke={LINE} strokeWidth="0.8" strokeLinejoin="round" />
              </g>
            )}

            {/* the chosen waypoint: gold corner brackets */}
            {sel && sel.pos && sel.id !== hidden && (() => {
              const [x, y] = sel.pos, f = farK, l = x - 11 * f, r = x + 11 * f, t = y - 23 * f, b = y + 6 * f, k = 3.6 * f;
              const d = `M${l},${t + k}V${t}H${l + k} M${r - k},${t}H${r}V${t + k} M${r},${b - k}V${b}H${r - k} M${l + k},${b}H${l}V${b - k}`;
              return (
                <g style={{ pointerEvents: "none" }} fill="none" strokeLinecap="square">
                  <path d={d} stroke={LINE} strokeWidth={2.6 * farK} />
                  <path d={d} stroke="#f2cf4a" strokeWidth={1.2 * farK} />
                </g>
              );
            })()}

            {/* the stars won at every level held (too small to read from far out, like the names) */}
            {!far && PLACED.filter((lv) => progress.cleared[lv.id]).map((lv) => <WaypointStars key={`st${lv.id}`} lv={lv} n={rating(lv.id)} />)}

            {/* names, for every country the war has reached */}
            {!far && PLACED.filter((lv) => lv.id !== hidden && inSight(lv, progress)).map((lv) => (
              <Pop key={lv.id} at={lv.pos} on={lv.id === late} d="0.55s"><Scroll lv={lv} open={isUnlocked(lv.id, progress)} sel={lv.id === selId} /></Pop>
            ))}

            {/* the taps: every waypoint is a generous target, its name too */}
            {PLACED.filter((lv) => lv.id !== hidden && inSight(lv, progress)).map((lv) => {
              const [x, y] = lv.pos, b = labelBox(lv);
              return (
                <g key={lv.id} role="button" tabIndex={0} aria-label={lv.name}
                  onClick={() => choose(lv)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") choose(lv); }}
                  style={{ cursor: "pointer", outline: "none" }}>
                  <rect x={x - 13 * farK} y={y - 24 * farK} width={26 * farK} height={31 * farK} fill="transparent" />
                  <rect x={b.x - 2} y={b.y - 1} width={b.w + 4} height={b.h + 2} fill="transparent" />
                </g>
              );
            })}
          </svg>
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
  const marchLabel = resumeHere ? "Start Over" : selUnlocked ? (selCleared ? `Ride Out Again` : `March on ${sel.short || sel.name}`) : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><LockIcon size={14} /> Sealed</span>;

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
        <button style={resumeHere ? { ...woodBtn, width: "100%", minHeight: 40, fontSize: 12, textAlign: "center" } : marchStyle} disabled={!selUnlocked} onClick={() => onStart(sel)}>{marchLabel}</button>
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
        <button style={resumeHere ? { ...woodBtn, flex: 1, minHeight: 48, fontSize: 12, textAlign: "center" } : { ...marchStyle, flex: 1, padding: "10px 8px", fontSize: 13, minHeight: 48 }} disabled={!selUnlocked} onClick={() => onStart(sel)}>{marchLabel}</button>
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
      <button title="The War Room: the castle's works, the towers' skills, the heroes' talents" aria-label="War Room"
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
