// No Kingshold building stands in water (painted r4 note 4, 2026-12-14: "This house is in the water"), and (r6 note 8)
// no wall or tower foot within 1.5 units of it (both curtains; the outer ward's water arches excepted). Stands up the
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
    // (r6 note 8) the walls and their towers on dry bank: every point of both curtains' lines at least 1.5 units of bank
    // (plus half the wall's thickness) from the water, every tower's foot (its radius) 1.5 more; the outer ward's water
    // arches are the only stretches allowed over the river
    const G = W.kingshold, walls = [];
    const wetNear = (x, y, r) => { if (W.waterAt(x, y)) return true; for (let rr = 0.5; rr <= r + 1e-6; rr += 0.5) for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8; if (W.waterAt(x + Math.cos(a) * rr, y + Math.sin(a) * rr)) return true; } return false; };
    let nw = 0;
    for (const [name, pts, half, skip] of [["inner wall", G.wall, 0.7, []], ["outer wall", G.outer, 0.6, (G.oplan && G.oplan.waters) || []]]) {
      if (!pts) continue;
      const ring = [...pts, pts[0]]; let a = 0;
      for (let i = 1; i < ring.length; i++) {
        const A = ring[i - 1], B = ring[i], L = Math.hypot(B[0] - A[0], B[1] - A[1]);
        for (let s = 0; s <= L; s += 0.5, a += 0.5) {
          if (skip.some(([a0, a1]) => a > a0 - 9 && a < a1 + 9)) continue;
          const x = A[0] + (B[0] - A[0]) * s / L, y = A[1] + (B[1] - A[1]) * s / L;
          if (name === "inner wall" && [...(G.gates ? G.gates.values() : [])].some((g) => g && Math.hypot(g.x - x, g.y - y) < 5)) continue;   // a gate at its bridge head
          nw++;
          if (wetNear(x, y, 1.5 + half)) walls.push(name + " at " + x.toFixed(1) + "," + y.toFixed(1));
        }
        a -= (Math.ceil(L / 0.5) * 0.5 - L);
      }
    }
    for (const d of G.idrums || []) { nw++; if (wetNear(d.xy[0], d.xy[1], d.r / 4 + 1.5)) walls.push("inner tower at " + d.xy.map((v) => v.toFixed(1)).join(",")); }
    return { n, out, walls, nw };
  }, R);
  console.log(`${res.walls.length} wall / tower points within 1.5 units of the water (of ${res.nw} tested)`);
  for (const w of res.walls.slice(0, 12)) console.log("  " + w);
  if (res.walls.length) process.exitCode = 1;
  console.log(`${res.out.length} Kingshold buildings with a foot in the water (of ${res.n} checked)`);
  for (const h of res.out.slice(0, 20)) console.log(`  ${h.id} (${h.x},${h.y}) wet at ${h.wet.map((q) => q.join(",")).join(" ")}`);
  await b.close(); process.exit(res.out.length || res.walls.length ? 1 : 0);
})();
