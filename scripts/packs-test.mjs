// The figures' packs (a build only: scripts/lib/sheet-packs.mjs, src/render/pix/sheetpacks.js) lose nothing and are never
// short: run it after adding a figure, or a foe to another chapter's waves.
//   node scripts/packs-test.mjs
// 1. every data module, thinned and poured full again, is the module it was;
// 2. every foe a campaign level can put on the road (its waves, and whoever those call, raise, drop or turn into) is drawn
//    from that level's own pack or the crown's, the two a battle waits for (packsFor).
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
import assert from "node:assert";
import fs from "node:fs";
import { sheetIds, splitSheet, packOf, asciiJson } from "./lib/sheet-packs.mjs";
import { thin, pour, packOf as wornFrom } from "../src/render/pix/sheetdata.js";

const made = {}, packs = {};
let frames = 0;
for (const id of sheetIds()) {
  const { code, pack } = await splitSheet(id);
  made[id] = thin(id, packOf(id), JSON.parse(JSON.stringify(code)));
  (packs[packOf(id)] ||= {})[id] = pack;
}
for (const id in made) for (const c of Object.values(made[id].clips)) for (let i = 0; i < c.frames.length; i++) frames += c.frames[i] === undefined;
for (const body of Object.values(packs)) { const s = asciiJson(body); assert(/^[\x00-\x7f]*$/.test(s)); pour(JSON.parse(s)); }
for (const id in made) {
  assert.deepStrictEqual(made[id], (await import(`../src/render/pix/${id}.js`)).default, id);
  assert.equal(wornFrom(made[id]), packOf(id));
}
console.log(`${Object.keys(made).length} figures, ${frames} frames in ${Object.keys(packs).length} packs: all come back whole`);

// which pack draws which board figure, read off pixrigs.js (the browser's: it can't be loaded here)
const src = fs.readFileSync(new URL("../src/render/pix/pixrigs.js", import.meta.url), "utf8"), from = {}, drawn = {};
for (const m of src.matchAll(/^import (\w+) from "\.\/(new(?:heroes|foes|units)\/(?!garrison|covert|water|castle)\w+)\.js"/gm)) from[m[1]] = m[2];
for (const m of src.matchAll(/^ {2}(\w+): sheet(?:Foe|Still|Hero)\("[\w-]+", (\w+)/gm)) drawn[m[1]] = packOf(from[m[2]]);
assert.equal(Object.keys(drawn).length, Object.keys(from).length, "a figure this test could not read");

const { LEVELS } = await import("../src/data/campaign.js"), W = await import("../src/data/waves.js"), M = await import("../src/data/maps.js"), F = await import("../src/data/factions.js");
const { ENEMIES } = await import("../src/data/enemies.js");
// everyone a foe's entry names, all the way down: his mount, his dead, his calls, the look he crumbles in
const named = (v, out) => { if (typeof v === "string") { if (v in ENEMIES || v in drawn) out.push(v); } else if (v && typeof v === "object") for (const x of Array.isArray(v) ? v : Object.values(v)) named(x, out); return out; };
let bad = 0, most = 0;
for (const lv of LEVELS) {
  M.selectRealm(lv.realm); F.selectFaction(lv.chapter.faction); W.setWaveWindow(lv.window);
  const seen = new Set(), go = (t) => { if (seen.has(t)) return; seen.add(t); for (const u of named(ENEMIES[t], [])) go(u); };
  for (let w = 1; w <= W.victoryWave() + 40; w++) for (const u of named(W.waveSpec(w), [])) go(u);   // (and the Endless March after it)
  named(lv.window, []).forEach(go);
  for (const t of seen) if (drawn[t] && ![lv.chapter.faction, "crown"].includes(drawn[t])) { bad++; console.log(`  ${lv.id}: ${t} is drawn from the ${drawn[t]} pack`); }
  most = Math.max(most, seen.size);
}
console.log(bad ? `${bad} foes without their pack` : `${LEVELS.length} levels: every foe (up to ${most} kinds) is in the packs its battle waits for`);
process.exit(bad ? 1 : 0);
