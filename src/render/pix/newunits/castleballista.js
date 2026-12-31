// ============ THE GATE BALLISTA (castle works), ROYAL BLUE ============
// PixelLab's machine (art/castle-ballista/, owner's pick "3. Royal blue", 2026-12-31), three looks: tiers 1-2, the shield-breaker,
// the chain harpoon. render/castle.js draws it while "New towers" is on; pix/castle-ballista.js (the sculpt) stays as the fallback.
// Drawn facing LEFT and lit from the upper left, so it is never mirrored. Three aims (castlemarks.js balPose), two clips each:
//   wind_<aim>  the crank turning, no bolt, the bow sprung: a ring of four (frame 0 is also the machine just fired)
//   load_<aim>  the bolt sliding home from the winch, the last frame loaded and ready
// The bowstring is ours, laid between the bow's drawn tips: straight when fired, hauled back a step at a time as the crank turns.
import one from "./cp_ballista1.js";
import two from "./cp_ballista2.js";
import three from "./cp_ballista3.js";
import { sheetFig } from "../sheetfig.js";
import { drawCrewPix } from "../crews.js";
import { packHere } from "../sheetpacks.js";
import { newUnits } from "../newhalls/on.js";
import { BAL_AT } from "./castlemarks.js";
const LOOKS = [one, two, three].map((d, i) => sheetFig("gate-ballista" + (i + 1), d, {}));
export const newBallista = () => newUnits() && packHere(LOOKS[0].pack);
export const ballistaLook = (bal) => (bal.pin ? 2 : bal.breaker ? 1 : 0);

// the string, in the frames' own pixels from the foot [40, 63]: the bow's two tips and where the string crosses the stock's top
// and bottom edge, [just fired, hauled to the nut]
const STR = {
  level: { u: [[29, 14], [34, 13]], t: [[29, 28], [48, 26]], b: [[29, 36], [46, 36]], l: [[29, 45], [34, 43]] },
  up: { u: [[39, 10], [42, 12]], t: [[33, 27], [50, 32]], b: [[31, 34], [46, 40]], l: [[28, 43], [29, 45]] },
  down: { u: [[21, 19], [22, 19]], t: [[28, 34], [47, 25]], b: [[31, 38], [49, 33]], l: [[37, 49], [37, 48]] },
};
const STEPS = 8, strings = new Map();
// `k` 0..STEPS hauled; `bent`: the bow's arms are drawn in their bent pose (the load clip); `reel`: the chain's reel stands before it
const stringOf = (aim, k, bent, reel) => {
  const key = `${aim}|${k}|${bent ? 1 : 0}|${reel ? 1 : 0}`;
  let cv = strings.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas"); cv.width = 68; cv.height = 72;
  const c = cv.getContext("2d"), S = STR[aim], q = k / STEPS, mix = ([a, b]) => [Math.round(a[0] + (b[0] - a[0]) * q), Math.round(a[1] + (b[1] - a[1]) * q)];
  const P = [S.u[bent ? 1 : 0], mix(S.t), mix(S.b), S.l[bent ? 1 : 0]];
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

// one machine on its spot. `since` ms from its own last bolt, `rate` its reload: fired, a breath, then the crank turns while the
// string comes back, the bolt slides home, and it waits, loaded.
const REST = 450, CRANK = 130, SLIDE = 140, WIND = 0.72;
export const drawGateBallista = (ctx, [x, y], look, aim, since, rate) => {
  const F = LOOKS[look], load = F.CLIPS["load_" + aim].n, wound = Math.max(REST + 400, rate * WIND);
  let clip = "wind_", f = 0, k = 0;
  if (since >= wound) { clip = "load_"; k = STEPS; f = Math.min(load - 1, Math.floor((since - wound) / SLIDE)); }
  else if (since > REST) { f = Math.floor((since - REST) / CRANK) % 4; k = Math.min(STEPS, Math.floor(((since - REST) / (wound - REST)) * (STEPS + 1))); }
  const X = x + BAL_AT[0] + (since < 80 ? 1 : 0), Y = y + BAL_AT[1];      // the kick
  drawCrewPix(ctx, F, X, Y, 1, clip + aim, f);
  ctx.drawImage(stringOf(aim, k, clip === "load_", look === 2), X - 20, Y - 31.5, 34, 36);
};
