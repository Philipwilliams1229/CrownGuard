// The battle canvas's drawing context, Canvas 2D or WebGL (owner, 2026-12-19: "the webgl sounds like the right
// move"; the phone ran hot). Every painter draws through the same Canvas 2D calls either way: with the WebGL
// renderer on, the context they get is a GLCtx (render/gl/glctx.js), which turns those calls into GPU draws
// (images and rectangles straight to the GPU, the rest painted on a small scratch canvas and handed over).
//
//   battleContext(canvas)  the context draw() paints with this frame (GLCtx or the canvas's own "2d")
//   endFrame(ctx)          draw() calls it last: the GL context sends what is still queued
//   glContextFor(canvas, { preserveDrawingBuffer })   a GLCtx on any canvas (labs), or null if WebGL2 fails
//   GL_STATE               { failed, reason, epoch }: a failure (no WebGL2, context lost) turns the renderer off
//                          for the session and bumps `epoch`; the game keys its canvas on it, so a fresh canvas
//                          (which can take a "2d" context) replaces the dead one
//   onRendererChange(fn)   called after a failure (fn(GL_STATE)); returns an unsubscribe
//   releaseBattleCanvas(cv) the game calls it when its battle canvas leaves the page: the GL context goes at once
//                          (a browser keeps only ~16 live WebGL contexts, and the oldest is force-lost)
//   GLSTATS                last frame's counts (draw calls, uploads, fallback paints, texture MB) for the perf sample
//
// A canvas keeps the kind of context it was first given: switching the setting needs a new canvas element
// (CrownguardGame.jsx keys the battle canvas on the renderer and GL_STATE.epoch).
import { prefs } from "../../data/prefs.js";
import { GLCtx, GLSTATS } from "./glctx.js";

export { GLSTATS };
export const GL_STATE = { failed: false, reason: null, epoch: 0 };
const subs = new Set();
export const onRendererChange = (fn) => { subs.add(fn); return () => subs.delete(fn); };

// prefs.renderer: "canvas" (the default) | "webgl"
export const wantsGL = () => prefs.renderer === "webgl" && !GL_STATE.failed;

const KIND = new WeakMap();   // canvas -> "gl" | "2d" (a canvas can never change kind)
const GLS = new WeakMap();    // canvas -> GLCtx
const BATTLE = new Set();     // the GL contexts battleContext made (the game's), disposed when their canvas goes

function disposeBattles(keep) {
  for (const c of BATTLE) {
    if (c === keep) continue;
    if (keep && c._canvas.isConnected) continue;
    BATTLE.delete(c);
    try { c.dispose(); } catch { /* */ }
  }
}
export function releaseBattleCanvas(canvas) {
  const c = canvas && GLS.get(canvas);
  if (!c || !BATTLE.has(c)) return;
  BATTLE.delete(c);
  try { c.dispose(); } catch { /* */ }
}

export function failGL(reason, err) {
  if (GL_STATE.failed) return;
  GL_STATE.failed = true; GL_STATE.reason = reason; GL_STATE.epoch++;
  disposeBattles(null);   // the game swaps in a 2D canvas; free the GPU's share now
  try { console.warn("[crownguard] WebGL renderer off:", reason, err || ""); } catch { /* */ }
  // the crash recorder (dynamic: labs and sims never load it)
  import("../../native/crashlog.js").then((m) => m.noteCrash && m.noteCrash("webgl", err || new Error(reason), { reason })).catch(() => {});
  for (const fn of subs) { try { fn(GL_STATE); } catch { /* */ } }
}

export function glContextFor(canvas, opts = {}) {
  if (!canvas) return null;
  const have = GLS.get(canvas);
  if (have) return have;
  if (KIND.get(canvas) === "2d") return null;
  let c = null;
  try { c = new GLCtx(canvas, { ...opts, onLost: (why) => failGL(why) }); } catch (err) { c = null; if (!opts.quiet) failGL("WebGL2 unavailable", err); }
  if (!c || !c.ok) return null;
  KIND.set(canvas, "gl"); GLS.set(canvas, c);
  return c;
}

export function battleContext(canvas) {
  const kind = KIND.get(canvas);
  if (kind === "gl") {
    const c = GLS.get(canvas);
    if (c && c.ok && !GL_STATE.failed) { c.beginFrame(); return c; }
    return null;   // a dead GL canvas: nothing can be drawn on it; the game swaps in a new canvas (epoch)
  }
  if (kind !== "2d" && wantsGL()) {
    const c = glContextFor(canvas);
    if (c) { BATTLE.add(c); disposeBattles(c); c.beginFrame(); return c; }
  }
  const ctx = canvas.getContext("2d");
  if (ctx) KIND.set(canvas, "2d");
  return ctx;
}

export function endFrame(ctx) {
  if (ctx && ctx.present) {
    try { ctx.present(); } catch (err) { failGL("present failed", err); }
  }
}
