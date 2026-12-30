// Pictures of the campaign map at set places, for a before | after: node scripts/map-shot.mjs tag=x [won=30] [view=844x390@3] [looks=x:y:z,x:y:z,far]
import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const A = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return [a.slice(0, i), a.slice(i + 1)]; }));
const [, w, h, d] = (A.view || "844x390@3").match(/(\d+)x(\d+)@(\d+)/).map(Number), BASE = process.env.CG_DEV || "http://127.0.0.1:5173";
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d })).newPage();
p.on("pageerror", (e) => console.log("PAGE ERROR", e.message)); p.on("console", (m) => m.type() === "error" && console.log("console", m.text().slice(0, 300)));
await p.goto(`${BASE}/privacy.html`);
await p.evaluate(async (n) => { const { LEVELS } = await import("/src/data/campaign.js"), ids = LEVELS.map((l) => l.id).slice(0, n);
  localStorage.setItem("crownguard.campaign.v1", JSON.stringify({ order: 2, cleared: Object.fromEntries(ids.map((i) => [i, true])), treasury: 5000 }));
  localStorage.setItem("crownguard.profile.v1", JSON.stringify({ stars: Object.fromEntries(ids.map((i, k) => [i, 1 + (k % 5)])) })); }, +(A.won ?? 30));
await p.goto(BASE); await p.waitForFunction(() => window.__cg, null, { timeout: 60000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
await p.evaluate(() => window.__cg.openMap()); await p.waitForSelector("[aria-label='The Vale Road']", { state: "attached" }); await p.waitForLoadState("networkidle"); await p.waitForTimeout(700);
for (const [i, l] of (A.looks || "330:900:3.4,1100:300:3.4,1030:1180:3.4,far").split(",").entries()) {
  if (l === "far") await p.click("[aria-label='Show the whole continent']"); else await p.evaluate((v) => window.__cgLook(...v.split(":").map(Number)), l);
  await p.waitForTimeout(l === "far" ? 2200 : 700); await p.waitForLoadState("networkidle");
  await p.screenshot({ path: `.shots/ms_${A.tag || "x"}_${i}.png` });
}
await b.close();
