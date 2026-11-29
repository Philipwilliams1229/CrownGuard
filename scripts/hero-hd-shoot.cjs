// Saves the hero portrait lab's canvases as PNGs in .shots/ (headless Chromium, the dev server on 5173).
//   node scripts/hero-hd-shoot.cjs <hero> [suffix]      e.g. node scripts/hero-hd-shoot.cjs wren 1
// Writes .shots/herohd_<hero>_sheet<suffix>.png (the grid of takes), _heads<suffix>.png (head close-ups),
// _vsboard<suffix>.png (beside the board figure) and one PNG per take. If `require("playwright")` fails,
// run it with NODE_PATH=$(npm root -g).
const { chromium } = require("playwright"); const fs = require("fs"); const path = require("path");
const hero = process.argv[2] || "aldric", suf = process.argv[3] || "";
const out = path.join(__dirname, "..", ".shots");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 900 } });
  p.on("pageerror", (e) => console.log("PAGEERROR", e.message));
  p.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE", m.text()); });
  await p.goto(`http://localhost:5173/hero-hd-lab.html?hero=${hero}`);
  await p.waitForFunction("window.__ready === true", null, { timeout: 60000 });
  const ids = await p.evaluate(() => [...document.querySelectorAll("canvas[id]")].map((c) => c.id));
  for (const id of ids) {
    const url = await p.evaluate((i) => document.getElementById(i).toDataURL("image/png"), id);
    const name = `herohd_${hero}_` + ({ sheet: "vsboard", grid: "sheet", heads: "heads" }[id] || id.replace("take-", "")) + suf;
    fs.writeFileSync(path.join(out, name + ".png"), Buffer.from(url.split(",")[1], "base64")); console.log("saved", name);
  }
  await b.close();
})();
