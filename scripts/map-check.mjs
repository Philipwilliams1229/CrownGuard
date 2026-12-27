// Does the campaign map still behave? Taps, drags, keyboard, zoom, the march after a win, leaving and coming back, a turned device, a poor signal, a battle started over. Exit 1 on a failure.
//   node scripts/map-check.mjs        (CG_DEV= the dev server, default http://127.0.0.1:5173)
import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const BASE = process.env.CG_DEV || "http://127.0.0.1:5173";
const b = await chromium.launch(); let bad = 0;
const ok = (n, v, more = "") => { console.log(v ? "ok  " : "FAIL", n, more); if (!v) bad++; };
const page = async (view, won, touch = false) => {
  const p = await (await b.newContext({ viewport: view, deviceScaleFactor: 2, hasTouch: touch })).newPage();
  p.on("pageerror", (e) => ok("no page error", false, e.message)); p.on("console", (m) => m.type() === "error" && ok("no console error", false, m.text().slice(0, 200)));
  await p.goto(`${BASE}/privacy.html`);
  await p.evaluate(async (n) => { const { LEVELS } = await import("/src/data/campaign.js"); localStorage.setItem("crownguard.campaign.v1", JSON.stringify({ order: 2, cleared: Object.fromEntries(LEVELS.slice(0, n).map((l) => [l.id, true])), treasury: 5000 })); }, won);
  await p.goto(BASE); await p.waitForFunction(() => window.__cg, null, { timeout: 60000 }); await p.waitForTimeout(500);
  await p.evaluate(() => window.__cg.openMap()); await p.waitForSelector("[aria-label='The Vale Road']", { state: "attached" }); await p.waitForTimeout(1200);
  return p;
};
const text = (p, t) => p.evaluate((x) => document.body.innerText.toUpperCase().includes(x), t.toUpperCase());
// the screen spot of a map point, read off the layer the taps lie in
const spot = (p, name, child = 0) => p.evaluate(([n, c]) => { const r = document.querySelector(`[aria-label="${n}"]`).children[c].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [name, child]);
// pixels on the marks' canvas (the second one): how many are painted
const inked = (p) => p.evaluate(() => { const c = [...document.querySelectorAll("canvas[aria-hidden]")].pop(), t = document.createElement("canvas"); t.width = 200; t.height = 200; const g = t.getContext("2d"); g.drawImage(c, 0, 0, 200, 200); return g.getImageData(0, 0, 200, 200).data.filter((v, i) => i % 4 === 3 && v > 0).length; });
await Promise.all([(async () => {
  const p = await page({ width: 1180, height: 820 }, 5);
  await p.evaluate(() => window.__cgLook(340, 960, 3)); await p.waitForTimeout(300);
  ok("marks are painted", (await inked(p)) > 200);
  await p.mouse.click(...(await spot(p, "Millrace"))); await p.waitForTimeout(200); ok("a tap on a flag chooses its level", await text(p, "March on Millrace") || await text(p, "LEVEL 4"));
  await p.mouse.click(...(await spot(p, "Gullwick Sands", 1))); await p.waitForTimeout(200); ok("a tap on a name chooses its level", await text(p, "Gullwick Sands"));
  const [x, y] = await spot(p, "Millrace"); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 60, y + 40, { steps: 6 }); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(500);
  const [x2, y2] = await spot(p, "Millrace"); ok("a drag moves the land and chooses nothing", x2 - x > 40 && y2 - y > 20 && await text(p, "Gullwick Sands"), `${Math.round(x2 - x)},${Math.round(y2 - y)}`);
  await p.focus("[aria-label='Millrace']"); await p.keyboard.press("Enter"); await p.waitForTimeout(200); ok("Enter on a stop chooses it", await text(p, "LEVEL 4"));
  await p.mouse.move(400, 400); for (let i = 0; i < 40; i++) await p.mouse.wheel(0, 200); await p.waitForTimeout(500); ok("the wheel pulls back to the whole continent", !!(await p.$("[aria-label='Look closer']")));
  await p.mouse.click(...(await spot(p, "Thornbrook Ford"))); await p.waitForTimeout(1200); await p.waitForSelector("[aria-label='Show the whole continent']", { timeout: 10000 }).catch(() => {}); ok("a tap from far out flies in and chooses", !!(await p.$("[aria-label='Show the whole continent']")) && await text(p, "Thornbrook Ford"));
  await p.click("text=Menu"); await p.waitForTimeout(500); await p.evaluate(() => window.__cg.openMap()); await p.waitForTimeout(1500); ok("it paints again after leaving and coming back", (await inked(p)) > 200);
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(900); ok("...and after the screen changes shape", (await inked(p)) > 100);
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(900); ok("...and upright", (await inked(p)) > 100);
})(), (async () => {
  // the paint soaking into a country just won, then the road and the next stop
  const p = await page({ width: 844, height: 390 }, 5);
  const seen = async (ms) => { await p.evaluate((t) => window.__cgOpening({ id: "foxmere", ms: t }), ms); await p.waitForTimeout(250); return inked(p); };
  ok("a patch being painted in draws at every stage", (await Promise.all([await seen(0), await seen(1200), await seen(2700)])).every((v) => v > 50));
  // a turned device keeps its pictures: not one frame of bare chart paper (#ddc293) over the held country (once it is all in)
  await p.evaluate(() => { window.__cgOpening(null); window.__cgLook(330, 1190, 4);
    const t = document.createElement("canvas"), g = t.getContext("2d", { willReadFrequently: true }); t.width = 40; t.height = 30; g.imageSmoothingEnabled = false;
    window.__bare = () => { const l = [...document.querySelectorAll("canvas[aria-hidden]")].pop()?.previousElementSibling; if (!(l?.width > 1)) return 0; g.drawImage(l, 0, 0, 40, 30); const d = g.getImageData(0, 0, 40, 30).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 0xdd && d[i + 1] === 0xc2 && d[i + 2] === 0x93) n++; return Math.round(n / 12); }; });
  await p.waitForFunction(() => window.__bare() === 0, null, { timeout: 30000 }); await p.waitForTimeout(500);
  const bare = p.evaluate(() => new Promise((res) => { const t0 = performance.now(); let worst = 0; const f = () => { worst = Math.max(worst, window.__bare()); performance.now() - t0 < 2500 ? requestAnimationFrame(f) : res(worst); }; f(); }));
  await p.setViewportSize({ width: 1024, height: 700 }); ok("a turned device shows no bare paper", (await bare) < 5, `${await bare}% at worst`);
})(), (async () => {
  // a poor signal: lands.png (whose land is whose) fails three times; the map comes up by itself all the same
  const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 })).newPage(); let n = 0; await p.route(/lands\.png/, (r) => (n++ < 3 ? r.abort() : r.continue()));
  await p.goto(BASE); await p.waitForFunction(() => window.__cg, null, { timeout: 60000 }); await p.waitForTimeout(2500); await p.evaluate(() => window.__cg.openMap()); await p.waitForTimeout(300);
  ok("the map comes up by itself after a poor signal", await p.waitForFunction(() => !document.body.innerText.toUpperCase().includes("UNROLLING"), null, { timeout: 25000 }).then(() => true, () => false));
  // a battle kept on this level: Start Over arms on the first tap, a tap elsewhere calls it off, two taps start it afresh
  const over = () => p.evaluate(() => [...document.querySelectorAll("button")].find((x) => /start over|tap again/i.test(x.textContent))?.textContent), tap = () => p.click("button[data-arm=over]");
  await p.evaluate(() => { const c = window.__cg; c.startLevel(c.levelById("gw1")); }); await p.waitForTimeout(600); await p.evaluate(() => { window.__cg.G.current.wave = 5; }); await p.waitForTimeout(400); await p.evaluate(() => window.__cg.openMap()); await p.waitForTimeout(1200);
  const a0 = await over(); await tap(); await p.waitForTimeout(150); const a1 = await over(); await p.click("text=THE CAMPAIGN"); await p.waitForTimeout(150); const a2 = await over();
  await tap(); await p.waitForTimeout(150); await tap(); await p.waitForTimeout(600); const g = await p.evaluate(() => [window.__cg.screen, window.__cg.G.current?.wave]);
  ok("Start Over takes two taps", /start over/i.test(a0) && /tap again/i.test(a1) && /start over/i.test(a2) && g[0] === "game" && g[1] === 0, [a0, a1, a2, ...g].join(" | "));
})()]);
await b.close(); process.exit(bad ? 1 : 0);
