// World map rework, round 1: check a layout option's march and its water truth.
//   node scripts/worldmap-check.mjs opt=a      (concept/worldmap/layout-a.js)
// Exit 1 on any FAIL. Rules: art/briefs/worldmap-round1.md.
import fs from "fs";
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const root = process.cwd();
const K = await import(root + "/concept/worldmap/kit.js");
const LEVELS = JSON.parse(fs.readFileSync(root + "/concept/worldmap/levels.json", "utf8"));
const L = (await import(`${root}/concept/worldmap/layout-${arg.opt || "a"}.js`)).default;
const R = K.check(L, LEVELS);
console.log(`${L.name}  (${L.size.w} x ${L.size.h})`);
console.log(R.lines.join("\n"));
console.log(`\nFAIL ${R.fails.length}`); for (const f of R.fails) console.log("  " + f);
console.log(`warn ${R.warns.length}`); for (const f of R.warns) console.log("  " + f);
process.exit(R.fails.length ? 1 : 0);
