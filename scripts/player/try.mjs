// ============ ONE LEVEL, A QUICK LOOK ============
// First tries of a hand-written level by ordinary players on given saves: won, lives lost, how deep each wave gets, what leaks.
// Under a minute a level: for editing lines by hand between the long runs (campaign.mjs, tune.mjs).
//   node scripts/player/try.mjs <saves.json> <level ...> [--runs 8] [--ahead 1]     (saves: campaign.mjs --end, or tune.mjs --saves)
import { readFileSync } from "node:fs";
import { pool } from "./pool.mjs";
const a = process.argv.slice(2), after = (n, d) => { const i = a.indexOf(`--${n}`); return i < 0 ? d : a[i + 1]; };
const S = JSON.parse(readFileSync(a[0], "utf8")), ids = a.slice(1).filter((x, i, l) => !x.startsWith("--") && !(l[i - 1] || "").startsWith("--")), N = +after("runs", 8), P = pool();
for (const id of ids) {
  const at = Array.isArray(S) ? S : S[id];
  const R = await Promise.all(Array.from({ length: N }, (_, i) => P.run({ save: at[i % at.length].save, id, seed: 5000 * (i + 1) + 77, opts: {}, genes: { skill: "average", ahead: +after("ahead", 1), react: 2.5, err: 0.35, hero: ["aldric", "wren", "osric", "hale", "ysolde"][i % 5], zone: 0.4 + ((i * 37) % 40) / 100 } })));
  const T = Math.max(...R.map((r) => r.waves.length)), avg = (f) => Array.from({ length: T }, (_, w) => { const g = R.filter((r) => r.waves[w]); return g.reduce((s, r) => s + f(r.waves[w]), 0) / g.length; });
  console.log(`${id}: won ${R.filter((r) => r.won).length}/${N}, hearts ${R.map((r) => r.lives).join(" ")}, lost at ${R.filter((r) => !r.won).map((r) => r.wave).join(" ")}, ${Math.max(...R.map((r) => Math.max(...r.waves.map((w) => w.most || 0))))} alive\n  deep ${avg((w) => Math.min(1, w.deep) * 100).map((d, i) => `${i + 1}:${Math.round(d)}`).join(" ")}\n  leaks ${avg((w) => Math.min(20, w.lost)).map((l, i) => (l > 0.3 ? `${i + 1}:${l.toFixed(1)}` : "")).filter(Boolean).join(" ")}\n  halls ${Object.entries(R.reduce((c, r) => { for (const t of r.towers) { const k = t.split("@")[0].replace(/\d.*/, ""); c[k] = (c[k] || 0) + 1 / N; } return c; }, {})).map(([k, n]) => `${k} ${n.toFixed(1)}`).join(", ")}`);
}
P.close();
