// First tries on a few levels as they are written now, on the saves tune.mjs kept level by level (--saves): quicker than a whole
// campaign while editing lines by hand. Prints first tries won, hearts lost, stars, and the waves that cost them.
//   node scripts/player/check.mjs --saves f.json --levels ir4,ir3 [--runs 16] [--tough 1.1]
import { readFileSync } from "node:fs";
import { pool } from "./pool.mjs";
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { LEVELS } = await import("../../src/data/campaign.js");
const args = process.argv.slice(2), after = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const store = JSON.parse(readFileSync(after("saves"), "utf8")), N = +after("runs", 16), P = pool(), HEROES = ["aldric", "wren", "osric", "hale", "ysolde"];
await Promise.all(after("levels").split(",").map(async (id) => {
  const lv = LEVELS.find((l) => l.id === id), at = store[id], opts = after("tough") ? { levels: { [id]: { gold: lv.gold, window: { ...lv.window, tough: +after("tough") } } } } : {};
  const runs = await Promise.all(Array.from({ length: N }, (_, i) => { const p = i % at.length; return P.run({ save: at[p].save, id, genes: { skill: "average", ahead: 1, react: 2.5, err: 0.35, hero: HEROES[p % 5], zone: 0.4 + ((p * 37) % 40) / 100 }, seed: 9000 * (i + 1) + 7, opts }); }));
  const T = lv.window.count, won = runs.filter((r) => r.won), star = (r) => { const f = r.lives / 20; return f >= 0.99 ? 5 : f >= 0.8 ? 4 : f >= 0.6 ? 3 : f >= 0.35 ? 2 : 1; };
  const leak = Array.from({ length: T }, (_, i) => runs.reduce((s, r) => s + Math.min(20, r.waves[i]?.lost || 0), 0) / N);
  console.log(id.padEnd(12), `won ${won.length}/${N}`, `stars ${won.length ? (won.reduce((s, r) => s + star(r), 0) / won.length).toFixed(1) : "-"}`, `stuck ${runs.filter((r) => r.stuck).length}`, `lost at ${runs.filter((r) => !r.won).map((r) => r.wave).sort((a, b) => a - b).join(" ")}`, "| leaks", leak.map((l, i) => (l > 0.5 ? `${i + 1}:${l.toFixed(1)}` : "")).filter(Boolean).join(" "), "| most alive", Math.max(...runs.flatMap((r) => r.waves.map((w) => w.most || 0))));
}));
P.close();
