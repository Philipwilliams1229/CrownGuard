// ============ PURSE AND WALL CHIPS ============
// The two numbers a player watches all battle. Each one answers a change:
// gold bumps bright when it comes in and flushes red when it's spent, with
// the sum floating off the chip; the castle shakes and reddens when a foe
// gets through. Changes that land close together are added up, so a swarm
// of kills reads as one "+36", not a flicker of "+3"s.

// They are the busiest pixels of the HUD (every kill pays), so an answer is
// played straight on the elements: no second React pass for it, and no new
// element each time to make its animation start over.

import { memo, useRef, useLayoutEffect } from "react";
import { CoinIcon, HeartIcon } from "./icons.jsx";

// Start an animation class on an element that may still be playing it. Taking
// the class off and putting it back would need the page laid out in between;
// the same animation under a second name (hud.css, `cg-b`) starts by itself.
const play = (el, cls) => { el.className = el.className.endsWith(" cg-b") ? cls : `${cls} cg-b`; };

// Watch a number: `show(dir, sum, fresh)` as it moves (which way, the running
// sum of the burst, whether this move began the burst), `show(0)` once it has
// held still a while.
function useMoves(value, show, windowMs = 650) {
  const m = useRef(null);
  if (!m.current) m.current = { was: value, at: 0, sum: 0 };
  useLayoutEffect(() => {
    const b = m.current, d = value - b.was;
    b.was = value;
    if (!d) { show(0); return undefined; }   // (the endless purse, "∞", never moves either)
    const now = performance.now(), fresh = !(now - b.at < windowMs && Math.sign(b.sum) === Math.sign(d));
    b.sum = fresh ? d : b.sum + d;
    b.at = now;
    show(Math.sign(d), b.sum, fresh);
    const t = setTimeout(() => show(0), 900);
    return () => clearTimeout(t);
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
}

// the sum that floats off the chip: always there, shown only in a burst
const HIDDEN = { display: "none" };
const float = (el, sum, col, fresh) => {
  if (!sum) { el.style.display = "none"; return; }
  el.textContent = sum > 0 ? `+${sum}` : sum;
  el.style.color = col;
  el.style.display = "";
  if (fresh) play(el, "cg-float");
};

export const GoldChip = memo(function GoldChip({ gold }) {
  const num = useRef(null), sum = useRef(null);
  useMoves(gold, (dir, n, fresh) => {
    if (dir) play(num.current, dir > 0 ? "cg-num cg-up" : "cg-num cg-down");
    else num.current.className = "cg-num";
    float(sum.current, dir && n, n > 0 ? "var(--gold-lt)" : "#ff8a78", fresh);
  });
  return (
    <div className="cg-panel cg-chip" aria-label={`${gold} gold`}>
      <CoinIcon size={20} />
      <span ref={num} className="cg-num" style={{ color: "var(--gold-lt)", minWidth: 34 }}>{gold}</span>
      <span ref={sum} className="cg-float" style={HIDDEN} />
    </div>
  );
});

export const LivesChip = memo(function LivesChip({ lives, max, base }) {
  const chip = useRef(null), num = useRef(null), sum = useRef(null);
  useMoves(lives, (dir, n) => {
    // every hit shakes the whole chip afresh, its sum with it; lives given back only bump the number
    if (dir < 0) play(chip.current, "cg-panel cg-chip cg-hurt"); else chip.current.className = "cg-panel cg-chip";
    num.current.className = dir > 0 ? "cg-num cg-up" : "cg-num";
    float(sum.current, dir < 0 && n, "#ff8a78", true);
  });
  const color = lives > base ? "var(--gold-lt)" : lives <= 5 ? "#ff7a6a" : lives <= 10 ? "#f0c060" : "var(--cream)";
  return (
    <div ref={chip} className="cg-panel cg-chip" aria-label={`castle ${lives} of ${max}`}>
      <HeartIcon size={18} />
      <span ref={num} className="cg-num" style={{ color }}>{lives}</span>
      <span className="cg-display" style={{ fontSize: 13, color: "var(--muted)", marginLeft: -3 }}>/{max}</span>
      <span ref={sum} className="cg-float" style={HIDDEN} />
    </div>
  );
});
