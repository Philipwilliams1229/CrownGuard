// ============ THE GATE BALLISTA (castle works), ROYAL BLUE ============
// PixelLab's machine (art/castle-ballista/, owner's pick "3. Royal blue", 2026-12-31), three looks: tiers 1-2, the shield-breaker,
// the chain harpoon. render/castle.js draws it while "New towers" is on; pix/castle-ballista.js (the sculpt) stays as the fallback.
// Drawn facing LEFT and lit from the upper left, so it is never mirrored. Its crew man is in the same drawings (owner, the same day:
// "Can you give it a worker as well that winds it up?"). Three aims (castlemarks.js balPose), three clips each:
//   wind_<aim>  he turns the crank, no bolt, the bow sprung: eight frames round (frame 0 is also the machine just fired)
//   load_<aim>  he takes a bolt, lays it in the groove and slides it home; the last frame is loaded and ready
//   idle_<aim>  loaded, he waits at the crank and now and then looks out
// The bowstring is ours, laid between the bow's drawn tips: straight when fired, hauled back a step at a time as he winds. In
// `load` and `idle` it is always hauled back, and art/castle-ballista/rig/man/build2.py has laid it in the frames, behind his arms.
import one from "./cp_ballista1.js";
import two from "./cp_ballista2.js";
import three from "./cp_ballista3.js";
import { sheetFig } from "../sheetfig.js";
import { drawCrewPix } from "../crews.js";
import { packHere } from "../sheetpacks.js";
import { newUnits } from "../newhalls/on.js";
import { balAt } from "./castlemarks.js";
import { cityOf } from "../../../data/city.js";
const LOOKS = [one, two, three].map((d, i) => sheetFig("gate-ballista" + (i + 1), d, {}));
export const newBallista = () => newUnits() && packHere(LOOKS[0].pack);
export const ballistaLook = (bal) => (bal.pin ? 2 : bal.breaker ? 1 : 0);

// the string while he winds, in the frames' own pixels from the foot [40, 63]: the bow's two tips, and where the string crosses the
// stock's top and bottom edge, [just fired, hauled to the nut]
const STR = {
  level: { u: [29, 14], t: [[29, 28], [48, 26]], b: [[29, 36], [46, 36]], l: [29, 45] },
  up: { u: [39, 10], t: [[33, 27], [50, 32]], b: [[31, 34], [46, 40]], l: [28, 43] },
  down: { u: [21, 19], t: [[28, 34], [47, 25]], b: [[31, 38], [49, 33]], l: [37, 49] },
};
const STEPS = 8, strings = new Map();
// `k` 0..STEPS hauled; `reel`: the chain's reel stands before it
const stringOf = (aim, k, reel) => {
  const key = `${aim}|${k}|${reel ? 1 : 0}`;
  let cv = strings.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas"); cv.width = 68; cv.height = 72;
  const c = cv.getContext("2d"), S = STR[aim], q = k / STEPS, mix = ([a, b]) => [Math.round(a[0] + (b[0] - a[0]) * q), Math.round(a[1] + (b[1] - a[1]) * q)];
  const P = [S.u, mix(S.t), mix(S.b), S.l];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [P[i], P[i + 1]], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    c.fillStyle = i === 1 ? "#eee9d1" : "#d3c6a0";                     // brightest where it lies across the stock
    for (let j = 0; j <= n; j++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * j / n), y = Math.round(a[1] + (b[1] - a[1]) * j / n);
      if (i === 2 && reel && x > 37 && y > 36) continue;
      c.fillRect(x, y, 1, 1);
    }
  }
  strings.set(key, cv);
  return cv;
};

// one machine on its spot. `since` ms from its own last bolt, `rate` its reload, `time` the game's clock (seconds). Fired, a breath,
// then he winds while the string comes back, lays the bolt in, and waits.
const REST = 450, CRANK = 110, SLIDE = 160, WIND = 0.7, LOOK = [0, 0, 1, 1, 0, 0, 1, 2, 2, 2, 2, 3, 1, 0];
export const drawGateBallista = (ctx, [x, y], look, aim, since, rate, time = 0) => {
  const F = LOOKS[look], load = F.CLIPS["load_" + aim].n, wound = Math.max(REST + 400, rate * WIND), [ax, ay] = balAt(!!cityOf());
  let clip = "wind_", f = 0, k = 0;
  if (since >= wound + load * SLIDE) { clip = "idle_"; f = LOOK[Math.floor(time / 0.3 + y) % LOOK.length]; }
  else if (since >= wound) { clip = "load_"; f = Math.floor((since - wound) / SLIDE); }
  else if (since > REST) { f = Math.floor((since - REST) / CRANK) % 8; k = Math.min(STEPS, Math.floor(((since - REST) / (wound - REST)) * (STEPS + 1))); }
  const X = x + ax + (since < 80 ? 1 : 0), Y = y + ay;      // the kick
  drawCrewPix(ctx, F, X, Y, 1, clip + aim, f);
  if (clip === "wind_") ctx.drawImage(stringOf(aim, k, look === 2), X - 20, Y - 31.5, 34, 36);
};
