import { makeCastle } from "/concept/castle-td-live.js";
import { stamp, ART, KEY } from "/concept/castle-td-kit.js";
const plan = (S, { gy, tier, ya, yb }) => {
  S.box(749, ya - 20, 850, yb + 90, 9); S.merlons(749, ya - 20, 754, yb + 90, 9); S.moss(754, ya, 812, yb + 40);
  S.gate({ gy, east: 850 });
  for (const y of [gy - 62, gy + 58]) { S.disc(772, y, 26, 15, { band: 7 }); S.ring(772, y, 26, 15); }
  const c = S.at(815, gy - 30, 30); S.disc(815, gy - 30, 18, 26); S.cone(815, gy - 30, 21, 26, 10, { trim: "gold" });
  return { flags: [[...S.at(815, gy - 30, 36), "standard"]], torches: [[740, gy - 46], [740, gy + 14]], burn: [], perches: [] };
};
const spots = (gy) => ({ bow: [[775, gy - 42], [775, gy - 12], [775, gy - 110], [775, gy + 100]], ballista: [[772, gy - 70], [772, gy + 50]], wizard: [[790, gy - 150], [790, gy + 140]], mason: [[790, gy + 180, 1], [790, gy + 210, 1]], sentry: [828, gy + 60, gy + 160] });
export const { drawCastleGround, drawCastle, drawCastleWorks, bakeCastleRun, resetWorksBakes, resetCastleBakes, piece, blockEdges, finishStone, bakeMs } = makeCastle({ plan, spots });
