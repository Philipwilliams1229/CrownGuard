// ============ RENDER: THE NEXT BOARD, MADE READY AHEAD ============
// A level's first frame paints its whole board once (the land past it, the ground, every tree, the bridges, the castle, the
// hour's light): one stop of a second and more after the tap on March On. All of that is known as soon as the player looks at
// the level's card, so the campaign map has it painted while they read: the same bakes, asked for in the first frame's own
// order, run a few milliseconds at a time (every one of them is written in steps, steps.js). Nothing here keeps a picture:
// they land in the painters' own caches, and draw() goes on with whatever is only part done. So the board is the same to the
// pixel however far this came, and there is only ever one board held: the level's realm and sun are chosen when its turn
// starts (the last board's pictures go back at that moment, as they would at the level's start), and startLevel leaves the
// choice alone if this is still the board it wants (boardReady).
//
//   prepareBoard(realm, sun, view)  this is the board to make ready (begun again only if it is another one)
//   stepBoard(ms)                   a slice of it; true while there is more to do
//   dropBoard()                     no more of it, please: what is done stays done, the rest is the first frame's again
//   boardReady(realm, sun)          are these the realm and the sun it chose, untouched since?
import { REALM, selectRealm } from "../data/maps.js";
import { DAY, setDay } from "../data/sun.js";
import { RES } from "../data/constants.js";
import { DECOR } from "../data/terrain.js";
import { PTS } from "../engine/path.js";
import { VIEW, setView } from "./view.js";
import { OVH, ovhOn } from "./overhaul/index.js";
import { apronSteps, drawApronFront } from "./apron.js";
import { groundSteps, drawRoadLive } from "./world.js";
import { drawWaterLive } from "./water.js";
import { bridgeSteps, drawBridges, pushBridgeFronts } from "./bridge.js";
import { drawSpawn, drawTree, forgetGate, spawnSteps } from "./scenery.js";
import { castleReady, drawCastle, drawCastleGround } from "./castle.js";
import { dayGradeSteps } from "./daygrade.js";
import { lightingOn } from "../data/prefs.js";
import { release } from "./release.js";

// a battle with nobody in it, for the painters that ask (`dry`: this is no frame of a battle, only a board being made ready)
const EMPTY = { dry: true, time: 0, towers: [], enemies: [], effects: [], grounds: [], bands: [], projectiles: [], weather: null, hover: null, lives: 1 };
// What stands on the ground and lives on it: each painter keeps its own sprites and makes them the first time it draws, so
// each is asked to draw once, in draw()'s own order, on a canvas nobody sees.
export function* restSteps() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 8;
  const ctx = cv.getContext("2d"), ovh = ovhOn();
  ctx.imageSmoothingEnabled = false;
  ctx.scale(RES, RES); ctx.translate(-VIEW.x0, -VIEW.y0);
  const g = EMPTY;
  try {
    yield* spawnSteps();
    yield;
    yield* ovh ? OVH.bridgesReady(ctx) : bridgeSteps();   // (first: the overhaul's water asks where the piles stand)
    yield;
    if (ovh) OVH.waterLive(ctx, g); else drawWaterLive(ctx, g);
    yield;
    drawRoadLive(ctx, g);
    yield;
    if (ovh) OVH.bridgesBack(ctx, g); else drawBridges(ctx, g);
    yield;
    drawSpawn(ctx, 0, REALM.spawn);
    yield;
    // (sorted as draw() sorts them: a few sprites are shared by pieces of nearly one size and made to the first that asks)
    const standing = DECOR.map((d) => ({ y: d.y + 14, fn: () => drawTree(ctx, d, 0) }));
    if (ovh) { OVH.drawables(standing, ctx, g); yield; OVH.bridgeFronts(standing, ctx); } else pushBridgeFronts(standing, ctx);
    yield;
    standing.sort((a, b) => a.y - b.y);
    for (const d of standing) { d.fn(); yield; }
    drawApronFront(ctx);
    if (lightingOn() && DAY.on) yield* dayGradeSteps();
    yield;
    drawCastleGround(ctx, 0, 1);
    yield;
    yield* castleReady();
    drawCastle(ctx, 0, 1);
  } finally { release(cv); }
}

function* boardSteps(me) {
  setView(me.view);
  if (!me.pts) { selectRealm(me.realm); setDay(me.sun); forgetGate(); me.pts = PTS; }
  yield;
  // (as draw() begins: the wood has so many different trees to deal and gives them to whoever asks first, so the board's own
  // must ask before the land past it does, or an outlying tree would stand there, and throw its shadow, in another shape)
  if (ovhOn()) OVH.frame(EMPTY);
  yield;
  yield* apronSteps();
  yield* groundSteps();
  yield* restSteps();
}

const STATS = { steps: 0, ms: 0, worst: 0 };
let B = null;   // { realm, sun, view, pts, it }: `pts` its road, once chosen (a new array each time a realm is); `it` null when done
export const boardReady = (realm, sun) => !!B && B.pts === PTS && B.realm === realm && REALM.id === realm && B.sun === sun && DAY.id === sun;
export const dropBoard = () => { B?.it?.return(); B = null; };
const sameView = (a, b) => a.x0 === b.x0 && a.y0 === b.y0 && a.x1 === b.x1 && a.y1 === b.y1;
export const prepareBoard = (realm, sun, view) => {
  const mine = boardReady(realm, sun);
  if (B && B.realm === realm && B.sun === sun && (mine || !B.pts) && sameView(B.view, view)) return;
  dropBoard();
  B = { realm, sun, view, pts: mine ? PTS : null, it: null };   // (the same board on a screen that has turned: only the land past it is painted again)
  STATS.steps = STATS.ms = STATS.worst = 0;
  B.it = boardSteps(B);
};
export const stepBoard = (ms) => {
  if (!B?.it) return false;
  if (B.pts && !boardReady(B.realm, B.sun)) { B = null; return false; }   // (somebody chose another board since)
  const t0 = performance.now(), me = B;   // (a painter that fails is left to the battle, which fails its frame and says so)
  try {
    for (let t = t0; ;) {
      const over = me.it.next().done, n = performance.now();
      STATS.steps++; STATS.ms += n - t; STATS.worst = Math.max(STATS.worst, n - t); t = n;
      if (over) { me.it = null; return false; }
      if (n - t0 >= ms) return true;
    }
  } catch (err) { console.error("board ahead", err); me.it = null; return false; }
};
export const aheadStats = () => (B ? { realm: B.realm, sun: B.sun, done: !B.it, ready: boardReady(B.realm, B.sun), ...STATS } : null);   // (labs)
