// A baked layer that is mostly EMPTY (the day's added glow and glints, daygrade.js; the moon's red, bloodmoon.js), laid
// down only where it holds anything: a blend over the whole view costs its whole area, however little of it is lit.
// A leaf: imports nothing.
const T = 64;   // cells a tile
// the rects [x, y, w, h] of an ImageData that hold any pixel at all: 64-cell tiles, neighbours in a row joined up
export const rectsOf = (img) => {
  const { width: w, height: h } = img, a = new Uint32Array(img.data.buffer), out = [];
  for (let ty = 0; ty < h; ty += T) {
    const th = Math.min(T, h - ty);
    let run = null;
    for (let tx = 0; tx < w; tx += T) {
      const tw = Math.min(T, w - tx);
      let any = false;
      for (let y = ty; y < ty + th && !any; y++) for (let i = y * w + tx, e = i + tw; i < e; i++) if (a[i]) { any = true; break; }
      if (!any) run = null; else if (run) run[2] += tw; else out.push(run = [tx, ty, tw, th]);
    }
  }
  return out;
};
// Lay `cv` with its corner at (x0, y0), `s` world units a cell. Only where a cell's edge falls on a whole pixel: under a
// zoomed camera a rect's edge falls between two, and a browser that softens it would leave a faint line; then it goes
// down in one piece, as it always did.
export const laySparse = (ctx, cv, rects, x0, y0, s = 1) => {
  const m = ctx.getTransform();
  if (m.b || m.c || !Number.isInteger(m.a * s) || !Number.isInteger(m.d * s) || !Number.isInteger(m.a * x0 + m.e) || !Number.isInteger(m.d * y0 + m.f)) { ctx.drawImage(cv, x0, y0, cv.width * s, cv.height * s); return; }
  for (const [x, y, w, h] of rects) ctx.drawImage(cv, x, y, w, h, x0 + x * s, y0 + y * s, w * s, h * s);
};
