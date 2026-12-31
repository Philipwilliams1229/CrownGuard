// A battle kept at its last horn, for a preview build that starts there (src/native/previewSeed.js): an ordinary player's army on the level's last wave.
//   node scripts/player/keep.mjs <saves before the level> <level> <name in preview-saves.json> [run 0..7]      (~30 s; writes src/native/preview-saves.json)
import { readFileSync, writeFileSync } from "node:fs";
import { pool } from "./pool.mjs";
const [file, id, name, run = "0"] = process.argv.slice(2), S = JSON.parse(readFileSync(file, "utf8")), P = pool(), k = +run, OUT = new URL("../../src/native/preview-saves.json", import.meta.url);
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { LEVELS } = await import("../../src/data/campaign.js"), { REALMS } = await import("../../src/data/maps.js"), lv = LEVELS.find((l) => l.id === id);
const save = S[k % S.length].save, r = await P.run({ save, id, seed: 5000 * (k + 1) + 77, opts: { keep: true }, genes: { skill: "average", ahead: 1, react: 2.5, err: 0.35, maxHalls: 13, hero: "aldric" } }); P.close();
if (r.error || !r.kept) { console.log(r.error || "no record"); process.exit(1); }
const all = JSON.parse(readFileSync(OUT, "utf8"));
all[name] = { ...save, "crownguard.checkpoint.v1": JSON.stringify({ levelId: id, snap: r.kept, run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, layout: REALMS[lv.realm].layout || 0, savedAt: 0 }) };
writeFileSync(OUT, JSON.stringify(all)); console.log(`${id}: wave ${r.kept.wave + 1} next, ${r.kept.towers.length} halls, ${Math.round(r.kept.gold)} gold, ${r.kept.lives} hearts; that player ${r.won ? "won" : "lost"} with ${r.lives}`);
