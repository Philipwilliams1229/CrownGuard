// a rough example of a castle built with castle-3d-kit.js (its shape, not its design): newcastle=3d-sample in a tools/shot.mjs query
import { makeCastle3 } from "/concept/castle-3d-kit.js";
const plan = (S, { gy }) => {
  const M = 0.12, g = S.at(772, gy + 10, 42);
  g.box(0, 0, 0, 50, 24, 40, { moss: M, feat: [{ on: "s", u: 0, v: 0, w: 24, h: 29, kind: "gate", arch: "point", deep: 8, frame: 2.4 }] });
  g.corbels(0, 0, 38, [50, 24]); g.box(0, 0, 40, 53, 27, 2.5); g.merlons(0, 0, 42.5, 53, 27);
  for (const x of [-31, 31]) { g.cyl(x, 6, 0, 14, 50, { moss: M, feat: [{ on: 15, v: 22, w: 1.4, h: 6, kind: "slit" }] }); g.corbels(x, 6, 48, 14); g.cyl(x, 6, 50, 16, 3); g.ring(x, 6, 53, 16); }
  g.box(0, 12.6, 25, 8, 0.6, 15, { mat: "cloth", tail: 3 });
  const n = S.at(796, gy - 70, 0); n.cyl(10, 0, 0, 24, 80, { moss: M, feat: [-30, 5, 40].map((on) => ({ on, v: 58, w: 3.4, h: 8, kind: "window", arch: true })) }); n.corbels(10, 0, 78, 24); n.cyl(10, 0, 80, 27, 4); n.cone(10, 0, 84, 29, 48, { flare: 1 });
  const bal = [-31, 31].map((x) => S.stand(g, x, 7, 53)), bow = [-14, 14].map((x) => S.stand(g, x, 6, 42.5));
  return { flags: [[...n.p(10, 0, 130), "standard"]], torches: [g.p(-15, 13, 16), g.p(15, 13, 16)], spots: { bow, ballista: bal, wizard: [], mason: [], sentry: null } };
};
export const { drawCastleGround, drawCastle, drawCastleWorks, bakeCastleRun, resetWorksBakes, resetCastleBakes, piece, blockEdges, finishStone, bakeMs } = makeCastle3({ pitch: 32, plan });
