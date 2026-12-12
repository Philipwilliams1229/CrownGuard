// The hero rig's machine check (art/briefs/hero-rig.md): node scripts/hero-rig-check.mjs [hero ...]
// Loads concept/hero-rig-<hero>.js and prints its PROBLEMS (knees forward, elbows back, bones their length, feet
// never crossing toward / away from us), and that every frame of a clip is the same size. Exit 1 on any problem.
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const heroes = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(ROOT + "/concept").map((f) => (f.match(/^hero-rig-(\w+)\.js$/) || [])[1]).filter(Boolean);
let bad = 0;
for (const h of heroes) {
  const M = await import(`${ROOT}/concept/hero-rig-${h}.js?${Date.now()}`), P = [...(M.PROBLEMS || [])];
  if (!M.PROBLEMS) P.push("the module exports no PROBLEMS");
  for (const [n, c] of Object.entries(M.CLIPS)) { const W = c.frames[0][0].length, H = c.frames[0].length; c.frames.forEach((g, i) => { if (g.length !== H || g.some((r) => r.length !== W)) P.push(`${n} frame ${i}: size differs`); }); }
  for (const want of ["walk", "front", "back", "attack"]) if (!M.CLIPS[want]) P.push(`clip "${want}" is missing`);
  console.log(`${h}: ${Object.entries(M.CLIPS).map(([n, c]) => `${n} ${c.frames.length}f ${c.ms}ms`).join(", ")} -> ${P.length} problems`);
  for (const p of P) console.log("  " + p);
  bad += P.length;
}
process.exit(bad ? 1 : 0);
