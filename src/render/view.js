// ============ RENDER: THE VIEW ============
// The world rect the battle's canvas shows (2026-12-11, owner: on an iPad the land past the board
// was a separate picture, rivers stopped at the edge and the weather didn't play there: "extend the
// drawn map, but not the playable area"). The board is still 0..W x 0..H (all play, all terrain);
// the VIEW runs past it as far as the screen does (above and below on an iPad, the left on a phone),
// and draw() paints the whole of it on one canvas, so every frame layer (water, weather, light) can
// run on over the margin. A leaf: no imports but the board's size.
//
//   VIEW              { x0, y0, x1, y1 } in world units; the board by default (labs, sims, hashes)
//   setView(r)        set it (CrownguardGame's fit); returns true if it changed
//   viewW(), viewH()  its size in world units
//   isBoardView()     the view is the board alone (no margin)
//   spread(ctx, cv, a)  draw a board-sized whole-board layer `cv` (W x H world, any pixel grain) over
//                     the board, and stretch its edge row / column across the margin, so a smooth
//                     grade or wash runs on past the edge with no seam and no rebake
import { W, H } from "../data/constants.js";

export const VIEW = { x0: 0, y0: 0, x1: W, y1: H };
export const MARGIN_CAP = 160;   // as weatherfx's FOG_WIDE: no screen needs more

export const setView = (r) => {
  const c = (v) => Math.min(MARGIN_CAP, Math.max(0, v));
  const x0 = -c(-r.x0), y0 = -c(-r.y0), x1 = W + c(r.x1 - W), y1 = H + c(r.y1 - H);
  if (x0 === VIEW.x0 && y0 === VIEW.y0 && x1 === VIEW.x1 && y1 === VIEW.y1) return false;
  VIEW.x0 = x0; VIEW.y0 = y0; VIEW.x1 = x1; VIEW.y1 = y1;
  return true;
};
export const resetView = () => setView({ x0: 0, y0: 0, x1: W, y1: H });
export const viewW = () => VIEW.x1 - VIEW.x0;
export const viewH = () => VIEW.y1 - VIEW.y0;
export const isBoardView = () => VIEW.x0 === 0 && VIEW.y0 === 0 && VIEW.x1 === W && VIEW.y1 === H;
export const viewKey = () => `${VIEW.x0},${VIEW.y0},${VIEW.x1},${VIEW.y1}`;

// a board-sized layer over the board, its edges stretched over the margin (ctx in world units)
export const spread = (ctx, cv, a = 1) => {
  if (!cv || !cv.width) return;
  const { x0, y0, x1, y1 } = VIEW;
  const sm = ctx.imageSmoothingEnabled;
  ctx.save();
  if (a !== 1) ctx.globalAlpha *= a;
  ctx.drawImage(cv, 0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  // one pixel row / column of the layer's edge stretched across each margin; corners from the corner pixel
  const col = (sx, dx, dw) => ctx.drawImage(cv, sx, 0, 1, cv.height, dx, 0, dw, H);
  const row = (sy, dy, dh) => ctx.drawImage(cv, 0, sy, cv.width, 1, 0, dy, W, dh);
  const pix = (sx, sy, dx, dy, dw, dh) => ctx.drawImage(cv, sx, sy, 1, 1, dx, dy, dw, dh);
  if (x0 < 0) col(0, x0, -x0);
  if (x1 > W) col(cv.width - 1, W, x1 - W);
  if (y0 < 0) row(0, y0, -y0);
  if (y1 > H) row(cv.height - 1, H, y1 - H);
  if (x0 < 0 && y0 < 0) pix(0, 0, x0, y0, -x0, -y0);
  if (x1 > W && y0 < 0) pix(cv.width - 1, 0, W, y0, x1 - W, -y0);
  if (x0 < 0 && y1 > H) pix(0, cv.height - 1, x0, H, -x0, y1 - H);
  if (x1 > W && y1 > H) pix(cv.width - 1, cv.height - 1, W, H, x1 - W, y1 - H);
  ctx.restore();
  ctx.imageSmoothingEnabled = sm;
};
