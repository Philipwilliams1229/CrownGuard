// ============ THE BOMBARDIER'S BOMB IN THE AIR (engine/bombard.js g.bombs) ============
// A round iron ball with a lit fuse, turning, on a high arc; its shadow under it and a red ring closing on the hall it is meant
// for. PixelLab's eight frames (art/hordes/iron/frames/bombardier/bomb, bombardier-install.py), half a board unit an art pixel, baked
// once. bombMarks goes under the crowd (draw.js, with the ground effects), bombsAir over it.
// `rock`: the Troll Warlord's boulder instead (PixelLab's, quarter turns; art/hordes/greenwood/warlord/rock.py), flatter and with no fuse.
import { PAL, FRAMES } from "./pix/newfoes/ir_bomb.js";
import { PAL as RPAL, FRAMES as RFRAMES } from "./pix/newfoes/gw_rock.js";
import { PAL as APAL, FRAMES as AFRAMES } from "./pix/newfoes/gw_axe.js";   // `axe`: the one the Goblin King throws (engine/goblinking.js), low and spinning, no ring
const N = FRAMES.length, S = 32, TURN = 80;   // ms a frame
const LIFT = 74;                              // how high the arc rises over the straight line
const RLIFT = 30, RTURN = 110;                // the boulder's, thrown from over his head
let SPR = null, ROCK = null, AXE = null;
const ATURN = 45, ALIFT = 14;                 // the axe: an eighth of a turn every 45 ms, thrown nearly flat
const paint = (frames, pal, n) => frames.map((f) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = n; const c = cv.getContext("2d");
  for (let i = 0; i < f.length; i++) if (f[i] !== ".") { const k = f.charCodeAt(i); c.fillStyle = pal[k < 91 ? k - 65 : k - 71]; c.fillRect(i % n, (i / n) | 0, 1, 1); }
  return cv;
});
const bake = () => (SPR ||= paint(FRAMES, PAL, S)), bakeRock = () => (ROCK ||= paint(RFRAMES, RPAL, Math.sqrt(RFRAMES[0].length)));
const bakeAxe = () => (AXE ||= paint(AFRAMES, APAL, Math.sqrt(AFRAMES[0].length)));
const at = (b, k) => [b.x + (b.tx - b.x) * k, b.y + (b.ty - 8 - b.y) * k - (b.axe ? ALIFT : b.rock ? RLIFT : LIFT) * 4 * k * (1 - k)];

export const bombMarks = (ctx, g) => {
  if (!g.bombs?.length) return;
  const now = g.time * 1000;
  ctx.save();
  for (const b of g.bombs) {
    const k = Math.max(0, Math.min(1, (now - b.at) / b.fly)), sx = b.x + (b.tx - b.x) * k, up = b.up || 31, sy = b.y + up + (b.ty + 4 - b.y - up) * k, h = 4 * k * (1 - k);
    ctx.fillStyle = `rgba(10,12,20,${(0.42 - 0.2 * h).toFixed(3)})`;
    const w = Math.round((b.rock ? 9 : 5) - 1.5 * h);
    ctx.fillRect(Math.round(sx) - w, Math.round(sy) - 1, w * 2, 2); ctx.fillRect(Math.round(sx) - w + 1, Math.round(sy) - 2, w * 2 - 2, 4);
    if (b.axe) continue;
    // the ring: broken, one pixel, closing from 34 to 22 round the hall's foot (a boulder's: to the edge of its splash)
    const r = (b.splash || 22) + 12 * (1 - k), n = b.splash ? 90 : 40;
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
  const now = g.time * 1000;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (const b of g.bombs) {
    const t = now - b.at, k = Math.max(0, Math.min(1, t / b.fly));
    if (b.axe) {
      const r = bakeAxe(), n = r.length, i = Math.floor(t / ATURN), [x, y] = at(b, k), w = r[0].width / 2;
      ctx.drawImage(r[((b.f < 0 ? -i : i) % n + n) % n], Math.round(x * 2) / 2 - w / 2, Math.round(y * 2) / 2 - w / 2, w, w);
      continue;
    }
    if (b.rock) {
      const r = bakeRock(), [x, y] = at(b, k), c = r[Math.floor(t / RTURN) % r.length], w = c.width / 2;
      ctx.drawImage(c, Math.round(x * 2) / 2 - w / 2, Math.round(y * 2) / 2 - w / 2, w, w);
      continue;
    }
    for (let i = 5; i >= 1; i--) {                       // the fuse's smoke, thinning out behind it
      const q = k - i * 0.035; if (q <= 0) continue;
      const [x, y] = at(b, q);
      ctx.fillStyle = `rgba(150,154,168,${(0.6 - i * 0.1).toFixed(2)})`;
      ctx.fillRect(Math.round(x * 2) / 2 - 0.5, Math.round(y * 2) / 2 - 0.5 - i * 0.5, i > 3 ? 1 : 1.5, i > 3 ? 1 : 1.5);
    }
    const [x, y] = at(b, k);
    ctx.drawImage(bake()[Math.floor(t / TURN) % N], Math.round(x * 2) / 2 - S / 4, Math.round(y * 2) / 2 - S / 4, S / 2, S / 2);
  }
  ctx.restore();
};
