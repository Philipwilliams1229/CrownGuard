// ============ THE WORLD MAP REWORK: the layout kit (concept round 1) ============
// One LAYOUT object describes a continent option (shape, regions, ranges,
// water, every level's waypoint). This file turns it into geometry, checks the
// march (pure JS: node runs it), and paints a PLANNING map of it (a browser
// canvas). The planning map is a schematic for choosing a shape and a march,
// not the final art. Brief: art/briefs/worldmap-round1.md.
//
// LAYOUT = {
//   name, note,                       // words for the page
//   size: { w, h },                   // map units (today's map is 850 x 1160)
//   land: [ [[x,y],...], ... ],       // closed outlines, smoothed (continent first, then islands)
//   regions: { greenwood: [[x,y]...], rime: [...], hollow: [...], crown: [...] },
//                                     // closed outlines, smoothed; may run past the coast (clipped to land).
//                                     // Land in no region is wild country (passes, borderland).
//   ranges: [ { pts: [[x,y]...], w } ],          // mountain chains (a polyline, w = width in units)
//   rivers: [ { pts: [[x,y]...], w, name?, even? } ],   // source first, mouth last; even: one width all along (a ring river: repeat the first point last)
//   lakes:  [ { x, y, rx, ry, name? } ],
//   waters: [ [[x,y],...] ],          // optional GREAT LAKES: closed outlines of inland water, smoothed. Their shore
//                                     // counts as COAST for the check (a coast board may stand on it) and they are
//                                     // not "lakes" for the pond rules.
//   isles:  [ [[x,y],...] ],          // optional islands standing in a great lake (the capital's)
//   woods:  [ { x, y, rx, ry } ],
//   places: [ { name, x, y, kind } ], // kind: capital | town | fort | ruin | hall | port | pass | isle
//   labels: [ { t, x, y, size? } ],   // seas, bays, ranges
//   pos: { <levelId>: [x, y] },       // all 60
//   reach: { ashen?: [x, y] },        // optional notes
// }
// Chapter ids: greenwood, iron (painted as region "crown"), hollow, rime.

export const REGION_OF = { greenwood: "greenwood", iron: "crown", hollow: "hollow", rime: "rime" };
export const ORDER_TODAY = ["greenwood", "iron", "hollow", "rime"];
export const ORDER_STORY = ["greenwood", "rime", "hollow", "iron"];

// ---------- geometry ----------
export function smooth(pts, closed = true, step = 8) {
  const n = pts.length, out = [];
  const P = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let k = 0; k < step; k++) {
      const t = k / step, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
export const inPoly = (poly, x, y) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const dSeg = (x, y, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
};
export const dLine = (line, x, y, closed = false) => {
  let d = 1e9;
  for (let i = 0; i + 1 < line.length; i++) d = Math.min(d, dSeg(x, y, line[i], line[i + 1]));
  if (closed) d = Math.min(d, dSeg(x, y, line[line.length - 1], line[0]));
  return d;
};
const cross = (a, b, c, d) => {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
};

export function build(L) {
  const land = L.land.map((p) => smooth(p));
  const regions = Object.fromEntries(Object.entries(L.regions).map(([k, p]) => [k, smooth(p)]));
  const rivers = (L.rivers || []).map((r) => ({ ...r, line: smooth(r.pts, false) }));
  const ranges = (L.ranges || []).map((r) => ({ ...r, line: smooth(r.pts, false) }));
  const waters = (L.waters || []).map((p) => smooth(p)), isles = (L.isles || []).map((p) => smooth(p));
  const onLand = (x, y) => isles.some((p) => inPoly(p, x, y)) || (land.some((p) => inPoly(p, x, y)) && !waters.some((p) => inPoly(p, x, y)));
  const regionAt = (x, y) => { for (const k in regions) if (inPoly(regions[k], x, y)) return k; return null; };
  const dCoast = (x, y) => Math.min(...[...land, ...waters, ...isles].map((p) => dLine(p, x, y, true)));
  const dRiver = (x, y) => Math.min(1e9, ...rivers.map((r) => dLine(r.line, x, y)));
  const dLake = (x, y) => Math.min(1e9, ...(L.lakes || []).map((m) => {      // edge distance, <0 inside
    const k = Math.hypot((x - m.x) / m.rx, (y - m.y) / m.ry);
    return (k - 1) * Math.min(m.rx, m.ry);
  }));
  const dRange = (x, y) => Math.min(1e9, ...ranges.map((r) => dLine(r.line, x, y) - r.w / 2));
  return { land, waters, isles, regions, rivers, ranges, onLand, regionAt, dCoast, dRiver, dLake, dRange };
}

// ---------- the march check ----------
// Returns { lines: [...], fails, warns, stats }. FAIL = the map would lie or
// the march is broken; warn = worth a look.
// a chapter's stops in MAP order: L.story[chapter] (ids) when the layout gives one, else levels.json's order
export function chaptersOf(L, LEVELS) {
  const by = {};
  for (const lv of LEVELS) (by[lv.chapter] ||= []).push(lv);
  for (const ch in L.story || {}) {
    const map = Object.fromEntries((by[ch] || []).map((lv) => [lv.id, lv]));
    const ids = L.story[ch];
    if (ids.length !== (by[ch] || []).length || ids.some((id) => !map[id])) throw new Error(`story.${ch} must list every ${ch} level once`);
    by[ch] = ids.map((id) => map[id]);
  }
  return by;
}
// a leg taken by boat (L.boats: [[fromId, toId], ...]): no length or over-water warning
export const isBoat = (L, a, b) => (L.boats || []).some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export function check(L, LEVELS) {
  const G = build(L), lines = [], F = [], W = [];
  const by = chaptersOf(L, LEVELS);
  const stats = {};
  const all = [];
  for (const lv of LEVELS) {
    const p = L.pos[lv.id];
    if (!p) { F.push(`${lv.id}: no waypoint`); continue; }
    const [x, y] = p;
    all.push([lv, p]);
    if (!G.onLand(x, y)) F.push(`${lv.id}: in the sea`);
    const rg = G.regionAt(x, y);
    if (rg !== REGION_OF[lv.chapter]) F.push(`${lv.id}: stands in ${rg || "wild country"}, not ${REGION_OF[lv.chapter]}`);
    const dc = G.dCoast(x, y), dr = G.dRiver(x, y), dl = G.dLake(x, y);
    if (lv.coast && dc > 24) F.push(`${lv.id}: a coast board ${dc.toFixed(0)} from the shore (max 24)`);
    if (!lv.coast && dc < 26) W.push(`${lv.id}: not a coast board but ${dc.toFixed(0)} from the shore (keep 30+)`);
    if (lv.river && dr > 5) F.push(`${lv.id}: a river board ${dr.toFixed(0)} from any river (the river runs THROUGH it)`);
    if (!lv.river && dr < 16) F.push(`${lv.id}: a dry-of-river board ${dr.toFixed(0)} from a river (min 16)`);
    if (lv.pond && dl > 20) F.push(`${lv.id}: a lake / pool board ${dl.toFixed(0)} from any lake edge (max 20)`);
    if (lv.pond && dl < 3) F.push(`${lv.id}: waypoint in the lake`);
    if (!lv.pond && dl < 12) F.push(`${lv.id}: no pond on its board but ${dl.toFixed(0)} from a lake (min 12)`);
    if (G.dRange(x, y) < 4) W.push(`${lv.id}: on a mountain chain`);
  }
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const d = Math.hypot(all[i][1][0] - all[j][1][0], all[i][1][1] - all[j][1][1]);
    if (d < 45) F.push(`${all[i][0].id} and ${all[j][0].id} are ${d.toFixed(0)} apart (min 45)`);
  }
  const legsOf = (ch) => by[ch].map((lv) => L.pos[lv.id]).filter(Boolean);
  const allLegs = [];
  for (const ch in by) {
    const P = legsOf(ch);
    let len = 0, longest = 0, shortest = 1e9, turns = 0, back = 0;
    const net = Math.hypot(P[P.length - 1][0] - P[0][0], P[P.length - 1][1] - P[0][1]);
    for (let i = 0; i + 1 < P.length; i++) {
      const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      len += d; longest = Math.max(longest, d); shortest = Math.min(shortest, d);
      allLegs.push([ch, i, P[i], P[i + 1]]);
      if (d > 110 && !isBoat(L, by[ch][i].id, by[ch][i + 1].id)) W.push(`${ch} leg ${by[ch][i].id} -> ${by[ch][i + 1].id} is ${d.toFixed(0)} long (a day's march is 55-90)`);
      if (i > 0) {
        const a = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]), b = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]);
        const t = Math.abs(((b - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) * 180 / Math.PI;
        if (t > 120) { back++; W.push(`${ch}: the march doubles back at ${by[ch][i].id} (${t.toFixed(0)} degree turn)`); }
        turns += t;
      }
    }
    stats[ch] = { len, longest, shortest, mean: len / (P.length - 1), back, wander: len / (net || 1) };
    lines.push(`${ch.padEnd(10)} march ${len.toFixed(0).padStart(5)}  mean leg ${(len / (P.length - 1)).toFixed(0)}  longest ${longest.toFixed(0)}  shortest ${shortest.toFixed(0)}  doubles back ${back}  turning ${(turns / (P.length - 2)).toFixed(0)} deg a stop`);
  }
  let crossings = 0;
  for (let i = 0; i < allLegs.length; i++) for (let j = i + 1; j < allLegs.length; j++) {
    const [ca, ia, a, b] = allLegs[i], [cb, ib, c, d] = allLegs[j];
    if (ca === cb && Math.abs(ia - ib) < 2) continue;
    if (cross(a, b, c, d)) { crossings++; F.push(`the march crosses itself: ${ca} leg ${ia + 1} x ${cb} leg ${ib + 1}`); }
  }
  // a leg must not cut across the sea or a mountain chain (sampled); wild country and passes are fine
  for (const [ch, i, a, b] of allLegs) {
    let sea = 0, peak = 0;
    for (let t = 0.1; t < 0.95; t += 0.1) {
      const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      if (!G.onLand(x, y)) sea++;
      if (G.dRange(x, y) < 0) peak++;
    }
    if (sea > 1 && !isBoat(L, by[ch][i].id, by[ch][i + 1].id)) W.push(`${ch} leg ${by[ch][i].id} -> ${by[ch][i + 1].id} runs over water (a ferry or causeway? say so in the note)`);
    if (peak > 2) W.push(`${ch} leg ${by[ch][i].id} -> ${by[ch][i + 1].id} runs along / over a mountain chain (a pass? say so)`);
  }
  for (const [name, order] of [["today's order", ORDER_TODAY], ["the story's order", ORDER_STORY]]) {
    const hops = [];
    for (let i = 0; i + 1 < order.length; i++) {
      const a = L.pos[by[order[i]].at(-1).id], b = L.pos[by[order[i + 1]][0].id];
      if (a && b) hops.push(`${order[i]} -> ${order[i + 1]} ${Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(0)}`);
    }
    lines.push(`${name}: chapter links  ${hops.join("   ")}`);
  }
  return { lines, fails: F, warns: W, stats, crossings };
}

// ---------- the planning map (browser) ----------
const PAL = {
  sea: "#2c4f70", shal: "#4a7f9a", coldSea: "#2a4560",
  wild: "#8d9a72",
  greenwood: "#6fae4a", crown: "#b08a4c", hollow: "#56603f", rime: "#dfe8ee",
  ink: "#241a26", road: "#f0c04a", river: "#3f79a8", lake: "#3f79a8",
};
const WOOD = { greenwood: "#3f7f38", crown: "#9a5f2c", hollow: "#39422e", rime: "#51707a", null: "#5f7350" };
const WOOD_KIND = { pine: "#2f5f3a", taiga: "#51707a", dead: "#5a5248", carr: "#46553a", willow: "#6f8a4a" };
const CH_COL = { greenwood: "#2f7d32", iron: "#8a2f2a", hollow: "#6a3f96", rime: "#2f6fa8" };
const rnd = (s) => { let t = s >>> 0; return () => ((t = Math.imul(t ^ (t >>> 15), 2246822507) ^ Math.imul(t ^ (t >>> 13), 3266489909)) >>> 0) / 4294967296; };

export function paint(cv, L, LEVELS, { S = 2, order = ORDER_STORY, labels = true, march = true } = {}) {
  const G = build(L), { w, h } = L.size;
  cv.width = w * S; cv.height = h * S;
  const c = cv.getContext("2d");
  c.scale(S, S); c.lineJoin = c.lineCap = "round";
  const path = (p, close = true) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); };
  const landPath = () => { c.beginPath(); for (const p of G.land) { p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); } };
  // sea, with a cold north if the Rime sits there
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, PAL.coldSea); g.addColorStop(1, PAL.sea);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); landPath(); c.strokeStyle = PAL.shal; c.lineWidth = 14; c.globalAlpha = 0.45; c.stroke(); c.lineWidth = 6; c.globalAlpha = 0.6; c.stroke(); c.restore();
  // land: wild first, then each region's season, soft where they meet
  c.save(); landPath(); c.clip();
  c.fillStyle = PAL.wild; c.fillRect(0, 0, w, h);
  c.filter = "blur(7px)";
  for (const k in G.regions) { path(G.regions[k]); c.fillStyle = PAL[k]; c.fill(); }
  c.filter = "none";
  // woods
  const r = rnd(7);
  for (const wd of L.woods || []) {
    // a wood is an ellipse { x, y, rx, ry } or a polygon { pts } (the paint pass's contract; `kind` tints it here)
    const poly = wd.pts;
    let bx = wd.x, by = wd.y, hx = wd.rx, hy = wd.ry;
    if (poly) {
      const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
      hx = (Math.max(...xs) - Math.min(...xs)) / 2; hy = (Math.max(...ys) - Math.min(...ys)) / 2;
      bx = Math.min(...xs) + hx; by = Math.min(...ys) + hy;
    }
    const col = WOOD_KIND[wd.kind] || WOOD[G.regionAt(bx, by)];
    const n = Math.round(hx * hy / 9);
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283, k = Math.sqrt(r()), x = bx + Math.cos(a) * hx * k, y = by + Math.sin(a) * hy * k;
      if (poly && !inPoly(poly, x, y)) continue;
      c.fillStyle = col; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill();
      c.fillStyle = "#ffffff22"; c.beginPath(); c.arc(x - 0.8, y - 0.8, 1.2, 0, 7); c.fill();
    }
  }
  // great lakes and their islands
  for (const p of G.waters) { path(p); c.fillStyle = PAL.sea; c.fill(); c.save(); c.clip(); c.strokeStyle = PAL.shal; c.lineWidth = 10; c.globalAlpha = 0.5; c.stroke(); c.restore(); c.strokeStyle = PAL.ink; c.lineWidth = 1; c.stroke(); }
  for (const p of G.isles) { path(p); c.fillStyle = PAL[G.regionAt(p[0][0], p[0][1])] || PAL.wild; c.fill(); c.strokeStyle = PAL.ink; c.lineWidth = 1; c.stroke(); }
  // lakes, rivers
  for (const m of L.lakes || []) { c.beginPath(); c.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, 7); c.fillStyle = PAL.lake; c.fill(); c.strokeStyle = "#1d3a55"; c.lineWidth = 0.8; c.stroke(); }
  for (const rv of G.rivers) {
    const n = rv.line.length;
    for (let i = 0; i + 1 < n; i++) { c.beginPath(); c.moveTo(...rv.line[i]); c.lineTo(...rv.line[i + 1]); c.strokeStyle = PAL.river; c.lineWidth = (rv.w || 4) * (rv.even ? 1 : 0.35 + 0.65 * i / n); c.stroke(); }
  }
  // glaciers (paint pass): pale ice tongues
  for (const gl of L.glaciers || []) {
    const ln = smooth(gl.pts, false);
    c.beginPath(); ln.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.lineCap = "round"; c.strokeStyle = "#dfeef6"; c.lineWidth = gl.w; c.stroke();
    c.strokeStyle = "#9fc4d8"; c.lineWidth = 1; c.stroke(); c.lineCap = "butt";
  }
  // the volcano (paint pass): cone, lava flows, crater
  if (L.volcano) {
    const V = L.volcano;
    c.beginPath(); c.arc(V.x, V.y, V.r, 0, 7); c.fillStyle = "#4a4240"; c.fill();
    for (const f of V.flows || []) {
      const ln = smooth(f.pts, false);
      c.beginPath(); ln.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
      c.lineCap = "round"; c.strokeStyle = "#2a2224"; c.lineWidth = f.w; c.stroke();
      c.strokeStyle = "#c4502a"; c.lineWidth = 1.5; c.stroke(); c.lineCap = "butt";
    }
    const K = V.crater;
    if (K) { c.beginPath(); c.arc(K.x, K.y, K.r, 0, 7); c.fillStyle = "#1c1416"; c.fill(); c.strokeStyle = "#e07a30"; c.lineWidth = 1.5; c.stroke(); }
  }
  // ranges: a chain of peaks
  for (const rg of G.ranges) {
    const pk = [];
    let acc = 0;
    for (let i = 0; i + 1 < rg.line.length; i++) {
      const a = rg.line[i], b = rg.line[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      acc += d;
      while (acc > 5) { acc -= 5; const off = (r() - 0.5) * rg.w * 0.8; pk.push([a[0] + (r() - 0.5) * 4, a[1] + off, 5 + r() * 5 * Math.min(1.6, rg.w / 16)]); }
    }
    pk.sort((a, b) => a[1] - b[1]);
    for (const [x, y, s] of pk) {
      const snow = G.regionAt(x, y) === "rime";
      c.beginPath(); c.moveTo(x - s, y + s * 0.6); c.lineTo(x, y - s); c.lineTo(x + s, y + s * 0.6); c.closePath();
      c.fillStyle = snow ? "#aebccb" : "#8c8577"; c.fill();
      c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s, y + s * 0.6); c.lineTo(x + s * 0.2, y + s * 0.6); c.closePath(); c.fillStyle = "#00000033"; c.fill();
      if (s > 7 || snow) { c.beginPath(); c.moveTo(x - s * 0.4, y - s * 0.36); c.lineTo(x, y - s); c.lineTo(x + s * 0.4, y - s * 0.36); c.closePath(); c.fillStyle = "#f4f6f8"; c.fill(); }
    }
  }
  c.restore();
  landPath(); c.strokeStyle = PAL.ink; c.lineWidth = 1.2; c.stroke();
  // region borders, dotted
  c.save(); landPath(); c.clip(); c.setLineDash([3, 4]); c.strokeStyle = "#241a2666"; c.lineWidth = 1;
  for (const k in G.regions) { path(G.regions[k]); c.stroke(); }
  c.restore();
  // places
  for (const p of L.places || []) {
    c.fillStyle = p.kind === "capital" ? "#f4e4b0" : "#d8d0c0"; c.strokeStyle = PAL.ink; c.lineWidth = 0.8;
    const s = p.kind === "capital" ? 7 : 3.5;
    c.beginPath(); c.rect(p.x - s, p.y - s, s * 2, s * 2); c.fill(); c.stroke();
    if (p.kind === "capital") { c.fillStyle = "#b03030"; c.fillRect(p.x - 1, p.y - s - 7, 6, 4); c.fillStyle = PAL.ink; c.fillRect(p.x - 1.5, p.y - s - 7, 1, 7); }
    if (labels) { c.font = `italic ${p.kind === "capital" ? 8 : 6}px Georgia`; c.fillStyle = "#1b1420"; c.textAlign = "center"; c.fillText(p.name, p.x, p.y + s + 7); }
  }
  // the march
  const by = chaptersOf(L, LEVELS);
  if (march) {
    for (let i = 0; i + 1 < order.length; i++) {
      const a = L.pos[by[order[i]].at(-1).id], b = L.pos[by[order[i + 1]][0].id];
      if (!a || !b) continue;
      c.setLineDash([2, 4]); c.strokeStyle = "#ffffffcc"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.setLineDash([]);
    }
    for (const ch in by) {
      // the road in runs, broken at each boat leg (drawn as a dashed sea crossing)
      const lv = by[ch].filter((v) => L.pos[v.id]);
      let run = [L.pos[lv[0].id]];
      const flush = () => { if (run.length > 1) { const line = smooth(run, false, 6);
        path(line, false); c.strokeStyle = PAL.ink; c.lineWidth = 4.2; c.stroke();
        path(line, false); c.strokeStyle = PAL.road; c.lineWidth = 2.6; c.stroke(); } };
      for (let i = 1; i < lv.length; i++) {
        const a = L.pos[lv[i - 1].id], b = L.pos[lv[i].id];
        if (isBoat(L, lv[i - 1].id, lv[i].id)) {
          flush(); run = [b];
          c.setLineDash([3, 3]); c.strokeStyle = PAL.road; c.lineWidth = 2; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.setLineDash([]);
        } else run.push(b);
      }
      flush();
    }
    for (const ch in by) by[ch].forEach((lv, i) => {
      const p = L.pos[lv.id]; if (!p) return;
      c.beginPath(); c.arc(p[0], p[1], lv.boss ? 7 : 5.2, 0, 7); c.fillStyle = CH_COL[ch]; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1; c.stroke();
      c.fillStyle = "#fff"; c.font = "bold 6px Verdana"; c.textAlign = "center"; c.fillText(String(i + 1), p[0], p[1] + 2.2);
      if (labels) {
        c.font = "5.4px Verdana"; const t = lv.short, tw = c.measureText(t).width;
        c.fillStyle = "#1b1420cc"; c.fillRect(p[0] - tw / 2 - 2, p[1] + 7, tw + 4, 8);
        c.fillStyle = "#f4ecd8"; c.fillText(t, p[0], p[1] + 13.2);
      }
    });
  }
  if (labels) for (const lb of L.labels || []) { c.font = `italic ${lb.size || 9}px Georgia`; c.fillStyle = "#e6eef4cc"; c.textAlign = "center"; c.fillText(lb.t, lb.x, lb.y); }
  return cv;
}
