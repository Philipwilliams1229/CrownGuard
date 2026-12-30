// ============ WHAT STANDS ON THE CAMPAIGN MAP ============
// The flags, shields, stars, name ribbons, chapter titles, the fen's lights and the front line's rings, painted on a canvas
// the size of the window, over the land's (worldMap.js). CampaignMap.jsx says what the campaign looks like (`state` below).
//
// They were one SVG the size of the continent, scaled by the camera, with CSS and SMIL animations inside it. An animation
// inside an SVG can't be handed to the compositor: every step of every flag repainted the WHOLE drawing, up to six times
// life size on a phone's 3x screen, so the map ran at ~9 frames a second with nobody touching it (measured 2026-12-26,
// scripts/map-perf.mjs). RULE: nothing on the map animates in the DOM. New moving things are drawn here.
//
// How it stays cheap:
//   - every piece is a picture baked once: the pixel art (flags, shields, stars) at one art px a px and drawn with hard
//     pixels, so it is crisp at any zoom; the ribbons (which carry type) at the exact scale they are seen at;
//   - while the zoom is changing, the ribbons' last picture is stretched (never by much); they are baked afresh once it has settled;
//   - at rest only what moves asks for a new frame: TICK a second, and none at all when nothing moving is in view.
import { LEVELS as PLACED, ROADS, labelBox, LABEL_FONT, BANNER_AT } from "./worldMap.js";
import { CHAPTERS, isUnlocked } from "../data/campaign.js";
import { MAX_STARS } from "../data/profile.js";
import { inSight } from "./mapVeil.js";
import { starPixels, MAP_STAR as STAR_N } from "./starArt.js";
import { flagPixels, shieldPixels, FLAG_FRAMES, FLAG_STYLE, SHIELD_STYLE } from "./markerArt.js";
import { crestPixels, CHAPTER_COL } from "./chapterArt.js";
import { canvasFont, typeEpoch } from "./fonts.js";
import { release } from "../render/release.js";

const LINE = "#241a26", GOLDL = "#f2cf4a";
// the crown's ribbons: Sir Aldric's royal blue and gold (owner, 2026-12-21; they were red)
const OPEN_CLOTH = { cloth: "#2b4c8e", lt: "#3f6abb", dk: "#1f396b", fold: "#101a35", gold: "#d8b34a", ink: "#f6e2a0" };
const SHUT_CLOTH = { cloth: "#5c5c6c", lt: "#74748a", dk: "#44444f", fold: "#2e2e38", gold: "#8a8a98", ink: "#c8c8d4" };
// the waving flags' pace, and the small star of the War Room
const FLAG_MS = 160;
const STAR_W = 6.2, STAR_STEP = 5.7;
// where the fen's lights wander: [x, y, delay]
const WISPS = [[1220, 1168, 0], [1172, 1222, 0.7], [1110, 1240, 1.3], [1066, 1302, 0.4], [990, 1306, 1.8], [905, 1268, 1.1], [815, 1306, 2.2],
  [722, 1272, 0.9], [706, 1214, 1.6], [790, 1186, 2.5], [872, 1172, 0.2]];
const TICK = 30, SETTLE = 130;   // frames a second at rest; ms after the zoom's last change before the ribbons are baked afresh

// ---- easing, as CSS has it ----
const bezier = (x1, x2) => (x) => {   // cubic-bezier(x1, 0, x2, 1): y at x
  if (x <= 0) return 0; if (x >= 1) return 1;
  let t = x;
  for (let i = 0; i < 6; i++) { const u = 1 - t, f = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t - x, d = 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2); if (Math.abs(d) < 1e-5) break; t -= f / d; }
  return t * t * (3 - 2 * t);
};
const easeOut = bezier(0, 0.58), easeInOut = bezier(0.42, 0.58);
// springs up out of its own spot: [scale, opacity] at `ms` after it was let go (0.46 s; null = standing)
const POP = [[0, 0.2, 0], [0.55, 1.14, 1], [0.78, 0.96, 1], [1, 1, 1]];
const popAt = (ms) => {
  const t = ms / 460;
  if (t >= 1) return null;
  if (t <= 0) return [0.2, 0];
  const i = t < 0.55 ? 0 : t < 0.78 ? 1 : 2, [a, s0, o0] = POP[i], [b, s1, o1] = POP[i + 1], e = easeOut((t - a) / (b - a));
  return [s0 + (s1 - s0) * e, o0 + (o1 - o0) * e];
};
const wave3 = (t, a, b) => { const u = t - Math.floor(t), k = u < 0.5 ? u * 2 : 2 - u * 2; return a + (b - a) * k; };   // a; b; a

// ---- the pixel art, one art px a px ----
const ART = new Map();
const art = (key, pix) => {
  let cv = ART.get(key);
  if (!cv) {
    cv = document.createElement("canvas"); cv.width = pix.w; cv.height = pix.h;
    const c = cv.getContext("2d");
    pix.px.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x]) { c.fillStyle = row[x]; c.fillRect(x, y, 1, 1); } });
    ART.set(key, cv);
  }
  return cv;
};
const flagArt = (f) => art(`flag${f}`, flagPixels(FLAG_STYLE, f));
const shieldArt = (k) => art(k, shieldPixels(SHIELD_STYLE, k));
const starArt = (lit) => art(lit ? "star" : "star-off", starPixels(STAR_N, lit));

// ---- a ribbon ----
// (owner's pick, 2026-11-26): cloth edged in gold, its two ends tucked under the band, dropped a little and cut in a V. Slate
// cloth while sealed. `drop` / `tail` / `cut` size the ends.
// An open outline moved `d` inside its shape (the side toward the points' middle): each edge is pushed inward and its
// neighbours meet where the pushed edges cross; the two ends keep their own edge's push.
function inset(pts, d) {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length, lines = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], len = Math.hypot(bx - ax, by - ay) || 1;
    let nx = -(by - ay) / len, ny = (bx - ax) / len;
    if ((cx - (ax + bx) / 2) * nx + (cy - (ay + by) / 2) * ny < 0) { nx = -nx; ny = -ny; }
    lines.push([[ax + nx * d, ay + ny * d], [bx + nx * d, by + ny * d]]);
  }
  const cross = ([p1, p2], [p3, p4]) => {
    const d1x = p2[0] - p1[0], d1y = p2[1] - p1[1], d2x = p4[0] - p3[0], d2y = p4[1] - p3[1], den = d1x * d2y - d1y * d2x;
    if (Math.abs(den) < 1e-9) return p2;
    const u = ((p3[0] - p1[0]) * d2y - (p3[1] - p1[1]) * d2x) / den;
    return [p1[0] + d1x * u, p1[1] + d1y * u];
  };
  const out = [lines[0][0]];
  for (let i = 0; i < lines.length - 1; i++) out.push(cross(lines[i], lines[i + 1]));
  out.push(lines[lines.length - 1][1]);
  return out;
}
// (canvasFont sizes small type up so it reads; here the type must keep the size of the cloth it is on, so it is asked for at 100)
const FACE = (px) => canvasFont("map", 100, true).replace(/\b100px/, `${Math.round(px * 100) / 100}px`);
// a pen in map units over a picture `s` px a unit whose corner is (x0, y0); straight edges land on whole px
const pen = (g, s, x0, y0) => {
  const X = (x) => (x - x0) * s, Y = (y) => (y - y0) * s;
  const path = (pts, shut) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); if (shut) g.closePath(); };
  const box = (x, y, w, h, col) => { const l = Math.round(X(x)), t = Math.round(Y(y)); g.fillStyle = col; g.fillRect(l, t, Math.round(X(x + w)) - l, Math.round(Y(y + h)) - t); };
  return {
    X, Y, box,
    shape(pts, fill, stroke, lw, { shut = true, join = "round" } = {}) {
      path(pts, shut);
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw * s; g.lineJoin = join; g.miterLimit = 8; g.stroke(); }
    },
    text(str, cx, y, size, ink, lw, gap = 0) {   // centred on cx, its line under the letters
      g.font = FACE(size * s); g.textBaseline = "alphabetic"; g.textAlign = "left"; g.lineJoin = "miter"; g.miterLimit = 4;
      g.strokeStyle = LINE; g.lineWidth = lw * s; g.fillStyle = ink;
      // (letter by letter when they are spaced out: older Safari has no canvas letterSpacing)
      const bits = gap ? [...str] : [str], ws = bits.map((b) => g.measureText(b).width + gap * s);
      let x = X(cx) - ws.reduce((a, b) => a + b, 0) / 2;
      const at = ws.map((w) => { const v = x; x += w; return v; });
      bits.forEach((b, i) => g.strokeText(b, at[i], Y(y))); bits.forEach((b, i) => g.fillText(b, at[i], Y(y)));
    },
  };
};
function ribbon(p, { x, y, w, h, k, drop, tail, cut, edge, line, sel }) {
  for (const s of [-1, 1]) {
    const e = s < 0 ? x : x + w, t = e + s * tail, ins = e - s * 3;   // e: the band's edge, t: the tail's tip, ins: tucked under
    const end = [[ins, y + drop], [t, y + drop], [t - s * cut, y + drop + h / 2], [t, y + h + drop], [ins, y + h + drop]];
    p.shape(end, k.dk, LINE, line);
    // the band's gold trim carried round the tail: along the top, in to the V's point, back along the foot
    p.shape(inset(end, 0.7 + edge / 2), null, k.gold, edge, { shut: false, join: "miter" });
    p.shape([[e, y + h], [ins, y + h + drop], [ins, y + h]], k.fold, LINE, line * 0.65, { join: "miter" });
  }
  const o = (sel ? 1.1 : line) / 2;
  p.box(x - o, y - o, w + o * 2, h + o * 2, sel ? GOLDL : LINE);
  p.box(x + o, y + o, w - o * 2, h - o * 2, k.cloth);
  p.box(x + 0.7, y + 0.7, w - 1.4, edge, k.gold);
  p.box(x + 0.7, y + h - 0.7 - edge, w - 1.4, edge, k.gold);
  p.box(x + 0.7, y + 0.7 + edge, w - 1.4, edge, k.lt);
}

// ---- the ribbons' pictures: { x, y, w, h (map units), draw(pen) }, baked at the scale they are seen at ----
// a level's name, in gold; one hung over its waypoint gets a tab pointing down at it
function nameTag(lv, open, sel) {
  const b = labelBox(lv), k = open ? OPEN_CLOTH : SHUT_CLOTH, cx = b.x + b.w / 2, above = b.y < lv.pos[1];
  return { x: b.x - 7, y: b.y - 2, w: b.w + 14, h: b.h + 8, draw(p) {
    if (above) p.shape([[cx - 2.6, b.y + b.h - 0.4], [cx + 2.6, b.y + b.h - 0.4], [cx, b.y + b.h + 4.8]], sel ? GOLDL : k.dk, LINE, 0.7, { join: "miter" });
    ribbon(p, { ...b, k, drop: 2.4, tail: 5.5, cut: 2.2, edge: 0.7, line: 0.7, sel });
    p.text(lv.short || lv.name, cx, b.y + b.h / 2 + LABEL_FONT * 0.36, LABEL_FONT, k.ink, 1.3);
  } };
}
// A chapter's title out at sea (owner's pick, 2026-11-27: C's colours with A's crest): the ribbon in the chapter's own colour,
// gold trimmed, a shield bearing its sigil (chapterArt.js) standing on it, and a small "CHAPTER II" under the ribbon. Slate, a
// padlock and SEALED while the chapter is shut. `big` grows it about its own spot (from far out).
function title(ch, open, big) {
  const [cx, cy] = BANNER_AT[ch.id], text = open ? ch.name.toUpperCase() : "SEALED", w = text.length * 6 + 22, h = 14, x = cx - w / 2, y = cy - h / 2 + 4;
  const k = open ? { ...(CHAPTER_COL[ch.id] || CHAPTER_COL.greenwood).cloth, gold: "#d8b34a", ink: "#f2dc8a" } : SHUT_CLOTH;
  const crest = crestPixels(ch.id, open, "shield"), cs = 1.5, top = y - crest.h * cs + 5, x0 = x - 18, y0 = top - 1, W = w + 36, H = y + h + 14 - y0;
  return { x: cx + (x0 - cx) * big, y: cy + (y0 - cy) * big, w: W * big, h: H * big, big, x0, y0, draw(p, g, s) {
    ribbon(p, { x, y, w, h, k, drop: 4.5, tail: 16, cut: 4.5, edge: 1, line: 0.9 });
    p.text(text, cx, y + h / 2 + 3.2, 8.6, k.ink, 1.7, 1.3);
    g.imageSmoothingEnabled = s * cs < 1; g.imageSmoothingQuality = "high";
    const l = Math.round(p.X(cx - (crest.w * cs) / 2)), t = Math.round(p.Y(top));
    g.drawImage(art(`crest-${ch.id}-${open ? 1 : 0}`, crest), l, t, Math.round(crest.w * cs * s), Math.round(crest.h * cs * s));
    p.text(`CHAPTER ${ch.numeral}`, cx, y + h + 11.5, 5.6, "#f2dc8a", 1.4, 1);
  } };
}

// ---- the walked road, gilded over the painted one ----
// every leg out of a won level; a boat's leg is a line of gold dots. Drawn on the LAND's canvas (it stands still), so it is
// stroked only when the camera moves. `late`: the leg that runs out to the next stop after a win.
const LEGS = ROADS.map((r) => {
  const p = typeof Path2D === "undefined" ? null : new Path2D(); let len = 0;
  r.pts.forEach(([x, y], i) => { if (i) { p?.lineTo(x, y); len += Math.hypot(x - r.pts[i - 1][0], y - r.pts[i - 1][1]); } else p?.moveTo(x, y); });
  const xs = r.pts.map((q) => q[0]), ys = r.pts.map((q) => q[1]);
  return { ...r, p, len, x0: Math.min(...xs) - 2, x1: Math.max(...xs) + 2, y0: Math.min(...ys) - 2, y1: Math.max(...ys) + 2 };
});
export function drawRoads(g, { z, ox, oy, cw, ch }, { progress, hidden, late, lateAt, still }, now) {
  g.save(); g.setTransform(z, 0, 0, z, ox, oy); g.lineCap = "round"; g.lineJoin = "round";
  for (const r of LEGS) {
    if (!progress.cleared[r.from] || r.to === hidden || r.x1 * z + ox < 0 || r.x0 * z + ox > cw || r.y1 * z + oy < 0 || r.y0 * z + oy > ch) continue;
    const t = r.to === late && !still ? Math.min(1, Math.max(0, (now - lateAt) / 600)) : 1;
    if (r.boat) { g.globalAlpha = easeOut(t); g.setLineDash([0.1, 4.4]); }
    else if (t < 1) { g.setLineDash([r.len, r.len * 2]); g.lineDashOffset = r.len * (1 - easeInOut(t)); if (t <= 0) continue; }
    else g.setLineDash([]);
    for (const [c, w] of r.boat ? [["#5a4420", 2.8], ["#f0d27a", 1.7]] : [["#6e4a18", 2.5], ["#e8c65a", 1.3]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(r.p); }
    g.globalAlpha = 1; g.lineDashOffset = 0;
  }
  g.restore();
}

// ---- the layer ----
// state: { progress, rating(id), sel (level id), far, farK, front (the next fight, or null), hidden (the next stop while the
// country just won is still soaking in), late (that stop), lateAt (when it was let in), won (the level just won), wonAt, still
// (reduced motion) }. Give a NEW object whenever any of it changes.
export function makeMarks(canvas) {
  const g = canvas.getContext("2d"), TAGS = new Map();
  let S = null, L = null, epoch = -1, C = null, moved = 0, zWas = 0, last = 0;
  // what the state puts where, worked out once
  const lay = () => {
    const { progress, sel, far, farK, front, hidden, won, late } = S, seen = PLACED.filter((lv) => lv.id !== hidden && inSight(lv, progress));
    const marks = [...seen].sort((a, b) => a.pos[1] - b.pos[1]).map((lv, i) => {
      const held = !!progress.cleared[lv.id], open = isUnlocked(lv.id, progress);
      // (a lieutenant's level wears the boss skull too, for now: art/briefs/mini-bosses.md asks for a marker of its own)
      const boss = lv.index === lv.chapter.levels.length - 1 || !!lv.window?.lieut;
      const p = held ? flagPixels(FLAG_STYLE, 0) : shieldPixels(SHIELD_STYLE, boss ? (open ? "boss" : "bossShut") : open ? "open" : "shut"), sc = p.sc / farK;   // (bigger from far out)
      return { at: lv.pos, x: lv.pos[0] - p.ax / sc, y: lv.pos[1] - p.ay / sc, w: p.w / sc, h: p.h / sc, kind: held ? null : boss ? (open ? "boss" : "bossShut") : open ? "open" : "shut",
        phase: ((i * 0.37) % 1) * FLAG_FRAMES * FLAG_MS, pop: lv.id === won ? [S.wonAt, 200] : lv.id === late ? [S.lateAt, 420] : null };
    });
    const tag = (key, make) => ({ key, ...make() }), hollow = PLACED.filter((l) => l.chapter.id === "hollow");
    L = {
      marks,
      titles: CHAPTERS.map((ch) => { const open = isUnlocked(ch.levels[0].id, progress), big = farK > 1 ? 2 : 1; return tag(`ch|${ch.id}|${open}`, () => title(ch, open, big)); }),
      stars: far ? [] : PLACED.filter((lv) => progress.cleared[lv.id]).map((lv) => ({ x: lv.pos[0] - ((MAX_STARS - 1) * STAR_STEP) / 2 - STAR_W / 2, y: lv.pos[1] + 0.5, n: S.rating(lv.id) })),
      names: far ? [] : seen.map((lv) => { const open = isUnlocked(lv.id, progress), on = lv.id === sel; return { ...tag(`${lv.id}|${open}|${on}`, () => nameTag(lv, open, on)), at: lv.pos, pop: lv.id === late ? [S.lateAt, 550] : null }; }),
      // a wisp shows once the fen's stop nearest it is won (none float over undiscovered land)
      wisps: WISPS.map(([x, y, d], i) => ({ x, y, d, i })).filter(({ x, y }) => progress.cleared[hollow.reduce((a, l) => (Math.hypot(l.pos[0] - x, l.pos[1] - y) < Math.hypot(a.pos[0] - x, a.pos[1] - y) ? l : a)).id]),
      front: front?.pos && front.id !== hidden ? front : null,
      sel: PLACED.find((lv) => lv.id === sel && lv.id !== hidden) || null,
    };
    L.chevron = !!L.front && !far && labelBox(L.front).y > L.front.pos[1] - 25;
    if (epoch !== typeEpoch()) { for (const b of TAGS.values()) release(b.cv); TAGS.clear(); epoch = typeEpoch(); }   // (new faces: every ribbon is lettered afresh)
  };
  const paint = (now) => {
    const { z, ox, oy, cw, ch } = C, t = now / 1000, settled = now - moved > SETTLE;
    let busy = false, soon = false, spent = 0;   // busy: something in view moves; soon: a ribbon wants baking afresh; spent: ms this frame has gone on baking
    const X = (x) => ox + x * z, Y = (y) => oy + y * z;
    const inView = (o, m = 0) => X(o.x + o.w + m) > 0 && X(o.x - m) < cw && Y(o.y + o.h + m) > 0 && Y(o.y - m) < ch;
    const put = (im, o, sx) => {   // on whole px, so a still picture never shimmers
      const l = Math.round(X(o.x)), tp = Math.round(Y(o.y)), w = Math.round(o.w * z), h = Math.round(o.h * z);
      g.imageSmoothingEnabled = sx; g.drawImage(im, l, tp, w, h);
    };
    const popped = (pop, at, f) => {   // f, springing up out of `at` if it was only just let in
      const p = pop && !S.still ? popAt(now - pop[0] - pop[1]) : null;
      if (!p) return f();
      busy = true;
      if (p[1] <= 0) return;
      g.save(); g.globalAlpha = p[1]; g.translate(X(at[0]), Y(at[1])); g.scale(p[0], p[0]); g.translate(-X(at[0]), -Y(at[1])); f(); g.restore();
    };
    const tagged = (o) => {
      let b = TAGS.get(o.key);
      const s = z * (o.big || 1);
      if (b && Math.abs(b.s - s) > 1e-4) { if ((settled || b.s < s * 0.6 || b.s > s * 2) && spent < 6) { release(b.cv); b = null; } else soon = true; }   // (6 ms of baking a frame: the rest, stretched meanwhile, on the next)
      if (!b) {
        const t0 = performance.now(), cv = document.createElement("canvas"), k = o.big || 1; cv.width = Math.max(1, Math.round((o.w / k) * s)); cv.height = Math.max(1, Math.round((o.h / k) * s));
        const c = cv.getContext("2d"); o.draw(pen(c, s, o.x0 ?? o.x, o.y0 ?? o.y), c, s);
        TAGS.set(o.key, b = { cv, s }); spent += performance.now() - t0;
      }
      b.at = now;
      put(b.cv, o, Math.abs(b.s - s) > 1e-4);
    };
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, cw, ch); g.imageSmoothingQuality = "high";
    for (const o of L.titles) if (inView(o)) tagged(o);
    // will-o'-wisps drifting over the fen
    for (const { x, y, d, i } of L.wisps) {
      if (!inView({ x: x - 4, y: y - 4, w: 8, h: 8 })) continue;
      busy = true;
      const k = wave3(Math.max(0, t - d) / (3 + (i % 3)), 0, 1), f = Math.max(0, t - d) / 2.4, wx = x + (i % 2 ? 2 : -2) * k, wy = y - 2.5 * k;
      const dot = (r, col, a) => { const l = Math.round(X(wx - r)), tp = Math.round(Y(wy - r)); g.globalAlpha = a; g.fillStyle = col; g.fillRect(l, tp, Math.round(X(wx + r)) - l, Math.round(Y(wy + r)) - tp); };
      dot(1.4, "#9ae8b0", wave3(f, 0.1, 0.45)); dot(0.6, "#e8fff0", wave3(f, 0.3, 1));
    }
    g.globalAlpha = 1;
    // the front line: rings spreading out from the next fight, drawn UNDER the markers so they pass behind the shield (owner, 2026-11-26)
    const fr = L.front;
    if (fr && inView({ x: fr.pos[0] - 14, y: fr.pos[1] - 8, w: 28, h: 16 })) {
      busy = true;
      g.strokeStyle = GOLDL; g.lineWidth = 1.2 * z;
      for (const d of [0, 0.8]) { const u = ((t + d) / 1.6) % 1; g.globalAlpha = 1 - u; g.beginPath(); g.ellipse(X(fr.pos[0]), Y(fr.pos[1]), (5 + 8 * u) * z, (2.5 + 4 * u) * z, 0, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = 1;
    }
    // a flag on every won stop, each at its own point in the ripple; a shield on one still to fight
    for (const m of L.marks) {
      if (!inView(m)) continue;
      const im = m.kind ? shieldArt(m.kind) : flagArt(Math.floor((now + m.phase) / FLAG_MS) % FLAG_FRAMES);
      if (!m.kind) busy = true;
      popped(m.pop, m.at, () => put(im, m, m.w * z < im.width));
    }
    // a gold chevron bobbing over the next fight
    if (L.chevron && inView({ x: fr.pos[0] - 5, y: fr.pos[1] - 32, w: 10, h: 10 })) {
      busy = true;
      const x = fr.pos[0], y = fr.pos[1] - 28 + wave3(t / 0.9, 0, -2.2);
      g.beginPath(); g.moveTo(X(x - 3.6), Y(y)); g.lineTo(X(x + 3.6), Y(y)); g.lineTo(X(x), Y(y + 4.2)); g.closePath();
      g.fillStyle = GOLDL; g.fill(); g.strokeStyle = LINE; g.lineWidth = 0.8 * z; g.lineJoin = "round"; g.stroke();
    }
    // the chosen stop: gold corner brackets
    if (L.sel) {
      const [x, y] = L.sel.pos, f = S.farK, l = X(x - 11 * f), r = X(x + 11 * f), tp = Y(y - 23 * f), b = Y(y + 6 * f), k = 3.6 * f * z;
      g.beginPath();
      for (const [cx, cy, sx, sy] of [[l, tp, 1, 1], [r, tp, -1, 1], [r, b, -1, -1], [l, b, 1, -1]]) { g.moveTo(cx, cy + k * sy); g.lineTo(cx, cy); g.lineTo(cx + k * sx, cy); }
      g.lineCap = "square"; g.lineJoin = "miter"; g.miterLimit = 4;
      g.strokeStyle = LINE; g.lineWidth = 2.6 * f * z; g.stroke(); g.strokeStyle = GOLDL; g.lineWidth = 1.2 * f * z; g.stroke();
    }
    // the stars won at every level held, and the names (both too small to read from far out)
    for (const o of L.stars) {
      if (!inView({ x: o.x, y: o.y, w: STAR_STEP * MAX_STARS + 1, h: STAR_W })) continue;
      for (let i = 0; i < MAX_STARS; i++) put(starArt(i < o.n), { x: o.x + i * STAR_STEP, y: o.y, w: STAR_W, h: STAR_W }, STAR_W * z < STAR_N);
    }
    for (const o of L.names) if (inView(o)) popped(o.pop, o.at, () => tagged(o));
    // the ribbons long out of sight give their pictures back
    if (TAGS.size > 48) for (const [k, b] of [...TAGS].sort((p, q) => p[1].at - q[1].at).slice(0, TAGS.size - 40)) { if (b.at !== now) { release(b.cv); TAGS.delete(k); } }
    last = now; L.busy = busy; L.soon = soon;
  };
  return {
    set(state) { S = state; L = null; },
    // the camera moved (or anything else changed): paint now
    draw(v, cam, now = performance.now()) {
      if (!S) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1), cw = Math.round(v.w * dpr), ch = Math.round(v.h * dpr);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      const z = cam.z * dpr;
      if (Math.abs(z - zWas) > 1e-6) { if (zWas) moved = now; zWas = z; }
      C = { z, ox: Math.round(cw / 2 - cam.x * z), oy: Math.round(ch / 2 - cam.y * z), cw, ch };   // (the land's own corner: worldMap.js)
      if (!L || epoch !== typeEpoch()) lay();
      paint(now);
    },
    // called every frame the browser gives: paints only when something in view has moved on
    tick(now) {
      if (!C || !L || now - last < 1000 / TICK - 3) return;
      if (epoch !== typeEpoch()) { lay(); paint(now); }
      else if (L.busy || (L.soon && now - moved > SETTLE)) paint(now);
    },
    stop() { for (const b of TAGS.values()) release(b.cv); TAGS.clear(); release(canvas); C = null; },
  };
}
