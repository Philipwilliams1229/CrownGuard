// ============ THE BOMBARDIER'S BOMB IN THE AIR (engine/bombard.js g.bombs) ============
// A round iron ball with a lit fuse, turning, on a high arc; its shadow under it and a red ring closing on the hall it is meant
// for. PixelLab's eight frames (art/hordes/iron/frames/bombardier/bomb, bombardier-install.py), half a board unit an art pixel, baked
// once. bombMarks goes under the crowd (draw.js, with the ground effects), bombsAir over it.
import { PAL, FRAMES } from "./pix/newfoes/ir_bomb.js";
const N = FRAMES.length, S = 32, TURN = 80;   // ms a frame
const LIFT = 74;                              // how high the arc rises over the straight line
let SPR = null;
const bake = () => SPR || (SPR = FRAMES.map((f) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = S; const c = cv.getContext("2d");
  for (let i = 0; i < f.length; i++) if (f[i] !== ".") { const k = f.charCodeAt(i); c.fillStyle = PAL[k < 91 ? k - 65 : k - 71]; c.fillRect(i % S, (i / S) | 0, 1, 1); }
  return cv;
}));
const at = (b, k) => [b.x + (b.tx - b.x) * k, b.y + (b.ty - 8 - b.y) * k - LIFT * 4 * k * (1 - k)];

export const bombMarks = (ctx, g) => {
  if (!g.bombs?.length) return;
  const now = g.time * 1000;
  ctx.save();
  for (const b of g.bombs) {
    const k = Math.max(0, Math.min(1, (now - b.at) / b.fly)), sx = b.x + (b.tx - b.x) * k, sy = b.y + 31 + (b.ty + 4 - b.y - 31) * k, h = 4 * k * (1 - k);
    ctx.fillStyle = `rgba(10,12,20,${(0.42 - 0.2 * h).toFixed(3)})`;
    const w = Math.round(5 - 1.5 * h);
    ctx.fillRect(Math.round(sx) - w, Math.round(sy) - 1, w * 2, 2); ctx.fillRect(Math.round(sx) - w + 1, Math.round(sy) - 2, w * 2 - 2, 4);
    // the ring: broken, one pixel, closing from 34 to 22 round the hall's foot
    const r = 34 - 12 * k, n = 40;
    for (let i = 0; i < n; i++) {
      if (i % 5 > 2) continue;
      const a = (i / n) * Math.PI * 2 + now / 900, x = Math.round((b.tx + Math.cos(a) * r) * 2) / 2, y = Math.round((b.ty + 4 + Math.sin(a) * r * 0.6) * 2) / 2;
      ctx.fillStyle = "rgba(40,8,12,0.6)"; ctx.fillRect(x - 0.5, y, 2.5, 1.5);
      ctx.fillStyle = k > 0.75 && Math.floor(now / 70) % 2 ? "#ffd86a" : "#e8443a"; ctx.fillRect(x, y - 0.5, 1.5, 1);
    }
  }
  ctx.restore();
};
export const bombsAir = (ctx, g) => {
  if (!g.bombs?.length) return;
  const now = g.time * 1000, spr = bake();
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (const b of g.bombs) {
    const t = now - b.at, k = Math.max(0, Math.min(1, t / b.fly));
    for (let i = 5; i >= 1; i--) {                       // the fuse's smoke, thinning out behind it
      const q = k - i * 0.035; if (q <= 0) continue;
      const [x, y] = at(b, q);
      ctx.fillStyle = `rgba(150,154,168,${(0.6 - i * 0.1).toFixed(2)})`;
      ctx.fillRect(Math.round(x * 2) / 2 - 0.5, Math.round(y * 2) / 2 - 0.5 - i * 0.5, i > 3 ? 1 : 1.5, i > 3 ? 1 : 1.5);
    }
    const [x, y] = at(b, k);
    ctx.drawImage(spr[Math.floor(t / TURN) % N], Math.round(x * 2) / 2 - S / 4, Math.round(y * 2) / 2 - S / 4, S / 2, S / 2);
  }
  ctx.restore();
};
