// The Goblin King measured: The Goblin Warrens (Greenwood 15) by ordinary players on the saves they would have there, and what he did in his wave.
//   node scripts/player/king.mjs <saves before gw5> [--runs 8] ['{"hp":9000}' ...]      (each further argument is a set of his numbers to try; about 40 s a set)
import { readFileSync } from "node:fs";
import { pool } from "./pool.mjs";
const a = process.argv.slice(2), i = a.indexOf("--runs"), N = i < 0 ? 8 : +a.splice(i, 2)[1], S = JSON.parse(readFileSync(a[0], "utf8")), P = pool();
const H = ["aldric", "wren", "osric", "hale", "ysolde"], sets = a.length > 1 ? a.slice(1) : ["{}"];
await Promise.all(sets.map(async (t) => {
  const R = await Promise.all(Array.from({ length: N }, (_, k) => P.run({ save: S[k % S.length].save, id: "gw5", seed: 5000 * (k + 1) + 77, opts: { foes: { goblinking: JSON.parse(t) } }, genes: { skill: "average", ahead: 1, react: 2.5, err: 0.35, maxHalls: 13, hero: H[k % 5] } })));
  for (const r of R) if (r.error) console.log(r.error);
  for (const r of R) if (r.king) console.log("   did", Object.entries(r.king.did || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(", "));
  if (process.env.LOG) for (const r of R) console.log(JSON.stringify(r.king?.log));
  const last = R.map((r) => r.waves.at(-1)), K = R.map((r) => r.king).filter(Boolean), av = (f) => (K.reduce((s, k) => s + f(k), 0) / (K.length || 1)).toFixed(1);
  console.log(`${t}: won ${R.filter((r) => r.won).length}/${N}, lost at ${R.filter((r) => !r.won).map((r) => r.wave).join(" ") || "-"}; hearts at the end ${R.map((r) => r.lives).join(" ")}, lost in his wave ${last.map((w) => (w.w === 30 ? w.lost : "-")).join(" ")}\n   he got ${K.map((k) => `${k.far}(${Math.round(k.left * 100)}%)`).join(" ")} of the road (health left), lived ${av((k) => k.secs || 0)} s, blew ${av((k) => k.horns)} horns (${K.map((k) => k.horns).join(" ")}), most foes at once ${Math.max(...K.map((k) => k.most))}; spears ${av((k) => k.spears)}, kicks ${av((k) => k.kicks)} (${av((k) => k.booted)} men, struck ${av((k) => k.mobbed)} times where they lay), dazed by the horn ${av((k) => k.dazed)}, axes ${av((k) => k.axes)}`);
}));
P.close();
