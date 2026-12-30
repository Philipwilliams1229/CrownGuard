// ============ WHAT OVERLAPS WHAT IN A CITY ============
// The walled towns (concept/castle-city-<id>.js) are solids in a small 3D renderer, so what stands in, on or before what can be MEASURED (owner, 2026-12-30: "the town just has lots of overlapping elements").
//   node scripts/city-overlap.mjs city-g2 [only=greenwood,gw3,...] [out=.shots/town] [all=1]      ~40 s for seven boards; needs the dev server; exit 1 while anything on a board fails
// Prints one line a FAIL, worst first (sev 0-100), [n] = the thing's number in <out>/overlap_<mod>_<realm>.png (the strip at 4x, a red line round each failing thing, dotted where it is hidden; the yellow lines are the board's
// top and bottom edge); the same as data in overlap_<mod>_<realm>.json. "at x,y" = where it is drawn on the board, "plan" = y from the road's end, as the city's plan() counts. all=1 also prints the fails beyond the board's edge.
//   a  one thing is built through another (their solids share room, or their feet the same ground; a wall runs on inside a tower)     b  a thing is hidden by others, or drawn over what stands before it (people, flags, smoke)
//   c  two roofs touch or nearly do, on screen      d  a stretch of a wall-walk is out of sight        e  a thing stands on the street, or covers it
// A THING is what the city's file names with S.tag("house#"); S.walk, S.lane and S.join say where the walks and the street are, and what is built into what (concept/castle-3d-kit.js, header). Damage tier 0 only.
import { createRequire } from "node:module";
import fs from "node:fs";
import { CHAPTERS } from "../src/data/campaign.js";
import { sunFor } from "../src/data/sun.js";

const LIM = {
  STRIP: [738, 840], MARGIN: 40,             // what the player sees of a town (x), and how far past the board's top and bottom to look
  VOL: 12, DEEP: 1.5, FOOT: 5,               // a: cubic units shared and how deep; square units of ground shared
  STOP: 6, STOP_IN: 3,                       //    a wall seen standing inside a tower it should end at: square units of it, further in than this
  PIC_THICK: 3, PIC_FOOT: 3,                 //    a flat picture (tree, bush, cart) counts as this thick; its foot = the width of its lowest units
  NEVER: 0.97,                               // b: hidden as much as this = nobody ever sees it (no clutter, but paint for nothing: a low mark)
  HIDE: 0.25, HIDE_JOINT: 0.6, HIDE_AREA: 10,// b: share of its own outline hidden by strangers; by anything at all; outlines smaller than this (square units) are let be
  ROOF_GAP: 4, ROOF_RUN: 3, ROOF_SIZE: 8,    // c: units between two roofs on screen, along at least this many; a smaller sloped piece is no roof
  WALK: 8, WALK_EYE: 12, WALK_JOINT: 14,     // d: units of walk out of sight in one piece; looked for this high over the boards; so near its end a tower it runs into may hide it
  LANE_HIDE: 6, LANE_FOOT: 6,                // e: units of the street's length covered; square units stood on
};
// kinds built into one another in every city [pattern, pattern, { hide: may also stand before it, stop: the first must end where the second begins }]; a city's own go in its file (S.join)
const JOINTS = [["^wall", "^wall", { hide: true }], ["^wall", "^(tower|gate|water gate)", { hide: true, stop: true }], ["^gate", "^gate", { hide: true }]];

const mod = process.argv[2] || "city-g2", A = Object.fromEntries(process.argv.slice(3).map((a) => a.split(/=(.*)/s).slice(0, 2))), out = A.out || ".shots/town", ch = CHAPTERS.find((c) => c.id[0] === mod.split("-").pop()[0]) || CHAPTERS[0];
const all = ch.levels.map((lv, i) => [lv.realm, sunFor({ ...lv, chapter: ch, index: i }), lv.id, `${lv.name} (${ch.name.replace(/^.*?The /, "The ")} ${i + 1})`]), only = A.only?.split(",");
const jobs = only ? all.filter(([r, , id]) => only.includes(r) || only.includes(id)) : all.slice(0, 7), order = jobs.map((j) => j[0]), res = {};
if (!jobs.length) throw new Error(`no such board in ${ch.id}: ${all.map((j) => j[0]).join(" ")}`);
if (mod === "city-g2" && !fs.existsSync("art/maps/greenwood/round1/tone7/tries/oakA/0.png")) throw new Error("the town's trees are missing: python3 art/maps/tools/tone.py 7");
fs.mkdirSync(out, { recursive: true });
const { chromium } = await import("playwright").catch(() => createRequire("/opt/node22/lib/node_modules/")("playwright"));
const b = await chromium.launch(), base = process.env.CG_DEV || "http://127.0.0.1:5173";
await Promise.all([0, 1, 2].slice(0, jobs.length).map(async () => {
  const p = await b.newPage(); p.on("pageerror", (e) => { console.log("ERR", e.message); if (/exports no build/.test(e.message)) process.exit(2); });
  const open = async () => { await p.goto(`${base}/city-overlap.html?mod=${mod}${process.env.CITY_TAKE ? `&take=${process.env.CITY_TAKE}` : ""}`); await p.waitForFunction(() => document.title === "READY", null, { timeout: 60000 }); };
  await open();
  for (let j; (j = jobs.shift());) for (let n = 0; n < 3; n++) try { const o = await p.evaluate((a) => window.check(...a), [j[0], j[1], LIM, JOINTS]); fs.writeFileSync(`${out}/overlap_${mod}_${j[0]}.png`, Buffer.from(o.png.split(",")[1], "base64")); delete o.png; res[j[0]] = { ...o, level: j[3] }; fs.writeFileSync(`${out}/overlap_${mod}_${j[0]}.json`, JSON.stringify(res[j[0]], null, 1)); break; } catch (e) { if (n === 2) throw e; await open(); }   // (a teammate's save reloads the page)
}));
await b.close();
let bad = 0; const sum = [];
for (const r of order) {
  const o = res[r], on = o.fails.filter((f) => !f.margin), list = A.all ? o.fails : on; bad += on.length;
  console.log(`\n== ${o.level}, ${r}, ${o.sun}; road ends at y ${Math.round(o.gy)}; ${on.length} fails on the board, ${o.fails.length - on.length} past its edge${o.untagged > 50 ? `; ${o.untagged} u2 belong to NO thing (S.tag them)` : ""}`);
  for (const f of list) console.log(`FAIL ${f.type} ${String(f.sev).padStart(3)}  [${f.n.join(" ")}] ${f.text}   at ${f.at.join(",")} (plan ${f.plan})${f.margin ? " (past the edge)" : ""}`);
  sum.push([r, ..."abcde".split("").map((t) => on.filter((f) => f.type === t).length), on.length, on.reduce((s, f) => s + f.sev, 0)]);
}
console.log("\nboard          a    b    c    d    e  fails  weight"); for (const [r, ...n] of sum) console.log(r.padEnd(12), n.map((v, i) => String(v).padStart(i > 4 ? 6 : 4)).join(" "));
process.exitCode = bad ? 1 : 0;
