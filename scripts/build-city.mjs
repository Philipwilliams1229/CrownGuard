// ============ A CITY'S PICTURES FOR THE GAME ============
// The cities (concept/castle-city-<id>.js) are drawn by a small 3D pixel renderer that needs 4 to 6 s for one picture, so the
// game never runs it: this paints every board's city ahead of time, whole and at its three steps of damage, under the sun its
// level is fought in, and packs them. 0 generations. Needs the dev server and the approved map pictures the town is dressed
// with (git-ignored: python3 art/maps/tools/tone.py 7).
//
//   node scripts/build-city.mjs forest [only=greenwood,millrace]      ~1 min for seven boards; CITY_TAKE=2 paints the town's second take
//
// Writes (GENERATED, never by hand): src/render/city/<name>/<realm>.webp (tier 0's layers whole, then only the 16 px tiles
// that each step of damage changes) and bits.webp (flags, townsfolk, hens, smoke, fire), src/render/city/<name>/data.js (where
// each piece lies in them, and what lives in the town), src/data/citySpots.js (where the wall's crews stand: the engine's shots
// start there). Rerun it after a change to the city's drawing, a board's road or water, or a level's sun.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { CHAPTERS } from "../src/data/campaign.js";
import { sunFor } from "../src/data/sun.js";

// which city stands on which levels (owner, 2026-12-30: "put the forest city in the game for the first 7 levels of greenwood vale")
const CITIES = { forest: { mod: "city-g2", chapter: "greenwood", levels: [1, 7] } };
const name = process.argv[2] || "forest", only = process.argv.find((a) => a.startsWith("only="))?.slice(5).split(",");
const C = CITIES[name], ch = CHAPTERS.find((c) => c.id === C.chapter), DIR = `src/render/city/${name}`;
const boards = ch.levels.slice(C.levels[0] - 1, C.levels[1]).map((lv, i) => [lv.realm, sunFor({ ...lv, chapter: ch, index: i + C.levels[0] - 1 })]);
if (!fs.existsSync("art/maps/greenwood/round1/tone7/tries/oakA/0.png")) throw new Error("the town's trees are missing: python3 art/maps/tools/tone.py 7");
const load = async () => { try { return await import("playwright"); } catch { return createRequire("/opt/node22/lib/node_modules/")("playwright"); } };
const { chromium } = await load();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "city-")), png = (f, u) => fs.writeFileSync(path.join(tmp, f), Buffer.from(u.split(",")[1], "base64"));
const b = await chromium.launch(), base = process.env.CG_DEV || "http://127.0.0.1:5173";
const jobs = boards.filter(([r]) => !only || only.includes(r)).flatMap(([r, s]) => [0, 1, 2, 3].map((t) => [r, s, t])), out = {};
let bits = null;
await Promise.all([0, 1, 2].map(async (n) => {
  const p = await b.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto(`${base}/city-bake.html?mod=${C.mod}${process.env.CITY_TAKE ? `&take=${process.env.CITY_TAKE}` : ""}`); await p.waitForFunction(() => document.title === "READY", null, { timeout: 60000 });
  if (!n) { bits = {}; for (const [k, [u, ax, ay]] of Object.entries(await p.evaluate(() => window.bits()))) { png(`bit_${k}.png`, u); bits[k] = [ax, ay]; } }
  for (let j; (j = jobs.shift());) { const [r, s, t] = j, o = await p.evaluate((a) => window.bake(...a), j); for (const k in o.pics) if (o.pics[k]) png(`${r}_${t}_${k}.png`, o.pics[k]); delete o.pics; ((out[r] ||= { sun: s, tiers: [] }).tiers[t] = o); }
}));
await b.close();
fs.writeFileSync(path.join(tmp, "in.json"), JSON.stringify({ name, dir: DIR, bits, boards: out, all: boards.map(([r]) => r) }));
fs.mkdirSync(DIR, { recursive: true });
execFileSync("python3", ["scripts/build-city-pack.py", tmp], { stdio: "inherit" });
fs.rmSync(tmp, { recursive: true });
