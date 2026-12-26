// ============ WHAT EACH HERO IS WORTH ============
// The same ordinary players, saves and dice on a level, once with each hero and once with none: battles won, hearts lost.
//   node scripts/player/heroes.mjs <saves.json> <level ...> [--runs 8] [--talents none|max] [--heroes aldric,none]
// (about 3 minutes a level: 48 battles; judge several levels, eight runs are noisy)
// (talents are made equal for all five first: a save's own favour one hero.)
import { readFileSync } from "node:fs";
import { pool } from "./pool.mjs";
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { HERO_TALENTS } = await import("../../src/data/bands.js");
const a = process.argv.slice(2), take = (n, d) => { const i = a.indexOf(`--${n}`); return i < 0 ? d : a.splice(i, 2)[1]; };
const N = +take("runs", 8), T = take("talents", "none"), WHO = take("heroes", "none,aldric,wren,osric,hale,ysolde").split(","), P = pool();
const S = JSON.parse(readFileSync(a[0], "utf8")), ids = a.slice(1);
const even = (save) => { const p = JSON.parse(save["crownguard.profile.v1"]); for (const [k, L] of Object.entries(HERO_TALENTS)) p.heroes = { ...p.heroes, [k]: { points: 0, bestBy: {}, talents: T === "max" ? Object.fromEntries(L.map((t) => [t.id, 5])) : {} } }; return { ...save, "crownguard.profile.v1": JSON.stringify(p) }; };
const saves = S.map((s) => even(s.save)), sum = {};
await Promise.all(ids.flatMap((id) => WHO.map(async (h) => {
  const R = await Promise.all(Array.from({ length: N }, (_, i) => P.run({ save: saves[i % saves.length], id, seed: 5000 * (i + 1) + 77, opts: {}, genes: { skill: "average", ahead: 1, react: 2.5, err: 0.35, hero: h, zone: 0.4 + ((i * 37) % 40) / 100 } })));
  const lost = R.reduce((n, r) => n + r.lost, 0) / N; (sum[h] ||= {})[id] = { won: R.filter((r) => r.won).length, lost, lv: R.reduce((n, r) => n + (r.heroes.find((x) => x.key === h)?.level || 0), 0) / N };
})));
P.close();
console.log("won/hearts lost/level".padEnd(24) + ids.map((i) => i.padEnd(18)).join("") + "all");
for (const h of WHO) { const v = ids.map((i) => sum[h][i]); console.log(h.padEnd(24) + v.map((r) => `${r.won}/${N} ${r.lost.toFixed(1)} L${r.lv.toFixed(1)}`.padEnd(18)).join("") + `${v.reduce((n, r) => n + r.won, 0)}/${N * ids.length} ${(v.reduce((n, r) => n + r.lost, 0) / ids.length).toFixed(1)}`); }
