// ============ THE LESSON CARD ============
// Sir Aldric's card and the glow round what he means. What he says and when is data/lessons.js; this file only looks,
// ten times a second, for the lesson of the moment, finds the things it names (data-teach="...") wherever they stand on
// the screen just now, and lays the card where it covers neither them nor the words across the top of the board. So the
// HUD may be rearranged freely: nothing here knows where anything is.
//
//   look()     what data/lessons.js wants to know (its `c`), or null while the lessons must keep quiet
//   toScreen   a spot on the board, in css px of the page: [x, y, css px a board unit]
//   onLesson   told { block, hush } as the lesson changes (the horn is held back while `block`, the top ribbon quiet while `hush`)
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { lessonNow, endLesson, skipLessons, teaching } from "../data/lessons.js";
import { HEROES } from "../data/bands.js";
import { useViewport } from "./fit.jsx";
import EnemyIcon from "./EnemyIcon.jsx";

const LOOK_MS = 100, STARS_MS = 1700, WIDTH = 292, GAP = 14;
const boxOf = (el) => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; };
const named = (n) => [...document.querySelectorAll(`[data-teach="${n}"]`)];
// a thing in a list that scrolls is brought into view once
const shown = (el, seen) => {
  const list = el.closest(".cg-scroll"); if (!list || seen.has(el)) return; seen.add(el);
  const a = el.getBoundingClientRect(), b = list.getBoundingClientRect();
  if (a.top < b.top || a.bottom > b.bottom) el.scrollIntoView({ block: "nearest" });
};
const over = (a, b, m = 0) => Math.max(0, Math.min(a.x + a.w, b.x + b.w + m) - Math.max(a.x, b.x - m)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h + m) - Math.max(a.y, b.y - m));

export default function Lessons({ look, toScreen, onLesson }) {
  const vp = useViewport(), s = vp.scale;
  const [now, setNow] = useState(null);         // { id, say, ok, marks: [{ x, y, w, h, spot }] }
  const [size, setSize] = useState({ w: WIDTH, h: 110 });
  const [sure, setSure] = useState(false);      // "Skip lessons" tapped once
  const card = useRef(null), put = useRef(null), seen = useRef(new WeakSet());
  const api = useRef(null); api.current = { look, toScreen, onLesson };

  useEffect(() => {
    let key = "", block = false, hush = false, wonAt = 0;
    const tick = () => {
      const { look, toScreen, onLesson } = api.current, c = look();
      // (on the victory card he lets the stars land first)
      wonAt = c?.won ? wonAt || performance.now() : 0;
      const l = !c || (wonAt && performance.now() - wonAt < STARS_MS) ? null : lessonNow(c);
      if (c?.g) {
        // the battle stands still for a card in the middle of a wave (the main loop reads this; it runs out by itself)
        c.g.teachHold = l?.hold ? performance.now() + 400 : 0;
        c.g.teachSpot = l?.at.find((a) => a.snap) || null;   // (a hall let go near its light lands on it)
        // and while the intro is taught no wave comes by itself
        if (c.screen === "game" && c.g.phase === "build" && c.g.buildUntil != null && teaching(c)) c.g.buildUntil = null;
      }
      if (block !== !!l?.block || hush !== !!l?.hush) { block = !!l?.block; hush = !!l?.hush; onLesson({ block, hush }); }
      const marks = !l ? [] : l.at.flatMap((a) => {
        if (typeof a === "string") { const els = named(a); els.forEach((e) => shown(e, seen.current)); return els.map(boxOf).filter(Boolean); }
        const p = toScreen?.(a.x, a.y); if (!p) return [];
        const rx = (a.big ? 40 : 25) * p[2], ry = rx * 0.72;
        return [{ x: p[0] - rx, y: p[1] - ry, w: 2 * rx, h: 2 * ry, spot: true }];
      }).map((m) => ({ ...m, x: Math.round(m.x), y: Math.round(m.y), w: Math.round(m.w), h: Math.round(m.h) }));
      const next = l && { id: l.id, say: l.say, ok: l.ok, drag: !!c.drag, marks }, k = JSON.stringify(next);
      if (k !== key) { key = k; setNow(next || null); }
    };
    tick();
    const t = setInterval(tick, LOOK_MS);
    return () => { clearInterval(t); if (block || hush) api.current.onLesson({ block: false, hush: false }); };
  }, []);
  useEffect(() => { setSure(false); }, [now?.id]);
  useLayoutEffect(() => {
    const r = card.current; if (!r) return;
    if (r.offsetWidth !== size.w || r.offsetHeight !== size.h) setSize({ w: r.offsetWidth, h: r.offsetHeight });
  });

  if (!now) { put.current = null; return null; }
  // ---- where the card lies: beside what it speaks of, clear of all of it; it stays put while it can ----
  const W = vp.w, H = vp.h, safe = vp.safe || { left: 0, right: 0, top: 0, bottom: 0 }, w = size.w * s, h = size.h * s;
  const keep = [...now.marks, ...named("ribbon").map(boxOf).filter(Boolean)];
  const lo = { x: safe.left + 8, y: safe.top + 8 }, hi = { x: W - safe.right - 8 - w, y: H - safe.bottom - 8 - h };
  const fit = (x, y) => ({ x: Math.max(lo.x, Math.min(hi.x, x)), y: Math.max(lo.y, Math.min(hi.y, y)), w, h });
  const cost = (b) => keep.reduce((n, k) => n + over(b, k, 8), 0), hides = [...named("horn"), ...document.querySelectorAll('[data-teach^="tab-"]')].map(boxOf).filter(Boolean);   // (better not over the horn, or the War Room's other pages)
  const at = `${now.id}|${w}|${h}|${W}|${H}`;
  if (!put.current || put.current.at !== at || cost(put.current.box) > 0) {
    const m = now.marks[now.marks.length - 1], mx = m ? m.x + m.w / 2 : W * 0.4, my = m ? m.y + m.h / 2 : H * 0.5;
    const tries = m
      ? [fit(m.x - GAP - w, my - h / 2), fit(m.x + m.w + GAP, my - h / 2), fit(mx - w / 2, m.y - GAP - 22 - h), fit(mx - w / 2, m.y + m.h + GAP)]
      : [fit(W * 0.42 - w / 2, H - h)];
    for (const x of [lo.x, W * 0.38 - w / 2, hi.x]) for (const y of [lo.y + 60 * s, H * 0.45 - h / 2, hi.y]) tries.push(fit(x, y));
    let best = tries[0], bc = Infinity;
    tries.forEach((b, i) => { const n = cost(b) + hides.reduce((q, k) => q + (over(b, k) ? 9 : 0), 0) + (i < 4 ? i : 10 + Math.hypot(b.x + w / 2 - mx, b.y + h / 2 - my) / 50); if (n < bc) { bc = n; best = b; } });
    put.current = { at, box: best };
  }
  const { x, y } = put.current.box, face = HEROES.aldric.rig;
  return createPortal(
    <div className="cg-hud" style={{ position: "fixed", inset: 0, zIndex: 130, pointerEvents: "none", overflow: "hidden" }}>
      {now.marks.map((m, i) => (
        <div key={i} aria-hidden style={{ position: "absolute", left: m.x - (m.spot ? 0 : 5), top: m.y - (m.spot ? 0 : 5), width: m.w + (m.spot ? 0 : 10), height: m.h + (m.spot ? 0 : 10) }}>
          <span className={`cg-teach${m.spot ? " is-spot" : ""}`} />
          <svg className="cg-teach-arrow" width={22 * s} height={16 * s} viewBox="0 0 11 8" shapeRendering="crispEdges"
            style={{ position: "absolute", left: "50%", marginLeft: -11 * s, ...(m.y > 26 * s ? { top: -20 * s } : { bottom: -20 * s, rotate: "180deg" }) }}>
            <path d="M0 0h11v2h-1v1h-1v1h-1v1h-1v1h-1v2h-1v-2h-1v-1h-1v-1h-1v-1h-1v-1h-1z" fill="#241a26" /><path d="M2 1h7v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1z" fill="#f0d27a" />
          </svg>
        </div>
      ))}
      {/* (out of the way while a hall is being dragged out: only the light on the ground stays) */}
      <div key={now.id} ref={card} role="status" aria-live="polite" data-lesson={now.id} className="cg-parch cg-pop"
        style={{ position: "absolute", left: x, top: y, width: WIDTH, boxSizing: "border-box", transform: `scale(${s})`, transformOrigin: "0 0", animation: "none", visibility: now.drag ? "hidden" : "visible", pointerEvents: now.drag ? "none" : "auto", padding: 8, display: "flex", gap: 9, boxShadow: "inset 2px 2px 0 var(--parch-lt), inset -2px -2px 0 var(--parch-dk), 0 4px 0 rgba(20,12,22,0.45)" }}>
        <span className="cg-well" style={{ width: 54, height: 62, flexShrink: 0, overflow: "hidden", display: "flex", justifyContent: "center", background: "#3a4a6a" }}>
          <span style={{ marginTop: 4 }}><EnemyIcon type={face} box={104} /></span>
        </span>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="cg-display" style={{ fontSize: 10, letterSpacing: 1, color: "#8a5a2a", fontWeight: 700 }}>SIR ALDRIC</span>
          <span style={{ fontSize: 13, lineHeight: 1.35, color: "var(--parch-ink)" }}>{now.say}</span>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 2, minHeight: now.ok ? 40 : 26 }}>
            <button type="button" onClick={() => { if (sure) skipLessons(); else setSure(true); }}
              style={{ background: "none", border: 0, padding: "8px 8px 8px 0", margin: 0, font: "inherit", fontSize: 10.5, color: sure ? "#a8363c" : "#7a6446", textDecoration: "underline", cursor: "pointer" }}>
              {sure ? "Tap again to skip them all" : "Skip lessons"}
            </button>
            {now.ok && <button type="button" className="cg-btn cg-btn--gold" style={{ minHeight: 38, padding: "0 14px", fontSize: 12 }} onClick={() => { endLesson(now.id); setNow(null); }}>{now.ok}</button>}
          </div>
        </div>
      </div>
    </div>, document.body);
}
