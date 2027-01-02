// ============ THE SLOWS THAT RUN ON A CLOCK ============
// Every timed slow is laid here: barbs, spike strips, harpoons, logs, an Earthshaker's stone, the Sunforge's beam, the War
// Horn, Osric's ground. (The auras are laid afresh each tick, `auraSlow`; Ysolde's Frost Aura, `auraChill`, too; the Warden's ice on a
// boss, which only slows, keeps its own `chill` fields.)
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

// How fast a foe's arms are: every clock that brings his next blow, shot or claw runs at this pace. No slow touches it but
// Ysolde's Frost Aura (`auraNumb`, laid beside her `auraChill`; owner, 2027-01-02: "50 percent slow on the attacks too").
// Spells, horns, mending and a boss's special moves keep their own time; behind a blue shield nobody feels it.
export const armPace = (e) => (e.guard > 0 ? 1 : 1 - (e.auraNumb || 0));

// ============ THE WARDEN MAGE'S FREEZE ============ (owner, 2026-12-30)
// Her ring of ice stops whoever it takes (a stun that looks like ice: `frozenUntil`). A blue shield keeps it out, as it does
// Ysolde's cold. A Rime foe is held a third as long (until then the clans shrugged it off whole). A boss, or a foe nothing can
// stun, is never held: it is slowed BOSS_CHILL for as long instead (`chill`, which slows even the slow-proof).
// Nor does her ice touch what is in the air (owner, 2026-12-30: "frozen flyers makes no sense"): no freeze, no blow, no slow, and a sky
// full of bats never sets a ring off; only the Rimecaller line's cold between rings slows them. A flier in the Masons' net is still one.
// Nobody is frozen for ever: thawed, a foe is safe from OTHER Wardens for THAW_MS, and from the same one for a second.
const RIME_SHARE = 1 / 3, BOSS_CHILL = 0.4, THAW_MS = 2500, OWN_THAW_MS = 1000;
export const aloft = (e) => !!(e.flying || e.net);
export const canFreeze = (e, tms, by) => !e.dead && !e.neutral && !(e.guard > 0) && !aloft(e)
  && !(e.thawUntil - (e.thawBy === by ? THAW_MS - OWN_THAW_MS : 0) > tms);
// (answers how long he is held, 0 = only slowed)
export const freezeFoe = (e, ms, tms, by) => {
  const dur = e.frostProof ? ms * RIME_SHARE : ms;
  e.thawUntil = tms + dur + THAW_MS; e.thawBy = by;
  if (e.boss || e.immStun) {
    e.chillPct = Math.max(e.chillUntil > tms ? e.chillPct || 0 : 0, BOSS_CHILL);
    e.chillUntil = Math.max(e.chillUntil || 0, tms + dur);
    return 0;
  }
  e.stunUntil = Math.max(e.stunUntil || 0, tms + dur);
  e.frozenUntil = Math.max(e.frozenUntil || 0, tms + dur);
  return dur;
};
// Stands he in the ice this moment? Then he does NOTHING (owner, 2026-12-30: "some enemies are still attacking even when
// frozen"): no step, no blow (a freeze is a stun), and no chant, ward, horn, toll or raising either, whose clocks wait for the
// thaw (update.js moveFoes; an ordinary stun never stopped those). render/enemies.js holds his picture on the frame it caught.
export const iced = (e, tms) => e.frozenUntil > tms && !e.immStun && !(e.guard > 0);
// What a frozen foe takes from whoever fights him hand to hand (owner: "more susceptible to physical damage. Like from
// knights", "all melee fighters"): knights, militia, gate guards, the melee heroes and their own strikes, the Covert's blades,
// Paladins and Osric too though their blows are magic. Not arrows, stones or spells.
export const ICED_BLOW = 1.5;
export const onIce = (e, tms) => (iced(e, tms) ? ICED_BLOW : 1);
