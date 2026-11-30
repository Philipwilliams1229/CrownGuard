// ============ ONE GROUND FOR EVERY RING (owner, 2026-11-30) ============
// The camera looks down at the board at 3/4, so a circle lying on the ground is
// seen as an oval GROUND_SQ as tall as it is wide. Before this every ring had its
// own squash (range rings 1, blasts 0.7, pools 0.62, novas 0.55) and the rules
// measured every reach and blast as a screen circle. Now one squash for all, and
// the RULES follow the picture: a reach `r` is the oval r * RX_K wide (half-width)
// and r * RY_K tall, the same ground area as the old circle (RX_K * RY_K = 1).
//
// Use `gd(dx, dy)` (or `gdist(a, b)`) for anything that is a REACH or an AREA on
// the ground: a hall's range, a splash, an aura, a heal / ward / banner radius, a
// rally circle, a stand-off. Keep the plain Math.hypot for bodies touching,
// steps of movement, and lengths along a path.
// Painters draw a ring of reach r as an ellipse rx = r * RX_K, ry = r * RY_K.
// A leaf module: no imports.
export const GROUND_SQ = 0.6;
export const RX_K = 1 / Math.sqrt(GROUND_SQ);   // ~1.291: an oval is wider than the old circle...
export const RY_K = Math.sqrt(GROUND_SQ);       // ~0.775: ...and shorter, the same area
const GX = 1 / RX_K, GY = 1 / RY_K;
export const gd = (dx, dy) => Math.hypot(dx * GX, dy * GY);
export const gdist = (a, b) => Math.hypot((a.x - b.x) * GX, (a.y - b.y) * GY);
export const gd2 = (dx, dy) => (dx * GX) ** 2 + (dy * GY) ** 2;
// a point at ground distance r in screen direction `ang` (for placing things on a ring)
export const onRing = (x, y, r, ang) => [x + Math.cos(ang) * r * RX_K, y + Math.sin(ang) * r * RY_K];
