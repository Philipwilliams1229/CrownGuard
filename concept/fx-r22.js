// Round 22 of the effects concepts (2026-11-30): the Flak Crew's air burst. See art/briefs/flak-crew.md.
// TODAY is what the game draws now: the ground charge's blast ("keg") and its iron shards, drawn up at the flier.
import { NW, BATS, SHADOW_DY, FRAME_MS } from "./fx-r22-kit.js";
import { rigFrame } from "/src/render/rigs.js";
import { drawBlast, drawProjectile } from "/src/render/fx.js";
import { PX } from "/src/render/paint.js";
import * as A from "./fx-r22-a.js";
import * as B from "./fx-r22-b.js";
import * as C from "./fx-r22-c.js";
import * as AF from "./fx-r22-a-fix.js";
import * as BF from "./fx-r22-b-fix.js";
import * as CF from "./fx-r22-c-fix.js";
const W = (c, fn) => { c.save(); c.scale(1 / 1, 1 / 1); c.scale(PX, PX); fn(); c.restore(); };
// the flight, drawn as the game draws a flier: its shadow on the ground, its body in the air, flapping
const bats = (c, e) => {
  for (const [k, [x, y]] of BATS.entries()) {
    c.fillStyle = "rgba(30,24,36,0.22)";
    c.beginPath(); c.ellipse(x + 1, y + SHADOW_DY, 7, 2.5, 0, 0, Math.PI * 2); c.fill();
  }
  for (const [k, [x, y]] of BATS.entries()) {
    const s = rigFrame("bat", "walk", (e.i + k * 3) % 8);
    c.drawImage(s.cv, Math.round(x - s.ax * PX), Math.round(y + 6 - s.ay * PX));
  }
};
const today = (c, e) => {
  const t = e.i * FRAME_MS, fx = { type: "keg", x: 0, y: 0, r: 14, life: 320, ttl: 320 - t };
  if (fx.ttl > 0) W(c, () => { drawBlast(c, fx, "g"); drawBlast(c, fx, "a"); });
  // its 14 shards fly out along the ground's squashed ring, as burstCharge launches them (seeded here)
  for (let i = 0; i < 14; i++) {
    const a = 0.4 + i * (Math.PI * 2 / 14), reach = 60 * (0.9 + ((i * 37) % 10) / 50), sp = 260 * (0.75 + ((i * 53) % 10) / 20);
    const d = sp * t / 1000; if (d > reach) continue;
    const ex = Math.cos(a), ey = Math.sin(a) * 0.8;
    const p = { kind: "frag", sx: 0, sy: 0, x: ex * d, y: ey * d, tx: ex * reach, ty: ey * reach, total: Math.hypot(ex, ey) * reach, angle: Math.atan2(ey, ex), v: i & 3 };
    W(c, () => drawProjectile(c, p, t / 1000));
  }
};
const wrap = (fn) => (c, e) => { bats(c, e); fn(c, e); };
export const ROWS22 = [{
  id: "flak22", label: "The Flak Crew's air burst (round 22)", group: "Round 22", threeABC: true, ...NW,
  get note() { return "A charge bursting in the air among a flight of bats (bat 0 in the middle is its mark). TODAY: the ground charge's blast and shards drawn up at the flier. A (Opus): " + A.note + " B (Opus): " + B.note + " C (Fable): " + C.note; },
  today: wrap(today), A: wrap((c, e) => A.paint(c, e)), B: wrap((c, e) => B.paint(c, e)), C: wrap((c, e) => C.paint(c, e)),
}, {
  // the same three after Fable's fix recipes (art/briefs/flak-crew.md, "Fixes"), kept beside the originals
  id: "flak22fix", label: "The Flak Crew's air burst, fixed (round 22)", group: "Round 22", threeABC: true, ...NW,
  get note() { return "A, B and C after the fix pass. A: " + AF.note + " B: " + BF.note + " C: " + CF.note; },
  today: wrap(today), A: wrap((c, e) => AF.paint(c, e)), B: wrap((c, e) => BF.paint(c, e)), C: wrap((c, e) => CF.paint(c, e)),
}];
