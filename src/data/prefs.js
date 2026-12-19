// ============ GAME PREFERENCES ============
// What the player can switch about the look of a battle (the Settings
// window's Display tab), kept in localStorage. Sound has its own store
// (audio/settings.js).
//
//   shake   the board shakes on big hits (draw.js), and the castle chip
//           shakes when a foe gets through (hud.css .cg-hurt)
//   floats  the floating numbers: the board's coin pops and wall leaks
//           (draw.js), and the sums that float off the gold and castle chips
//           (hud.css .cg-float)
//
//   newSprites  always true now (owner, 2026-11-15: the switch is gone from
//           Settings; a saved false is ignored). The old painters behind it are
//           still in the code, unused, for a later cleanup.
//   weatherFx   "Weather effects" (see weatherFxOn below)
//   spellLight  "Lighting effects" in Settings (owner, 2026-12-17: the phone ran hot; the key keeps
//           its old name so a saved choice carries over). One switch for every light the game
//           lays: spells and fires lighting the figures near them, the lamps, torches and glows,
//           the time of day's colour grade and cast shadows, the Blood Moon's night shade, and the
//           realm's tint / vignette. Off = a plain, flat-lit board (the whole-board blended
//           passes are skipped); use `lightingOn()` in new code.
//
// The HUD half works through two flags on <html> (data-no-shake,
// data-no-floats) that hud.css reads, so no component needs to know.

const KEY = "crownguard.prefs.v1";
//   fps      how many times a second the battle is drawn: one of FPS_CHOICES (the main
//            loop's pacing in CrownguardGame.jsx; the game's speed is the same at each).
//            An old save's `saver: true` (the 30 switch it replaced) loads as 30.
//   showFps  the small green frame counter in the screen's upper right corner
//            60 is normal, 30 is the Power saver switch (owner, 2026-11-22: a 24 was tried for an
//            afternoon and dropped; a saved 24 loads as 30).
export const FPS_CHOICES = [30, 60];
//   newHeroes  the five heroes drawn in the new hand-pixelled style (owner, 2026-12-14; render/pix/sheetfig.js);
//            off = the sculpted heroes as before. `?oldheroes=1` in a lab URL forces the old ones.
//   renderer  "canvas" (the classic Canvas 2D drawing, the default) | "webgl" ("GPU drawing (WebGL)" in Settings,
//            owner 2026-12-19: the phone ran hot; render/gl/index.js). A failure to start WebGL falls back to
//            "canvas" for the session (GL_STATE.failed) without changing the saved choice. Any other value -> "canvas".
export const RENDERERS = ["canvas", "webgl"];
const DEFAULTS = { shake: true, floats: true, newSprites: true, spellLight: false, weatherFx: false, showFps: true, fps: 60, newHeroes: true, lightV: 1, renderer: "canvas" };

function load() {
  try {
    const raw = JSON.parse((typeof localStorage !== "undefined" && localStorage.getItem(KEY)) || "{}");
    const out = { ...DEFAULTS };
    for (const k of Object.keys(DEFAULTS)) if (typeof DEFAULTS[k] === "boolean" && typeof raw[k] === "boolean") out[k] = raw[k];
    if (FPS_CHOICES.includes(raw.fps)) out.fps = raw.fps; else if (raw.saver === true || raw.fps === 24) out.fps = 30;
    out.newSprites = true;
    out.renderer = RENDERERS.includes(raw.renderer) ? raw.renderer : "canvas";
    // (owner, 2026-12-17: "turn those lighting effects and weather to off by default"): "Lighting effects" and "Weather
    // effects" start OFF. A save from before this (no `lightV`) is moved to off once, whatever it held, since saving any
    // other setting had written the old default (on) into it; the owner's own choice after that is kept.
    if (raw.lightV !== 1) { out.spellLight = false; out.weatherFx = false; }
    out.lightV = 1;
    return out;
  } catch {
    return { ...DEFAULTS };
  }
}

export const prefs = load();
export const lightingOn = () => prefs.spellLight !== false;
// "Weather effects" (owner, 2026-12-17): off = a CHEAP storm. The rules (mud, lightning, floods, puddle strikes) are the
// engine's and never change; only the picture does: no sky darkening / cloud shadow / far and mid rain sheets / spray /
// gust curtain (one whole-board layer), 30% of the near drops, no rain past the board's edge, no wet-road film.
export const weatherFxOn = () => prefs.weatherFx !== false;
const listeners = new Set();

function apply() {
  if (typeof document === "undefined") return;
  const el = document.documentElement;
  el.toggleAttribute("data-no-shake", !prefs.shake);
  el.toggleAttribute("data-no-floats", !prefs.floats);
}
apply();

export function setPrefs(patch) {
  Object.assign(prefs, patch);
  if (!RENDERERS.includes(prefs.renderer)) prefs.renderer = "canvas";
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* private mode: fine */ }
  apply();
  for (const fn of listeners) fn(prefs);
}

// subscribe(fn) -> unsubscribe
export function onPrefs(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
