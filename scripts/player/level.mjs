// One or more levels, one first try each by eight ordinary players on the saves they would have there, and WHO got through on
// which wave (about a minute a level, for editing waves by hand):
//   node scripts/player/level.mjs --saves f.json [--runs 8] [--try 0] hl4 reedmaze      (f.json: tune.mjs --saves, or level id -> saves)
import { readFileSync } from "node:fs";
import { pool } from "./pool.mjs";
const args = process.argv.slice(2), take = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args.splice(i, 2)[1]; };
const store = JSON.parse(readFileSync(take("saves"), "utf8")), RUNS = +take("runs", 8), K = +take("try", 0), P = pool(), HEROES = ["aldric", "wren", "osric", "hale", "ysolde"];
await Promise.all(args.map(async (id) => {
  const at = store[id], N = at.length;
  const runs = await Promise.all(Array.from({ length: RUNS }, (_, i) => { const p = i % N; return P.run({ save: at[p].save, id, seed: 9000 * (i + 1), opts: {}, genes: { skill: "average", ahead: 1 + K, react: 2.5, err: 0.35 * 0.88 ** K, hero: HEROES[p % 5], zone: 0.4 + ((p * 37 + K * 13) % 40) / 100 } }); }));
  const by = {}; for (const r of runs) for (const w of r.waves) if (w.lost) { const b = (by[w.w] ||= { n: 0, who: {} }); b.n += Math.min(20, w.lost); for (const [t, n] of Object.entries(w.through || {})) b.who[t] = (b.who[t] || 0) + n; }
  console.log(`${id}: won ${runs.filter((r) => r.won).length}/${RUNS}, hearts ${runs.map((r) => (r.won ? r.lives : `L${r.wave}`)).join(" ")}, most alive ${Math.max(...runs.flatMap((r) => r.waves.map((w) => w.most)))}, stuck ${runs.filter((r) => r.stuck).length}\n   ${Object.entries(by).map(([w, b]) => `w${w} ${(b.n / RUNS).toFixed(1)} (${Object.entries(b.who).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([t, n]) => `${t} ${n}`).join(", ")})`).join("  ")}`);
  const ct = {}; for (const r of runs) for (const w of r.waves) if (w.court) { const c = (ct[w.w] ||= { d: [0, 0, 0], f: {} }); w.court.did.forEach((x, k) => (c.d[k] += x)); for (const [t, d] of w.court.far) (c.f[t] ||= []).push(d); }
  if (Object.keys(ct).length) console.log(`   (${id}) the court's servants, a run: ` + Object.entries(ct).map(([w, c]) => `w${w} bones set ${(c.d[0] / runs.length).toFixed(1)}, wails ${(c.d[1] / runs.length).toFixed(1)}, cowed ${(c.d[2] / runs.length).toFixed(1)}, fell at ${Object.entries(c.f).map(([t, L]) => `${t} ${(L.reduce((a, b) => a + b, 0) / L.length).toFixed(2)}`).join(" ")}`).join("\n      "));
}));
P.close();
