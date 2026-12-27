// ============ THE AIM RIBBON ============
// What the next tap will do, on a parchment ribbon across the top of the board, with a ✕ to think better of it. It lies over
// ground a hall could stand on, so it keeps out of the way (owner, 2026-12-27: "Slide out of the way"): when the finger, or
// the hall in hand, comes near the top it goes to the screen's foot, between the wave button and the hero rail, and comes
// back once the top is clear. With a finger at the foot and the hall at the top it steps aside until one of them moves.
//
//   <AimRibbon s={scale} top={..} foot={..} middle={..} maxWidth={..} left={..} things={() => [box, ...]} mouse={() => bool} label cancel>words</AimRibbon>
//
// It lies in the play cell; every length is css px of it. `things`: what it must not cover, [x0, y0, x1, y1] each. They are looked
// at every frame, but React hears only of a change of side.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CloseIcon } from "./hud/icons.jsx";

const NEAR = 10, CLEAR = 40;   // how near a thing may come before it moves, and how far off it must be before it comes back
const GAP = 8;
// A finger is there the moment it is down. A mouse is only on its way to the ✕ as often as not: it moves for one that stays,
// and gives it time to follow (ms: to get out of the way, to come back)
const WAIT = { finger: [0, 220], mouse: [350, 1100] };

// where it should be: `at` = where it is now, `T`, `F` = the boxes of the two places, each run on to its edge of the screen
const taken = (things, P, g) => things.some((b) => b[0] < P[2] + g && b[2] > P[0] - g && b[1] < P[3] + g && b[3] > P[1] - g);
export const sideFor = (at, things, T, F) => (!taken(things, T, at === "top" ? NEAR : CLEAR) ? "top" : taken(things, F, at === "foot" ? NEAR : CLEAR) ? "away" : "foot");

export default function AimRibbon({ s, top, foot, middle, maxWidth, left, things, mouse, label, cancel, children }) {
  const [side, setSide] = useState("top");
  const [room, setRoom] = useState(null);   // at the foot: { x0, x1, up }, between the wave button and the hero rail
  const box = useRef(null), rib = useRef(null), held = useRef(false);
  const f = { x0: room?.x0 ?? left, x1: room?.x1 ?? left + 100, bottom: foot + (room?.up || 0) };   // the place at the foot
  const now = useRef(null);
  now.current = { things, mouse, s, top, middle, f };

  // the room at the foot: what stands there grows and shrinks (the wave's makeup, a hero's menu), so it is measured
  useLayoutEffect(() => {
    const cell = box.current.offsetParent.getBoundingClientRect(), of = (q) => document.querySelector(q)?.getBoundingClientRect();
    const horn = of("[data-foot-left]"), rail = of("[data-hero-rail]"), fan = of("[data-hero-fan]");
    const x1 = Math.min(rail ? rail.left : cell.right, fan ? fan.left : Infinity) - cell.left - GAP;
    let x0 = (horn ? horn.right - cell.left : left) + GAP, up = 0;
    if (x1 - x0 < 250 * s) { x0 = left; up = horn ? cell.bottom - horn.top + GAP - foot : 0; }   // too tight between them: over the wave button
    if (!room || Math.abs(room.x0 - x0) + Math.abs(room.x1 - x1) + Math.abs(room.up - up) > 1) setRoom({ x0, x1, up });
  });

  useEffect(() => {
    let raf, at = "top", since = 0, next = "top", high = 0, wide = 0;
    const step = (t) => {
      raf = requestAnimationFrame(step);
      const cell = box.current?.offsetParent, r = rib.current, { things, mouse, s, top, middle, f } = now.current;
      if (!cell || !r) return;
      high = r.offsetHeight * s; wide = at === "top" ? r.offsetWidth * s : Math.max(wide, r.offsetWidth * s);   // (it may be narrower at the foot)
      const want = held.current ? at : sideFor(at, things(), [middle - wide / 2, -999, middle + wide / 2, top + high], [f.x0, cell.clientHeight - f.bottom - high, f.x1, 9999]);
      if (want !== next) { next = want; since = t; }
      if (next !== at && t - since >= WAIT[mouse() ? "mouse" : "finger"][next === "top" ? 1 : 0]) { at = next; setSide(at); }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const down = side === "foot";
  return (
    <div ref={box} data-aim-ribbon={side} style={{
      position: "absolute", zIndex: 22, pointerEvents: "none", width: "max-content", left: down ? (f.x0 + f.x1) / 2 : middle, maxWidth: Math.min(maxWidth, down ? f.x1 - f.x0 : Infinity) / s,
      ...(down ? { bottom: f.bottom } : { top }), visibility: side === "away" ? "hidden" : undefined,
      transform: `translateX(-50%) scale(${s})`, transformOrigin: down ? "50% 100%" : "50% 0",
    }}>
      <div key={side} ref={rib} className={`cg-ribbon ${down ? "cg-in-foot" : "cg-in-top"}`} style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 4px 4px 12px" }}>
        <span>{children}</span>
        <button className="cg-btn cg-btn--slate cg-x" aria-label={label} onClick={cancel} style={{ pointerEvents: "auto" }}
          onPointerEnter={() => { held.current = true; }} onPointerLeave={() => { held.current = false; }}><CloseIcon size={11} /></button>
      </div>
    </div>
  );
}
