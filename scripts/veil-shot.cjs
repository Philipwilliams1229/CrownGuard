// Pictures of the campaign map's undiscovered land (src/ui/mapVeil.js) in the real game.
//   NODE_PATH=<playwright-core> CHROME=<chromium> BASE=http://127.0.0.1:<port>/ node scripts/veil-shot.cjs <job> [<job>...]
// job: veil,won,w,h,dpr,name,view[,t0:t1:n]   veil: clouds | a concept/veil-<x>.js; won: how many levels are won (0..60)
//   view: far | near | x:y:zoom (map units; zoom = css px a unit)   t0:t1:n: n frames of the last won level's patch opening
// -> .shots/veil_<name>.png (or _00.png ...). Prints the page's errors and how long a tile-fresh draw took.
const { chromium } = require("playwright-core");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME }), BASE = process.env.BASE;
  await Promise.all(process.argv.slice(2).map(async (job) => {
    const [veil, n, w, h, dpr, name, view, anim] = job.split(",");
    const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr }), p = await c.newPage();
    p.on("pageerror", (e) => console.log(name, "PAGE ERROR", e.message)); p.on("console", (m) => { if (m.type() === "error") console.log(name, "console", m.text().slice(0, 300)); });
    await p.goto(BASE + "privacy.html");
    const last = await p.evaluate(async (n) => {
      const { LEVELS } = await import("/src/data/campaign.js"), ids = LEVELS.map((l) => l.id).slice(0, n);
      if (n) localStorage.setItem("crownguard.campaign.v1", JSON.stringify({ order: 2, cleared: Object.fromEntries(ids.map((i) => [i, true])), treasury: 5000 }));
      localStorage.setItem("crownguard.profile.v1", JSON.stringify({ stars: Object.fromEntries(ids.map((i, k) => [i, 1 + (k % 5)])) }));
      return ids[n - 1];
    }, +n);
    await p.goto(`${BASE}?veil=${veil}`); await p.waitForFunction(() => window.__cg, null, { timeout: 60000 });
    await p.waitForTimeout(600); await p.evaluate(() => window.__cg.openMap());
    await p.waitForSelector("[aria-label='The Vale Road']", { state: "attached", timeout: 20000 }); await p.waitForLoadState("networkidle"); await p.waitForTimeout(500);
    if (view === "far") { await p.click("[aria-label='Show the whole continent']"); await p.waitForTimeout(1200); }
    else if (view && view !== "near") { await p.evaluate((v) => window.__cgLook(...v.split(":").map(Number)), view); }
    await p.waitForLoadState("networkidle"); await p.waitForTimeout(500);
    if (!anim) await p.screenshot({ path: `.shots/veil_${name}.png` });
    else {
      const [a, z, k] = anim.split(":").map(Number), ms = [];
      for (let i = 0; i < k; i++) { ms.push(await p.evaluate(([id, t]) => { const s = performance.now(); window.__cgOpening({ id, t }); return performance.now() - s; }, [last, a + ((z - a) * i) / Math.max(1, k - 1)])); await p.waitForTimeout(60); await p.screenshot({ path: `.shots/veil_${name}_${String(i).padStart(2, "0")}.png` }); }
      console.log(name, "opening step ms", ms.map((v) => v.toFixed(0)).join(" "));
    }
    console.log(name, "ok"); await c.close();
  }));
  await b.close();
})();
