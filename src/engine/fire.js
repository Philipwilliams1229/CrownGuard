// ============ FIRES ON A FOE ============
// Fires from different halls add up (owner, 2026-12-27: "Can we make them stack? Maybe at .5 strength for new
// instances"): the hottest burns whole, a second hall's at half, a third's at a quarter, and three is the most, so
// however many fire halls play on a foe it never burns twice as hard as under the best of them alone. A hall never
// adds to its own fire: a new blow of its keeps the one it lit going. (Before, the last fire to land took the place
// of a hotter one.)
// `e.fires` = [{ src, dps, until, leaps }], the hottest first; `e.burnUntil` = when the last of them is out (the
// painters, the blood moon's mending and the seers read only that). update.js `smoulder` deals the harm.
export const FIRE_SHARE = [1, 0.5, 0.25];

// `src`: the hall that lit it (paid for what it burns); `leaps`: this fire jumps to foes nearby (Wildheart Pyre)
export const lightFire = (e, dps, ms, src, tms, leaps = false) => {
  // the sea's own monsters can't catch fire (owner, 2026-12-27; they wore flames that did nothing)
  if (e.sea || e.dead || !(dps > 0)) return;
  const fires = (e.fires ||= []), until = tms + ms;
  let mine = null;
  for (let i = fires.length; i--;) { if (!(fires[i].until > tms)) fires.splice(i, 1); else if (fires[i].src === src) mine = fires[i]; }
  if (mine) {
    if (dps < mine.dps) return;   // (a spark that leapt over from its own hotter fire)
    mine.dps = dps; mine.until = Math.max(mine.until, until); mine.leaps ||= leaps;
  } else {
    if (fires.length >= FIRE_SHARE.length) {
      const least = fires[fires.length - 1];
      if (dps < least.dps || (dps === least.dps && until <= least.until)) return;
      fires.pop();
    }
    fires.push({ src, dps, until, leaps });
  }
  if (fires.length > 1) fires.sort((a, b) => b.dps - a.dps);
  e.burnUntil = 0;
  for (const f of fires) if (f.until > e.burnUntil) e.burnUntil = f.until;
};

// the rain puts every one of them out sooner by `ms` (weather.js WX.burnOut)
export const douse = (e, ms) => {
  e.burnUntil = 0;
  for (const f of e.fires) { f.until -= ms; if (f.until > e.burnUntil) e.burnUntil = f.until; }
};
