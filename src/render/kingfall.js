// ============ THE GOBLIN KING'S FALL (engine/goblinking.js kingFalls) ============
// His death clip plays once where he stood (PixelLab's, from the side he faced: he sinks, the crown rolls clear, he lies still), the
// crown and he rest a moment, and both fade. Round him the tribes break: each foe still on the field stands a beat, turns, and runs for
// the nearest trees in his own walk, faster than he ever marched, gone at the board's edge. All of it is a picture: the engine has
// already let them go. Sorted with the actors (draw.js), so men and halls stand in front of them and behind them as they should.
import { drawEnemy } from "./enemies.js";
import { drawRig } from "./rigs.js";
import { W, H } from "../data/constants.js";
import { VIEW } from "./view.js";
import { PIX } from "./pix/pixrigs.js";
const FADE = 700;
export const kingSkin = (face) => (face < 0 ? "goblinkingLeft" : "goblinking");
export const pushKingFall = (drawables, ctx, g) => {
  const tms = g.time * 1000;
  for (const fx of g.effects) {
    if (fx.type === "kingfall") {
      const t = fx.life - fx.ttl, skin = kingSkin(fx.face), ms = PIX[skin].fig.CLIPS.death.ms;
      drawables.push({ y: fx.y + 10, fn: () => { const a = ctx.globalAlpha; ctx.globalAlpha = a * Math.min(1, fx.ttl / FADE); drawRig(ctx, skin, fx.x, fx.y + fx.size * 0.55, fx.face, "clip:death", Math.min(1, t / ms)); if (t < 110) drawRig(ctx, skin, fx.x, fx.y + fx.size * 0.55, fx.face, "clip:death", 0, "white", 0.8); ctx.globalAlpha = a; } });
    } else if (fx.type === "flee") {
      const e = fx.e, run = Math.max(0, fx.life - fx.ttl - fx.wait) / 1000, go = run < 0.35 ? run * run / 0.7 : run - 0.175, x = fx.x + fx.vx * go, y = fx.y + fx.vy * go;
      if (x < VIEW.x0 - 40 || x > W + 20 || y < VIEW.y0 - 50 || y > VIEW.y1 + 60) continue;
      drawables.push({ y: y + 10 + (e.flying ? 1000 : 0), fn: () => {
        e.gait = (fx.g0 ??= e.gait || 0) + Math.hypot(x - fx.x, y - fx.y) / 14; e.x = x; e.y = y; if (run > 0 && Math.abs(fx.vx) > 12) e.face = fx.vx < 0 ? -1 : 1;
        const a = ctx.globalAlpha; ctx.globalAlpha = a * Math.min(1, fx.ttl / 400); drawEnemy(ctx, e, g.time, tms); ctx.globalAlpha = a;
      } });
    }
  }
};
// a man booted down the road flies in a low arc, thrown over on his back at the top of it (the engine moves him along the ground)
export const kicked = (ctx, u, g, fn) => {
  const r = u.haul; if (!r?.kick) return fn();
  const k = Math.max(0, Math.min(1, (g.time * 1000 - r.at) / r.ms)), up = 18 * 4 * k * (1 - k), a = 1.35 * Math.sin(Math.PI * k) * (r.x1 < r.x0 ? -1 : 1);
  ctx.save(); ctx.translate(u.x, u.y - up); ctx.rotate(a); ctx.translate(-u.x, -u.y); fn(); ctx.restore();
};
