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
  court: { idle: [[15.7, -47.6], [15.3, -47.7], [16, -47.8], [15.6, -48], [15.9, -47.9], [15.6, -47.7], [15.1, -47], [15.6, -48]],
    attack: [[15.7, -47.6], [12.7, -47.6], [8.2, -47.1], [6.3, -46.2], [6.3, -46.2], [14.7, -47.6], [25.7, -45.7], [24.4, -46.3], [24.4, -46.3], [22.9, -46.4], [20.5, -46.5], [17.7, -47.6], [15.7, -47.6]], hit: 6 },
  archmage: { idle: [[13.4, -47.6], [13.5, -47.5], [13.3, -47.8], [13.7, -47.4], [13, -47.8], [13.4, -47.7], [13.6, -47.4], [13.4, -47.8]],
    attack: [[13.4, -47.6], [11.3, -48.1], [8.4, -46.4], [6.8, -46.3], [6.3, -44.6], [26.2, -44.6], [24.3, -44.4], [24.6, -45.3], [24.4, -45.5], [23.4, -45.3], [20.5, -46], [17.8, -46.9], [15.2, -46.6]], hit: 5 },
};
