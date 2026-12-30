// ============ THE HUD'S LIVE NUMBERS ============
// The purse, the castle's life, the heroes' bars, the recharges, the countdown to the horn and a hall's record move many
// times a second in a fight. The game component draws the whole HUD, so it is not asked to draw it again for them: its
// loop writes each number here every frame, and only the small piece that shows it draws itself.
//
//   const purse = live(0);                                  a number and whoever watches it
//   purse.set(120);                                         (the same value again wakes no one)
//   <Live of={purse}>{(n) => <GoldChip gold={n} />}</Live>  a piece that follows it
//
// A piece reads its number as it draws, so one drawn for some other reason is never behind; and it goes through React's
// ordinary queue, so a frame that also changes the rest of the HUD (setUi) puts both on the screen together.

import { useLayoutEffect, useReducer, useRef } from "react";

export const live = (v) => {
  const watchers = new Set();
  return {
    get v() { return v; },
    set(n) { if (Object.is(n, v)) return; v = n; for (const f of watchers) f(); },
    watch(f) { watchers.add(f); return () => { watchers.delete(f); }; },
  };
};

// `says` (optional): what the piece would show, as one string. The piece is then drawn again only when that has changed
// (for a piece that looks at something moving by itself, on `hud.beat`).
export const useLive = (of, says) => {
  const [, look] = useReducer((n) => n + 1, 0), drawn = useRef();
  drawn.current = says && { says, said: says() };
  useLayoutEffect(() => of.watch(() => { const d = drawn.current; if (!d || d.says() !== d.said) look(); }), [of]);
  return of.v;
};

export const Live = ({ of, children }) => children(useLive(of));

// What the battle's loop keeps here (CrownguardGame.jsx: `showLive` and the loop). There is one battle, so one of each.
export const hud = {
  gold: live(0),                                     // the purse, whole gold
  lives: live(0),                                    // the castle's life
  rail: live({ key: "", heroes: [], militiaSec: 0, masonSec: 0 }),   // the hero rail: every hero on the field, the crews' recharges
  count: live(null),                                 // seconds left on the countdown to the horn, or null
  hall: live({ key: "", dps: 0 }),                   // moves with what the selected hall's banner shows: its record and its numbers
  step: live(""),                                    // moves with what its next upgrade shows: its numbers and its kind's experience
  beat: live(0),                                     // four a second while the battle runs, to look at what drifts by itself (the weather)
};
