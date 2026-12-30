// ============ THE SLOWS THAT RUN ON A CLOCK ============
// Every timed slow is laid here: barbs, spike strips, harpoons, logs, an Earthshaker's stone, the Sunforge's beam, the War
// Horn, Osric's ground. (The auras are laid afresh each tick, `auraSlow`; Ysolde's ice keeps its own `chill` fields.)
// `e.slowPct` holds until `e.slowUntil`; whoever moves, leads or draws a foe reads those two and nothing else.
// Each slow lasts its OWN time. The stronger of two rules while it runs, and the weaker, if it outlasts it, waits in
// `slow2` and takes over for what it has left (settleSlow, asked once a tick by moveFoes). Before 2026-12-26 a foe kept the
// strongest slow it had ever had: a Gravity Well's 95% came back with every later 30% strip.
export const settleSlow = (e, tms) => {
  if (e.slowUntil > tms || !(e.slow2Until > tms)) return;
  e.slowPct = e.slow2Pct; e.slowUntil = e.slow2Until; e.slow2Until = 0;
};
const waits = (e, pct, until, tms) => {
  if (!(e.slow2Until > tms) || pct > e.slow2Pct) { e.slow2Pct = pct; e.slow2Until = until; }
  else if (pct === e.slow2Pct) e.slow2Until = Math.max(e.slow2Until, until);
};
export const slowFoe = (e, pct, until, tms) => {
  settleSlow(e, tms);
  if (e.slowUntil > tms) {
    if (pct < e.slowPct) { if (until > e.slowUntil) waits(e, pct, until, tms); return; }
    if (pct === e.slowPct) { e.slowUntil = Math.max(e.slowUntil, until); return; }
    if (e.slowUntil > until) waits(e, e.slowPct, e.slowUntil, tms);
  }
  e.slowPct = pct; e.slowUntil = until;
};
