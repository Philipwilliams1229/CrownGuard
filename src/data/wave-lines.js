// ============ THE LANGUAGE HAND-WRITTEN WAVES ARE WRITTEN IN ============
// One line a wave ("8 troll + 2 shaman > 60 goblin, 1 necro"), read here for every chapter's waves-<chapter>.js. What the
// marks between the groups mean, and how to write a good wave, is at the top of waves-greenwood.js (the first chapter done
// this way); marchOut (waves.js) turns the marks into clocks. A leaf: reads only ENEMIES.
import { ENEMIES } from "./enemies.js";

// ms between heads: a small group keeps its stride, a crowd packs in (never a solid wall)
const STRIDE = {
  goblin: 480, wolf: 420, bat: 400, orc: 720, boarrider: 850, armored: 850, troll: 1900, shaman: 4200, slinger: 600, hobgoblin: 5000, necro: 5000,
  levy: 480, crossbow: 600, bombardier: 3000, sergeant: 850, cavalier: 850, gryphon: 1000, chaplain: 4200, magister: 5000, ram: 9000,
  skeleton: 460, ghoul: 440, bonearcher: 600, wraith: 1500, wight: 4000, ghast: 1100, crypt: 1300, gravecaller: 5000, amalgam: 2200, bonesetter: 5000, widow: 6500,
  thrall: 480, huscarl: 850, berserker: 620, rimerider: 700, rimeseer: 4200, skald: 5000, frostgiant: 2200, frostowl: 700, harpooner: 1600, tusker: 3000,
};
// (a foe that must never bunch, the wraith and the wight, keeps its `minGap`)
export const gapOf = (type, n) => Math.max(100, ENEMIES[type]?.minGap || 0, Math.round((STRIDE[type] || 600) * Math.min(1, (10 / n) ** 0.6)));
// A crowd pays less a head, so the purse grows far slower than the horde: a line whose bounties add up to B pays B
// while it is small and about 11 x B^0.55 past that (B 300 -> 250, 1000 -> 490, 2000 -> 720).
const payOf = (heads) => { const B = heads.reduce((s, [t, n]) => s + n * (ENEMIES[t]?.bounty || 0), 0); return B > 0 ? Math.min(1, 11 * B ** -0.45) : 1; };

// "8 troll + 2 shaman > 60 goblin, 1 necro" -> [{ n: 8, t: "troll", how: null }, { n: 2, t: "shaman", how: "+" }, ...]
export const partsOf = (line) => line.split(/([,+>|~])/).reduce((out, s, i, all) => {
  if (i % 2) return out;
  const m = /^\s*(\d+)\s+(\w+)(?:\s*@(\d+))?\s*$/.exec(s);
  if (!m || !ENEMIES[m[2]]) throw new Error(`waves: can't read "${s}" in "${line}"`);
  return [...out, { n: +m[1], t: m[2], gap: m[3] ? +m[3] : null, how: i ? all[i - 1] : null }];
}, []);
export const lineOf = (parts) => parts.map((p) => `${p.how === "," ? "," : p.how ? ` ${p.how}` : ""}${p.how ? " " : ""}${p.n} ${p.t}${p.gap ? ` @${p.gap}` : ""}`).join("");
// ...and as a wave: [["troll", 8, gap, pay], ...], each group's `how` beside it for marchOut (waves.js)
// (`k`: a chapter of floods pays less a head, so three thousand Risen are worth what the old two thousand were)
export const readWave = (line, k = 1) => {
  const parts = partsOf(line), pay = payOf(parts.map((p) => [p.t, p.n])) * k;
  return parts.map((p) => Object.assign([p.t, p.n, p.gap ?? gapOf(p.t, p.n), pay], { how: p.how || "," }));
};
export const readWaves = (text, k = 1) => text.trim().split("\n").map((l) => readWave(l, k));
