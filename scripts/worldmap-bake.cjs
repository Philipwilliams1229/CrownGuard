// The world map bake (stage 1): drives worldmap-bake.html in Chromium (Playwright, as worldmap-shot.cjs) and writes
// PNGs to .shots/map/. One page, so the continent pass is built once for the whole run.
//
//   NODE_PATH=$(npm root -g) node scripts/worldmap-bake.cjs [px=4] [sun=noon] [win=1024] [gutter=160]
//        [only=x0,y0,x1,y1]     re-bake only the windows that touch this rect (map units)
//        [keep=1]               write each window WITH its gutter (default: the 1024-px core only)
//        [continent=1 cz=1]     the whole continent as ONE image at cz px a unit: .shots/map/continent_<sun>_z<cz>.png
//        [shot=x0,y0,x1,y1:name] one window (map units) as .shots/map/<name>.png
//        [seam=1 at=x,y]        the seam test: two adjacent windows (x and y) from (x, y) (default 640,512), shared gutter band diffed
//        [time=1]               time one 1024 window and extrapolate a whole sun
//        [plateau=a|b|c]        round 3 sketches (W.opt.plateau): a the wall, b the broken scarp, c the steps;
//                               the continent file gets _p<a|b|c>
//        [layout=<name>]        bake concept/worldmap/layout-<name>.js (a sketch) instead of layout-final
//        [blend=a|b|c]          the Crownlands | Greenwood border option (W.opt.blend); the continent file is
//                               continent_<sun>_z<cz>_<blend>.png when it is not a
// Windows: <sun>_z<px>_<col>_<row>.png, col/row from the map's top left; the core of window (c, r) covers map units
// [c, r] * 1024 / px. BASE=http://host:port/ to use another server (default the shared 5173).
const { chromium } = require("playwright-core");
const fs = require("fs"), path = require("path");
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return i < 0 ? [a, "1"] : [a.slice(0, i), a.slice(i + 1)]; }));
const px = +(arg.px || 4), sun = arg.sun || "noon", WIN = +(arg.win || 1024), GUT = +(arg.gutter || 160);
const MAP = { w: 1520, h: 1430 };
const OUT = path.resolve(__dirname, "../.shots/map"); fs.mkdirSync(OUT, { recursive: true });
const save = (name, b64) => fs.writeFileSync(path.join(OUT, name + ".png"), Buffer.from(b64, "base64"));

(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage();
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  const open = async () => {
    for (let tries = 0; tries < 4; tries++) {      // the dev server may reload under other agents' edits: retry
      try {
        await p.goto((process.env.BASE || "http://127.0.0.1:5173/") + "worldmap-bake.html?" + [arg.layout ? "layout=" + arg.layout : "", arg.blend ? "blend=" + arg.blend : "", arg.plateau ? "plateau=" + arg.plateau : ""].filter(Boolean).join("&"));
        await p.waitForFunction(() => window.READY === true, null, { timeout: 180000 });
        return;
      } catch (e) { console.log("retry:", e.message.split("\n")[0]); }
    }
    throw new Error("the bake page never came up");
  };
  await open();
  console.log(await p.evaluate(() => document.getElementById("status").textContent));
  // every call into the page survives a reload (another session's save reloads lab pages): reopen and retry
  const call = async (fn, args) => { for (let t = 0; ; t++) { try { return await p.evaluate(fn, args); } catch (e) { if (t > 3) throw e; console.log("retry:", e.message.split("\n")[0]); await open(); } } };
  const bake = (win, z = px) => call(([w, z, s]) => window.bake(w, z, s), [win, z, sun]);

  if (arg.continent) {
    const z = +(arg.cz || 1), r = await bake([0, 0, MAP.w, MAP.h], z);   // cz: the continent's px a unit (default 1)
    const nm = `continent_${sun}_z${z}` + (arg.blend && arg.blend !== "a" ? "_" + arg.blend : "") + (arg.plateau ? "_p" + arg.plateau : ""); save(nm, r.b64); console.log(`${nm}.png ${r.w}x${r.h} in ${r.ms.toFixed(0)} ms`);
  }
  if (arg.shot) {
    for (const s of arg.shot.split(";")) {
      const [rect, name] = s.split(":"), win = rect.split(",").map(Number), r = await bake(win);
      save(name, r.b64); console.log(`${name}.png ${r.w}x${r.h} @${px}px in ${r.ms.toFixed(0)} ms`);
    }
  }
  if (arg.seam) {
    const u = WIN / px, g = GUT / px, [x0, y0] = (arg.at || "640,512").split(",").map(Number);             // a busy spot: the Rimewall, Kingshold, the Elder
    const A = [x0 - g, y0 - g, x0 + u + g, y0 + u + g];
    const Bx = [x0 + u - g, y0 - g, x0 + 2 * u + g, y0 + u + g], By = [x0 - g, y0 + u - g, x0 + u + g, y0 + 2 * u + g];
    for (const [name, B] of [["east", Bx], ["south", By]]) {
      const r = await call(([a, b, z, s]) => window.seamTest(a, b, z, s), [A, B, px, sun]);
      console.log(`seam ${name} @${px}px: ${r.diff} px differ of ${r.shared} shared (windows ${r.msA.toFixed(0)} / ${r.msB.toFixed(0)} ms)`);
    }
  }
  if (arg.time) {
    const u = WIN / px, g = GUT / px, win = [700 - g, 480 - g, 700 + u + g, 480 + u + g], r = await bake(win);
    const cols = Math.ceil(MAP.w * px / WIN), rows = Math.ceil(MAP.h * px / WIN);
    console.log(`one ${WIN}-px window + ${GUT}-px gutter @${px}px: ${r.ms.toFixed(0)} ms; a whole sun = ${cols} x ${rows} = ${cols * rows} windows ~ ${(r.ms * cols * rows / 60000).toFixed(1)} min`);
  }
  if (!arg.continent && !arg.shot && !arg.seam && !arg.time) {
    const only = arg.only ? arg.only.split(",").map(Number) : null, u = WIN / px, g = GUT / px;
    const cols = Math.ceil(MAP.w / u), rows = Math.ceil(MAP.h / u); let n = 0, ms = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const core = [c * u, r * u, (c + 1) * u, (r + 1) * u];
      if (only && (core[2] <= only[0] || core[0] >= only[2] || core[3] <= only[1] || core[1] >= only[3])) continue;
      const res = await bake([core[0] - g, core[1] - g, core[2] + g, core[3] + g]);
      let b64 = res.b64;
      if (!arg.keep) b64 = await call(([b64, G, W]) => new Promise((ok) => {   // crop the gutter off
        const im = new Image(); im.onload = () => { const cv = document.createElement("canvas"); cv.width = W; cv.height = W; cv.getContext("2d").drawImage(im, -G, -G); ok(cv.toDataURL("image/png").slice(22)); }; im.src = "data:image/png;base64," + b64;
      }), [b64, GUT, WIN]);
      save(`${sun}_z${px}_${c}_${r}`, b64); n++; ms += res.ms;
      console.log(`${sun}_z${px}_${c}_${r}.png ${res.ms.toFixed(0)} ms`);
    }
    console.log(`${n} windows, ${(ms / 1000).toFixed(1)} s of painting`);
  }
  await b.close();
})();
