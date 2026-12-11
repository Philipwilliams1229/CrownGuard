// Shoot lab pages that set document.title = "DONE" and save through /__shot.
//   NODE_PATH=$(npm root -g) node scripts/worldmap-shot.cjs "worldmap-lab.html?opt=a" ...
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  for (const u of process.argv.slice(2)) {
    await p.goto((process.env.BASE || "http://127.0.0.1:5173/") + u);
    await p.waitForFunction(() => document.title === "DONE", null, { timeout: 240000 }).catch(() => console.log("TIMEOUT", u));
    console.log(await p.evaluate(() => document.getElementById("status")?.textContent));
  }
  await b.close();
})();
