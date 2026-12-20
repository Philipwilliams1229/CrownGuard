// The world map GUIDES for PixelLab (2026-12-20): flat colour-code pictures of the approved layout, from
// worldmap-guide.html (the same world, lift and routed roads as the painted map, so a guide tile lines up with the
// painted tile of the same rect). Writes to art/briefs/ref/worldmap-guide/ (or out=<dir>):
//   tiles_z<px>/<col>_<row>.png   512-px tiles, tile (c, r) = map units [c, r] * 512 / px (tiles that are all open sea skipped)
//   tiles_z<px>.json              every tile: name, map rect (units), land fraction, skipped or not
//   overview_z<oz>.png            the whole continent with the tile grid, names and the 60 stops (a dot each)
//   legend.json                   class -> colour
//   [step=416] instead: OVERLAPPING 512-px windows every `step` px (the PixelLab run: neighbours share 512-step px),
//              windows_z<px>/w_<col>_<row>.png + windows_z<px>.json
//   NODE_PATH=$(npm root -g) node scripts/worldmap-guide.cjs [px=4,2] [oz=1] [only=c_r,...] BASE=http://127.0.0.1:5175/
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return i < 0 ? [a, "1"] : [a.slice(0, i), a.slice(i + 1)]; }));
const PXS = (arg.px || "4,2").split(",").map(Number), OZ = +(arg.oz || 1), TILE = 512;
const MAP = { w: 1520, h: 1430 };
const OUT = path.resolve(arg.out || path.join(__dirname, "../art/briefs/ref/worldmap-guide"));
const only = arg.only ? new Set(arg.only.split(",")) : null;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  await p.goto((process.env.BASE || "http://127.0.0.1:5175/") + "worldmap-guide.html");
  await p.waitForFunction(() => window.READY === true, null, { timeout: 300000 });
  console.log(await p.evaluate(() => document.getElementById("status").textContent));
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, "legend.json"), JSON.stringify(await p.evaluate(() => window.legend()), null, 1));
  if (arg.step) {
    const step = +arg.step;
    for (const px of PXS) {
      const u = TILE / px, su = step / px, nc = Math.ceil((MAP.w * px - (TILE - step)) / step), nr = Math.ceil((MAP.h * px - (TILE - step)) / step);
      const dir = path.join(OUT, `windows_z${px}`), list = []; fs.mkdirSync(dir, { recursive: true });
      for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
        const name = `w_${c}_${r}`, rect = [c * su, r * su, c * su + u, r * su + u];
        if (only && !only.has(name)) continue;
        const g = await p.evaluate(([w, z]) => window.guide(w, z), [rect, px]);
        fs.writeFileSync(path.join(dir, name + ".png"), Buffer.from(g.b64, "base64"));
        list.push({ name, c, r, rect, land: +g.land.toFixed(3) });
        console.log(`windows z${px} ${name} land ${(g.land * 100).toFixed(1)}%`);
      }
      if (!only) fs.writeFileSync(path.join(OUT, `windows_z${px}.json`), JSON.stringify({ px, tile: TILE, step, cols: nc, rows: nr, windows: list }, null, 1));
    }
    await b.close(); return;
  }
  for (const px of PXS) {
    const u = TILE / px, nc = Math.ceil(MAP.w / u), nr = Math.ceil(MAP.h / u), dir = path.join(OUT, `tiles_z${px}`), list = [];
    fs.mkdirSync(dir, { recursive: true });
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
      const name = `${c}_${r}`, rect = [c * u, r * u, (c + 1) * u, (r + 1) * u];
      if (only && !only.has(name)) continue;
      const g = await p.evaluate(([w, z]) => window.guide(w, z), [rect, px]);
      const skip = g.land < 0.002;
      if (!skip) fs.writeFileSync(path.join(dir, name + ".png"), Buffer.from(g.b64, "base64"));
      list.push({ name, rect, land: +g.land.toFixed(3), skip });
      console.log(`z${px} ${name} land ${(g.land * 100).toFixed(1)}% ${skip ? "skipped" : ""} ${g.ms.toFixed(0)} ms`);
    }
    if (!only) {
      fs.writeFileSync(path.join(OUT, `tiles_z${px}.json`), JSON.stringify({ px, tile: TILE, unitsPerTile: u, cols: nc, rows: nr, tiles: list }, null, 1));
      const o = await p.evaluate(([z, uu, ns]) => window.overview(z, uu, ns), [OZ, u, list.map((t) => ({ name: t.name, x: t.rect[0], y: t.rect[1], land: t.land }))]);
      fs.writeFileSync(path.join(OUT, `overview_z${px}tiles.png`), Buffer.from(o.b64, "base64"));
    }
  }
  await b.close();
})();
