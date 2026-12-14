// No building on a road (the paint run, 2026-12-13): walks the map (or rect=x0,y0,x1,y1) in 128-unit windows at px=4 a
// unit (default; places' sprites draw only from 2 px up, so a 1 px walk never saw them) and lists every sprite whose footprint (item.foot, default 0.8 units) touches the march or a way. An item that
// belongs on the road says so with onRoad: true (a bridge parapet, a gate arch, a milestone).
//   NODE_PATH=<playwright> BASE=http://127.0.0.1:<port>/ node scripts/worldmap-items-check.cjs [rect=x0,y0,x1,y1]
// Exit 1 on any hit.
const { chromium } = require("playwright");
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return i < 0 ? [a, "1"] : [a.slice(0, i), a.slice(i + 1)]; }));
const R = (arg.rect || "0,0,1520,1430").split(",").map(Number), PX = +(arg.px || 4), STEP = PX >= 4 ? 128 : 256;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  await p.goto((process.env.BASE || "http://127.0.0.1:5173/") + "worldmap-bake.html");
  await p.waitForFunction(() => window.READY === true, null, { timeout: 180000 });
  console.log(await p.evaluate(() => document.getElementById("status").textContent));
  let n = 0; const hits = [];
  for (let y = R[1]; y < R[3]; y += STEP) for (let x = R[0]; x < R[2]; x += STEP) {
    const r = await p.evaluate((w) => window.roadHits(w[0], w[1]), [[x, y, Math.min(x + STEP, R[2]), Math.min(y + STEP, R[3])], PX]);
    n += r.n; hits.push(...r.hits);
  }
  const by = {}; for (const h of hits) (by[h.id.split(":")[0]] ||= []).push(h);
  console.log(`${hits.length} sprites on a road (of ~${n} stood up in the windows, margins counted)`);
  for (const k in by) console.log(`  ${k}: ${by[k].length}  e.g. ${by[k].slice(0, 5).map((h) => `${h.id} (${h.x},${h.y})`).join(" ")}`);
  await b.close(); process.exit(hits.length ? 1 : 0);
})();
