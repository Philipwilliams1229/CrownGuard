// The crown walls' towers stand IN their walls (2026-12-14, the owner on the Kingsgate and Marshal's walls: the towers
// "look like they've fallen over onto the sections of the wall", "Base of towers are not connected"). Bakes both walls
// at px 16 with crown-masonry.js's debug record on (globalThis.__wallDebugOn) and checks every drum of every run:
//   (a) under the lowest drum pixel of each column there is a wall pixel (or a nearer tower), or that row is within 1 px
//       of the ground row
//   (b) no bare ground in the plan ring r..r+0.5 on the wall's line, both sides (where the wall runs on)
//   (c) each walk that meets the drum touches a drum pixel within 1 px, between 0.45 and 0.8 of the body's height
//   (d) no empty pixel sandwiched between a drum pixel and a wall pixel (where an ink line would show)
//   (e) the drum's radius >= half the wall's thickness + 0.9 units
//   NODE_PATH=<playwright> BASE=http://127.0.0.1:<port>/ node scripts/worldmap-wall-towers.cjs [px=16]
// Exit 1 on any failure.
const { chromium } = require("playwright");
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return i < 0 ? [a, "1"] : [a.slice(0, i), a.slice(i + 1)]; }));
const PX = +(arg.px || 16);
const WINDOWS = [["marshal", [540, 970, 735, 1110]], ["kingsgate", [925, 480, 1010, 635]], ["kingshold", [680, 670, 840, 792]], ["ironmouth", [798, 581, 958, 701]], ["kestrel", [806, 948, 850, 972]], ["barrowfields", [170, 700, 236, 762]]];
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  await p.goto((process.env.BASE || "http://127.0.0.1:5173/") + "worldmap-bake.html");
  await p.waitForFunction(() => window.READY === true, null, { timeout: 240000 });
  const res = await p.evaluate(([wins, px]) => {
    const W = window.world, LIFT = 0.45; globalThis.__wallDebugOn = true; globalThis.__wallDebug = new Map();
    for (const [, win] of wins) M.paintWindow(W, win, px, "noon");
    globalThis.__wallDebugOn = false;
    const out = [];
    for (const [key, D] of globalThis.__wallDebug) {
      if (!/^(marshal|kingsgate|kh|im|gwb)/.test(key) || D.px !== px || !D.drums.length) continue;
      const map = D.MAPX, get = (X, Y) => map.get(Y * 1e6 + X);
      D.drums.forEach((d, di) => {
        const fails = [], tag = `${key.split(":")[0]}:${key.split(":")[1]} drum ${di} @a=${d.a.toFixed(1)} (${d.cx.toFixed(1)},${d.cy.toFixed(1)}) r=${d.R}`;
        // collect this drum's pixels (kind 1) near its axis
        const X0 = Math.floor((d.cx - d.R - 1) * px), X1 = Math.floor((d.cx + d.R + 1) * px);
        const low = new Map(), mine = new Set();
        for (const [k, v] of map) {
          if (v[4] !== 1) continue;
          const Y = Math.floor(k / 1e6), X = k - Y * 1e6;
          if (X < X0 || X > X1 || Math.abs(v[3] - d.cy) > d.R + 0.6) continue;
          mine.add(k); if (!low.has(X) || Y > low.get(X)) low.set(X, Y);
        }
        // (a) foot connected
        let aBad = 0; const aCols = [];
        for (const [X, Y] of low) {
          const x = (X + 0.5) / px, dx = x - d.cx; if (Math.abs(dx) > d.R - 1 / px) continue;   // the body's columns (the corbelled parapet overhangs by design)
          const ry = Math.sqrt(Math.max(0, (d.R + 0.3) ** 2 - dx * dx)), y = d.cy + ry, Yg = Math.floor((y - W.heightAt(x, y) * LIFT) * px);
          const below = get(X, Y + 1);
          if (!(below && (below[4] === 0 || !mine.has((Y + 1) * 1e6 + X))) && Y < Yg - 1 && !D.cut.has((Y + 1) * 1e6 + X)) { aBad++; if (aBad <= 4) aCols.push(`${X - Math.floor(d.cx * px)}:${Yg - Y}`); }
        }
        if (aBad > 2) fails.push(`(a) ${aBad} columns end above the ground with no wall under them (dx:px above ${aCols.join(' ')})`);
        // (b) no bare ground in the ring r..r+0.5 on the wall's line
        let bBad = 0, bN = 0;
        for (const sg of [-1, 1]) for (let s = d.R; s <= d.R + 0.5; s += 0.5 / px) {
          const a = d.a + sg * s; if (a < 0 || a > D.tot || D.gaps.some(([g0, g1]) => a > g0 && a < g1)) continue;
          const [x, y] = D.at(a); const X = Math.floor(x * px), Yf = Math.floor((y - W.heightAt(x, y) * LIFT) * px); bN++;
          let hit = false; for (let dy = -2; dy <= 1 && !hit; dy++) if (get(X, Yf + dy)) hit = true;
          if (!hit) bBad++;
        }
        if (bBad) fails.push(`(b) ${bBad}/${bN} bare-ground samples in the ring`);
        // (c) walks meet the drum between 0.45 and 0.8 of its body's height
        for (const s2 of d.sides) {
          // the walk's top row, followed from 0.7 r (where the curtain is cut) out to r + 0.5 on this side: some pixel of it
          // or its near parapet's merlons (up to 3 art px over it) has a drum pixel within 1 px (the walk runs into the drum)
          const X = Math.floor(s2.x * px), Yw = Math.floor(s2.y * px - s2.Z);
          let touch = false;
          for (let s3 = 0.7 * d.R; s3 <= d.R + 0.5 && !touch; s3 += 0.5 / px) {
            const aa = d.a + s2.sg * s3; if (aa < 0 || aa > D.tot) continue;
            const [x3, y3] = D.at(aa), X3 = Math.floor(x3 * px), Y3 = Math.floor(y3 * px - s2.Z);
            for (let dx = -1; dx <= 1 && !touch; dx++) for (let dy = -Math.round(3 * px / 4); dy <= 1; dy++) if (mine.has((Y3 + dy) * 1e6 + X3 + dx)) { touch = true; break; }
          }
          const Zg = W.heightAt(s2.x, s2.y) * LIFT * px, f = (s2.Z - Zg) / (d.Ztop - Zg);
          if (!touch) {
            let best = 1e9, info = "";
            for (let s3 = 0.7 * d.R; s3 <= d.R + 0.5; s3 += 0.25) { const aa = d.a + s2.sg * s3; if (aa < 0 || aa > D.tot) continue; const [x3, y3] = D.at(aa), X3 = Math.floor(x3 * px), Y3 = Math.floor(y3 * px - s2.Z);
              for (const k of mine) if (k - Math.floor(k / 1e6) * 1e6 === X3) { const dy = Math.floor(k / 1e6) - Y3; if (Math.abs(dy) < Math.abs(best)) { best = dy; const w = get(X3, Y3); info = `s ${s3.toFixed(2)} wallAtWalk ${w ? w[4] : "none"}`; } } }
            fails.push(`(c) side ${s2.sg}: the walk top does not touch the drum (nearest drum pixel ${best} px off the walk top, ${info})`);
          }
          // where the walks on its two sides stand more than 8 art px apart the tower takes the step: the lower walk
          // must only meet it under 0.8 of the body
          const other = d.sides.find((q) => q !== s2), lower = other && other.Z - s2.Z > 8 * px / 4;
          if ((!lower && f < 0.45) || f > 0.8) fails.push(`(c) side ${s2.sg}: the walk meets at ${f.toFixed(2)} of the body`);
        }
        // (d) no empty pixel between drum and wall
        let dBad = 0; const dAt = [];
        for (const k of mine) {
          const Y = Math.floor(k / 1e6), X = k - Y * 1e6;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (get(X + dx, Y + dy)) continue;
            const q = get(X + 2 * dx, Y + 2 * dy); if (q && q[4] === 0) { dBad++; if (dBad <= 3) dAt.push(`${X - Math.floor(d.cx * px)},${Y}`); }
          }
        }
        if (dBad > 0) fails.push(`(d) ${dBad} one-pixel gaps between drum and wall (dx,Y ${dAt.join(' ')})`);
        // (e) radius
        if (d.R < D.T / 2 + 0.9 - 1e-6) fails.push(`(e) r ${d.R} < ${(D.T / 2 + 0.9).toFixed(2)}`);
        out.push({ tag, fails });
      });
    }
    // (g) a curtain meets the piece standing in its gap (a gatehouse, a water gate): at each end of a gap with a front
    // piece in it, the wall's last columns must run INTO the piece (the next pixel toward the gap is wall or the piece's
    // own), never an end face standing free beside it
    for (const [key, D] of globalThis.__wallDebug) {
      if (!/^(marshal|kingsgate|kh|im|gwb)/.test(key) || D.px !== px || !D.front.size) continue;
      const map = D.MAPX, front = D.front, fFoot = new Map();
      for (const k of front) { const Y = Math.floor(k / 1e6), X = k - Y * 1e6; if (!fFoot.has(X) || Y > fFoot.get(X)) fFoot.set(X, Y); }
      const scr = (a) => { const pts = D.pts; let acc = 0; for (let n = 1; n < pts.length; n++) { const l = Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]); if (acc + l >= a || n === pts.length - 1) { const t = Math.max(0, Math.min(1, (a - acc) / (l || 1))), x = pts[n - 1][0] + (pts[n][0] - pts[n - 1][0]) * t, y = pts[n - 1][1] + (pts[n][1] - pts[n - 1][1]) * t; return [Math.floor(x * px), Math.floor((y - D.H(x, y) * LIFT) * px)]; } acc += l; } };
      for (const [g0, g1] of D.gaps) {
        const [Xm, Ym] = scr((g0 + g1) / 2);
        let has = false; for (const k of front) { const Y = Math.floor(k / 1e6), X = k - Y * 1e6; if (Math.abs(X - Xm) < (g1 - g0) * px * 0.5 && Math.abs(Y - Ym) < 40 * px / 4) { has = true; break; } }
        if (!has) continue;
        for (const [ae, sg] of [[g0, -1], [g1, 1]]) {
          if (ae <= 0.05 || ae >= D.tot - 0.05) continue;
          const [Xe] = scr(ae + sg * 0.05), dir = Math.sign(Xm - Xe) || 1;
          let n = 0, bad = 0;
          for (const [k, v] of map) {
            if (v[4] !== 0) continue;
            const Y = Math.floor(k / 1e6), X = k - Y * 1e6; if (Math.abs(X - Xe) > 1) continue;
            if (Math.abs(Y - Ym) > 40 * px / 4) continue;
            const nk = Y * 1e6 + X + dir; if (map.has(nk)) continue;
            // the wall's own foot below the piece's foot (its plinth on the ground beside the gate) is not an end face
            const ff = fFoot.get(X + dir) ?? fFoot.get(X + 2 * dir); if (ff == null || Y > ff) continue;
            n++; if (!front.has(nk) && !front.has(nk + dir)) bad++;
          }
          const tag = `${key.split(":")[0]}:${key.split(":")[1]} gap ${g0.toFixed(1)}-${g1.toFixed(1)} end ${sg < 0 ? "start" : "end"}`;
          out.push({ tag, fails: bad > 2 ? [`(g) ${bad} of ${n} wall-end pixels stand free beside the gap's piece (no wall and no piece next to them)`] : [] });
        }
      }
    }
    return out;
  }, [WINDOWS, PX]);
  let bad = 0;
  for (const r of res) { if (r.fails.length) bad++; console.log((r.fails.length ? "FAIL " : "ok   ") + r.tag + (r.fails.length ? "\n       " + r.fails.join("\n       ") : "")); }
  console.log(`${res.length} drums and gap joints checked at px ${PX}, ${bad} failing`);
  await b.close(); process.exit(bad || !res.length ? 1 : 0);
})();
