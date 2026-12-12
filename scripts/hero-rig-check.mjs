// The hero rig's machine check (art/briefs/hero-rig.md): node scripts/hero-rig-check.mjs [hero ...]
// Loads concept/hero-rig-<hero>.js and prints its PROBLEMS (knees forward, elbows back, bones their length, feet
// never crossing toward / away from us), that every frame of a clip is the same size, that nothing floats loose, and
// that WALKING KNEES GO STRAIGHT (owner, fourth pass). Also checks the cutscene files (hero-rig-<hero>-cut.js).
// Exit 1 on any problem.
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const RIG = await import(`${ROOT}/concept/hero-rig.js`);     // the same module the hero files import: its BAKED list
const heroes = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(ROOT + "/concept").map((f) => (f.match(/^hero-rig-(\w+(?:-cut)?)\.js$/) || [])[1]).filter(Boolean);
let bad = 0;
for (const h of heroes) {
  RIG.BAKED.length = 0;
  const M = await import(`${ROOT}/concept/hero-rig-${h}.js?${Date.now()}`), P = [...(M.PROBLEMS || [])];
  // STRAIGHT WALKING LEGS: in every side walk (a bake named with "walk"), a leg is nearly straight (knee >= 165 degrees)
  // from heel strike through mid-stance: every frame its foot is planted and not yet behind its hip. It bends only as it
  // lifts and swings through. (Only this file's own bakes: a cut file that imports its board file skips those.)
  const own = RIG.BAKED.filter((b) => b.side && /walk/.test(b.name)), mine = /-cut(-v\d+)?$/.test(h) ? own.filter((b) => b.name !== "walk") : own;
  for (const b of mine) for (const near of [true, false]) {
    const nm = near ? "near" : "far", angles = b.sks.map((sk) => RIG.kneeAngle(near ? sk.hN : sk.hF, near ? sk.kN : sk.kF, near ? sk.anN : sk.anF));
    if (Math.max(...angles) < 165) P.push(`${b.name}: the ${nm} knee never straightens (best ${Math.max(...angles).toFixed(0)} deg)`);
    b.sks.forEach((sk, f) => {
      const foot = near ? sk.p.fN : sk.p.fF, hip = near ? sk.hN : sk.hF;
      if (foot[1] <= 0.05 && foot[0] >= hip[0] - 0.5 && angles[f] < 165) P.push(`${b.name} frame ${f}: the ${nm} leg carries her / him but its knee is bent (${angles[f].toFixed(0)} deg; want >= 165)`);
    });
  }
  if (!M.PROBLEMS) P.push("the module exports no PROBLEMS");
  for (const [n, c] of Object.entries(M.CLIPS)) { const W = c.frames[0][0].length, H = c.frames[0].length; c.frames.forEach((g, i) => { if (g.length !== H || g.some((r) => r.length !== W)) P.push(`${n} frame ${i}: size differs`); }); }
  // NO FLOATING PARTS (owner): every frame is ONE connected figure. A loose piece of 3+ pixels is a problem unless every
  // letter in it is in the module's `FX` export (letters used only for things that really fly free: an arrow in
  // flight, sparks, a smear).
  const FX = new Set(M.FX || "");
  for (const [n, c] of Object.entries(M.CLIPS)) c.frames.forEach((g, fi) => {
    const H = g.length, W = g[0].length, seen = new Uint8Array(W * H), comps = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (g[y][x] === "." || seen[y * W + x]) continue;
      const st = [[x, y]], cells = []; seen[y * W + x] = 1;
      while (st.length) { const [cx, cy] = st.pop(); cells.push([cx, cy]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || g[ny][nx] === "." || seen[ny * W + nx]) continue; seen[ny * W + nx] = 1; st.push([nx, ny]); } }
      comps.push(cells);
    }
    comps.sort((a, b) => b.length - a.length);
    for (const cells of comps.slice(1)) {
      if (cells.length < 3 || cells.every(([x, y]) => FX.has(g[y][x]))) continue;
      const xs = cells.map((q) => q[0]), ys = cells.map((q) => q[1]);
      P.push(`${n} frame ${fi}: a loose piece of ${cells.length} px at x ${Math.min(...xs)}-${Math.max(...xs)}, y ${Math.min(...ys)}-${Math.max(...ys)} (letters ${[...new Set(cells.map(([x, y]) => g[y][x]))].join("")})`);
    }
  });
  if (!/-cut(-v\d+)?$/.test(h)) for (const want of ["walk", "front", "back", "attack"]) if (!M.CLIPS[want]) P.push(`clip "${want}" is missing`);
  console.log(`${h}: ${Object.entries(M.CLIPS).map(([n, c]) => `${n} ${c.frames.length}f ${c.ms}ms`).join(", ")} -> ${P.length} problems`);
  for (const p of P) console.log("  " + p);
  bad += P.length;
}
process.exit(bad ? 1 : 0);
