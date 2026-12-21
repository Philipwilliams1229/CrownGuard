// World map: every river runs DOWNHILL in the painted world (mapgen's heights, not the layout's).
//   node scripts/worldmap-downhill.mjs [plateau=c] [only=<river name part>] [all=1]
// Builds the world in Node (mapgen/world.js buildWorld, no browser) and samples each river's bed (the height on
// its painted centre line) every STEP units from source to mouth. FAIL when the bed ever rises by more than
// RISE between two samples (a river climbing: a fall there would face the wrong way). Lists every DROP over
// BIG units with where it is, the flow's heading there and whether the drop faces south (the flow's y component
// over 0.3), i.e. where the camera (looking from the south) sees a fall or cascade face on.
// Exit 1 on any FAIL. (worldmap-rivers.mjs checks the LAYOUT's rivers; this checks the painted heights.)
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const root = process.cwd();
const { buildWorld } = await import(root + "/mapgen/world.js");
const L = (await import(root + `/concept/worldmap/layout-${arg.opt || "final"}.js`)).default;
const W = buildWorld(L, { plateau: arg.plateau || "c" });

const STEP = 4, RISE = 0.3, BIG = 3;
const h = (x, y) => W.heightAt(x, y);
// resample a polyline every STEP units (keeps the ends)
function resample(line) {
  const out = [line[0]];
  let carry = 0;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i], l = Math.hypot(bx - ax, by - ay);
    let t = STEP - carry;
    while (t <= l) { out.push([ax + (bx - ax) * t / l, ay + (by - ay) * t / l]); t += STEP; }
    carry = l - (t - STEP);
  }
  const e = line[line.length - 1], p = out[out.length - 1];
  if (Math.hypot(e[0] - p[0], e[1] - p[1]) > 0.5) out.push(e);
  return out;
}

let fails = 0;
for (const r of W.rivers) {
  if (arg.only && !(r.name || "").toLowerCase().includes(arg.only.toLowerCase())) continue;
  const pts = resample(r.line), bed = pts.map(([x, y]) => h(x, y));
  const rises = [], drops = [];
  // a drop or rise is measured run to run: consecutive samples going the same way are one event
  let i = 0;
  while (i < pts.length - 1) {
    const d = bed[i + 1] - bed[i];
    if (Math.abs(d) < 0.05) { i++; continue; }
    let j = i + 1;
    while (j < pts.length - 1 && Math.sign(bed[j + 1] - bed[j]) === Math.sign(d) && Math.abs(bed[j + 1] - bed[j]) >= 0.05) j++;
    const tot = bed[j] - bed[i], [x0, y0] = pts[i], [x1, y1] = pts[j];
    const fx = x1 - x0, fy = y1 - y0, fl = Math.hypot(fx, fy) || 1;
    const ev = { from: [x0, y0], to: [x1, y1], h0: bed[i], h1: bed[j], dh: tot, len: fl, south: fy / fl };
    // a rise: any single step over RISE counts (a slow climb of many tiny steps too, by the run's total)
    if (tot > RISE) rises.push(ev);
    else if (-tot > BIG) drops.push(ev);
    i = j;
  }
  const ok = rises.length === 0;
  if (!ok) fails++;
  if (!ok || arg.all || arg.only || drops.length) {
    console.log(`${ok ? "ok  " : "FAIL"} ${r.name || "(unnamed)"}: ${pts.length} samples, bed ${bed[0].toFixed(1)} -> ${bed[bed.length - 1].toFixed(1)}`
      + `, ${rises.length} rise(s), ${drops.length} drop(s) over ${BIG}`);
    for (const e of rises) console.log(`     RISE  +${e.dh.toFixed(1)}  (${e.from.map(Math.round)}) -> (${e.to.map(Math.round)})  ${e.h0.toFixed(1)} -> ${e.h1.toFixed(1)} over ${e.len.toFixed(0)}`);
    for (const e of drops) console.log(`     drop  ${e.dh.toFixed(1)}  (${e.from.map(Math.round)}) -> (${e.to.map(Math.round)})  ${e.h0.toFixed(1)} -> ${e.h1.toFixed(1)} over ${e.len.toFixed(0)}`
      + `  heading (${(e.to[0] - e.from[0]).toFixed(0)},${(e.to[1] - e.from[1]).toFixed(0)})  ${e.south > 0.3 ? "FACES SOUTH (seen)" : "faces away / sideways"}`);
  }
}
console.log(`${W.rivers.length} rivers, ${fails} climbing`);
process.exit(fails ? 1 : 0);
