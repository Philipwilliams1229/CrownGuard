// ============ WHERE THE BOARD LIES ON THE SCREEN ============
// The battle's own sums, kept here so the campaign map can work out the VIEW the next battle will show before there is a
// battle (CrownguardGame.jsx: its board is painted while the level's card is read, render/ahead.js).
import { W, H, MY } from "../data/constants.js";

// The tray down the right edge, from the screen (useViewport): `edge` the bare strip left at the screen's right edge, css px;
// TRAY_D its width, design px.
// iOS pads both long edges in landscape, though the camera cutout is on only one. The map already runs under the left pad;
// when the cutout is on the left too (turn 90), the right pad guards nothing but the rounded corners, so the tray takes that
// strip for roomier tower cards (`freeRight`) and only its top and bottom rows step in from the corners.
export const trayOf = (vp) => {
  const s = vp.scale, right = vp.safe?.right || 0, left = vp.safe?.left || 0, compact = vp.short;
  const freeRight = compact && right > 0 && left === right && vp.turn === 90;
  const edge = freeRight ? 6 : right;
  return { freeRight, edge, TRAY_D: compact ? Math.min(280, 204 + Math.round((right - edge) / s)) : 252 };
};
// The board in a cell of cw x ch css px: as big as the cell allows at its true shape, and where the cell is too short for it,
// only the decorative border along the top and bottom (MY) is trimmed away, never the field. It stands flush against the
// tray; the landscape fills whatever is left. (w, h: the canvas's css size; vw, vh: the visible box it is shown in, at x, y)
export const placeBoard = (cw, ch) => {
  const k = Math.max(0.1, Math.min(cw / W, ch / (H - 2 * MY)));
  const w = Math.floor(W * k), h = Math.floor(H * k);
  const vw = Math.min(w, Math.floor(cw)), vh = Math.min(h, Math.floor(ch));
  return { w, h, vw, vh, x: Math.floor(cw - vw), y: Math.floor((ch - vh) / 2), cw: Math.floor(cw), ch: Math.floor(ch) };
};
// the view (world units) a board placement shows: the board at (x, y + crop) in the cell, the cell round it
export const viewOf = (b) => {
  if (!b.cw) return { x0: 0, y0: 0, x1: W, y1: H };
  const k = b.w / W, oy = b.y + Math.round((b.vh - b.h) / 2);
  return { x0: Math.floor(-b.x / k), y0: Math.floor(-oy / k), x1: Math.ceil((b.cw - b.x) / k), y1: Math.ceil((b.ch - oy) / k) };
};
// ...and the view of the battle this screen would open on
export const viewAhead = (vp) => { const t = trayOf(vp); return viewOf(placeBoard(vp.w - Math.round(t.TRAY_D * vp.scale) - t.edge, vp.h)); };
