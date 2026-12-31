// ============ THE CASTLE'S OWN PEOPLE: where their shots leave them ============ (a leaf: safe in node and in the sims)
// Measured off PixelLab's drawings (art/castle-people/, the frame each shot leaves on), art px from the feet, facing right.
// Read by engine/muzzles.js while "New towers" is on (newhalls/on.js newUnits) and by castlewall.js, which draws them.
// The wall's shooters are drawn in three aims, not turned by degrees: up, level and down the screen (aim.js: minus is up).
export const aimPose = (deg) => (deg <= -30 ? "up" : deg >= 30 ? "down" : "level");
export const WALL_SHOT = {
  bow: { level: [16, -33.5], up: [9, -39.5], down: [13, -18] },      // the bow fist, where the arrow rests
  cross: { level: [22, -36.5], up: [17, -42], down: [14, -19] },    // the nose of the stock
};
export const LEVY_BOW = [17, -34.5];                                // the militia archer on the road (drawn level)
// the Gate Ballista (castleballista.js): its foot from the deck's spot (board units), its nose from its foot (art px), a drawn aim
// each. `rad` is the bolt's world angle: the machine looks west, minus is up the screen.
export const balAt = (town) => (town ? [-8, 1] : [-1.5, 1]);      // machine and man together fill the top of the tower: a town's round one, or the stone castle's deck
export const BAL_NOSE = { level: [-23, -35], up: [-23, -43], down: [-25, -25] };
export const balPose = (rad, was) => { const d = rad == null ? 0 : Math.atan2(-Math.sin(rad), -Math.cos(rad)) * 180 / Math.PI, s = (p) => (was === p ? 2 : 0); return d > 11 - s("up") ? "up" : d < -11 + s("down") ? "down" : "level"; };
// the head of a Court Wizard's staff, a frame of his clips each (castlewall.js: idle, attack); the cast leaves on the attack's `hit`
export const STAFF = {
  court: { idle: [[13.9, -47.1], [14.0, -47.0], [13.8, -47.3], [14.2, -46.9], [13.5, -47.3], [13.9, -47.2], [14.1, -46.9], [13.9, -47.2]],
    attack: [[13.9, -47.1], [11.8, -47.6], [8.9, -45.9], [6.8, -45.6], [5.1, -45.9], [26.7, -44.1], [24.8, -43.9], [25.1, -44.8], [24.9, -45.0], [23.9, -44.8], [21.0, -45.5], [18.2, -46.4], [15.8, -46.0]], hit: 5 },
  archmage: { idle: [[17.2, -48.7], [17.2, -48.7], [18.2, -48.7], [18.2, -48.7], [19.0, -49.1], [19.2, -48.7], [19.2, -48.7], [18.2, -48.7]],
    attack: [[17.2, -48.7], [17.2, -48.7], [11.5, -50.8], [7.6, -52.4], [3.5, -54.5], [28.6, -47.0], [27.6, -47.0], [25.6, -48.0], [25.6, -48.0], [25.6, -48.0], [25.6, -48.0], [20.2, -48.5], [17.2, -48.7], [17.2, -48.7]], hit: 5 },
};
