// ============ THE RIVER WATCH'S SKIFFS AND THE SKYKNIGHT, as PixelLab drew them ============ ("New towers" on)
// Their frames ride in their halls' sheets (newhalls/riverwatch, newhalls/falconry; art/halls/game/<kind>/prep.py). A boat is
// two layers at one anchor: the hull with the rower at his oar (`row`), and the man in the bow (`hold` standing ready, `gun` a
// shot and its reload; `ease` the frame he rests his gun in). Seven looks, one a form; only the drawing is here: where she
// rows, whom she shoots and when are the engine's (update.js, "the River Watch").
import { formKey, newHalls, HALL_DATA } from "../newhalls/on.js";
import { newFig } from "../newhalls/index.js";
import { drawCrewPix, loopFrame, shotFrame } from "../crews.js";
import { noteSkiff } from "./skiff-muzzle.js";
import { fillWet } from "../../waterreach.js";

const half = (v) => Math.round(v * 2) / 2;
const CLIP_OF = { 1: "skiff", 2: "skiff", 3: "skiff" };
export const drawNewSkiff = (ctx, u, t, ay, time, { underway, hunting, since, rate, turned }) => {
  if (!newHalls("riverwatch")) { noteSkiff(u, null); return false; }
  const key = formKey(t), who = CLIP_OF[key] || "skiff_" + key, B = HALL_DATA.riverwatch.boats[t.branch ? key : "base"];
  if (!B) return false;
  noteSkiff(u, B.muzzle);
  const fig = newFig("riverwatch", who), C = fig.CLIPS, dir = u.face < 0 ? -1 : 1, pots = C.gun.hit > 0, clock = time + u.id * 0.29;
  const rowF = underway ? loopFrame(fig, "row", clock) : 0;
  if (!underway && C.rest) drawCrewPix(ctx, fig, u.x, ay, dir, "rest", loopFrame(fig, "rest", clock));
  else drawCrewPix(ctx, fig, u.x, ay, dir, "row", rowF);
  if (C.flag) drawCrewPix(ctx, fig, u.x, ay, dir, "flag", loopFrame(fig, "flag", clock));
  // the man in the bow, off the attack clock
  const D = Math.min(C.gun.ms, rate * 0.96), n = C.gun.n;
  let clip = "hold", f = underway ? rowF : pots ? loopFrame(fig, "hold", clock) : 0;
  if (pots) { if (since < rate && (hunting || since < D)) { clip = "gun"; f = shotFrame(fig, "gun", rate - since, rate); if (f === 0) { clip = "hold"; f = loopFrame(fig, "hold", clock); } } }
  else if (since < D) { clip = "gun"; f = Math.min(n - 1, Math.floor((since / D) * n)); }
  else if (B.ease != null) {
    const k = Math.min(1, turned / 0.32);          // no mark: the gun comes down across him; a mark: up to his cheek again
    if (!hunting) { clip = "gun"; f = Math.round(n - 1 - (n - 1 - B.ease) * k); }
    else if (k < 1) { clip = "gun"; f = Math.round(B.ease + (n - 1 - B.ease) * k); }
  }
  drawCrewPix(ctx, fig, u.x, ay, dir, clip, f);
  // the water the oar works: a curl of foam round the blade, stronger as it is pulled aft
  if (underway) {
    const b = B.blade[rowF], bx = u.x + dir * b[0] / 2, by = ay + b[1] / 2, pull = rowF === 0 || rowF > 4;
    ctx.fillStyle = `rgba(226,240,246,${pull ? 0.8 : 0.5})`;
    fillWet(ctx, half(bx - (pull ? 2.5 : 1.5)), half(by - 0.5), pull ? 5 : 3, 0.5);
    if (pull) fillWet(ctx, half(bx + dir * 2), half(by - 1.5), 1, 0.5);
  }
  return true;
};

// The Skyknight: the falconer on her eagle. Cruising she beats her wings; on a strafing pass (eg.passAt) the sword goes up in
// the dive and comes down on the stroke (frame 7 at STRIKE_MS); in a duel (eg.latched) a blow a beat from eg.blowAt.
const SEEN = new WeakMap(), HIT = 7, DUEL = [7, 8, 9, 11, 12, 13, 4, 5, 6];
export const drawNewEagle = (ctx, t, eg, dir, time, rate, STRIKE_MS, PASS_MS) => {
  if (!newHalls("falconry")) return false;
  const fig = newFig("falconry", "sky"), ms = time * 1000, N = fig.CLIPS.strike.n;
  let m = SEEN.get(eg); if (!m || time < m.at) SEEN.set(eg, (m = { at: time, lift: 0, from: time }));
  // PixelLab's nest stands higher than the old one: wheeling home over it she keeps above its rim (the picture alone is lifted)
  const pass = eg.passAt != null && ms - eg.passAt < PASS_MS + 60;   // (a pass cut short by the end of the wave: back to the wingbeat)
  const home = !pass && !eg.latched && eg.targetId == null && Math.hypot(eg.x - t.x, eg.y - t.y + 44) < 60;
  m.lift += ((home ? 32 : 0) - m.lift) * Math.min(1, Math.max(0, time - m.at) * 3.5); m.at = time;
  let clip = "fly", f;
  if (pass) { const s = ms - eg.passAt; clip = "strike"; f = s < STRIKE_MS ? Math.floor((Math.max(0, s) / STRIKE_MS) * HIT) : Math.min(N - 1, HIT + Math.floor(((s - STRIKE_MS) / (PASS_MS - STRIKE_MS)) * (N - HIT))); }
  else if (eg.latched && ms - (eg.blowAt ?? -1e9) < rate * 1.2) { clip = "strike"; f = DUEL[Math.min(DUEL.length - 1, Math.floor(((ms - eg.blowAt) / rate) * DUEL.length))]; }
  if (clip === "fly") { if (m.clip !== "fly") m.from = time; f = loopFrame(fig, "fly", time - m.from); }
  m.clip = clip;
  drawCrewPix(ctx, fig, eg.x, eg.y + 10 - m.lift, dir, clip, f);
  return m.lift || 0.001;
};
