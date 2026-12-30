// ============ SPRITES WITHOUT THEIR EMPTY MARGINS ============
// A sprite is painted on a canvas sized for the most it could ever need (all eight frames of a blast have the last one's
// width), so most of it is clear: memory held for nothing, and clear pixels blended at every stamp. Here only the drawn part is
// kept, and the anchor moves with it. Measured in long late battles: a third to a half of all the pictures a battle held.
// The pixels are looked through BEFORE they go onto a canvas (or the painter keeps count of where it drew): reading a canvas back
// makes a phone wait for its graphics chip.
// One clear pixel is left all round. A stamp that lands between two screen pixels (a walking figure, a pinched zoom) has the
// picture's EDGE softened, and that must go on being a clear edge, or the outermost drawn pixels turn see-through.
// A caller that reads the canvas's own size for anything but stamping it (fx.js putRise) must not be given a trimmed one.
// A leaf module: imports release.js only.
import { release } from "./release.js";

const make = (w, h) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return cv; };
// the box round what is drawn in w x h pixels of RGBA bytes: [left, top, right, bottom], or null when nothing is
export const boxOf = (bytes, w, h) => {
  const d = new Uint32Array(bytes.buffer, bytes.byteOffset, w * h), CLEAR = 0xffffff;   // (the alpha is the top byte)
  const any = (y) => { for (let i = y * w, e = i + w; i < e; i++) if (d[i] > CLEAR) return true; return false; };
  let t = 0, b = h - 1, l = w, r = -1;
  while (t < h && !any(t)) t++;
  if (t === h) return null;
  while (!any(b)) b--;
  for (let y = t; y <= b; y++) {
    const o = y * w;
    for (let x = 0; x < l; x++) if (d[o + x] > CLEAR) l = x;
    for (let x = w - 1; x > r; x--) if (d[o + x] > CLEAR) r = x;
  }
  return [l, t, r, b];
};
// the box round two boxes (either may be null)
export const boxBoth = (a, b) => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
// a box with its clear pixel round it, inside the w x h it came from; nothing drawn there: one pixel of the corner
export const boxPad = (box, w, h) => {
  const l = box ? Math.max(0, box[0] - 1) : 1, t = box ? Math.max(0, box[1] - 1) : 1, r = box ? Math.min(w - 1, box[2] + 1) : 0, b = box ? Math.min(h - 1, box[3] + 1) : 0;
  return l > r || t > b ? [0, 0, 0, 0] : [l, t, r, b];
};

// a canvas of the drawn part of w x h pixels (RGBA bytes), its corner at (x, y) of the whole
export const cutPixels = (bytes, w, h, box = boxPad(boxOf(bytes, w, h), w, h)) => {
  const [x, y, r, b] = box, cv = make(r - x + 1, b - y + 1);
  cv.getContext("2d").putImageData(new ImageData(bytes, w, h), -x, -y, x, y, cv.width, cv.height);
  return { cv, x, y };
};
// the same from a canvas already painted, whose painter kept count of `box`, where it drew; the big canvas is handed back
export const cutCanvas = (big, box) => {
  const [x, y, r, b] = boxPad(box, big.width, big.height), cv = make(r - x + 1, b - y + 1);
  cv.getContext("2d").drawImage(big, -x, -y);
  release(big);
  return { cv, x, y };
};
