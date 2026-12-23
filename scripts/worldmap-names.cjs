// Picks the side each level's name hangs on the campaign map (worldMap.js LABEL_SIDE) so no two names, markers or rows of
// stars touch, measured in the game's own type; prints the table, and what still touches. check=1: only checks the table
// in the file (exit 1 if anything touches).
//   NODE_PATH=<playwright-core> BASE=http://127.0.0.1:<port>/ CHROME=<chromium> node scripts/worldmap-names.cjs [check=1]
const { chromium } = require("playwright-core");
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage();
  await p.goto(process.env.BASE || "http://127.0.0.1:5173/"); await p.waitForFunction(() => window.__cg); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const r = await p.evaluate(async (check) => {
    const M = await import("/src/ui/worldMap.js"), L = M.LEVELS, hit = (a, b, g = 1) => a.x < b.x + b.w + g && b.x < a.x + a.w + g && a.y < b.y + b.h + g && b.y < a.y + a.h + g;
    const marks = L.flatMap((l) => [{ id: l.id, x: l.pos[0] - 9, y: l.pos[1] - 25, w: 18, h: 26 }, { id: l.id, x: l.pos[0] - 15, y: l.pos[1], w: 30, h: 7 }]);
    const box = (l, s) => { const q = M.labelBox(l, s); return { id: l.id, x: q.x - 6, y: q.y, w: q.w + 12, h: q.h + 3 }; };
    const bans = Object.values(M.BANNER_AT).map(([x, y]) => ({ id: "banner", x: x - 78, y: y - 34, w: 156, h: 62 }));
    const road = (q) => M.ROADS.reduce((n, r) => n + r.pts.slice(1).reduce((m, z, i) => { const a = r.pts[i], k = Math.ceil(Math.hypot(z[0] - a[0], z[1] - a[1]) / 2) || 1; for (let j = 0; j < k; j++) { const x = a[0] + (z[0] - a[0]) * j / k, y = a[1] + (z[1] - a[1]) * j / k; if (x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h) m++; } return m; }, 0), 0);
    const side = {}; for (const l of L) side[l.id] = M.LABEL_SIDE[l.id] || "b";
    const cost = (l, s) => { const q = box(l, s); let c = { b: 0, a: 3, r: 4, l: 4 }[s] + road(q) * 0.35;
      for (const m of marks) if (m.id !== l.id && hit(q, m)) c += 100; for (const o of L) if (o.id !== l.id && hit(q, box(o, side[o.id]))) c += 100;
      for (const m of bans) if (hit(q, m)) c += 100; if (q.x < 2 || q.x + q.w > M.MAP.w - 2) c += 100; return c; };
    if (!check) for (let k = 0; k < 8; k++) for (const l of L) side[l.id] = ["b", "a", "r", "l"].reduce((o, s) => (cost(l, s) < cost(l, o) ? s : o), side[l.id]);
    const touch = L.filter((l) => cost(l, side[l.id]) >= 100).map((l) => l.id);
    return { side: Object.fromEntries(Object.entries(side).filter(([, s]) => s !== "b")), touch };
  }, process.argv.includes("check=1"));
  console.log(JSON.stringify(r.side).replace(/"(\w+)":/g, "$1: ").replace(/,/g, ", ")); console.log(r.touch.length ? "STILL TOUCHING: " + r.touch.join(" ") : "no two names touch");
  await b.close(); process.exit(r.touch.length ? 1 : 0);
})();
