// ============ WHERE EACH SHOT LEAVES ITS WEAPON ============
// The engine starts every shot at the art: the arrow at the bow hand, the
// musket ball at the muzzle, the orb and the lightning at the staff's head,
// the bolt at the ballista's nose, the flask and the shell at the throwing
// hand. The points come from the figures' own pose tables (render/folk-*.js
// are pure maths, safe in node and in the sims), so a pose that moves takes
// its shots with it. World units, y down; `f` is the facing the hall draws
// its crew with (+1 east, -1 west): the last aim, as the halls read it.
// If a hall moves its crew or its deck, move the matching numbers here.
import { archerPose } from "../render/folk-archer.js";
import { mageTip } from "../render/folk-casters.js";
import { musketMuzzle, mistressGlove } from "../render/folk-gunners.js";
import { skiffMuzzle, SKIFF_LIFT, skiffBob } from "../render/rigs-skiff.js";
import { archerLayout } from "./towers.js";
import { prefs } from "../data/prefs.js";
import { nearestOnPath, SEGS } from "./path.js";
import { aimDeg, quantAim, rotAbout, leadPoint } from "./aim.js";
import * as bowmanFig from "../render/pix/fig-bowman.js";
import { bowmanHand } from "../render/pix/newcrews.js";
import { bomberRelease } from "../render/pix/newcrews/bomber.js";
import { musketeerMuzzle } from "../render/pix/newcrews/musketeer.js";
import { mistressCastGlove } from "../render/pix/newcrews/mistress.js";
import * as skiffFig from "../render/pix/fig-skiff.js";
import * as archerFig from "../render/pix/fig-archer.js";
import * as fieldbowFig from "../render/pix/fig-fieldbow.js";
import * as bonearcherFig from "../render/pix/fig-bonearcher.js";
import * as crossbowFig from "../render/pix/fig-crossbow.js";
import * as errantbowFig from "../render/pix/fig-errantbow.js";
import * as musketeerFig from "../render/pix/fig-musketeer.js";
import * as engineerFig from "../render/pix/fig-engineer.js";
export { MUSKET_LIFE } from "../render/musketfx.js";

export const facing = (t) => (Math.cos(t.lastAim || 0) >= 0 ? 1 : -1);

// The archer at the loose: his bow hand on the grip, where the arrow leaves
// the string (folk-archer.js "loose": the grip plus the body's lean; a big
// bow's figure is drawn 1.15 up). Figure space, feet at 0, facing +x.
const bowHand = (big) => {
  const P = archerPose("loose"), s = big ? 1.15 : 1;
  return [s * (P.g[0] + P.lean), s * (P.g[1] + P.bob)];
};

// An archer hall's arrow from the archer at `spot` (archerLayout's [dx, dy];
// halls/archer.js stands him at (x + dx, y - h + 3 + dy)). The Ballista's
// bolt leaves the nose of its stock (halls/archer.js siegeBow: stamped at
// (x - 2f, y - h + 1), the stock 12 up and tipped -0.2, its nose 16 out).
export const arrowFrom = (t, [dx, dy]) => {
  const lay = archerLayout(t), f = facing(t);
  if (t.branch === "b" && t.rank4 === "a") return [t.x + f * 13.3, t.y - lay.h - 16.1];
  const [gx, gy] = bowHand(lay.big);
  return [t.x + dx + f * gx, t.y - lay.h + dy + 3 + gy];
};

// A castle bowman on the walk (castle.js: his feet at BOW_X + 2, a step
// forward or back every other man, 8 below his slot; he faces west).
export const wallArrowFrom = (bowX, slotY, big) => {
  const [gx, gy] = bowHand(big);
  const fx = bowX + 2 + (Math.round(slotY / 24) % 2 ? 4 : -1);
  return [fx - gx, slotY + 8 + gy];
};

// The Wizard Spire's orb (and the Stormcaller's lightning) at the head of
// the mage's staff as he drives it at the foe (halls/wizard.js: the mage
// stands 7 above the walk, the walk at spire height 18 + 6/level + 4
// branched; folk-casters.js mageTip(level, "strike")).
export const staffFrom = (t) => {
  const level = t.branch ? 3 : t.level;
  const spire = 18 + t.level * 6 + (t.branch ? 4 : 0);
  const [tx, ty] = mageTip(level, "strike");
  return [t.x + facing(t) * tx, t.y - spire - 7 + ty];
};

// The Powder Works stands one way for good: its store faces the road it was
// built to watch (the nearest point of it), the musketeer on that side of
// the deck and the bombardier behind him. Only the two men turn, each to
// his own last shot, and each holds it until his next (t.bAim, t.mAim);
// before his first shot each faces left, away from the castle.
export const powderHome = (t) => {
  if (t.face0 == null) t.face0 = !SEGS.length || nearestOnPath(t.x, t.y).x >= t.x ? 1 : -1;
  return t.face0;
};
export const bomberFacing = (t) => (t.bAim == null ? -1 : Math.cos(t.bAim) >= 0 ? 1 : -1);
export const musketFacing = (t) => (t.mAim == null ? -1 : Math.cos(t.mAim) >= 0 ? 1 : -1);

// The musketeer's ball at the muzzle as the shot kicks (halls/gunpowder.js:
// he stands 6.5 out from the hall on its deck, 9 + level up, and 2.5 above
// it; his gun by the branch — the Sharpshooters' long barrel, the grape
// bell — as GUNS there has them).
const GUNS = { plain: [7.5, 0], sharp: [13.5, 0], grape: [8, 1.2] };
export const muzzleFrom = (t) => {
  const lvl = t.branch ? 3 : t.level, f = musketFacing(t);
  const r4 = t.rank4 ? t.branch + t.rank4 : null;
  const [len, lip] = GUNS[r4 === "ba" ? "sharp" : r4 === "bb" ? "grape" : "plain"];
  const mz = musketMuzzle("kick", len, lip);
  return [t.x + powderHome(t) * 6.5 + f * mz.x, t.y - 9 - lvl - 2.5 + mz.y];
};

// The bombardier's shell at the top of his throw (halls/gunpowder.js: he
// stands 5.5 back on the deck, and the charge leaves his hand 7 ahead of
// him; folk-gunners.js bomberFrame "whip").
export const shellFrom = (t) => {
  const lvl = t.branch ? 3 : t.level;
  // the Flak Crew's shell leaves the sky mortar's mouth (halls/gunpowder.js mouthOf: the mortar 8 back from the
  // hall's middle on the ground, its mouth 1.85 toward the road from there and 14.85 up)
  if (t.branch === "a" && t.rank4 === "b") return [t.x - powderHome(t) * 6.15, t.y - 3.35];
  // the new-style bombardier (render/pix/newcrews/bomber.js): the charge leaves his fingertips as DRAWN at the release
  // (frame 7, concept/hero-rig-bomber.js MARKS "charge"), from his feet (halls/gunpowder.js bx, by); sims keep the line below
  if (sheetsOn()) { const [rx, ry] = bomberRelease(false); return [t.x - powderHome(t) * 5.5 + bomberFacing(t) * rx / 2, t.y - 9 - lvl - 2.5 + ry / 2]; }
  return [t.x - powderHome(t) * 5.5 + bomberFacing(t) * 7, t.y - 34 - lvl];
};

// A River Watch skiff's ball at the muzzle as the shot kicks: the gunner in
// the bow (rigs-skiff.js skiffMuzzle; enemies.js drawSkiff stands the rig
// SKIFF_LIFT under u.y, bobbing on the water, facing u.face).
// With "New sprites" and an aim (u.aimDeg, quantized, in the skiff's own frame) the ball leaves the gun as
// it is drawn turned (fig-skiff.js AIM, art/briefs/aim-contract.md); with none, today's fixed muzzle.
export const skiffFeet = (u, time) => [u.x, u.y + SKIFF_LIFT + skiffBob(time, u.id)];
export const skiffShotFrom = (u, time, deg = 0) => {
  const [fx, fy] = skiffFeet(u, time), f = u.face < 0 ? -1 : 1;
  if (deg && aimOn() && skiffFig.AIM) { const [rx, ry] = rotAbout(skiffFig.AIM.pivot, skiffFig.AIM.muzzle, deg); return [fx + f * rx / 2, fy + ry / 2]; }
  const [mx, my] = skiffMuzzle("kick");
  return [u.x + f * mx, fy + my];
};

// A bowman of the bands (Wren, her retinue's archers): the bow hand at full
// draw (rigs-crown.js's "bow" grip, measured off the painter: 6.9 out and
// 16.6 up from the feet, which enemies.js stands at u.y + 9; the retinue's
// bowman is drawn at 21/22 of Wren's height).
// The new-style figures (render/pix/newheroes/, the "New heroes" switch) are drawn level, with no per-angle aim:
// their arrow leaves the bow hand as drawn on the loose (concept/hero-rig-<name>.js, the bow hand hdF on the frame
// before the arrow flies, half an art pixel up, in board units = art px / 2). Wren and a hero's follower archer.
export const sheetsOn = () => typeof document !== "undefined" && prefs.newHeroes !== false && !(typeof location !== "undefined" && /[?&]oldheroes=1/.test(location.search));
const SHEET_BOW = { hero: [9.55, -17.75], ret: [7.95, -14.7] };
const sheetBow = (u, hero, ret) => sheetsOn() && (hero || (ret && u.rig === "bowman"));
export const bandArrowFrom = (u, hero, ret) => {
  const s = hero ? 1 : 21 / 22, f = u.face < 0 ? -1 : 1;
  if (sheetBow(u, hero, ret)) { const [mx, my] = SHEET_BOW[hero ? "hero" : "ret"]; return [u.x + f * mx, u.y + 9 + my]; }
  // a Crossbow Company crossbowman (rigs-iron.js errantBow): the arbalest's nose, further out
  if (u.rig === "errantBow") return [u.x + f * 13, u.y + 9 - 18];
  // Wren herself is the redrawn figure now (render/pix/fig-archer.js): her bow hand at the loose,
  // 7.3 out and 14.3 up (solve(CLIPS.attack.pose(0.62)).hdF, in board units)
  if (hero) return [u.x + f * 7.3, u.y + 9 - 14.3];
  return [u.x + f * 6.9 * s, u.y + 9 - 16.6 * s];
};

// A foe that looses on the march: the crossbowman's quarrel from the nose of
// the arbalest carried across his chest (rigs-iron.js walk: the fore hand
// ~5 out and 15 up, the nose 4 past it), the barrow archer's arrow from its
// bow hand (rigs-hollow.js walk: ~4 out, 12 up). enemies.js stands a rig's
// feet at e.y + size * 0.55, facing e.face.
export const foeShotFrom = (e) => {
  const feet = e.y + (e.size || 14) * 0.55, f = e.face < 0 ? -1 : 1;
  return e.type === "bonearcher" ? [e.x + f * 4, feet - 12.4] : [e.x + f * 8.8, feet - 15];
};

// ---- the Falconry's birds (halls/falconry.js draws them from these) ----------
// Her perch h over the hall's foot and where she stands on it (my); how many
// birds the mews keeps; which bird is which (the King's Eagle is bird 0 of
// the Eyrie of Kings, every Storm Falcon a storm bird).
const falconLvl = (t) => (t.branch ? 3 : t.level);
export const falconPerch = (t) => {
  const lvl = falconLvl(t);
  const h = lvl === 1 ? 22 : lvl === 2 ? 28 : t.branch ? 34 : 32;
  return { h, my: t.y - h - 2 + (lvl === 1 ? -1 : 0) };
};
// One bird a level (owner, 2026-11-09): 1 / 2 / 3, and the paths and finals
// keep three (the Skyknight's hall, which rides its eagle, still shows two).
export const falconCount = (t, st) => (st && st.skyknight ? 2 : Math.min(3, falconLvl(t)));
// the hall's birds as hunters (update.js flyFalcons): one record a bird, its
// own order (`aim`), clock (`cd`, staggered so they don't all go at once)
// and prey; kept to the count as the hall grows. `every` is a bird's clock.
export const syncBirds = (t, st, every = st.rate) => {
  const n = st.skyknight ? 0 : falconCount(t, st);
  if (!t.birds) t.birds = [];
  if (t.birds.length > n) t.birds.length = n;
  while (t.birds.length < n) t.birds.push({ aim: null, cd: (every * t.birds.length) / Math.max(1, n), preyId: null });
  return t.birds;
};
export const falconKind = (t, b) => {
  const r4 = t.rank4 ? t.branch + t.rank4 : null;
  return r4 === "ab" ? "storm" : r4 === "ba" && b === 0 ? "king" : "hawk";
};
// bird b of n on the wheel over the mews at game time `time` (seconds)
export const wheelAt = (t, b, n, time) => {
  const ang = time * 1.7 + t.id * 0.7 + (b / n) * Math.PI * 2, { my } = falconPerch(t);
  // wheeling clear above her hat (it crossed her face at my - 28)
  return [t.x + Math.cos(ang) * 18, my - 39 + Math.sin(ang) * 5];
};
// a bird sitting on her glove in `pose` (folk-gunners.js mistressGlove), facing f
// (the new-style falconer, "New heroes" on: her drawn glove at the cast's hit frame, newcrews/mistress.js; screen only)
export const gloveBirdAt = (t, pose, f = facing(t)) => {
  const [gx, gy] = pose === "cast" && sheetsOn() ? mistressCastGlove() : mistressGlove(pose), { my } = falconPerch(t);
  return [t.x + f * (gx + 1), my + gy - 3.1];
};

// The Transmuter's shots: the alchemist's flask at the release, his feet at
// halls/goldworks.js crewSpot, facing west — or, the Midas Cannon, the
// gilded gun's muzzle (it points east: its smoke and flash sit at x + 21).
export const flaskFrom = (t) => {
  if (t.rank4 === "a") return [t.x + 21, t.y - 5.5];
  // the new-style alchemist (render/pix/newcrews/bomber.js, the alch look): the flask leaves his fingertips as DRAWN at the
  // release, from his feet (halls/goldworks.js crewSpot: [x + 11, y + 8], the Transmuter's finals [x - 1, y + 8.5]), facing
  // west; sims keep the line below
  if (sheetsOn()) { const [rx, ry] = bomberRelease(true), [fx, fy] = t.rank4 ? [t.x - 1, t.y + 8.5] : [t.x + 11, t.y + 8]; return [fx - rx / 2, fy + ry / 2]; }
  return [t.x + (t.rank4 ? -8 : 4), t.y - 14];
};

// ---- AIMED SHOTS (art/briefs/aim-contract.md) ----------------------------------------------
// A figure that aims exports `AIM = { pivot: [x, y], muzzle: [x, y] }` (art px from the feet, facing
// +x, aim 0; an art pixel is half a board unit). The muzzle at any aim is rotAbout(pivot, muzzle,
// aim), so the shot leaves exactly where the drawn bow or gun points. A figure with no AIM yet (or
// "New sprites" off, or a sim with no screen) keeps today's muzzle tables: only the angle (for
// the figure to turn to) and the straight line are new. The tables are read lazily, so an artist's
// AIM export is picked up the moment it exists.
const AIM_OF = {
  bow: () => bowmanFig.AIM, long: () => bowmanFig.AIM_LONG, hero: () => archerFig.AIM, field: () => fieldbowFig.AIM,
  skiff: () => skiffFig.AIM, siege: () => engineerFig.SIEGE_AIM, bone: () => bonearcherFig.AIM, crossbow: () => crossbowFig.AIM, errant: () => errantbowFig.AIM,
};
const musketAim = (gun) => { const a = musketeerFig.AIM; return a && !a.pivot ? a[gun] || a.plain : a; };
const aimOn = () => typeof document !== "undefined" && prefs.newSprites !== false;
// the AIM table of a shooter: key as above, or "musket:<gun>"
const tableOf = (key) => (key.startsWith("musket") ? musketAim(key.slice(7) || "plain") : AIM_OF[key]?.());

// Plan one aimed shot. `feet` [x, y] and `f` (+1 / -1) place the figure; `key` names its AIM table;
// `foe` is led for a shot of `speed` (or `mark`, a plain [x, y] to aim at with no lead); `old` is
// today's muzzle (used when no table is there). Returns { mx, my, ax, ay, deg }: the muzzle the
// shot leaves, the point it flies to, and the quantized aim the figure holds.
export const planShot = (foe, tms, feet, f, key, old, speed, mark, hold) => {
  const T = aimOn() ? tableOf(key) : null;
  const piv = T ? [feet[0] + f * T.pivot[0] / 2, feet[1] + T.pivot[1] / 2] : old;
  const [ax, ay] = mark || leadPoint(foe, piv[0], piv[1], speed, tms);
  // `hold`: the shooter's eased (tracking) angle; the shot leaves the bow as it is DRAWN, then flies straight to the aim point
  const deg = hold != null ? quantAim(hold) : quantAim(aimDeg(Math.atan2(ay - piv[1], ax - piv[0]), f));
  if (!T) return { mx: old[0], my: old[1], ax, ay, deg };
  // the new-style tower bowman (Archer halls and the castle wall, render/pix/newcrews.js): his arrow leaves the bow hand
  // as DRAWN at this aim (measured per angle off concept/hero-rig-bowman.js); sims have no screen and keep the line below
  const H = (key === "bow" || key === "long") && sheetsOn() ? bowmanHand(deg, key === "long") : null;
  if (H) return { mx: feet[0] + f * H[0] / 2, my: feet[1] + H[1] / 2, ax, ay, deg };
  // the new-style musketeer (render/pix/newcrews/musketeer.js): the ball leaves the muzzle as DRAWN on the kick at this
  // gun and aim (concept/hero-rig-musketeer.js MARKS "muzzle", frame 2); sims keep the line below
  const M = key.startsWith("musket") && sheetsOn() ? musketeerMuzzle(key.slice(7) || "plain", deg) : null;
  if (M) return { mx: feet[0] + f * M[0] / 2, my: feet[1] + M[1] / 2, ax, ay, deg };
  const [rx, ry] = rotAbout(T.pivot, T.muzzle, deg);
  return { mx: feet[0] + f * rx / 2, my: feet[1] + ry / 2, ax, ay, deg };
};
// the feet of each shooter (the same standing points the painters use)
export const bowFeet = (t, [dx, dy]) => { const lay = archerLayout(t); return [t.x + dx, t.y - lay.h + dy + 3]; };
// A Court Wizard's bolt (castle works) leaves the head of his staff as he drives it at the foe:
// the wall's mage is the Wizard Spire's figure, drawn at his feet (render/castle.js).
export const courtWizardTip = ([x, y], dir = -1) => { const [tx, ty] = mageTip(2, "strike"); return [x + dir * tx, y + ty]; };
export const wallFeet = (bowX, slotY) => [bowX + 2 + (Math.round(slotY / 24) % 2 ? 4 : -1), slotY + 8];
// Ysolde's apprentices (data/heroes/ysolde.js retinue): the orb leaves the open palm as he thrusts it
// at the foe (the Spire's level-1 mage, folk-casters.js mageTip(1, "strike"), from his feet)
export const bandOrbFrom = (u) => { const [tx, ty] = mageTip(1, "strike"); return [u.x + (u.face < 0 ? -1 : 1) * tx, u.y + 9 + ty]; };
export const bandFeet = (u) => [u.x, u.y + 9];
export const foeFeet = (e) => [e.x, e.y + (e.size || 14) * 0.55];
export const musketFeet = (t) => { const lvl = t.branch ? 3 : t.level; return [t.x + powderHome(t) * 6.5, t.y - 9 - lvl - 2.5]; };
// which table a band shooter / foe archer uses
export const bandKey = (u, hero, ret) => (sheetBow(u, hero, ret) ? "sheet" : hero ? "hero" : u.rig === "errantBow" ? "errant" : u.rig === "crossbow" ? "crossbow" : "field");
export const foeKey = (e) => (e.type === "bonearcher" ? "bone" : "crossbow");
