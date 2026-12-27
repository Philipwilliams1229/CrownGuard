// ============ MARKS ============
// A marked foe takes more from every blow (Wren's arrows, Heartseeker, the falcons, the War Horn, the Gate Ballista's
// shield-breaker). Marks never add up (owner, 2026-12-27): the strongest counts, for its own time only; a weaker one
// that will outlast it waits its turn underneath (slow.js does the same for slows). Before, a weak mark landing on a
// strong one kept the strong one going.
export const settleMark = (e, tms) => {
  if (e.markUntil > tms || !(e.mark2Until > tms)) return;
  e.markAmp = e.mark2Amp; e.markUntil = e.mark2Until; e.mark2Until = 0;
};
const waits = (e, amp, until, tms) => {
  if (!(e.mark2Until > tms) || amp > e.mark2Amp) { e.mark2Amp = amp; e.mark2Until = until; }
  else if (amp === e.mark2Amp) e.mark2Until = Math.max(e.mark2Until, until);
};
export const markFoe = (e, amp, ms, tms) => {
  if (!(amp > 0)) return;
  const until = tms + ms;
  settleMark(e, tms);
  if (e.markUntil > tms) {
    if (amp < e.markAmp) { if (until > e.markUntil) waits(e, amp, until, tms); return; }
    if (amp === e.markAmp) { e.markUntil = Math.max(e.markUntil, until); return; }
    if (e.markUntil > until) waits(e, e.markAmp, e.markUntil, tms);
  }
  e.markAmp = amp; e.markUntil = until;
};
// what the Warhawk Court's marks strip off a foe's armor, on a clock of its own
export const shredFoe = (e, amt, ms, tms) => {
  if (!(amt > 0)) return;
  if (e.shredUntil > tms && amt < e.markShredAmt) return;
  e.shredUntil = e.shredUntil > tms && amt === e.markShredAmt ? Math.max(e.shredUntil, tms + ms) : tms + ms;
  e.markShredAmt = amt;
};
