// A leaf: which of PixelLab's boats a skiff is drawn as right now, for the point its ball leaves (engine/muzzles.js
// skiffShotFrom). The painter (boats.js) notes it; the sims have no painter, so there it is always empty.
const MUZZLE = new WeakMap();
export const noteSkiff = (u, muzzle) => { if (muzzle) MUZZLE.set(u, muzzle); else MUZZLE.delete(u); };
export const notedSkiff = (u) => MUZZLE.get(u);
