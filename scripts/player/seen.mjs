// A late hand-written wave in the real game, headless: sounds wave `wave` of a level with a line of halls standing, takes pictures as it
// marches, and prints any page error.   node scripts/player/seen.mjs <level> <wave> [seconds,seconds]      (needs the dev server)
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const [id, wave, at = "20,32"] = process.argv.slice(2), b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1 })).newPage();
let bad = 0; p.on("pageerror", (e) => { bad++; console.log("pageerror:", e.message); }); p.on("console", (m) => { if (m.type() === "error") { bad++; console.log("console.error:", m.text()); } });
await p.goto(`${process.env.CG_DEV || "http://127.0.0.1:5173"}/`); await p.waitForFunction(() => window.__cg, null, { timeout: 60000 });
await p.evaluate((x) => window.__cg.startLevel(window.__cg.levelById(x)), id); await p.waitForTimeout(6000);
console.log(await p.evaluate((w) => { const c = window.__cg, g = c.G.current; g.gold = 1e5; g.lives = 999; let n = 0;
  for (const kind of ["archer", "spiker", "wizard", "catapult", "archer", "wizard", "spiker", "archer"]) out: for (let y = 60 + n * 45; y < 540; y += 14) for (let x = 200 + n * 50; x < 700; x += 14) if (c.buildableAt(g, x, y, kind)) { c.placeTower(g, kind, x, y); const t = g.towers.at(-1); c.upgradeTower(g, t); c.upgradeTower(g, t); n++; break out; }
  g.wave = w - 1; g.selectedId = null; return `${g.towers.length} halls`; }, +wave));
for (let i = 0; i < 40; i++) { if (await p.evaluate(() => { const c = window.__cg, g = c.G.current; if (g.phase !== "combat") c.startWave(g); g.speed = 3; return g.phase === "combat"; })) break; await p.waitForTimeout(250); }
const t0 = await p.evaluate(() => window.__cg.G.current.time); mkdirSync(".shots", { recursive: true });
for (const s of at.split(",").map(Number)) { await p.waitForFunction((x) => window.__cg.G.current.time >= x, t0 + s, { timeout: 90000 }); const f = `.shots/seen_${id}_${wave}_${s}.png`; await p.screenshot({ path: f }); console.log(f, await p.evaluate(() => { const g = window.__cg.G.current; return `wave ${g.wave}, ${g.enemies.length} foes, lives ${g.lives}`; })); }
console.log(bad ? `${bad} errors` : "no page errors"); await b.close();
