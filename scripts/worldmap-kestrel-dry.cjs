// The Kestrel Head dry test (2026-12-15, owner: "make the island a bit bigger so the walls don't fall in the sea!"):
// every point within ROCK units of the keep's walls (the ring and the west curtain, crown-marshal.js RING / NCURT) must be
// dry land, except at the sea gate's stair (SEAGATE), which must reach the water. Needs a bake server:
//   BASE=http://127.0.0.1:5175/ NODE_PATH=$(npm root -g) node scripts/worldmap-kestrel-dry.cjs   (exit 1 on any wet sample)
const { chromium } = require("playwright");
const ROCK = 2.0;   // the wall's half thickness (0.5) + 1.5 units of rock
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  await p.goto((process.env.BASE || "http://127.0.0.1:5173/") + "worldmap-bake.html");
  await p.waitForFunction(() => window.READY === true, null, { timeout: 240000 });
  const r = await p.evaluate((ROCK) => {
    const W = window.world;
    const RING = [[834.5, 956], [839.5, 955.6], [843, 958.4], [843.6, 961.6], [840.6, 964.1], [835.8, 964.9], [833.6, 960.6], [834.5, 956]];
    const NCURT = [[833.9, 955.5], [829.6, 953.6], [824, 954.1], [819, 956.4], [815.2, 959.2], [813.2, 962.6], [815.6, 966.1]];
    const SEAGATE = [838.2, 964.5];
    const wet = (x, y) => !W.landAt(x, y) || W.waterAt(x, y) === "sea";
    const bad = []; let n = 0;
    for (const P of [RING, NCURT]) for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay);
      for (let s = 0; s <= L; s += 0.25) {
        const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L;
        for (let k = 0; k < 16; k++) {
          const t = (k / 16) * 2 * Math.PI, u = x + Math.cos(t) * ROCK, v = y + Math.sin(t) * ROCK; n++;
          if (Math.hypot(u - SEAGATE[0], v - SEAGATE[1] - 2) < 2.5) continue;   // the sea gate's stair down to the water
          if (wet(u, v)) bad.push(`${u.toFixed(1)},${v.toFixed(1)}`);
        }
      }
    }
    // the stair must reach the water
    let reach = false; for (let d = 0; d < 6; d += 0.25) if (wet(SEAGATE[0], SEAGATE[1] + d)) { reach = true; break; }
    return { n, bad, reach };
  }, ROCK);
  console.log(`${r.n} samples within ${ROCK} units of Kestrel's walls: ${r.bad.length} wet${r.bad.length ? " (" + r.bad.slice(0, 8).join(" ") + ")" : ""}; sea gate stair reaches water: ${r.reach}`);
  await b.close(); process.exit(r.bad.length || !r.reach ? 1 : 0);
})();
