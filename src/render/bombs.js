// ============ THE BOMBARDIER'S BOMB IN THE AIR (engine/bombard.js g.bombs) ============
// A round iron ball with a lit fuse, turning, on a high arc; its shadow under it and a red ring closing on the hall it is meant
// for. The same eight drawings as art/hordes/iron/frames/bombardier/bomb (bombardier-install.py): half a board unit an art pixel,
// baked once. bombMarks goes under the crowd (draw.js, with the ground effects), bombsAir over it.
const N = 8, S = 17, TURN = 70;   // ms a frame
const LIFT = 74;                  // how high the arc rises over the straight line
let SPR = null;
const bake = () => SPR || (SPR = Array.from({ length: N }, (_, k) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = S; const c = cv.getContext("2d"), th = k * Math.PI / 4 - Math.PI / 2, ux = Math.cos(th), uy = Math.sin(th);
  const dot = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x - 8, y - 8); if (d >= 4.9) continue;
    const l = 1 - Math.hypot(x - 6.2, y - 6) / 6.5;
    dot(x, y, d > 3.95 ? "#090904" : l > 0.82 ? "#c8cdd8" : l > 0.55 ? "#757986" : l > 0.25 ? "#51525d" : "#2f3139");
  }
  dot(Math.round(8 + ux * 4), Math.round(8 + uy * 4), "#f29e37"); dot(Math.round(8 + ux * 5), Math.round(8 + uy * 5), "#644533");
  const x = Math.round(8 + ux * 6.4), y = Math.round(8 + uy * 6.4);
  for (const [i, j] of k % 2 ? [[1, 0], [0, 1], [-1, 0], [0, -1]] : [[1, 1], [-1, 1], [1, -1], [-1, -1]]) dot(x + i, y + j, "#f28a2b");
  dot(x, y, "#fffae1");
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
    const w = Math.round(4 - 1.5 * h);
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
