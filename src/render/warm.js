// ============ PAINTED BEFORE IT IS NEEDED ============
// A few effects are big enough that their first showing cost the frames it played in: the Brazier Wheel's ring of fire,
// a Plague Ghast's burst, the Flak Crew's star shell, a longship and its warning, the lava of a Hellburner or of
// Ysolde's Sunfall, the bed of an Inferno Throne's fire, a hero's own blow on the ground, a smith's traps, the halls'
// lit edges and long shadows as the sun goes down before a blood moon. Each is painted on first sight and kept, so the
// second is free. This paints them a little earlier, in the quiet moments (pix/pixrigs.js warmOnce, a few milliseconds
// at a time), and only once the thing that will ask for them is on the board: a hall's while the hall is still being
// raised, a hero's as he takes the field, the burst and the ship from the horn of a wave that brings one, Sunfall's
// lava while the ball still grows over her staff, the sunset's in the wave before it. What shows is the same with or
// without it.
import { getStats } from "../engine/towers.js";
import { warmOnce } from "./pix/pixrigs.js";
import { hoopJobs, burstJobs, drawRingFx } from "./rings.js";
import { flakJobs } from "./flakburst.js";
import { shipJobs } from "./rimefx.js";
import { lavaJobs, drawBlast } from "./fx.js";
import { bedJobs } from "./flames.js";
import { drawTraps, drawTrapBalloons } from "./traps.js";
import { frostGround } from "./heroes/ysolde.js";
import { SUN, hallDusk } from "./sunset.js";
import { moonWaveOf, weatherDef } from "../engine/weather.js";
import { lightingOn } from "../data/prefs.js";

// an effect played through once, `steps` moments of it, on a canvas nobody sees: every picture it asks for is made by then
let dark = null;
const unseen = () => { if (!dark) { dark = document.createElement("canvas"); dark.width = dark.height = 1; } return dark.getContext("2d"); };
const played = (draw, fx, steps) => Array.from({ length: steps * 2 }, (_, i) => () => {
  const ttl = fx.life * (1 - ((i >> 1) + 0.5) / steps);
  draw(unseen(), { ...fx, x: 0, y: 0, ttl }, ttl, i & 1 ? "a" : "g");
});
const ring = (c, fx, ttl, layer) => drawRingFx(c, fx, Math.min(1, ttl / 300), null, layer), blast = (c, fx, ttl, layer) => drawBlast(c, fx, layer);
// Aldric's Shield Slam and Ysolde's Frost Aura (as engine/actions.js and heroes/ysolde.js push them), from the moment he or she takes the field
const HERO = {
  aldric: ({ slam: a }) => [...played(ring, { type: "slam", life: 1450, wave: 450, r: a.r }, 12), ...played(blast, { type: "dust", life: 420, r: a.r * 0.8 }, 8)],
  ysolde: ({ storm: a }) => played(ring, { type: "frostnova", life: 800, r: a.r }, 14).concat(() => frostGround(a.r)),
};
// a Trapsmith's traps, laid at a dozen spots for their two or three looks and both ways of the road (he lays them all out at the horn)
const trapJobs = (t, st) => Array.from({ length: 24 }, (_, i) => () => {
  const g = { time: i * 0.37, traps: [{ x: i * 13, y: i * 7, a: i & 1 ? 0 : 1.57, branch: t.branch, rank4: t.rank4, kind: st.balloon && i > 19 ? "balloon" : st.trapKind || "spike" }] }, c = unseen();
  drawTraps(c, g); drawTrapBalloons(c, g);
});
// is the wave in hand (or the build phase) the last before the blood moon's? The sun sets from the horn of the next
let sky = null, moon = 0;
const duskNear = (g) => {
  const w = g.weather;
  if (w?.kind !== "bloodmoon" || w.k > 0 || !lightingOn()) return false;
  if (sky !== w) { sky = w; moon = moonWaveOf({ moonWave: w.moonWave }, weatherDef() || {}); }   // (asked of a copy: the battle's own is the engine's to write)
  return g.wave >= moon - 1;
};
// each hall's amber edge and long shadow for the blood moon's sunset, both ways it is seen standing (each picture has its own two keys)
const KEYS = new WeakMap();
let keys = 0;
const dusk = (H, dir) => {
  let k = KEYS.get(H);
  if (!k) { k = ["hall dusk " + ++keys, "hall dusk " + ++keys]; KEYS.set(H, k); }
  warmOnce(k[dir < 0 ? 1 : 0], () => [() => { hallDusk(H, dir); }]);
};
const MAKES = new Set(["trapsmith", "spiker", "gunpowder", "wizard", "riverwatch"]);   // the halls that have one of these (all but the smith on a path or a final)
let at = -1;
export const warmEffects = (g) => {
  if (g.time >= at && g.time - at < 0.25) return;    // (a look round four times a second of the battle's time)
  at = g.time;
  SUN.due = duskNear(g) ? dusk : null;
  for (const t of g.towers || []) {
    if (!MAKES.has(t.kind) || !t.branch && t.kind !== "trapsmith") continue;
    const st = getStats(t);
    if (t.kind === "trapsmith") warmOnce(`traps ${st.trapKind} ${t.branch} ${t.rank4}`, () => trapJobs(t, st));
    if (t.kind === "spiker" && st.nova) warmOnce("hoop " + Math.round(st.range), () => hoopJobs(st.range));   // (rounded: a lifting fog moves the reach a hair a frame)
    if (st.poolKind === "fire") warmOnce("bed " + st.poolR, () => bedJobs(st.poolR));
    else if (st.poolDps) { const r = st.poolR || 30; warmOnce("lava " + r, () => lavaJobs(r)); }
    if (st.flak) warmOnce("flak " + st.fragReach, () => flakJobs(st.fragReach));
  }
  for (const b of g.bands || []) if (HERO[b.hero] && b.kind === "hero" && b.st?.abil) warmOnce("ability " + b.hero, () => HERO[b.hero](b.st.abil));
  if (g.phase !== "combat") return;
  if (g.sunfalls?.length) { const r = g.sunfalls[0].poolR; warmOnce("lava " + r, () => lavaJobs(r), true); }
  const ghast = (e) => e.type === "ghast";
  if (g.spawnQueue?.some((s) => s.ship)) warmOnce("longship", shipJobs);
  if (g.enemies?.some(ghast) || g.spawnQueue?.some(ghast)) warmOnce("ghast burst", burstJobs);
};
