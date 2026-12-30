// A city that stands in the castle's place, looked at up close: the real game's own picture of the board's right edge, nothing of the
// game's buttons over it, cut in three parts from the top (a, b, c; each 1.5x taller than wide enough to read) and one whole strip.
//   node scripts/town-shot.mjs tag=<t> [only=gw1,foxmere] [view=1180x820] [wave=<s>] [crew=1: the wall fully manned] [out=.shots/town]      ~20 s for seven boards
// Writes <out>/<tag>_<level>_{a,b,c}.png (4 px a board unit... whatever the view gives x3, hard pixels) and <tag>_<level>.png.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const A = Object.fromEntries(process.argv.slice(2).map((a) => a.split(/=(.*)/s).slice(0, 2))), [w, h] = (A.view || "1180x820").split("x").map(Number);
const base = process.env.CG_DEV || "http://127.0.0.1:5173", out = A.out || ".shots/town", tag = A.tag || "now"; mkdirSync(out, { recursive: true });
const levels = (A.only || "gw1,gw2,gullwick,millrace,foxmere,gw3,bramblewick,gw4,wolfrun,thistlecrag,kingstones,ravenscar,blackbriar,cinderholt,gw5").split(","), b = await chromium.launch(), done = [];
await Promise.all([0, 1, 2, 3].map(async () => { for (let lv; (lv = levels.shift());) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 3 });
  p.on("pageerror", (e) => console.log(lv, "ERR", e.message));
  await p.goto(base + "/", { waitUntil: "load" }); await p.waitForFunction(() => window.__cg, null, { timeout: 60000 });
  await p.evaluate((l) => window.__cg.startLevel(window.__cg.levelById(l)), lv); await p.waitForTimeout(4500);
  if (A.crew) await p.evaluate(() => { const g = window.__cg.G.current; Object.assign(g.castle, { archers: 4, ballista: 4, wizards: 4 }); }), await p.waitForTimeout(1500);
  if (A.wave) { await p.evaluate(() => window.__cg.startWave(window.__cg.G.current)); await p.waitForTimeout(A.wave * 1000); }
  // the biggest canvas is the board's: every other thing laid over it is hidden
  const box = await p.evaluate(() => { const cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0], r = cv.getBoundingClientRect(); document.querySelectorAll("body *").forEach((e) => { if (e !== cv && !e.contains(cv)) e.style.visibility = "hidden"; }); return [r.right, r.width, r.top, r.height]; });
  const file = `${out}/${tag}_${lv}.png`; await p.screenshot({ path: file, clip: { x: box[0] - 160, y: Math.max(0, box[2]), width: 160, height: Math.min(h, box[3]) } }); await p.close(); done.push(file); console.log(lv, box.map(Math.round).join(" "));
} }));
await b.close();
execFileSync("python3", ["-c", `
import sys
from PIL import Image
for f in sys.argv[1:]:
    im=Image.open(f).convert('RGB'); H=im.height; n=3; s=H//n+60
    for i,k in enumerate('abc'):
        y=max(0,min(H-s,i*H//n-30)); im.crop((0,y,im.width,y+s)).resize((im.width*2,s*2),0).save(f[:-4]+'_'+k+'.png')
`, ...done]);
