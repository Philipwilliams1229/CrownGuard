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
  // NOTHING COMES APART (owner, 2026-12-14, the squire's wind-up: "he comes apart a bit in his attack animation. I feel like
  // that should not be happenig anymore"): a raised arm hung beside the head with its shoulder pad gone, joined to the
  // figure only where it touched the helm, so the loose-piece test above passed it. Here every BONE of every side-view
  // frame must be covered by the drawing along its whole length: chest to each shoulder, shoulder to elbow to hand, hips
  // to each hip, hip to knee to ankle. An empty cell on a bone is a limb that has come away from its joint.
  // A WARNING, not a problem: a hidden limb or a view drawn off a different skeleton can trip it; a real one is the
  // owner's "comes apart". It does not catch everything (a raised arm overlapping the helm passes): the rule in
  // art/CHARACTER-DESIGN.md "Nothing comes apart" and the lead's frame-by-frame look are the real guard.
  const W = [];
  for (const b of RIG.BAKED.filter((x) => x.side)) {
    if (!b.frames || !b.drawn) continue;
    const cell = (g, x, y) => { const c = Math.round(b.ox + x), r = Math.round(b.h - 0.5 + y - 0.0001); return r < 0 || r >= g.length || c < 0 || c >= g[0].length ? "." : g[r][c]; };
    b.drawn.forEach((sk, f) => {
      const g = b.frames[f]; if (!g || !sk || !sk.sN) return;
      const bonesOf = [["near upper arm", sk.sN, sk.eN], ["near forearm", sk.eN, sk.hdN], ["far upper arm", sk.sF, sk.eF], ["far forearm", sk.eF, sk.hdF],
        ["near shoulder", sk.C, sk.sN], ["far shoulder", sk.C, sk.sF], ["near thigh", sk.hN, sk.kN], ["near shin", sk.kN, sk.anN], ["far thigh", sk.hF, sk.kF], ["far shin", sk.kF, sk.anF]];
      for (const [nm, a, c] of bonesOf) {
        if (!a || !c) continue;
        const L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(2, Math.ceil(L * 4));
        let gap = 0, worst = 0;
        for (let i = 0; i <= n; i++) { const t = i / n; if (cell(g, a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t) === ".") gap += L / n; else { worst = Math.max(worst, gap); gap = 0; } }
        worst = Math.max(worst, gap);
        if (worst >= 1) W.push(`${b.name} frame ${f}: the ${nm} may come apart (${worst.toFixed(1)} px of its bone not drawn): LOOK at this frame at 4x`);
      }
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
  if (!/-cut(-v\d+)?$/.test(h)) for (const want of M.CREW ? ["idle"] : ["walk", "front", "back", "attack"]) if (!M.CLIPS[want] && !(want === "attack" && ["shoot", "thrust", "cast"].some((k) => M.CLIPS[k]))) P.push(`clip "${want}" is missing`);   // followers keep the game's own attack name (shoot / thrust / cast); a tower crew (`export const CREW = true`) never walks: it must have an idle and its hall's own clips
  console.log(`${h}: ${Object.entries(M.CLIPS).map(([n, c]) => `${n} ${c.frames.length}f ${c.ms}ms`).join(", ")} -> ${P.length} problems`);
  for (const p of P) console.log("  " + p);
  for (const w of [...new Set(W)]) console.log("  warn: " + w);
  bad += P.length;
}
process.exit(bad ? 1 : 0);
