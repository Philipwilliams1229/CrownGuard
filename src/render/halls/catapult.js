// ============ HALL: THE CATAPULT ============
// A siege engine on a wheeled bed, seen side-on in the 3/4 light. The
// mangonel's arm is winched down by the engineer at the back, a stone set in
// its cup, and when it looses it slams up into the padded stop. It GROWS:
// a rope-lashed field engine with plank wheels at one, iron-shod at two, a
// full carriage with a crate of dressed shot at three.
//   The Trebuchet stands twice as tall: a trestle, a counterweight box, a
// long arm with a sling that whips over the top. The Earthshaker hangs a
// carved granite block on it and cracks the ground; the Comet Sling chars
// its timbers over a pitch cauldron and flings its stone alight.
//   The Log Roller stops throwing: a sloped ramp and a great trimmed log,
// end-on, held by a chock the engineer knocks out with a lever. The Iron
// Drum rolls an iron-banded drum; the Powder Keg Run straps kegs to it.
//
// Pixel art: the ground, the back of the engine and its near frame are
// baked per form and facing; the arm is baked at quantised angles, so it
// swings in crisp steps; stones, sling and fire are stamped or painted live.

import { canBake } from "../buildkit.js";
import { ROPE, readiness, rope, rgba, soft, shadow, ball, glow } from "./kitB.js";
import { getStats } from "../../engine/towers.js";
import { pxArc, pxRing } from "./pixrings.js";
import * as engineerFig from "../pix/fig-engineer.js";
import { crew, drawCrewPix, loopFrame, fracFrame, markOf, crewMark } from "../pix/crews.js";
import * as catHall from "../pix/hall-catapult.js";
import { hallPix, drawHallBack, drawHallFront, stampPix, pixSprite } from "../pix/halls.js";
import { newFig, clipFrameOf } from "../pix/newhalls/index.js";
import { stampTorch } from "../torchflame.js";
import { powderHome } from "../../engine/muzzles.js";
import { drawLog, haulAt, rampAt } from "../logs.js";

// the machine: pix/hall-catapult.js, built round `spec` below. The hall
// asks for the GAME's cut of it: only what stands still, in two pictures (behind and over the
// arm or the log), no ground pad (stamped here on its own, so the bed can hop without it).
const CAT_GAME = { BOX: catHall.BOX, build: (o) => catHall.build({ ...o, game: true }) };
const CAT_WEST = { BOX: catHall.BOX, build: (o) => catHall.build({ ...o, game: true, west: true }) };   // facing west: its flag flies west

// the engineer: fig-engineer.js. Its winch clips ride WINCH's
// circle and its lever clips hold LEVER's end (the same numbers, in art pixels).
const ENG = crew("engineer", engineerFig);

const D2R = Math.PI / 180;
// the winch drum's height above the hall's y (the engineer's hands are here)
const WINCH_DY = 7;
// the engineer's feet: on the open ground in front of the near wheel
const CREW_DY = 7;
// from his feet (facing the engine): the winch's axle and the handle's throw,
// and the Log Roller's lever end (3 higher once it has knocked the chock out)
const LEVER = [5.5, -13];
// where the winch (and trigger) rope takes the arm, a share of its length
// from the pivot: near enough in that the rope leans toward the engine
const ROPE_AT = 0.4;

// The numbers of one form's engine: where the arm pivots, how long it is,
// and the angles it rests, cocks and stops at (degrees from straight up,
// positive toward the target). The engineer's head stands on the arc the
// arm's end sweeps (about -116° from the pivot, and no room in the
// footprint to step him off it), so the arm cocks ABOVE him: the mangonel's
// winched back to lie a little over level, its cup (and the stone in it)
// clear over his cap; the trebuchet's tip stops short of his cap's back.
// The stop sets where the stone leaves (update.js reads the same tip).
const spec = (t) => {
  const lvl = t.level, r4 = t.rank4 ? t.branch + t.rank4 : null;
  const hw = 10.5 + lvl * 0.5 + (t.branch ? 0.5 : 0);   // the bed's half-length: it must keep off the road
  if (t.branch === "a") return { hw, treb: true, px: 3, fh: 34, L: 26, butt: 8, cocked: -102, stop: 48, rest: 0, key: r4 || "a" };
  if (t.branch === "b") return { hw, roller: true, key: r4 || "b" };
  return { hw, px: 3, fh: 20 + lvl, L: 16 + lvl, butt: 3, cocked: lvl === 1 ? -66 : -72, stop: 40, rest: 40, key: "l" + lvl };
};

// ---- the ground it stands on ----------------------------------------------
// ---- the Log Roller's ramp ---------------------------------------------------
// The bed is a sloped plank ramp running down toward the field, deep enough
// to hold a log end-on; the log waits at the top behind a chock.
const RAMP = (x, y, f, hw) => ({ ax: x - f * (hw - 3), ay: y - 15, bx: x + f * (hw + 1), by: y - 1, d: 11, sk: -f * 3 });
const rampY = (R, px) => R.ay + ((px - R.ax) / (R.bx - R.ax)) * (R.by - R.ay);
const logSpot = (t, x, y, f, s) => {
  const R = RAMP(x, y, f, s.hw), rr = t.rank4 === "a" ? 7.4 : 7;
  const lx = R.ax + f * 9;
  return { lx, ly: rampY(R, lx) - R.d * 0.35 - rr * 0.8, rr, R };
};

// Which clip and frame he is in, from the same clocks the engine's picture runs on:
// t.cd (ms to the next shot), the form's rate, t.anim, readiness r.
//   The mangonel / trebuchet: the shot lands on `winchLoose`'s hit frame (he knocks the
// handle back, is thrown upright, watches the stone go); then he winds (`winch`: a turn
// is 8 frames, picked by the old crank phase) until the arm is down (r 0.8); then he
// stands on the handle (`winchIdle`) and, as the shot comes due, braces on it and waits.
//   The Log Roller: `heave` lands on the roll; he stands on the raised lever (`leverUp`)
// while the ramp is empty, leans it down as the chock is set (`reset`, at r 0.55), stands
// on it (`lever`) and crouches over it as the roll comes due.
//   At ease: `winchIdle` / `lever`, and at the winch two raps on a peg now and then.
const frac = (v) => v - Math.floor(v);
// The mangonel / trebuchet's reload (owner, 2026-11-17: "pick up a rock and drop it in the
// slot"): the arm is winched down by COCK_END of the reload, then he loads (`winchLoad`), the
// stone flies the last bit from his hands into the cup in LOAD_FLY ms, and only then is it loaded.
const COCK_END = 0.5, LOAD_FLY = 200;
const loadPlan = (rate) => {
  const L = ENG.CLIPS.winchLoad, start = rate * COCK_END, hit = start + L.hit * L.ms;
  return { start, hit, landed: hit + LOAD_FLY, end: start + L.ms };
};
const shotPart = (clip, cd, since) => {
  const c = ENG.CLIPS[clip], n1 = c.n - 1, hitF = Math.round(c.hit * n1), pre = c.hit * c.ms, post = (1 - c.hit) * c.ms;
  if (since < post) return { clip, f: Math.min(n1, hitF + Math.round((n1 - hitF) * (since / post))) };   // the release and its follow-through
  if (cd <= pre) return { clip, f: Math.max(0, Math.round((hitF - 1) * (1 - cd / pre))) };                // braced, waiting
  return null;
};
const engineerNow = (t, time, s, r, anim) => {
  const idle = !!t._idle, rate = getStats(t).rate || 1000, cd = Math.max(0, t.cd || 0);
  const since = !idle && cd > 0 ? rate - cd : Infinity;   // ms since the last shot
  const loop = (clip) => ({ clip, f: loopFrame(ENG, clip, time, t.id) });
  if (s.roller) {
    if (idle) return loop("lever");
    const C = ENG.CLIPS, H = C.heave;
    if (since < (1 - H.hit) * H.ms) return shotPart("heave", cd, since);
    if (anim > 0 || r < 0.55) return loop("leverUp");
    const set = (r - 0.55) * rate;                        // ms since the chock was set again
    if (cd > 0 && set < C.reset.ms) return { clip: "reset", f: fracFrame(ENG, "reset", set / C.reset.ms) };
    return shotPart("heave", cd, Infinity) || loop("lever");
  }
  if (idle) {
    const u = frac(time / 7 + t.id * 0.29);
    if (u > 0.62 && u < 0.8) { const q = frac((u - 0.62) / 0.09); return { clip: "winchRap", f: fracFrame(ENG, "winchRap", q) }; }
    return loop("winchIdle");
  }
  const L = ENG.CLIPS.winchLoose, P = loadPlan(rate);
  if (since < (1 - L.hit) * L.ms) return shotPart("winchLoose", cd, since);
  if (anim === 0 && since >= P.start && since < P.end) return { clip: "winchLoad", f: fracFrame(ENG, "winchLoad", (since - P.start) / ENG.CLIPS.winchLoad.ms) };
  if (anim === 0 && since < P.start) return { clip: "winch", f: Math.floor(frac(time * 1.45 + t.id * 0.37) * ENG.CLIPS.winch.n) % ENG.CLIPS.winch.n };
  return shotPart("winchLoose", cd, Infinity) || loop("winchIdle");
};

// ---- per-frame -----------------------------------------------------------------
const armAngle = (t, s, r) => {
  if (t.anim > 0) {
    const p = 1 - t.anim;
    if (s.treb) return s.rest + (s.stop - s.rest) * Math.pow(1 - p, 1.4) * Math.cos(p * 4);
    return s.stop + 12 * Math.sin(p * Math.PI * 2.5) * (1 - p) * (1 - p);
  }
  const k = Math.max(0, Math.min(1, (r - 0.08) / (COCK_END - 0.1)));
  const e = k * k * (3 - 2 * k);
  return s.rest + (s.cocked - s.rest) * e;
};

// ---- the new machines (PixelLab; pix/newhalls/catapult.js) -----------------------------------------------------------
// The still bed is the hall's picture; over it one frame of what moves (arm, ropes, sling, weight; or the log), picked from
// the same clocks as before: `loose` in the first moments after a shot, then the arm is winched down through `arm` by
// COCK_END of the reload, the engineer lifts a stone and tosses it in (`load`), and `full` waits with it in the cup or sling.
// The Log Roller: `loose` is the log rolling off, `arm` the next one hauled up behind the ramp while he cranks.
// The engineer's whole reload: he knocks the peg out with his mallet (the blow is the shot), stands the mallet down, winds, loads
// (not at the Log Roller), shoulders the mallet, and as the shot comes due raises it. Waiting long, he lowers it again.
// The engine's stone starts at the release, so the arm is AT its release (frame F.release) the moment it fires: the frames before
// it are only a blur of the swing, for that first instant. The log likewise has all but left the ramp when the engine's takes over.
const LOOSE_MS = 40, ROLL_MS = 22, HIT_MS = 34, RAISE = 5, BRACE_MS = 1400;
const newCatapult = (ctx, t, time, H, x, y, f) => {
  const F = H.form, key = t.branch ? t.branch + (t.rank4 || "") : String(t.level), rate = getStats(t).rate || 1000, cd = Math.max(0, t.cd || 0), anim = t.anim || 0;
  const since = cd > 0 ? rate - cd : Infinity, slow = Math.max(0.6, Math.min(1.5, rate / 3000));   // (ms since the shot; how unhurried he is)
  const M = newFig("catapult", "man"), C = M.CLIPS, roller = !!F.roller;
  const LOAD = C.load.ms * slow, start = rate * COCK_END, toss = start + C.load.hit * LOAD, landed = roller ? rate * 0.8 : toss + LOAD_FLY;
  const jolt = anim > 0.72 ? -1 : 0;
  const pic = (clip, n) => stampPix(ctx, clipFrameOf("catapult", `${clip}.${key}`, n), x, y + jolt, f);
  const count = (clip) => newFig("catapult", clip).CLIPS[key].n;
  // ---- the machine
  const nL = count("loose"), nA = count("arm"), r0 = F.release || 0, li = r0 + Math.floor(since / (roller ? ROLL_MS : LOOSE_MS));
  if (since < Infinity && li < nL) {
    if (!roller && li < r0 + 2) {
      const a = ctx.globalAlpha;
      for (let i = li === r0 ? 0 : r0; i < li; i++) { ctx.globalAlpha = a * (0.15 + (0.3 * (i + 1)) / (li + 1)); pic("loose", i); }
      ctx.globalAlpha = a;
    }
    pic("loose", li);
  } else if (since < landed) {
    const from = roller ? 0.55 : 0.1, k = Math.max(0, Math.min(1, (since / rate - from) / ((roller ? 0.8 : COCK_END) - from)));
    pic("arm", Math.min(nA - 1, Math.floor((roller ? k : k * k * (3 - 2 * k)) * nA)));
  } else pic("full", 0);
  const X = (v) => x + (f * v) / 2, Y = (v) => y + v / 2 + jolt;
  if (since >= landed) {
    if (key === "ab") {   // the Comet Sling's stone burns in its sling
      const [cx, cy] = F.cup;
      glow(ctx, X(cx), Y(cy - 4), 7, "#f08a3a", 0.6); stampTorch(ctx, X(cx), Y(cy + 4), 7, 11, time, 3, t.id);
    }
    if (key === "bb" && (t._idle || cd < rate * 0.1)) {   // the keg's fuse is lit at the last moment
      const [ux, uy] = F.fuse, fl = Math.sin(time * 30) > 0;
      glow(ctx, X(ux), Y(uy), fl ? 3 : 2.2, "#f4c060", 0.9); ctx.fillStyle = fl ? "#fff3d2" : "#f0903a"; ctx.fillRect(X(ux) - 0.5, Y(uy) - 0.5, 1, 1);
    }
  }
  if (key === "ab") for (let i = 0; i < 2; i++) { const [bx, by] = F.brazier, k = (time * 0.6 + i * 0.5 + t.id * 0.1) % 1; soft(ctx, X(bx) + Math.sin(time + i) * 2, Y(by) - 4 - k * 14, 2 + k * 3, 2 + k * 3, [[0, `rgba(60,52,58,${0.4 * (1 - k)})`], [1, "rgba(60,52,58,0)"]]); }
  drawHallFront(ctx, H, x, y, time, { id: t.id, dir: f });
  // the thump of dust at the wheels, or at the ramp's foot
  const dust = (dx, dy, rx, a) => soft(ctx, x + dx, y + dy, rx, 2.4, [[0, `rgba(190,170,130,${a})`], [1, "rgba(190,170,130,0)"]]);
  if (roller && anim > 0.2) for (let i = 0; i < 3; i++) dust(f * (F.foot[0] / 2 + 4 + i * 4 * (1.3 - anim)), F.foot[1] / 2 + 1 - i, 4 - i, 0.55 * anim);
  if (!roller && anim > 0.5) for (const sgn of [-1, 1]) dust(sgn * 17, 5, 7 * anim, 0.5 * anim);
  if (t.noFolk) return;
  // ---- the engineer
  const m = F.crew[0], mx = x + (f * m.x) / 2, my = y + m.y / 2, S = C.strike, hitF = Math.round(S.hit * (S.n - 1));
  const man = (clip, n) => drawCrewPix(ctx, M, mx, my, f, clip, Math.max(0, Math.min(C[clip].n - 1, n)));
  const fStep = 58 * slow, tDown = HIT_MS + (S.n - hitF) * fStep, tSet = tDown + C.set.ms * slow, busy = roller ? rate * 0.8 : start + LOAD, tUp = busy + C.set.ms * 0.8;
  if (cd > 0 || t._idle) t._braced = null; else t._braced ??= time;
  const waited = t._braced == null ? 0 : (time - t._braced) * 1000;
  if (since < HIT_MS) man("strike", RAISE);
  else if (since < tDown) man("strike", hitF + Math.floor((since - HIT_MS) / fStep));
  else if (since < tSet) man("set", Math.floor(((since - tDown) / (tSet - tDown)) * C.set.n));
  else if (since < (roller ? busy : start)) man("wind", loopFrame(M, "wind", time, t.id));
  else if (since < busy) man("load", Math.floor(((since - start) / LOAD) * C.load.n));
  else if (since < tUp) man("set", C.set.n - 1 - Math.floor(((since - busy) / (tUp - busy)) * C.set.n));
  else if (!t._idle && cd < 260 && waited < BRACE_MS) man("strike", waited > BRACE_MS - 260 ? Math.round(RAISE * (BRACE_MS - waited) / 260) : Math.round(RAISE * (1 - cd / 260)));
  else man("idle", loopFrame(M, "idle", time, t.id));
  // the stone on its way from his hands into the cup or the sling
  if (!roller && since >= toss && since < landed) {
    const [hx, hy] = C.load.toss || [24, -58], u = (since - toss) / LOAD_FLY, x0 = mx + (f * hx) / 2, y0 = my + hy / 2;
    stampPix(ctx, clipFrameOf("catapult", "stone.fly", 0), x0 + (X(F.cup[0]) - x0) * u, y0 + (Y(F.cup[1]) - y0) * u - Math.sin(u * Math.PI) * 4);
  }
};

// ---- the new Log Roller: its ramp turns to the bearing you set ----------------------------------------------------------
// (owner, 2026-12-24: "reoriented 360 degrees ... It looks weird to have logs roll off the side of the platform")
// Sixteen headings: nine pictures, "b.0" (up the screen) .. "b.4" (across) .. "b.8" (down it), and their mirrors. The bearing is
// the engine's own (update.js: the flag, else logAim, else due east). There is ONE log, the game's (render/logs.js), always at the
// exact bearing: it waits across the top, the engine's takes over on the slope, and the next is hauled up the ramp's back.
const HAUL = [0.5, 0.78];
export const logBearing = (t) => (t.rally ? Math.atan2(t.rally.y - t.y, t.rally.x - t.x) : t.logAim != null ? t.logAim : t._roll || 0);   // (_roll: a copy of the hall painted without its flag, the raise's)
const newRoller = (ctx, t, time) => {
  // a copy of the hall painted at 0, 0 (the frozen hall's ice, rimefx.js) keeps the bearing it was last seen with
  const a = t.x || t.y ? (t._roll = logBearing(t)) : t._roll, ca = Math.cos(a), sa = Math.sin(a);
  const idx = Math.max(0, Math.min(8, Math.round(Math.atan2(sa, Math.abs(ca)) / (Math.PI / 8)) + 4));
  const dir = idx === 0 || idx === 8 ? powderHome(t) : ca >= 0 ? 1 : -1;   // straight up or down the screen either way round is true: his side is the one away from the road
  const H = hallPix("catapult", CAT_GAME, { branch: t.branch + (t.rank4 || ""), rank4: "." + idx }, 0, {});
  const F = H.form, st = getStats(t), rate = st.rate || 1000, cd = Math.max(0, t.cd || 0), anim = t.anim || 0, x = t.x, y = t.y;
  t._head = dir * (idx + 1);   // (which picture: for any cache keyed by the hall's look)
  const since = cd > 0 ? rate - cd : Infinity, k = Math.max(0, Math.min(1, (since / rate - HAUL[0]) / (HAUL[1] - HAUL[0])));
  const log = (s, up, spin, cold) => drawLog(ctx, { id: t.id, x: x + ca * s, y: y + sa * s - up, a, spin, w: st.logWidth || 22, stun: st.logStun || 0, blast: st.logBlast || 0, speed: 118, _ramp: true, _cold: cold }, time);
  const [s0, up0] = rampAt(0), lit = t._idle || cd < rate * 0.1;
  // the log on its way up: two ropes from the ramp's top round its ends; behind the ramp when the back is the far side
  const ropes = (s, up) => {
    ctx.fillStyle = "#6e583c";
    for (const q of [-7, 7]) {
      const x0 = x - ca * 9.5 - sa * q, y0 = y - sa * 9.5 + ca * q - 15.5, x1 = x + ca * s - sa * q, y1 = y + sa * s + ca * q - up - 5, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let i = 0; i <= n; i++) ctx.fillRect(Math.round((x0 + ((x1 - x0) * i) / n) * 2) / 2, Math.round((y0 + ((y1 - y0) * i) / n) * 2) / 2, 0.5, 0.5);
    }
  };
  const hauling = k > 0 && k < 1, [hs, hup, below] = hauling ? haulAt(k) : [0, 0, false], hid = hauling && below && sa > -0.1;
  const m = F.crew[0], M = newFig("catapult", "man");
  const man = () => { if (!t.noFolk) rollerMan(ctx, t, time, M, x + (dir * m.x) / 2, y + m.y / 2, dir, since, cd, rate); };
  if (F.manBack) man();
  if (hid) log(hs, hup, -hs, true);
  drawHallBack(ctx, H, x, y, time, { id: t.id, dir });
  if (hauling) { if (!hid) log(hs, hup, -hs, true); if (below) ropes(hs, hup); }
  else if (since >= rate * HAUL[1]) log(s0, up0, 0, !lit);
  drawHallFront(ctx, H, x, y, time, { id: t.id, dir });
  // dust where the log leaves the ramp
  if (anim > 0.2) for (let i = 0; i < 3; i++) { const d = 15 + i * 4 * (1.3 - anim), q = (i - 1) * 6; soft(ctx, x + ca * d - sa * q, y + sa * d + ca * q + 1, 4 - i * 0.5, 2.4, [[0, `rgba(190,170,130,${0.5 * anim})`], [1, "rgba(190,170,130,0)"]]); }
  if (!F.manBack) man();
};
// his reload at the ramp: the peg knocked out, the mallet stood down, the crank while the next log comes up, the mallet shouldered
const rollerMan = (ctx, t, time, M, mx, my, f, since, cd, rate) => {
  const C = M.CLIPS, S = C.strike, slow = Math.max(0.6, Math.min(1.5, rate / 3000)), hitF = Math.round(S.hit * (S.n - 1)), fStep = 58 * slow;
  const man = (clip, n) => drawCrewPix(ctx, M, mx, my, f, clip, Math.max(0, Math.min(C[clip].n - 1, n)));
  const tDown = HIT_MS + (S.n - hitF) * fStep, tSet = tDown + C.set.ms * slow, busy = rate * (HAUL[1] + 0.02), tUp = busy + C.set.ms * 0.8;
  if (cd > 0 || t._idle) t._braced = null; else t._braced ??= time;
  const waited = t._braced == null ? 0 : (time - t._braced) * 1000;
  if (since < HIT_MS) man("strike", RAISE);
  else if (since < tDown) man("strike", hitF + Math.floor((since - HIT_MS) / fStep));
  else if (since < tSet) man("set", Math.floor(((since - tDown) / (tSet - tDown)) * C.set.n));
  else if (since < busy) man("wind", loopFrame(M, "wind", time, t.id));
  else if (since < tUp) man("set", C.set.n - 1 - Math.floor(((since - busy) / (tUp - busy)) * C.set.n));
  else if (!t._idle && cd < 260 && waited < BRACE_MS) man("strike", waited > BRACE_MS - 260 ? Math.round(RAISE * (BRACE_MS - waited) / 260) : Math.round(RAISE * (1 - cd / 260)));
  else man("idle", loopFrame(M, "idle", time, t.id));
};

export const drawCatapult = (ctx, t, time) => {
  // t.noFolk (the build, buildanim.js): the hall without its people
  const x = t.x, y = t.y;
  const s = spec(t), hw = s.hw;
  const r4 = t.rank4 ? t.branch + t.rank4 : null;
  const f = Math.cos(t.lastAim || 0) >= 0 ? 1 : -1;   // at rest, still the way of the last throw
  const bake = canBake();
  const r = readiness(t);
  const anim = t.anim || 0;
  const id5 = t.id % 5;
  const form = `${t.level}|${t.branch}|${t.rank4}|${f}`;
  // ---- the machine (render/pix/hall-catapult.js): its BACK picture
  // here, its FRONT (the near frame and wheels, the ramp's near rail) over the arm or the log. It
  // faces +x; a hall that faces west is baked with flip and drawn mirrored, so the sun stays put.
  // The arm, stone, counterweight and log are its own small pictures, stamped live below at the
  // old pivot and angles; the ropes, sling, chock, lever, dust and the engineer are as before.
  const flip = f < 0, fo = { level: t.level, branch: t.branch || null, rank4: t.rank4 || null };
  const H = bake ? hallPix("catapult", flip ? CAT_WEST : CAT_GAME, fo, 0, { flip }) : null;
  const pic = (name, make) => pixSprite(`cat${name}|${form}`, make);
  // the whole bed hops when the arm lets go
  const jolt = anim > 0.72 ? -1 : 0;
  if (H?.isNew && s.roller && (x || y || t._roll != null)) return newRoller(ctx, t, time);   // (a menu's portrait stands at 0, 0: it keeps the one picture)
  if (H?.isNew) { drawHallBack(ctx, H, x, y + jolt, time, { id: t.id, dir: f }); return newCatapult(ctx, t, time, H, x, y, f); }
  // the engineer's clip and frame (null: no crew), and where his fists hold the handle. (After the new towers' way out: asking
  // where his fists are SCULPTS him, and they never draw him.)
  const now = !t.noFolk ? engineerNow(t, time, s, r, anim) : null;
  const grip = now ? crewMark(ENG, now.clip, now.f, "grip", f, "engineer") : null;
  if (H) {
    if (H.shadow) stampPix(ctx, H.shadow, x, y);
    stampPix(ctx, pic("ground", () => catHall.ground(fo, flip)), x, y, f);
    drawHallBack(ctx, H.still || (H.still = { ...H, shadow: null }), x, y + jolt, time, { id: t.id, dir: f });
  }
  const frontLayer = () => { if (H) drawHallFront(ctx, H, x, y + jolt, time, { id: t.id, dir: f }); };

  if (s.roller) {
    const { lx, ly, rr } = logSpot(t, x, y, f, s);
    // the log waits; after a release the ramp stands empty until the winch
    // has hauled the next one up, and it settles into place
    const loaded = anim === 0 && r > 0.55;
    if (loaded) {
      const k = Math.min(1, (r - 0.55) / 0.25);
      const back = (1 - k) * 7;
      const shake = !t._idle && r > 0.93 ? (Math.sin(time * 38) > 0 ? 0.5 : 0) : 0;
      if (H) stampPix(ctx, pic("log", () => catHall.log(fo, flip)), lx - f * back + shake, ly - back * 0.45 + jolt, f);
      // the Powder Keg Run lights its fuse at the last moment
      if (r4 === "bb" && (r > 0.9 || t._idle)) {
        const fl = Math.sin(time * 30) > 0;
        const fx = lx + f * 1.7, fy = ly - rr * 0.85 - 13;
        glow(ctx, fx, fy, fl ? 3 : 2.2, "#f4c060", 0.9);
        ctx.fillStyle = fl ? "#fff3d2" : "#f0903a"; ctx.fillRect(fx - 0.5, fy - 0.5, 1, 1);
      }
    } else if (anim > 0.4) {
      // dust where it left the lip
      const R = RAMP(x, y, f, hw);
      for (let i = 0; i < 3; i++) soft(ctx, R.bx + f * (4 + i * 4) * (1 - anim + 0.3), R.by + 1 - i, 4 - i, 2.5 - i * 0.5, [[0, `rgba(190,170,130,${0.55 * anim})`], [1, "rgba(190,170,130,0)"]]);
    }
    frontLayer();
    // the chock and its lever: set, or knocked out
    const R = RAMP(x, y, f, hw);
    const cx = lx + f * (rr + 1.5), cy = rampY(R, cx) - 2;
    const out = anim > 0 || r < 0.55;
    ctx.fillStyle = "#4e3520";
    if (!out) { ctx.fillRect(cx - 1.4, cy - 3, 2.8, 3.6); ctx.fillStyle = "#6a4a2e"; ctx.fillRect(cx - 1.4, cy - 3, 1, 3.6); }
    else { ctx.fillRect(cx - 2, cy + 0.5, 3.6, 1.8); }
    // (the lever ends in the engineer's hands: no engineer, no lever)
    let hx = x - f * (hw + 1 - LEVER[0]), hy = y + CREW_DY + LEVER[1] + (out ? -3 : 0);
    if (grip) { hx = x - f * (hw + 1) + grip[0]; hy = y + CREW_DY + grip[1]; }   // the new engineer: the lever ends in his fists, wherever they are
    if (!t.noFolk) {
      ctx.strokeStyle = "#241a26"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx - f * 1, cy + 1); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.strokeStyle = "#8a6238"; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(cx - f * 1, cy + 1); ctx.lineTo(hx, hy); ctx.stroke();
    }
  } else {
    const deg = Math.round(armAngle(t, s, r) / 6) * 6;
    const a = deg * D2R, ux = f * Math.sin(a), uy = -Math.cos(a);
    const px = x + f * s.px, py = y - s.fh + 1 + jolt;
    const tx = px + ux * s.L, ty = py + uy * s.L;
    // release: a smear of air where the arm just was
    if (anim > 0.5) {
      const a1 = Math.atan2(uy, ux), sweep = 1.1;
      const a0 = a1 - f * sweep;
      ctx.lineCap = "round";
      for (const [rr, al, w] of [[s.L - 1, 0.5, 1.8], [s.L * 0.7, 0.3, 1.2]]) {
        const lo = f > 0 ? a0 : a1, hi = f > 0 ? a1 - 0.12 : a0;
        pxArc(ctx, px, py, rr, rr, `rgba(255,243,210,${al * (anim - 0.5) * 2})`, { a0: Math.min(lo, hi), a1: Math.max(lo, hi), th: w > 1.5 ? 3 : 2 });
      }
    }
    if (H) stampPix(ctx, pixSprite(catHall.armKey(fo, deg, flip), () => catHall.arm(fo, deg, flip)), px, py, f);

    const rate = getStats(t).rate || 1000, since = t._idle || !(t.cd > 0) ? Infinity : rate - t.cd, P = loadPlan(rate);
    const loaded = anim === 0 && since >= P.landed;
    let cup;
    if (s.treb) {
      // the sling: hanging from the tip while it winds and while it waits
      // cocked, the stone in its pouch (a sling laid back in a trough on the
      // bed ran its rope from the tip straight through the engineer's head),
      // whipping out over the top as it looses. Cocked (-102), the tip is out
      // past his back and high, so the pouch and its stone hang up and clear
      // of his cap even while he still leans into the crank.
      let sx, sy;
      if (anim > 0) { sx = tx + ux * 9 + f * 4 * anim; sy = ty + uy * 9 - 3 * anim; }
      else { sx = tx + Math.sin(time * 2.5) * (loaded ? 0.4 : 0.8); sy = ty + 7; }
      cup = [sx, sy - 1.8];
      rope(ctx, tx, ty, sx, sy, anim > 0 ? 0 : 1.5, ROPE, 0.8);
      ball(ctx, sx, sy, 2.2, 1.6, "#6a4a2e", { hi: 0.35, lo: 0.4 });
      if (loaded) {
        if (H) stampPix(ctx, pic("shot", () => catHall.shot(fo, flip)), sx, sy - 1.8, f);
        if (r4 === "ab") comet(ctx, sx, sy - 1.8, time);
      }
      // the winch rope to the arm while it cocks: it takes the arm near the
      // pivot, so it leans in toward the engine, clear of the engineer's face
      if (anim === 0) rope(ctx, x - f * (hw - 3), y - WINCH_DY + jolt, px + ux * s.L * ROPE_AT, py + uy * s.L * ROPE_AT, 0.5, ROPE, 0.7);
    } else {
      cup = [tx - uy * f * 0.5, ty - 2.6];
      if (loaded && H) stampPix(ctx, pic("shot", () => catHall.shot(fo, flip)), cup[0], cup[1], f);
      // the winch rope takes the arm near the pivot, so it leans in toward
      // the engine with air in front of the engineer's face, never across
      // it to the cup
      if (anim === 0 && r < 0.95) rope(ctx, x - f * (hw - 3), y - WINCH_DY + jolt, px + ux * s.L * ROPE_AT, py + uy * s.L * ROPE_AT, 0.3, ROPE, 0.7);
    }
    frontLayer();
    // the counterweight hangs plumb from the short end, out in front
    if (s.treb) {
      const wx = px - ux * s.butt, wy = py - uy * s.butt;
      if (H) stampPix(ctx, pic("weight", () => catHall.weight(fo, flip)), wx, wy, f);
    }
    if (!s.treb && anim === 0 && r >= 0.95 && !t._idle) {
      // cocked and trembling: the rope is taut to the trigger
      ctx.strokeStyle = "rgba(240,224,180,0.95)"; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(x - f * (hw - 3), y - WINCH_DY); ctx.lineTo(px + ux * s.L * ROPE_AT, py + uy * s.L * ROPE_AT); ctx.stroke();
    }
    // a thump of dust at the wheels as it looses
    t._cup = cup; t._load = anim === 0 && since < P.landed ? { since, P } : null;
    if (anim > 0.5) for (const sgn of [-1, 1]) soft(ctx, x + sgn * (hw - 1), y + 5, 6 * anim, 2.4, [[0, `rgba(190,170,130,${0.5 * anim})`], [1, "rgba(190,170,130,0)"]]);
  }
  // Comet Sling: the cauldron smokes and glows under
  if (r4 === "ab") {
    const cx = x - f * (hw - 2);
    for (let i = 0; i < 2; i++) { const k = ((time * 0.6 + i * 0.5 + t.id * 0.1) % 1); soft(ctx, cx + Math.sin(time + i) * 2, y - 18 - k * 14, 2 + k * 3, 2 + k * 3, [[0, `rgba(60,52,58,${0.4 * (1 - k)})`], [1, "rgba(60,52,58,0)"]]); }
  }
  // ---- the engineer, at the winch behind the bed
  // Cranking, his hands ride the winch handle round (CREW_FRAMES baked
  // turns, his body hauling from the hips); at the Log Roller he holds the
  // lever that knocks the chock out and heaves on it as the log goes. At ease
  // he rests on the handle, breathes, looks about, and now and then raps a
  // peg home on the drum (it sparks on the rap).
  if (t.noFolk) return;
  const ex = x - f * (hw + 1), ey = y + CREW_DY;
  if (now) {
    if (!s.roller) {
      // the winch's crank and its handle, at the turn his fists are on
      // (loading, his hands are off it: the handle stays where he left it)
      const hg = now.clip === "winchLoad" ? crewMark(ENG, "winchIdle", 0, "grip", f, "engineer") : grip;
      const ax = x - f * (hw - 3), ay = y - WINCH_DY, gx = ex + hg[0], gy = ey + hg[1];
      ctx.strokeStyle = "#241a26"; ctx.lineWidth = 1.2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(gx, gy); ctx.stroke();
      ctx.fillStyle = "#241a26"; ctx.fillRect(gx - 1, gy - 1, 2, 2);
      ctx.fillStyle = "#8a909c"; ctx.fillRect(gx - 0.5, gy - 0.5, 1, 1);
    }
    // the stones: the next one waits at his feet; in the load he carries it, then it flies to the cup
    const ld = !s.roller && t._load, LC = ENG.CLIPS.winchLoad;
    const stone = (sx, sy) => { if (H) stampPix(ctx, pixSprite(`catshot|${form}`, () => catHall.shot(fo, flip)), sx, sy, f); };
    const pick = crewMark(ENG, "winchLoad", Math.round(0.34 * (LC.n - 1)), "grip", f, "engineer");
    const lp = ld && ld.since >= ld.P.start ? (ld.since - ld.P.start) / LC.ms : -1;
    const carried = lp >= 0.34 && lp < LC.hit;
    if (!s.roller && !carried && !(ld && ld.since >= ld.P.hit)) stone(ex + pick[0], ey + pick[1] - 0.6);
    const rec = drawCrewPix(ctx, ENG, ex, ey, f, now.clip, now.f, { variant: "engineer" });
    if (carried) stone(ex + grip[0], ey + grip[1] - 0.8);
    else if (ld && ld.since >= ld.P.hit && t._cup) {
      // in flight: from where his hands let go to the cup, over a little arc
      const rel = crewMark(ENG, "winchLoad", Math.round(LC.hit * (LC.n - 1)), "grip", f, "engineer");
      const u = Math.min(1, (ld.since - ld.P.hit) / LOAD_FLY), x0 = ex + rel[0], y0 = ey + rel[1] - 0.8;
      stone(x0 + (t._cup[0] - x0) * u, y0 + (t._cup[1] - y0) * u - Math.sin(u * Math.PI) * 4);
    }
    if (now.clip === "winchRap") {
      // the rap sparks where his fist lands on the peg
      const R = ENG.CLIPS.winchRap, hitF = Math.round(R.hit * (R.n - 1));
      if (now.f === hitF || now.f === hitF + 1) { const m = markOf(rec, "fist", f); glow(ctx, ex + m[0], ey + m[1], 2.5, "#ffe08a", 0.9); }
    }
    return;
  }
};

// A stone wrapped in burning pitch.
const comet = (ctx, x, y, time) => {
  glow(ctx, x, y - 1, 6, "#f08a3a", 0.75);
  const fl = Math.sin(time * 22) > 0 ? 1 : 0;
  ctx.fillStyle = "#f4c060"; ctx.fillRect(x - 1, y - 4 - fl, 2, 2);
  ctx.fillStyle = "#fff3d2"; ctx.fillRect(x - 0.5, y - 2.5, 1, 1);
};
