// No Kingshold building stands in water (painted r4 note 4, 2026-12-14: "This house is in the water"): stands up the
// capital's windows at 4 px and tests each building's footprint (its foot line across the sprite's width, and a row
// a unit behind it) against W.waterAt. Wheels, boats and bridge pieces belong in the water and are left out.
//   NODE_PATH=<playwright> BASE=http://127.0.0.1:<port>/ node scripts/worldmap-kingshold-dry.cjs [rect=x0,y0,x1,y1]
// Exit 1 on any building with a foot in the water.
const { chromium } = require("playwright");
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return i < 0 ? [a, "1"] : [a.slice(0, i), a.slice(i + 1)]; }));
const R = (arg.rect || "660,640,880,820").split(",").map(Number);
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  await p.goto((process.env.BASE || "http://127.0.0.1:5173/") + "worldmap-bake.html");
  await p.waitForFunction(() => window.READY === true, null, { timeout: 180000 });
  const res = await p.evaluate((R) => {
    const W = window.world, seen = new Set(), out = [], SKIP = /wheel|boat|bridge|gate|wall|curtain|drum|bastion/;
    let n = 0;
    for (let y = R[1]; y < R[3]; y += 110) for (let x = R[0]; x < R[2]; x += 110) {
      for (const it of window.items([x, y, Math.min(x + 110, R[2]), Math.min(y + 110, R[3])], 4)) {
        if (!it.id.startsWith("kh:") || SKIP.test(it.id)) continue;
        const key = it.id + "@" + it.x.toFixed(2) + "," + it.y.toFixed(2); if (seen.has(key)) continue; seen.add(key); n++;
        const hw = Math.max(0.3, (it.w / 8) * 0.8), wet = [];
        for (const dy of [0, -1]) for (let t = -1; t <= 1.001; t += 0.5) { const qx = it.x + t * hw, qy = it.y + dy; if (W.waterAt(qx, qy)) wet.push([+qx.toFixed(1), +qy.toFixed(1)]); }
        if (wet.length) out.push({ id: it.id, x: +it.x.toFixed(2), y: +it.y.toFixed(2), wet });
      }
    }
    return { n, out };
  }, R);
  console.log(`${res.out.length} Kingshold buildings with a foot in the water (of ${res.n} checked)`);
  for (const h of res.out.slice(0, 20)) console.log(`  ${h.id} (${h.x},${h.y}) wet at ${h.wet.map((q) => q.join(",")).join(" ")}`);
  await b.close(); process.exit(res.out.length ? 1 : 0);
})();
