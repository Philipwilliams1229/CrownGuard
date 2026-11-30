// Every bridge in the game, shot for review against art/BRIDGES.md (section 8).
//
//   node scripts/bridge-sheet.mjs [only=realm1,realm2] [stage=1] [sun=noon] [zoom=2] [port=5173]
//
// Needs the dev server (npm run dev) and Playwright (the cloud containers have it; the owner's Mac does
// not: there, open ovh-millrace.html in the built-in browser with the same parameters). For each realm with
// a span it writes .shots/bridges/<realm>_<k>.png (the span and 30 units of bank round it), and with
// stage=1 also <realm>_<k>_walkers.png: a goblin on each lane at two spots on the deck (checklist 7: feet
// on the deck, nobody on a rail). It prints every span: where, heading, length, and which painter draws it.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

// playwright is not a project dependency: the global install (as scripts/shoot.mjs finds it)
const load = async () => {
  try { return await import("playwright"); } catch { /* not a project dependency */ }
  for (const root of ["/opt/node22/lib/node_modules/", "/usr/lib/node_modules/", "/usr/local/lib/node_modules/"]) {
    try { return createRequire(root)("playwright"); } catch { /* try the next */ }
  }
  throw new Error("playwright not found: open ovh-millrace.html in a browser instead (see the header)");
};
const { chromium } = await load();
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const PORT = arg.port || 5173, SUN = arg.sun || "noon", ZOOM = Number(arg.zoom || 2);
const ONLY = arg.only ? arg.only.split(",") : null;
const OUT = path.resolve(".shots/bridges");
fs.mkdirSync(OUT, { recursive: true });
const base = `http://localhost:${PORT}/ovh-millrace.html`;

const b = await chromium.launch();
const p = await b.newPage();
await p.goto(`${base}?secs=0.1&nosave=1&towers=&behind=0&w=1&h=1`, { timeout: 180000 });
await p.waitForFunction(() => document.title === "DONE", null, { timeout: 180000 });
// every realm's spans (and its army, for the lab's faction)
const list = await p.evaluate(async () => {
  const L = (q) => performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes(q + "?")) || q;
  const M = await import(L("/src/data/maps.js"));
  const out = [];
  for (const id of Object.keys(M.REALMS)) {
    try { M.selectRealm(id); } catch { continue; }
    const tA = await import("/src/data/terrain.js"), tB = await import(L("/src/data/terrain.js"));
    const BR = tA.BRIDGES.length ? tA.BRIDGES : tB.BRIDGES;
    if (!BR.length) continue;
    const R = M.REALMS[id], g = R.groundArt || "";
    const faction = R.ovhSet === "iron" || g === "iron" ? "iron" : g === "fen" ? "hollow" : g === "rime" ? "rime" : "greenwood";
    const painter = R.look === "overhaul" ? (R.ovhSet === "iron" ? "overhaul/iron/bridges.js" : "overhaul/bridges.js") : "bridge.js";
    out.push({ id, faction, painter, spans: BR.map((q) => ({ x: q.x, y: q.y, a: Math.round((q.a * 180) / Math.PI), len: Math.round(q.d1 - q.d0) })) });
  }
  return out;
});
for (const r of list) {
  if (ONLY && !ONLY.includes(r.id)) continue;
  console.log(`${r.id} (${r.painter})`);
  for (let k = 0; k < r.spans.length; k++) {
    const s = r.spans[k], up = Math.abs(Math.abs(s.a) - 90) < 30;
    const w = Math.round(up ? 110 : s.len + 70), h = Math.round(up ? s.len + 60 : 100);
    console.log(`  ${k}: ${Math.round(s.x)},${Math.round(s.y)} heading ${s.a} length ${s.len}`);
    const crop = `x=${s.x - w / 2}&y=${s.y - h / 2}&w=${w}&h=${h}&zoom=${ZOOM}`;
    const shots = [[`${r.id}_${k}`, `frames=3&dt=150&secs=0.1`]];
    if (arg.stage) shots.push([`${r.id}_${k}_walkers`, `frames=1&secs=30&wave=8&stage=${k}`]);
    for (const [tag, extra] of shots) {
      await p.goto(`${base}?realm=${r.id}&faction=${r.faction}&sun=${SUN}&towers=&behind=0&${extra}&${crop}&tag=bridges_${tag}`, { timeout: 180000 });
      await p.waitForFunction(() => document.title === "DONE", null, { timeout: 180000 }).catch(() => console.log(`  timeout ${tag}`));
      // keep the last frame (the trees and the overhaul's lazy bakes are in by then), drop the rest
      const frames = fs.readdirSync(".shots").filter((f) => f.startsWith(`ovhb_bridges_${tag}_`) && /_\d+\.png$/.test(f)).sort();
      if (frames.length) fs.renameSync(path.join(".shots", frames[frames.length - 1]), path.join(OUT, `${tag}.png`));
      for (const f of frames.slice(0, -1)) fs.unlinkSync(path.join(".shots", f));
    }
  }
}
await b.close();
console.log(`shots in ${OUT}`);
