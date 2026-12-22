// ============ SIZING THE GREENWOOD'S HAND-WRITTEN WAVES ============
// Plays each level's first try with ordinary players (play.mjs "average"), each on the save they would have there,
// and nudges the head counts of src/data/waves-greenwood.js until each wave gets as far down the road as it should and
// lives are lost at the rate the owner asked for (most levels won first try with 3-4 stars, the last wave the hardest). It keeps what is written: every wave stays
// the foes it was, only x0.5 to x2.6 as many. A level's `tough` (its bodies' extra hide by the end,
// waves.js) is found with them. Prints the new lines; --write puts them in the file (`tough` goes into campaign.js by hand).
//   node scripts/player/tune.mjs [--from gw1] [--to gw5] [--rounds 7] [--players 8] [--write] [--saves f.json]
// --saves keeps the players' saves level by level, so a later run can start at --from.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { LEVELS } = await import("../../src/data/campaign.js");
const { GREENWOOD_TEXT, readWave } = await import("../../src/data/waves-greenwood.js");
import { pool } from "./pool.mjs";
const args = process.argv.slice(2), after = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const IDS = LEVELS.filter((l) => GREENWOOD_TEXT[l.id]).map((l) => l.id);
const ids = IDS.slice(IDS.indexOf(after("from", IDS[0])), IDS.indexOf(after("to", IDS.at(-1))) + 1);
const N = +after("players", 8), ROUNDS = +after("rounds", 7), FILE = after("saves");
// lives an ordinary first try should lose (of 20), level by level
const AIM = { gw1: 2.5, gw2: 3.5, gullwick: 4, millrace: 5, foxmere: 5, gw3: 5.5, bramblewick: 6, gw4: 10, wolfrun: 6.5, thistlecrag: 6.5, kingstones: 7, ravenscar: 7, blackbriar: 7, cinderholt: 8, gw5: 11 };
const HEROES = ["aldric", "wren", "osric", "hale", "ysolde"], P = pool();
let store = FILE && existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
const genes = (p, k) => ({ skill: "average", ahead: Math.min(4, 1 + k), react: 2.5, err: 0.35 * 0.88 ** k, hero: HEROES[p % 5], zone: 0.4 + ((p * 37 + k * 13) % 40) / 100 });
const MOST = +after("most", 2.6);
const KEEP = new Set(["hobgoblin", "necro"]);     // (captains keep their number)
const line = (heads) => heads.map(([t, n]) => `${n} ${t}`).join(", ");
const round = (n) => (n < 12 ? Math.max(1, Math.round(n)) : Math.round(n / 2) * 2);
for (const id of ids) {
  const lv = LEVELS.find((l) => l.id === id), base = GREENWOOD_TEXT[id].trim().split("\n").map((l) => l.split(",").map((s) => { const m = s.trim().split(" "); return [m[1], +m[0]]; }));
  const T = base.length, f = base.map(() => 1), at = store[id] || Array.from({ length: N }, () => ({ save: {}, fav: {} }));
  // no wave is a longer queue than a phone and a new player can take: 60 heads on the first level, 200 on the last, x1.6 for a level's last wave
  const cap = 60 + 10 * IDS.indexOf(id);
  const text = () => base.map((w, i) => { const heads = w.reduce((s, [, n]) => s + n, 0); f[i] = Math.min(f[i], cap * (i === T - 1 ? 1.6 : 0.8 + 0.4 * i / T) / heads); return line(w.map(([t, n]) => [t, KEEP.has(t) ? n : round(n * f[i])])); });
  const optsOf = (lines) => ({ levels: { [id]: { window: { ...lv.window, tough: +tough.toFixed(2), waves: lines.map(readWave) }, gold: lv.gold } } });
  // how far down the road each wave should get (0 the wood, 1 the gate): further as the level goes on, the last furthest
  const ease = Math.min(1, AIM[id] / 7), deepT = base.map((_, i) => (i === T - 1 ? 0.88 : 0.66 + 0.16 * i / T) - 0.07 * (1 - ease));
  let best = null, tough = lv.window.tough || 1;
  for (let r = 0; r <= ROUNDS; r++) {
    const lines = text(), opts = optsOf(lines);
    const runs = await Promise.all(Array.from({ length: N * 2 }, (_, i) => P.run({ save: at[i % N].save, id, genes: genes(i % N, 0), seed: 5000 * (i + 1) + r * 131, opts })));
    const lost = base.map((_, i) => { const got = runs.filter((x) => x.waves[i]); return got.length ? got.reduce((s, x) => s + Math.min(20, x.waves[i].lost), 0) / got.length : null; });
    const won = runs.filter((x) => x.won).length / runs.length, mean = runs.reduce((s, x) => s + Math.min(20, x.lost), 0) / runs.length;
    const deep = base.map((_, i) => { const got = runs.filter((x) => x.waves[i]); return got.length ? got.reduce((s, x) => s + Math.min(1, x.waves[i].deep), 0) / got.length : null; });
    const wall = Math.max(...lost.slice(0, -1).map((l) => l ?? 0)), miss = deep.reduce((s, d, i) => s + Math.abs((d ?? 1) - deepT[i]), 0) / T;
    const off = Math.abs(mean - AIM[id]) / 2 + Math.max(0, wall - 1.5) + miss * 20;
    if (!best || off < best.off) best = { off, tough: +tough.toFixed(2), lines, won, mean, lost };
    console.log(`${id} round ${r} (x${tough.toFixed(2)}): won ${Math.round(won * 100)}%, lost ${mean.toFixed(1)} of ${AIM[id]} ${off.toFixed(1)} off | deep ${deep.map((d) => (d == null ? "-" : Math.round(d * 100))).join(" ")} | leaks ${lost.map((l, i) => (l > 0.4 ? `w${i + 1}:${l.toFixed(1)}` : "")).filter(Boolean).join(" ")}`);
    if (off < 1.6 && r > 1) break;
    // half by the wave's own miss, half by its neighbours', so a breather written between two hard waves stays one
    const gap = deep.map((d, i) => (d == null ? -0.1 : deepT[i] - d) - 0.06 * Math.max(0, (lost[i] ?? 0) - AIM[id] * (i === T - 1 ? 0.4 : 0.1)));
    const late = gap.slice(Math.floor(T * 0.55)); tough = Math.max(1, Math.min(2, tough * Math.exp(Math.max(-0.12, Math.min(0.16, 1.5 * late.reduce((x, y) => x + y, 0) / late.length)))));
    base.forEach((_, i) => {
      const near = gap.slice(Math.max(0, i - 2), i + 3), g = (gap[i] + near.reduce((x, y) => x + y, 0) / near.length) / 2;
      f[i] = Math.max(0.5, Math.min(i < 3 ? 1.35 : MOST, f[i] * Math.exp(Math.max(-0.25, Math.min(0.25, 1.6 * g)))));
    });
  }
  console.log(`== ${id}: tough ${best.tough}, won ${Math.round(best.won * 100)}%, lost ${best.mean.toFixed(1)}\n${best.lines.join("\n")}\n`);
  if (args.includes("--write")) {
    const file = new URL("../../src/data/waves-greenwood.js", import.meta.url), s = readFileSync(file, "utf8");
    writeFileSync(file, s.replace(new RegExp(`(W\\.${id} = \`\\n)[^\`]*\``), (_, a) => `${a}${best.lines.join("\n")}\``));
  }
  // the careers go on: each player retries till it is won (4 tries), then banks and spends
  tough = best.tough; const opts = optsOf(best.lines), next = await Promise.all(at.map(async ({ save, fav }, p) => {
    fav = { ...fav }; let r;
    for (let k = 0; k < 4; k++) { r = await P.run({ save, id, genes: genes(p, k), seed: 1000 * (p + 1) + k * 17, opts }); save = (await P.run({ save, bank: r, opts }, true)).save; if (r.won) break; }
    for (const [k, v] of Object.entries(r.dmg)) fav[k] = (fav[k] || 0) + v;
    return { fav, save: (await P.run({ save, bank: r.won ? undefined : { ...r, won: true, towerXp: {} }, spend: { favourite: fav, hero: HEROES[p % 5], works: ["archers", "militia", "guards", "wizards", "masons", "ballista"] }, opts }, true)).save };
  }));
  const n = IDS[IDS.indexOf(id) + 1]; if (n) store[n] = next;
  if (FILE) writeFileSync(FILE, JSON.stringify(store));
}
P.close();
