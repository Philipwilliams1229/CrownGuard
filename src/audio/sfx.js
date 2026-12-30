// ============ SOUND ============
// Every sound in the game, synthesized live — no audio files. Oscillators,
// filtered noise and envelopes, in the same spirit as the pixel art: small,
// hand-made, and readable at a glance.
//
// Design rules:
//   - the AudioContext is created lazily on the first play after a user
//     gesture (browsers demand it), and everything no-ops headless so the
//     sim harness can import the engine without ears.
//   - busy sounds are GATED: an archer volley may ask for forty twangs a
//     second and receive maybe eight. Each sound carries its own window.
//   - every note gets a little random pitch drift, so repetition doesn't
//     turn into a machine gun.
//
// Volume, mute and the per-effect switches live in settings.js (saved in
// localStorage); the pause menu and the sound lab (/sound.html) talk to this
// module. music.js shares this module's AudioContext (sfx.audio()).

import { settings, saveSettings, onSettings, effectOff } from "./settings.js";
import { VOICES, DRUMS } from "./instruments.js";
import { midiToFreq } from "./notation.js";
import { voiced, letGo } from "./tidy.js";

const HEADLESS = typeof window === "undefined" || !(window.AudioContext || window.webkitAudioContext);

const store = settings;

let ctx = null;
let master = null;
let t0 = 0;                     // start offset, so a render can lay sounds end to end
let voices = 0;                 // live sources, for the safety cap
const lastAt = {};              // per-sound gate timestamps

// A gentle compressor on the way out, so a pile of horns and hits can't clip.
function limiter(c) {
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.15;
  return comp;
}

function boot(tap = false) {
  if (HEADLESS) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = store.muted ? 0 : store.vol;
    master.connect(limiter(ctx)).connect(ctx.destination);
  }
  wake(tap);
  return ctx;
}

// The context must be RUNNING before anything is built (2026-11-26, owner's iPhone: 23,174 sound nodes still
// plugged in after 25 min and the game at 19 frames a second). iOS stops a context as "suspended" or, its own
// word, "interrupted" (a call, Siri, another app's sound, a device that won't start: "Failed to start the audio
// device"); its clock stands still, so nothing built then ever ends. Before, only "suspended" was ever woken and
// sounds were built regardless. Now a stopped context is asked to wake (a second apart at most, its refusal
// caught), and until it runs, effects are skipped, not piled up. A real tap (`tap`: music.js unlock) never waits
// for that second: a browser may agree only during a finger's touchend or a click, and the finger landing a moment
// before, or the battle's own sounds, had already spent the slot.
let wokeAt = -1e9;
const ask = (what) => { try { ctx[what]?.()?.catch?.(() => { /* refused: tried again on the next sound or tap */ }); } catch { /* same */ } };
function wake(tap = false) {
  if (!ctx || store.muted || ctx.state === "running" || ctx.state === "closed") return;
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (!tap && now - wokeAt < 1000) return;
  wokeAt = now;
  ask("resume");
}
const running = () => !!ctx && ctx.state === "running";

const save = saveSettings;
// The Sound settings, live: the Effects slider and Sound on / off set the way out at once (the panel only writes the
// store), and with Sound off or the page hidden the whole context stops, music and rain with it, so the phone isn't
// mixing silence. (resume() is asked whatever the state says: a suspend() still on its way reads "running".)
function heed() {
  if (!ctx) return;
  master.gain.value = store.muted ? 0 : store.vol;
  ask(store.muted || document.hidden ? "suspend" : "resume");
}
if (!HEADLESS) { onSettings(heed); document.addEventListener("visibilitychange", heed); }

// A sound may fire again only after its window has passed.
function gate(name, ms) {
  const now = (typeof performance !== "undefined" ? performance.now() : Date.now());
  if (lastAt[name] && now - lastAt[name] < ms) return false;
  lastAt[name] = now;
  return true;
}

const drift = (f, pct = 0.06) => f * (1 + (Math.random() * 2 - 1) * pct);

// ---- building blocks ---------------------------------------------------

// One oscillator with an attack/decay envelope and optional pitch slide.
function tone({ type = "square", f = 440, to = null, dur = 0.15, gain = 0.2, attack = 0.005, delay = 0, curve = "exp" }) {
  if (!ctx || voices > 28) return;
  const t = ctx.currentTime + t0 + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(Math.max(20, f), t);
  if (to != null) {
    if (curve === "exp") o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    else o.frequency.linearRampToValueAtTime(Math.max(20, to), t + dur);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  voices++;
  o.start(t);
  o.stop(t + dur + 0.02);
  letGo([o, g], () => { voices--; });   // unplugged once it has played (tidy.js: WebKit never frees a connected node)
}

// A burst of filtered noise: the game's thuds, booms and squelches.
let noiseBuf = null;
function noise({ dur = 0.2, gain = 0.2, type = "lowpass", from = 2000, to = 300, q = 0.8, delay = 0 }) {
  if (!ctx || voices > 28) return;
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + t0 + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const fl = ctx.createBiquadFilter();
  fl.type = type;
  fl.Q.value = q;
  fl.frequency.setValueAtTime(from, t);
  fl.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(fl).connect(g).connect(master);
  voices++;
  src.start(t, Math.random());
  src.stop(t + dur + 0.02);
  letGo([src, fl, g], () => { voices--; });
}

// A bell: a fundamental and two inharmonic partials, left to ring.
function bell(f, dur = 1.1, gain = 0.2) {
  for (const [ratio, amt] of [[1, 1], [2.76, 0.5], [5.4, 0.22]]) {
    tone({ type: "sine", f: f * ratio, dur: dur * (1 - ratio * 0.09), gain: gain * amt, attack: 0.002 });
  }
}


// Play a music-orchestra voice as a sound effect ("horn", "bell", "harp"...),
// pitched by MIDI note, so the fanfares match the score's instruments.
function inst(name, midi, dur = 0.3, gain = 0.7, delay = 0) {
  if (!ctx || voices > 28) return;
  voiced(ctx, (c) => VOICES[name]?.(c, master, midiToFreq(midi), ctx.currentTime + t0 + delay, dur, gain));
}
function drum(hit, gain = 0.8, delay = 0) {
  if (!ctx || voices > 28) return;
  voiced(ctx, (c) => DRUMS[hit]?.(c, master, ctx.currentTime + t0 + delay, gain));
}

// ---- the library -------------------------------------------------------
// Each entry: the synth recipe, and how often it may fire (gate ms).

const LIB = {
  // building & economy
  place:     { ms: 90,  fn: () => { noise({ dur: 0.1, gain: 0.3, from: 900, to: 150 }); tone({ type: "sine", f: 130, to: 55, dur: 0.16, gain: 0.4 }); inst("lute", 60, 0.2, 0.5, 0.05); } },
  upgrade:   { ms: 90,  fn: () => { inst("harp", 76, 0.2, 0.7); inst("harp", 83, 0.3, 0.7, 0.07); inst("celesta", 95, 0.3, 0.45, 0.07); } },
  evolve:    { ms: 200, fn: () => { [72, 76, 79].forEach((m, i) => inst("harp", m, 0.4, 0.7, i * 0.06)); inst("strings", 67, 0.5, 0.8); inst("bell", 91, 1, 0.6, 0.2); } },
  ascend:    { ms: 300, fn: () => { [72, 76, 79, 84, 88].forEach((m, i) => inst("harp", m, 0.4, 0.7, i * 0.06)); inst("brass", 79, 0.5, 0.7, 0.2); inst("bell", 96, 1.2, 0.7, 0.3); } },
  sell:      { ms: 150, fn: () => { inst("celesta", 88, 0.2, 0.7); inst("celesta", 81, 0.25, 0.6, 0.07); } },
  coin:      { ms: 80,  fn: () => { inst("celesta", 96 + Math.round(Math.random() * 2) * 2, 0.15, 0.55); } },

  // the horn and the tide
  horn:      { ms: 400, fn: () => { inst("horn", 55, 0.5, 0.9); inst("horn", 62, 0.5, 0.8, 0.02); inst("brass", 67, 0.45, 0.5, 0.18); } },
  // zone IV (the Rimewater): a longship's war horn off the sea, the squall's
  // wind getting up, and a hall shrouded in ice (engine/rime.js, weather.js)
  seaHorn:   { ms: 1200, fn: () => { inst("horn", 38, 1.3, 0.9); inst("horn", 45, 1.1, 0.7, 0.35); noise({ dur: 1.2, gain: 0.05, type: "lowpass", from: 500, to: 120 }); } },
  gust:      { ms: 2500, fn: () => { noise({ dur: 2.2, gain: 0.07, type: "bandpass", from: 300, to: 1400, q: 0.8 }); noise({ dur: 1.6, gain: 0.04, type: "bandpass", from: 1800, to: 600, q: 1.2, delay: 0.5 }); } },
  // the zones' weather (engine/weather.js): fog bell, thunder and its crack,
  // the grave mist's moan, the eruption's rumble and a falling rock's whistle
  fogbell:   { ms: 2000, fn: () => { bell(196, 2.2, 0.12); noise({ dur: 1.6, gain: 0.03, type: "lowpass", from: 400, to: 150 }); } },
  thunder:   { ms: 2500, fn: () => { noise({ dur: 2.4, gain: 0.22, type: "lowpass", from: 260, to: 50 }); tone({ type: "sine", f: 55, to: 32, dur: 1.8, gain: 0.25 }); } },
  crack:     { ms: 150, fn: () => { noise({ dur: 0.12, gain: 0.35, type: "highpass", from: 3000, to: 900 }); noise({ dur: 1.2, gain: 0.18, type: "lowpass", from: 500, to: 60, delay: 0.08 }); } },
  moan:      { ms: 2500, fn: () => { tone({ type: "sine", f: 147, to: 131, dur: 1.8, gain: 0.08 }); tone({ type: "sine", f: 220, to: 196, dur: 1.6, gain: 0.05, delay: 0.3 }); noise({ dur: 1.8, gain: 0.03, type: "bandpass", from: 500, to: 300, q: 2 }); } },
  rumble:    { ms: 2500, fn: () => { noise({ dur: 2.2, gain: 0.2, type: "lowpass", from: 180, to: 40 }); tone({ type: "sawtooth", f: 40, to: 30, dur: 1.6, gain: 0.08 }); } },
  // a Powder Works charge with wet powder: a hiss of steam and a sputter (weather.js misfire)
  fizzle:    { ms: 200, fn: () => { noise({ dur: 0.55, gain: 0.07, type: "highpass", from: 5200, to: 2400 }); noise({ dur: 0.18, gain: 0.05, type: "bandpass", from: 900, to: 300, q: 2, delay: 0.04 }); tone({ type: "sine", f: drift(420), to: 180, dur: 0.25, gain: 0.03, delay: 0.05 }); } },
  whistle:   { ms: 300, fn: () => { tone({ type: "sine", f: 1800, to: 500, dur: 0.9, gain: 0.05 }); } },
  shroud:    { ms: 250, fn: () => { [2093, 1568, 1245].forEach((f, i) => tone({ type: "triangle", f: drift(f, 0.03), dur: 0.22, gain: 0.07, delay: i * 0.05 })); noise({ dur: 0.35, gain: 0.06, type: "highpass", from: 6000, to: 3000 }); } },
  bossHorn:  { ms: 900, fn: () => { inst("horn", 43, 1.0, 1); inst("horn", 50, 1.0, 0.9); inst("brass", 55, 0.9, 0.6, 0.25); drum("c", 0.6, 0.0); noise({ dur: 0.9, gain: 0.08, from: 400, to: 60 }); } },
  waveClear: { ms: 900, fn: () => { inst("brass", 67, 0.12, 0.8); inst("brass", 71, 0.12, 0.8, 0.1); inst("brass", 74, 0.45, 0.9, 0.2); inst("harp", 79, 0.6, 0.7, 0.2); inst("bell", 86, 0.9, 0.5, 0.3); } },
  won:       { ms: 2000, fn: () => { [60, 64, 67, 72].forEach((m, i) => { inst("brass", m, 0.18, 0.85, i * 0.14); inst("horn", m - 12, 0.2, 0.7, i * 0.14); }); inst("brass", 76, 0.9, 0.9, 0.6); inst("strings", 72, 1.2, 0.9, 0.6); inst("bell", 96, 1.5, 0.7, 0.6); drum("c", 0.7, 0.6); drum("k", 0.8, 0.6); } },
  lost:      { ms: 2000, fn: () => { inst("strings", 57, 0.7, 0.9); inst("horn", 45, 0.7, 0.9); inst("strings", 53, 1.1, 0.9, 0.55); inst("horn", 41, 1.1, 0.9, 0.55); inst("bell", 65, 1.5, 0.5, 0.55); noise({ dur: 1.0, gain: 0.05, from: 500, to: 60, delay: 0.4 }); } },
  leak:      { ms: 250, fn: () => { tone({ f: 220, dur: 0.08, gain: 0.2 }); tone({ f: 220, dur: 0.08, gain: 0.2, delay: 0.11 }); tone({ type: "sine", f: 110, to: 60, dur: 0.2, gain: 0.3, delay: 0.02 }); } },

  // towers at work
  arrow:     { ms: 50,  fn: () => { tone({ type: "triangle", f: drift(880), to: 240, dur: 0.07, gain: 0.08 }); noise({ dur: 0.07, gain: 0.05, type: "bandpass", from: 2600, to: 1400, q: 1.5 }); } },
  bolt:      { ms: 160, fn: () => { tone({ type: "triangle", f: drift(440), to: 110, dur: 0.16, gain: 0.2 }); noise({ dur: 0.08, gain: 0.1, type: "highpass", from: 1200, to: 2400 }); } },
  catapult:  { ms: 200, fn: () => { tone({ type: "sawtooth", f: 90, to: 45, dur: 0.18, gain: 0.12 }); noise({ dur: 0.22, gain: 0.08, type: "bandpass", from: 300, to: 900, q: 1.2 }); } },
  rock:      { ms: 90,  fn: () => { noise({ dur: 0.28, gain: 0.25, from: 1600, to: 120 }); tone({ type: "sine", f: 90, to: 40, dur: 0.22, gain: 0.3 }); } },
  boom:      { ms: 90,  fn: () => { noise({ dur: 0.32, gain: 0.26, from: 2800, to: 160 }); tone({ type: "sine", f: 110, to: 42, dur: 0.26, gain: 0.3 }); } },
  frost:     { ms: 110, fn: () => { [1245, 1568, 1865].forEach((f, i) => tone({ type: "triangle", f: drift(f, 0.02), dur: 0.14, gain: 0.07, delay: i * 0.02 })); noise({ dur: 0.1, gain: 0.04, type: "highpass", from: 5000, to: 8000 }); } },
  arcane:    { ms: 110, fn: () => { tone({ type: "sine", f: 500, to: 900, dur: 0.09, gain: 0.12 }); tone({ type: "sine", f: 900, to: 300, dur: 0.14, gain: 0.12, delay: 0.08 }); } },
  zap:       { ms: 90,  fn: () => { tone({ type: "sawtooth", f: drift(1900), to: 180, dur: 0.11, gain: 0.13 }); noise({ dur: 0.06, gain: 0.09, type: "highpass", from: 3800, to: 6000 }); } },
  spike:     { ms: 140, fn: () => { tone({ type: "square", f: drift(2100), to: 1500, dur: 0.05, gain: 0.06 }); noise({ dur: 0.04, gain: 0.05, type: "highpass", from: 4000, to: 7000 }); } },
  shatter:   { ms: 90, fn: () => { [2637, 3520, 3136].forEach((f, i) => tone({ type: "triangle", f, dur: 0.12, gain: 0.05, delay: i * 0.025 })); noise({ dur: 0.16, gain: 0.07, type: "highpass", from: 6500, to: 3000 }); } },
  nova:      { ms: 300, fn: () => { [1568, 1976, 2349].forEach((f, i) => tone({ type: "sine", f, dur: 0.4, gain: 0.06, delay: i * 0.03 })); noise({ dur: 0.3, gain: 0.05, type: "highpass", from: 4500, to: 9000 }); } },
  firenova:  { ms: 300, fn: () => { noise({ dur: 0.3, gain: 0.2, from: 2400, to: 200 }); tone({ type: "sawtooth", f: 160, to: 60, dur: 0.24, gain: 0.14 }); } },

  // steel on steel
  clink:     { ms: 90,  fn: () => { tone({ type: "triangle", f: drift(2400, 0.1), dur: 0.03, gain: 0.09 }); noise({ dur: 0.025, gain: 0.06, type: "highpass", from: 5000, to: 8000 }); } },
  tink:      { ms: 120, fn: () => { tone({ type: "triangle", f: drift(3200, 0.05), dur: 0.05, gain: 0.1 }); } },
  hit:       { ms: 100, fn: () => { noise({ dur: 0.05, gain: 0.12, from: 1100, to: 300 }); tone({ type: "sine", f: drift(150, 0.1), to: 80, dur: 0.07, gain: 0.16 }); } },
  crunch:    { ms: 70,  fn: () => { noise({ dur: 0.09, gain: 0.14, from: 1300, to: 220 }); } },
  enemyBolt: { ms: 120, fn: () => { tone({ type: "triangle", f: drift(660), to: 220, dur: 0.08, gain: 0.08 }); } },

  // the new workshops
  trapSnap:  { ms: 90,  fn: () => { tone({ type: "square", f: 200, to: 70, dur: 0.07, gain: 0.25 }); noise({ dur: 0.05, gain: 0.15, type: "highpass", from: 2500, to: 5000 }); } },
  falcon:    { ms: 120, fn: () => { tone({ type: "triangle", f: drift(2300), to: 1500, dur: 0.07, gain: 0.09 }); tone({ type: "triangle", f: drift(1900), to: 1000, dur: 0.09, gain: 0.08, delay: 0.06 }); } },
  // the covert: a whisper of steel, in and out before the ear believes it
  stab:      { ms: 130, fn: () => { noise({ dur: 0.05, gain: 0.16, type: "highpass", from: 3200, to: 6200 }); tone({ type: "sine", f: 1250, to: 520, dur: 0.08, gain: 0.11 }); tone({ type: "triangle", f: 340, to: 170, dur: 0.06, gain: 0.1, delay: 0.03 }); } },
  // a crude musket: the crack, then the roll of it off the hills
  musket:    { ms: 320, fn: () => { noise({ dur: 0.06, gain: 0.3, type: "highpass", from: 1800, to: 600 }); tone({ type: "square", f: 160, to: 48, dur: 0.12, gain: 0.22 }); noise({ dur: 0.22, gain: 0.1, type: "lowpass", from: 700, to: 160, delay: 0.05 }); } },
  roc:       { ms: 600, fn: () => { tone({ type: "sawtooth", f: 950, to: 280, dur: 0.4, gain: 0.13 }); noise({ dur: 0.35, gain: 0.08, type: "bandpass", from: 1400, to: 400, q: 2 }); } },
  midas:     { ms: 300, fn: () => { [784, 988, 1175].forEach((f, i) => tone({ f, dur: 0.1, gain: 0.1, delay: i * 0.05 })); bell(1568, 0.8, 0.09); } },
  payout:    { ms: 250, fn: () => { [1976, 1568, 2349].forEach((f, i) => tone({ f: drift(f, 0.02), dur: 0.06, gain: 0.08, delay: i * 0.06 })); } },

  // the uncanny
  toll:      { ms: 500, fn: () => bell(311, 1.3, 0.2) },
  // the Keening Widow draws breath and screams: a thin voice climbing for 0.9 s, breaking as it lands
  keen:      { ms: 1500, fn: () => { tone({ type: "sine", f: 300, to: 880, dur: 0.95, gain: 0.09 }); tone({ type: "triangle", f: 304, to: 905, dur: 0.95, gain: 0.05 }); tone({ type: "sine", f: 1040, to: 520, dur: 0.6, gain: 0.1, delay: 0.9 }); tone({ type: "triangle", f: 1062, to: 498, dur: 0.6, gain: 0.06, delay: 0.9 }); noise({ dur: 0.5, gain: 0.05, type: "bandpass", from: 1800, to: 700, q: 3, delay: 0.9 }); } },
  raise:     { ms: 250, fn: () => { tone({ type: "sawtooth", f: 110, to: 330, dur: 0.3, gain: 0.08 }); tone({ type: "sine", f: 220, to: 440, dur: 0.3, gain: 0.06 }); } },
  plague:    { ms: 200, fn: () => { noise({ dur: 0.3, gain: 0.2, type: "bandpass", from: 700, to: 120, q: 3 }); tone({ type: "sine", f: 140, to: 55, dur: 0.26, gain: 0.2 }); } },
  chant:     { ms: 400, fn: () => { tone({ type: "sine", f: 523, dur: 0.18, gain: 0.08 }); tone({ type: "sine", f: 659, dur: 0.22, gain: 0.07, delay: 0.1 }); } },
  ward:      { ms: 400, fn: () => { tone({ type: "triangle", f: 880, dur: 0.14, gain: 0.08 }); tone({ type: "triangle", f: 1109, dur: 0.2, gain: 0.07, delay: 0.08 }); } },
};

// ---- beds: a looping sound whose loudness is set every frame -----------
// The storm's rain (CrownguardGame's loop calls sfx.bed("rain", level), level
// 0..1 from the weather): a hiss of drops over a low wash, eased so it swells
// and dies away with the rain. A bed never starts the audio context itself
// (that waits for the first tap); muting and the Rain switch silence it.
const BEDS = {
  rain: (c) => {
    const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    // white noise with sparse louder ticks: drops, not a hiss of static
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.004 ? 2.2 : 0.55);
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    const hi = c.createBiquadFilter(); hi.type = "bandpass"; hi.frequency.value = 3200; hi.Q.value = 0.5;
    const lo = c.createBiquadFilter(); lo.type = "lowpass"; lo.frequency.value = 420; lo.Q.value = 0.4;
    const gh = c.createGain(); gh.gain.value = 0.55;
    const gl = c.createGain(); gl.gain.value = 1;
    const out = c.createGain(); out.gain.value = 0;
    src.connect(hi).connect(gh).connect(out);
    src.connect(lo).connect(gl).connect(out);
    out.connect(master);
    src.start();
    return { out, peak: 0.11 };
  },
};
const beds = {};
function bed(name, level) {
  if (HEADLESS || !ctx || !BEDS[name]) return;
  const v = store.muted || !store.vol || effectOff(name) ? 0 : Math.max(0, Math.min(1, level || 0));
  let b = beds[name];
  if (!b) { if (v <= 0.001) return; b = beds[name] = BEDS[name](ctx); b.v = -1; }
  if (Math.abs(v - b.v) < 0.01) return;
  b.v = v;
  b.out.gain.setTargetAtTime(v * v * b.peak, ctx.currentTime, 0.6);
}

// ---- public face -------------------------------------------------------

export const sfx = {
  // Play a named sound (respecting its gate). Safe to call from anywhere,
  // any number of times, headless or not. `force` skips the gate — the
  // sound lab uses it so rapid clicks always answer.
  play(name, force = false) {
    if (HEADLESS || store.muted || !store.vol || effectOff(name)) return;
    const s = LIB[name];
    if (!s || (!force && !gate(name, s.ms))) return;
    if (!boot() || !running()) return;
    s.fn();
  },
  names: () => Object.keys(LIB),
  // a looping bed's loudness now (0..1): see BEDS
  bed,
  // Render effects end to end into an AudioBuffer (the lab's "sound sheet"):
  // each name gets `gap` seconds. Lets the owner hear changes on a phone.
  async sheet(names, gap = 1.7, sampleRate = 32000) {
    if (HEADLESS) return null;
    const off = new OfflineAudioContext(2, Math.ceil((names.length * gap + 2) * sampleRate), sampleRate);
    const save = { ctx, master, voices };
    ctx = off; master = off.createGain(); master.gain.value = 1; master.connect(limiter(off)).connect(off.destination); voices = 0;
    names.forEach((n, i) => { t0 = i * gap + 0.1; voices = 0; LIB[n]?.fn(); });
    t0 = 0;
    ({ ctx, master, voices } = save);     // back to the live context before awaiting
    return off.startRendering();
  },
  // the shared context, started if need be (music.js plays through it); tap: asked by a real tap (see `wake`)
  audio(tap = false) { return boot(tap) && { ctx }; },
  // the context's state without starting it ("none" before the first tap): the crash report keeps it
  get state() { return ctx ? ctx.state : "none"; },
  get muted() { return store.muted; },
  setMuted(m) {
    store.muted = !!m;
    if (master) master.gain.value = store.muted ? 0 : store.vol;
    save();
  },
  get volume() { return store.vol; },
  setVolume(v) {
    store.vol = Math.max(0, Math.min(1, v));
    if (master && !store.muted) master.gain.value = store.vol;
    save();
  },
};
