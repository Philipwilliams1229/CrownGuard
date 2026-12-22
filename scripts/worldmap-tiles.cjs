// The world map's tiles (the paint run, 2026-12-13): bakes the whole map at px 4 / 2 / 1 in windows of 1024 px with a
// 160-px gutter, checks EVERY seam (each window's gutter against its west and north neighbours', pixel by pixel) and
// cuts each window's core into 512-px tiles, written as lossless WebP (cwebp) to public/map/<sun>/<px>/<col>_<row>.webp
// (col / row of 512-px tiles from the map's top left; beyond the map's edge a tile is sea). Also writes
// public/map/<sun>/index.json ({ size, levels: { px: { cols, rows } } }).
//   NODE_PATH=<playwright> BASE=http://127.0.0.1:<port>/ node scripts/worldmap-tiles.cjs [layout=west-c] [rows=a-b] [sun=noon] [levels=4,2,1] [out=public/map] [dry=1]
// dry=1: check the seams only, write nothing. Exit 1 if any seam differs.
const { chromium } = require("playwright-core");
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return i < 0 ? [a, "1"] : [a.slice(0, i), a.slice(i + 1)]; }));
const sun = arg.sun || "noon", LV = (arg.levels || "4,2,1").split(",").map(Number), MAP = { w: 1520, h: 1430 }, WIN = 1024, GUT = 160, TILE = 512;
const [R0, R1] = (arg.rows || "0-99").split("-").map(Number);   // rows=a-b: only these window rows (bands can run side by side)
const OUT = path.resolve(__dirname, "..", arg.out || "public/map", sun), TMP = fs.mkdtempSync(path.join(require("os").tmpdir(), "cgtiles-"));
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage();
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  await p.goto((process.env.BASE || "http://127.0.0.1:5173/") + "worldmap-bake.html?layout=" + (arg.layout || "final"));
  await p.waitForFunction(() => window.READY === true, null, { timeout: 240000 });
  console.log(await p.evaluate(() => document.getElementById("status").textContent));
  let bad = 0; const index = { size: MAP, tile: TILE, levels: {} };
  for (const px of LV) {
    const u = WIN / px, g = GUT / px, cols = Math.ceil(MAP.w / u), rows = Math.ceil(MAP.h / u);
    const tcols = Math.ceil(MAP.w * px / TILE), trows = Math.ceil(MAP.h * px / TILE);
    index.levels[px] = { cols: tcols, rows: trows };
    const dir = path.join(OUT, String(px)); if (!arg.dry) fs.mkdirSync(dir, { recursive: true });
    let ms = 0, seams = 0, worst = 0;
    for (let r = Math.max(0, R0 - 1); r < Math.min(rows, R1 + 1); r++) for (let c = 0; c < cols; c++) {
      const res = await p.evaluate(([c, r, px, sun, u, g, t]) => window.tileWindow(c, r, px, sun, u, g, t), [c, r, px, sun, u, g, TILE]);
      ms += res.ms;
      if (r < R0) continue;   // the row above the band: painted only so the band's north seam can be checked
      for (const s of [res.seamW, res.seamN]) if (s >= 0) { seams++; if (s > 0) { bad++; worst = Math.max(worst, s); console.log(`SEAM px${px} window ${c},${r}: ${s} px differ`); } }
      if (arg.dry) continue;
      for (const t of res.tiles) {
        const X = c * (WIN / TILE) + t.tx, Y = r * (WIN / TILE) + t.ty; if (X >= tcols || Y >= trows) continue;
        const png = path.join(TMP, `${X}_${Y}.png`); fs.writeFileSync(png, Buffer.from(t.b64, "base64"));
        execFileSync("cwebp", ["-quiet", "-lossless", "-z", "6", png, "-o", path.join(dir, `${X}_${Y}.webp`)]); fs.unlinkSync(png);
      }
      process.stdout.write(`\rpx${px}: window ${c},${r} of ${cols}x${rows}   `);
    }
    console.log(`\npx${px}: ${cols * rows} windows, ${(ms / 1000).toFixed(0)} s painting, ${seams} seams checked, worst ${worst} px`);
  }
  if (!arg.dry) fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index, null, 1));
  console.log(bad ? `${bad} SEAMS DIFFER` : "every seam 0 px");
  await b.close(); process.exit(bad ? 1 : 0);
})();
