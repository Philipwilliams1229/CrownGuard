// Whole boards (or one crop of each), shot on the real game, for looking over a board's art in place.
//
//   node scripts/board-shots.mjs only=ironford,coldwater [suns=noon,golden] [storm=1] [moon=1]
//   node scripts/board-shots.mjs chapter=iron suns=noon storm=1
//   node scripts/board-shots.mjs only=millrace x=300 y=200 w=200 h=140 zoom=3     (a crop, board units)
//
// For each board it writes .shots/boards/<realm>_<sun>.png (ovh-millrace.html, no halls, 7 s into wave 6 so the WAVE banner has faded and a few foes give scale, the lazy
// bakes given 8 frames to land), with storm=1 <realm>_storm.png (wx-lab.html, a full storm 40 s after it starts
// rolling in, lightning on), with moon=1 <realm>_moon.png (the Blood Moon), then <realm>_sheet.png: every shot of
// that board side by side, labelled. With several boards, .shots/boards/sheet.png stacks the sheets at half size.
// It prints each file; LOOK at them (Read the PNGs), the sheet first.
//
// Needs the dev server (see the dev-server skill) and Playwright (the cloud containers have it; the owner's Mac
// does not: there, open ovh-millrace.html?realm=<id>&faction=<army>&sun=<sun>&towers=&behind=0&frames=8&dt=150
// in the built-in browser). ImageMagick (`montage`) makes the sheets; without it the single shots still land.
// Other options: towers=<ovh-millrace towers spec> (default none), port=5173, keep=1 (keep the 8 frames).
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const load = async () => {
  try { return await import("playwright"); } catch { /* not a project dependency */ }
  for (const root of ["/opt/node22/lib/node_modules/", "/usr/lib/node_modules/", "/usr/local/lib/node_modules/"]) {
    try { return createRequire(root)("playwright"); } catch { /* try the next */ }
  }
  throw new Error("playwright not found: open the lab pages in a browser instead (see the header)");
};
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return [a.slice(0, i), a.slice(i + 1)]; }));
const PORT = arg.port || 5173, BASE = `http://127.0.0.1:${PORT}`;
const SUNS = (arg.suns || "noon,golden").split(",").filter(Boolean);
const OUT = path.resolve(".shots/boards");

// the boards: campaign levels by chapter (each chapter's army), or any realm ids with only=
const { CHAPTERS } = await import("../src/data/campaign.js");
const armyOf = {};
for (const c of CHAPTERS) for (const lv of c.levels) armyOf[lv.realm] = c.faction;
let boards;
if (arg.only) boards = arg.only.split(",").map((id) => ({ id, army: arg.faction || armyOf[id] || "greenwood" }));
else if (arg.chapter) {
  const c = CHAPTERS.find((k) => k.id === arg.chapter || k.faction === arg.chapter);
  if (!c) throw new Error(`no chapter ${arg.chapter}: ${CHAPTERS.map((k) => k.id).join(", ")}`);
  boards = c.levels.map((lv) => ({ id: lv.realm, army: c.faction }));
} else throw new Error("say which boards: only=<realm,...> or chapter=<greenwood|iron|hollow|rime>");
boards = boards.filter((b, i) => boards.findIndex((o) => o.id === b.id) === i);

const crop = arg.w ? `&x=${arg.x || 0}&y=${arg.y || 0}&w=${arg.w}&h=${arg.h || arg.w}&zoom=${arg.zoom || 2}` : `&zoom=${arg.zoom || 1}`;
const towers = `towers=${arg.towers || ""}&behind=0`;
fs.mkdirSync(OUT, { recursive: true });
const { chromium } = await load();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
page.on("pageerror", (e) => console.log("  pageerror:", e.message));
try { await page.goto(BASE + "/", { timeout: 15000 }); } catch {
  await browser.close();
  throw new Error(`the dev server does not answer on ${BASE} (see the dev-server skill)`);
}

const done = async (url, name) => {
  await page.goto(BASE + url, { timeout: 240000 });
  const ok = await page.waitForFunction(() => /^DONE/.test(document.title), null, { timeout: 240000, polling: 500 }).then(() => true, () => false);
  if (!ok) console.log(`  timeout: ${name}`);
  return ok;
};
// ovh-millrace saves ovhb_<tag>_<i>.png; keep the last frame (the lazy bakes are in by then)
const takeLast = (tag, file) => {
  const frames = fs.readdirSync(".shots").filter((f) => f.startsWith(`ovhb_${tag}_`) && /_\d+\.png$/.test(f))
    .sort((a, b) => Number(a.match(/_(\d+)\.png$/)[1]) - Number(b.match(/_(\d+)\.png$/)[1]));
  if (!frames.length) return false;
  fs.renameSync(path.join(".shots", frames.at(-1)), file);
  if (!arg.keep) for (const f of frames.slice(0, -1)) fs.unlinkSync(path.join(".shots", f));
  return true;
};

const sheets = [];
for (const b of boards) {
  console.log(`${b.id} (${b.army})`);
  const shots = [];
  const lab = (extra, label) => {
    const tag = `boards_${b.id}_${label}`;
    return [`/ovh-millrace.html?realm=${b.id}&faction=${b.army}&${towers}&frames=8&dt=150&secs=7${extra}${crop}&tag=${tag}`, tag, label];
  };
  const jobs = SUNS.map((s) => lab(`&sun=${s}`, s));
  if (arg.moon) jobs.push(lab("&blood=1&secs=50", "moon"));
  for (const [url, tag, label] of jobs) {
    const file = path.join(OUT, `${b.id}_${label}.png`);
    await done(url, `${b.id} ${label}`);
    if (takeLast(tag, file)) { shots.push([file, label]); console.log(`  ${file}`); }
  }
  if (arg.storm) {
    // wx-lab writes .shots/wx_<tag>.png; one snap 40 s into the spell, the first bolt after it
    const tag = `boards_${b.id}_storm`, file = path.join(OUT, `${b.id}_storm.png`);
    await done(`/wx-lab.html?realm=${b.id}&faction=${b.army}&weather=storm:1&rise=40&snaps=0&bolt=1&tag=${tag}`, `${b.id} storm`);
    const src = path.join(".shots", `wx_${tag}.png`);
    if (fs.existsSync(src)) { fs.renameSync(src, file); shots.push([file, "storm"]); console.log(`  ${file}`); }
  }
  if (shots.length > 1) {
    const sheet = path.join(OUT, `${b.id}_sheet.png`);
    try {
      execFileSync("montage", [...shots.flatMap(([f, l]) => ["-label", `${b.id} ${l}`, f]), "-tile", "2x",
        "-geometry", "+6+6", "-pointsize", "28", "-background", "#20242c", "-fill", "#e8e0c8", sheet]);
      sheets.push(sheet); console.log(`  ${sheet}`);
    } catch { console.log("  (no montage: sheets skipped)"); }
  }
}
await browser.close();
if (sheets.length > 1) {
  const all = path.join(OUT, "sheet.png");
  try { execFileSync("convert", [...sheets, "-resize", "50%", "-append", all]); console.log(all); } catch { /* single sheets stand */ }
}
