// Every stop visible (the paint run, phase 3): for each of the sixty stops, paints a small window round it at 4 px and lists
// every sprite that stands over its spot or its marker's box (the kit's keep-out rule, sites.js hidesStop).
//   NODE_PATH=<playwright> BASE=http://127.0.0.1:<port>/ node scripts/worldmap-stops-check.cjs
// Exit 1 on any hit.
const { chromium } = require("playwright-core");
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage();
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  await p.goto((process.env.BASE || "http://127.0.0.1:5173/") + "worldmap-bake.html?layout=west-c");
  await p.waitForFunction(() => window.READY === true, null, { timeout: 240000 });
  const r = await p.evaluate(() => window.stopHits());
  console.log(`${r.n} stops; ${r.hits.length} sprites over a stop's marker`);
  for (const h of r.hits) console.log(`  ${h.stop}: ${h.id} (${h.x},${h.y})`);
  await b.close(); process.exit(r.hits.length ? 1 : 0);
})();
