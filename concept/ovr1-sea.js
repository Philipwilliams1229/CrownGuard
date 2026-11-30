// Rime overhaul concept round 1, panel 1: THE SEA (art/briefs/overhaul-rime-round1.md). Notes: concept/ovr1-sea.md
// Lab: /ovr1-sea.html?ovh=1&ovhset=rime_sea&opt=A|B|C&realm=frostwake&sun=&x=&y=&w=&h=&zoom=&save=1&name=...
//      /ovr1-sea.html?ovh=0&opt=today...  (TODAY)
//      loops: &frames=32&dt=100&cols=8 (crop with x/y/w/h)
// The real engine and draw() run on the real board. Nothing under src/ is edited. The option paints the whole sea and
// beach itself, pixel by pixel, OVER today's (the overhaul's `ground` slot, a bake), and its moving water in the
// `bridgesBack` slot (after today's live swash, which it covers; before every figure). Today's fast ice and floes are
// switched off in memory (REALM.rimeIce / rimeFloes = false) and today's sea rocks are claimed (`owns`) and not drawn.
// The engine's waterline (terrain.js coastLine) is the truth every option is drawn on: nothing here moves it.
// NOTE: overhaul/index.js reads `?ovhset=` as [a-z]+, so "rime_sea" arrives as "rime"; we register under whatever
// ovhSet() answers (each lab page is its own registry, so no other panel can collide with it).

export async function run(q, body) {
  const opt = (q.get("opt") || "today").toUpperCase() === "TODAY" ? null : (q.get("opt") || "").toUpperCase();
  const realmId = q.get("realm") || "frostwake";
  const MP = await import("/src/data/maps.js"), { selectRealm } = MP;
  const { selectFaction } = await import("/src/data/factions.js");
  const { setWaveWindow } = await import("/src/data/waves.js");
  const { TOTAL_LEN, posAt, angleAt } = await import("/src/engine/path.js");
  const { updateGame } = await import("/src/engine/update.js");
  const { placeTower, upgradeTower, buildableAt, startWave } = await import("/src/engine/actions.js");
  const { draw } = await import("/src/render/draw.js");
  const { setLevelWeather } = await import("/src/engine/weather.js");
  const SUN = await import("/src/data/sun.js");
  const OV = await import("/src/render/overhaul/index.js");
  selectRealm(realmId);
  const sun = q.get("sun") || "early";
  SUN.setDay(sun);
  selectFaction("rime");
  setWaveWindow(null);
  if (q.get("weather")) { const [kind, str] = q.get("weather").split(":"); setLevelWeather({ kind, strength: Number(str ?? 1) }); } else setLevelWeather(null);
  if (opt) await installSea(opt, OV);
  const DT = 1 / 60;
  const g = {
    run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, gold: 1e7, lives: 9999, wave: (Number(q.get("wave")) || 3) - 1, phase: "build",
    towers: [], enemies: [], projectiles: [], effects: [], spawnQueue: [], spawnTimer: 0, speed: 1, paused: false,
    selectedId: null, buildMode: null, hover: null, time: Number(q.get("t0") || 0), shake: 0, snapshot: null, grounds: [],
    cam: { zoom: 1, x: 0, y: 0 }, buildUntil: null, buildMenuOpen: false, victory: false, rush: false, bands: [], militiaCd: 0, freeplay: true,
  };
  const placed = [];
  const spec = q.get("towers") ?? "archer@0.3:3,knight@0.55:2,wizard@0.72:2,riverwatch@0.5:2";
  if (spec && spec !== "0") for (const s of spec.split(",")) {
    const [kd, rest] = s.split("@"), [at, lv] = rest.split(":").map(Number);
    let spot = null;
    for (let tries = 0; tries < 60 && !spot; tries++) {
      const d0 = ((at + (tries % 2 ? 1 : -1) * Math.ceil(tries / 2) * 0.01 + 1) % 1) * TOTAL_LEN, [rx, ry] = posAt(d0), a = angleAt(d0);
      for (let r = 24; r < 260 && !spot; r += 3) for (const sd of [1, -1]) {
        const x = rx + Math.cos(a + Math.PI / 2) * r * sd, y = ry + Math.sin(a + Math.PI / 2) * r * sd;
        if (buildableAt(g, x, y, kd)) { spot = [x, y]; break; }
      }
    }
    if (!spot) { placed.push(`${kd}: no spot`); continue; }
    placeTower(g, kd, spot[0], spot[1]); const t = g.towers[g.towers.length - 1];
    for (let l = 1; l < (lv || 1); l++) upgradeTower(g, t);
    t.readyAt = 0; t.raised = null; placed.push(`${kd}@${Math.round(spot[0])},${Math.round(spot[1])}`);
  }
  for (let i = 0; i < 30; i++) updateGame(g, DT);
  const hold = () => { g.lives = 9999; if (g.phase === "build") g.buildUntil = null; };
  const SECS = Number(q.get("secs") ?? 8);
  if (SECS > 0) { startWave(g); for (let el = 0; el < SECS; el += DT) { updateGame(g, DT); hold(); if (g.phase !== "combat") startWave(g); } }
  if (q.get("t0")) g.time = Number(q.get("t0"));
  g.shake = 0;
  const RES = 2, cv = document.createElement("canvas"); cv.width = 840 * RES; cv.height = 560 * RES;
  const t0 = performance.now(); draw(g, cv, { current: null }); const first = performance.now() - t0;
  draw(g, cv, { current: null });
  const t1 = performance.now(); draw(g, cv, { current: null }); const steady = performance.now() - t1;
  const crop = (c) => {
    const x = Number(q.get("x") || 0), y = Number(q.get("y") || 0), w = Number(q.get("w") || 840), h = Number(q.get("h") || 560), z = Number(q.get("zoom") || 1);
    const o = document.createElement("canvas"); o.width = Math.round(w * RES * z); o.height = Math.round(h * RES * z);
    const cx = o.getContext("2d"); cx.imageSmoothingEnabled = false; cx.drawImage(c, x * RES, y * RES, w * RES, h * RES, 0, 0, o.width, o.height); return o;
  };
  const save = async (name, c) => { await fetch(`/__shot?name=${name}`, { method: "POST", body: c.toDataURL("image/png").slice(22) }); };
  const base = q.get("name") || `${realmId}_${opt || "today"}`;
  const info = [`realm ${MP.REALM.id} opt ${opt || "today"} sun ${sun} ovh ${OV.ovhOn()} set ${OV.ovhSet()} halls ${placed.join(" ")} foes ${g.enemies.length} first ${first.toFixed(0)} ms steady ${steady.toFixed(1)} ms bake ${STATS.bake.toFixed(0)} ms live ${STATS.live.toFixed(1)} ms`];
  if (q.get("frames")) {
    const N = Number(q.get("frames")), step = Number(q.get("dt") || 100) / 1000, cols = Number(q.get("cols") || 8), rows = Math.ceil(N / cols);
    const fr = [];
    for (let i = 0; i < N; i++) {
      if (i) {
        if (q.get("still")) g.time += step;   // the sea alone: no engine steps
        else for (let el = 0; el < step - 1e-9; el += DT) { updateGame(g, Math.min(DT, step - el)); hold(); if (g.phase !== "combat") startWave(g); }
      }
      g.shake = 0; draw(g, cv, { current: null }); fr.push(crop(cv));
    }
    const fw = fr[0].width, fh = fr[0].height, sh = document.createElement("canvas"); sh.width = fw * cols; sh.height = fh * rows;
    fr.forEach((f, i) => sh.getContext("2d").drawImage(f, (i % cols) * fw, Math.floor(i / cols) * fh));
    const fps = Math.round(1000 / Number(q.get("dt") || 100));
    if (q.get("save")) { await save(`ovr1_anim_sea_${base}_c${cols}r${rows}_fps${fps}`, sh); await save(`ovr1_anim_sea_${base}_still`, fr[0]); }
    info.push(`loop ${N} frames ${fw}x${fh} sheet ${sh.width}x${sh.height} live ${STATS.live.toFixed(1)} ms`);
    body.appendChild(fr[0]);
  } else {
    const out = crop(cv);
    if (q.get("save")) await save(`ovr1_sea_${base}`, out);
    body.appendChild(out);
  }
  window.__g = g;
  return info.join("\n");
}

// =====================================================================================================
// THE KIT
// =====================================================================================================
import { DAY } from "/src/data/sun.js";
export const STATS = { bake: 0, live: 0 };
const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const P = (...a) => a.map(hex);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hs = (a, b, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const vn = (x, y, s = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hs(xi, yi, s), b = hs(xi + 1, yi, s), c = hs(xi, yi + 1, s), d = hs(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x, y, s = 0) => vn(x, y, s) * 0.55 + vn(x * 2.1, y * 2.1, s + 7) * 0.3 + vn(x * 4.3, y * 4.3, s + 13) * 0.15;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (i, j) => (B4[(j & 3) * 4 + (i & 3)] + 0.5) / 16;
// the sun on screen (toward the sun), and where shadows fall
const sunXY = () => { const l = Math.hypot(DAY.L[0], DAY.L[1]) || 1; return [DAY.L[0] / l, DAY.L[1] / l]; };
const lit = (nx, ny) => { const [sx, sy] = sunXY(); return nx * sx + ny * sy; };
const warm = (c, k = 1) => (DAY.on ? mix(c, hex(DAY.col || "#ffffff"), (DAY.warm || 0) * 0.28 * k) : c);
// snow in shade is BLUE-VIOLET at every hour (the brief: never brown)
const SNOW = P("#f6f9fc", "#e4edf6", "#c9d3ea", "#aab2db", "#8e93c6");
const ICE = P("#f2f9fd", "#d6ebf5", "#b1d7ea", "#86bddc", "#5f9cca", "#4277ae", "#2f5788");
const ROCK = P("#a2abb5", "#848e9a", "#69737f", "#535c68", "#3f4753", "#2e3440", "#20252f");
const SEAW = P("#bfe2df", "#93cdcb", "#62afb6", "#3f8ea2", "#2c6e8a", "#215573", "#1a425f", "#15344d");
const FOAM = hex("#f4fbff"), FOAM2 = hex("#c7dfec"), SPRAY = hex("#e2f0f8");
const KELP = hex("#3b4a34"), WRACK = hex("#4a4638");

// ---- the coast's geometry on the art grid (engine truth: terrain.js coastLine) ----
let GEO = null;
async function geometry() {
  const T = await import("/src/data/terrain.js"), C = await import("/src/data/constants.js");
  const { W, H } = C, COAST = T.COAST, e = COAST.edge, along = e === "top" || e === "bottom", span = along ? W : H;
  const n = span * 2 + 2, line = new Float32Array(n), smooth = new Float32Array(n), nf = new Float32Array(n), slope = new Float32Array(n);
  for (let k = 0; k < n; k++) line[k] = T.coastLine(k / 2);
  for (let k = 0; k < n; k++) { const a = line[Math.max(0, k - 2)], b = line[Math.min(n - 1, k + 2)], s = (b - a) / 2; slope[k] = s; nf[k] = 1 / Math.sqrt(1 + s * s); }
  // a heavily smoothed line: the shelf's bands follow THIS, not the engine's hard flanks
  const R = 70; for (let k = 0; k < n; k++) { let s = 0, c = 0; for (let d = -R * 2; d <= R * 2; d += 4) { const kk = clamp(k + d, 0, n - 1), w = 1 - Math.abs(d) / (R * 2 + 1); s += Math.max(-10, line[kk]) * w; c += w; } smooth[k] = s / c; }
  const mid = new Float32Array(n); { const R2 = 50; for (let k = 0; k < n; k++) { let a = 0, c = 0; for (let d = -R2; d <= R2; d += 2) { const kk = clamp(k + d, 0, n - 1); a += line[kk]; c++; } mid[k] = a / c; } }
  const toUV = (x, y) => (e === "top" ? [x, y] : e === "bottom" ? [x, H - y] : e === "left" ? [y, x] : [y, W - x]);
  const toXY = (u, v) => (e === "top" ? [u, v] : e === "bottom" ? [u, H - v] : e === "left" ? [v, u] : [W - v, u]);
  GEO = { T, W, H, e, along, n, line, smooth, mid, nf, slope, toUV, toXY, COAST, WALL_W: C.WALL_W };
  // the signed distance (units, + = in the water) of board point (x, y) from the engine's waterline
  GEO.dn = (x, y) => { const [u, v] = toUV(x, y), k = clamp(Math.round(u * 2), 0, n - 1); return (line[k] - v) * nf[k]; };
  GEO.ds = (x, y) => { const [u, v] = toUV(x, y), k = clamp(Math.round(u * 2), 0, n - 1); return smooth[k] - v; };
  GEO.u = (x, y) => toUV(x, y)[0];
  // the landing lane (beach where the ship runs up): realm landings, the beach point on the waterline
  GEO.lanes = [];
  for (const L of (T.REALM_LANDINGS || []) ) GEO.lanes.push(L);
  return GEO;
}

// a raised lump (rock, iceberg, floe, stack, ice-foot block): lit top, mid front face, shaded shoulder, a
// one-pixel tinted line. rw x rh footprint (art px), ht (art px) of face; pal 7 steps light -> dark; snow 0..1.
function lump({ rw, rh, ht, seed = 1, pal = ROCK, snow = 0, rough = 0.18, wet = 0, flat = false, rim = 0, peaks = 0 }) {
  const pad = 2 + rim, Wd = rw + pad * 2, Hd = rh + ht + pad * 2, cv = document.createElement("canvas"); cv.width = Wd; cv.height = Hd;
  const c = cv.getContext("2d"), img = c.createImageData(Wd, Hd), d = img.data;
  const a = rw / 2, b = rh / 2, cx = pad + a, cy = pad + b;
  const R = (ang) => 1 + rough * (vn(Math.cos(ang) * 2.2 + 3, Math.sin(ang) * 2.2 + 3, seed) - 0.5) * 2 + rough * 0.5 * (vn(Math.cos(ang) * 5 + 9, Math.sin(ang) * 5 + 9, seed + 3) - 0.5);
  const inTop = (x, y, oy = 0) => { const dx = (x - cx) / a, dy = (y - cy - oy) / b, r = Math.hypot(dx, dy); return r <= R(Math.atan2(dy, dx)); };
  const kind = new Uint8Array(Wd * Hd);   // 1 top, 2 face
  // the face's height by column: a berg's peaks and shoulders, a rock's loaf (peaks 0 = level)
  const hx = (x) => Math.round(ht * (1 - peaks * (0.75 * vn(x * 0.09 + 1, 2, seed + 5) + 0.25 * vn(x * 0.3, 5, seed + 6))));
  const H0 = new Int16Array(Wd); for (let x = 0; x < Wd; x++) H0[x] = hx(x);
  for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) {
    const px = x + 0.5, py = y + 0.5, h = H0[x];
    if (inTop(px, py, ht - h)) { kind[y * Wd + x] = 1; continue; }
    for (let s = ht - h; s <= ht; s++) if (inTop(px, py, s)) { kind[y * Wd + x] = 2; break; }
  }
  const [sx] = sunXY();
  const put = (i, col, al = 255) => { d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = al; };
  for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) {
    const i = y * Wd + x, k = kind[i];
    if (!k) {
      if (rim) { // a pale rim of submerged ice round a floe
        let near = false; for (let dy = -rim; dy <= rim && !near; dy++) for (let dx = -rim; dx <= rim; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < Wd && yy < Hd && kind[yy * Wd + xx]) { near = true; break; } }
        if (near) put(i, hex("#9ad3d8"), 120);
      }
      continue;
    }
    const nx = (x + 0.5 - cx) / a, ny = (y + 0.5 - cy) / b;
    let col;
    if (k === 1) {
      const dome = flat ? 0 : lit(nx * 0.8, ny * 0.6) + 0.15 - ny * 0.25;
      const step = dome > 0.35 ? 0 : dome > -0.1 ? 1 : dome > -0.55 ? 2 : 3;
      col = pal[step];
      if (snow > 0) {
        const sv = fbm(x * 0.35, y * 0.35, seed + 21);
        if (sv < snow + 0.25 - Math.hypot(nx, ny) * 0.35) col = SNOW[dome > 0.2 ? 0 : dome > -0.35 ? 1 : 2];
      }
    } else {
      // the face: which way it looks along x decides lit / mid / shoulder (the rock rule)
      const f = lit(nx, 0.25) * 1.0 + 0.1;
      const depth = (y - (cy + b * Math.sqrt(Math.max(0, 1 - nx * nx)))) / Math.max(1, ht);
      let step = f > 0.35 ? 2 : f > -0.2 ? 3 : 4;
      if (depth > 0.7) step = Math.min(6, step + 1);
      col = pal[step];
      if (wet && depth > 0.78) col = mix(col, pal[6], 0.6);
      if (snow > 0.4 && f > 0.3 && depth < 0.25) col = SNOW[2];
    }
    put(i, col);
  }
  // the one-pixel tinted line
  const ink = mix(pal[6], hex("#2a2450"), 0.3);
  for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) {
    const i = y * Wd + x; if (!kind[i]) continue;
    const edge = x === 0 || y === 0 || x === Wd - 1 || y === Hd - 1 || !kind[i - 1] || !kind[i + 1] || !kind[i - Wd] || !kind[i + Wd];
    if (edge) put(i, ink);
  }
  c.putImageData(img, 0, 0);
  return { cv, ax: pad + a, ay: pad + b + ht, foot: [a, b] };
}

// a soft shadow footprint under a lump, along the sun's fall, blue-violet
function shadowOf(ctx, x, y, a, b, ht, k = 1) {
  const [fx, fy] = DAY.on ? DAY.fall : [0.93, 0.37], len = DAY.on ? Math.max(0.5, DAY.len) : 0.35;
  const ox = fx * ht * len * 0.5, oy = fy * ht * len * 0.5;
  ctx.fillStyle = `rgba(36,28,84,${0.32 * k})`;
  const steps = 6;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps; ctx.beginPath();
    ctx.ellipse(Math.round((x + ox * t) * 2) / 2, Math.round((y + oy * t) * 2) / 2, a * (1 - t * 0.25), b * (1 - t * 0.2), 0, 0, Math.PI * 2); ctx.fill();
  }
}

// =====================================================================================================
// THE OPTIONS
// =====================================================================================================
// A: THE SHELVING STRAND.  A wide shelving cove of turquoise over pale sand, its bands following a smoothed shore (so
//    the engine's hard flanks stop reading as a cut-out), a grounded ICE FOOT along the waterline broken at the landing
//    beach, a tide line of wrack and ice rubble, snow drifts lapping onto the sand, varied floes and two bergs.
// B: THE ROCK COAST.  Granite headlands on the bay's flanks, sea stacks and skerries with surf rings, small shingle
//    coves between them and one sand cove under the landing; dark deep water close in with kelp, white surf at every foot.
// C: PACK ICE AND LEADS.  The cove frozen in broken pack: plates of snow-covered and bare ice with pressure ridges,
//    black open leads winding through, a lead kept open from the ship's put-out point to the beach and a strip of open
//    water along the shore for the skiffs; shore ice shoved up on a snow-buried beach.
let OPT = "A", SEA = null;
const HEADS = [];   // B: where the headlands stand (u along the shore)
const LANES = [];   // [x, y] of each landing's beach (waterline) and its put-out point

async function installSea(opt, OV) {
  OPT = opt;
  const MP = await import("/src/data/maps.js"), R = MP.REALM;
  R.rimeIce = false; R.rimeFloes = false;
  { const T = await import("/src/data/terrain.js"), rs = new URLSearchParams(location.search).get("reshape"); if (rs && T.COAST) { T.COAST.ease = Number(rs); } }
  await geometry();
  const C = await import("/src/data/constants.js");
  for (const L of R.landings || []) {
    const at = Array.isArray(L.at) ? [48 * L.at[0] + 24 + C.MX, 48 * L.at[1] + 24 + C.MY] : null;
    const put = L.put ? [48 * L.put[0] + 24 + C.MX, 48 * L.put[1] + 24 + C.MY] : null;
    if (!at) continue;
    // the beach point: walk from the put-out point toward `at` until the water ends
    const p0 = put || [at[0], GEO.e === "bottom" ? GEO.H : 0];
    let bx = p0[0], by = p0[1];
    for (let s = 0; s < 1; s += 0.005) { const x = p0[0] + (at[0] - p0[0]) * s, y = p0[1] + (at[1] - p0[1]) * s; if (GEO.dn(x, y) < 0) break; bx = x; by = y; }
    LANES.push({ beach: [bx, by], put: p0 });
  }
  const set = OV.ovhSet();
  const bridge = await import("/src/render/bridge.js");
  OV.register("ground", (ctx) => { const t0 = performance.now(); bakeSea(ctx); STATS.bake = performance.now() - t0; }, set);
  OV.register("bridgesBack", (ctx, g) => { const t0 = performance.now(); seaLive(ctx, g); STATS.live = performance.now() - t0; bridge.drawBridges(ctx, g); }, set);
  OV.register("drawables", (list, ctx, g) => { if (!SEA) return; for (const s of SEA.stand) list.push({ y: s.y, fn: () => drawStand(ctx, s, g) }); }, set);
  OV.register("owns", (d) => (d.t === "rmsealrock" || (d.t === "rmrock" && GEO && GEO.dn(d.x, d.y) > -34)), set);
  OV.register("drawDecor", () => {}, set);
  OV.register("openWater", (x, y) => !!SEA && SEA.wetAt(x, y), set);
  OV.register("key", () => "sea" + OPT, set);
}

// is (x, y) on the landing's lane (the ship's water, a beach kept clear)? 0..1
const laneK = (x, y, wid = 26) => {
  let best = 0;
  if (OPT === "C") x += 7 * Math.sin(y * 0.045 + 1) + 3 * Math.sin(y * 0.13);
  for (const L of LANES) {
    const [ax, ay] = L.put, [bx, by] = L.beach, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1.25), px = ax + dx * t, py = ay + dy * t, d = Math.hypot(x - px, y - py);
    best = Math.max(best, 1 - sst(wid * 0.6, wid, d));
  }
  return best;
};

// ---- the bake: the whole sea and beach, pixel by pixel, over today's ground layer ----
function bakeSea(ctx) {
  const cv = ctx.canvas, PW = cv.width, PH = cv.height, K = PW / GEO.W;   // K art px a unit (2)
  const img = ctx.getImageData(0, 0, PW, PH), d = img.data;
  const N = PW * PH;
  const zone = new Uint8Array(N);   // 0 untouched land, 1 beach / shore, 2 water, 3 ice / rock surface (not water)
  const dS = new Float32Array(N);   // smoothed distance into the water (units), for the live crests
  const dN = new Float32Array(N);
  const wetMask = new Uint8Array(GEO.W * GEO.H);
  const stand = [];
  const flats = [];   // lumps baked into the ground: { sp, x, y, a, b, ht, shadow }
  const rng = (k) => hs(k, 977, 31);
  const bottom = GEO.e === "bottom", top = GEO.e === "top";
  const castleX = GEO.W - GEO.WALL_W - 6;
  const put = (i, c) => { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; };
  const get = (i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];
  // B: find the headlands first (the beach under them is rock)
  const HEADS_RAW = [];
  HEADS.length = 0;
  if (OPT === "B") {
    const SPAN = GEO.along ? GEO.W : GEO.H, heads = HEADS_RAW;
    for (let u = 20; u < SPAN - 20; u += 2) {
      const k = clamp(Math.round(u * 2), 0, GEO.n - 1), line = GEO.line[k];
      if (line < 10) continue;
      const sc = fbm(u * 0.009, 1.7, 9) + sst(0.35, 0.9, Math.abs(GEO.slope[k])) * 0.18;
      const [x, y] = GEO.toXY(u, line);
      if (x > castleX - 20 || laneK(x, y, 70) > 0) continue;
      if (heads.some((h) => Math.abs(h.u - u) < 150)) { const h = heads.find((h) => Math.abs(h.u - u) < 150); if (sc > h.sc) { h.u = u; h.sc = sc; } continue; }
      heads.push({ u, sc });
    }
    for (let m = heads.length - 1; m >= 0; m--) if (heads[m].sc <= 0.4) heads.splice(m, 1);
    { // the steepest point of each flank (the cove's cut-out corners) gets a headland
      let lo = null, hi = null;
      for (let u = 20; u < SPAN - 20; u += 2) { const k = clamp(Math.round(u * 2), 0, GEO.n - 1), sl = GEO.slope[k], [x, y] = GEO.toXY(u, GEO.line[k]); if (GEO.line[k] < 12 || x > castleX - 30) continue; if (sl > 0 && (!lo || sl > lo.s)) lo = { u, s: sl }; if (sl < 0 && (!hi || -sl > hi.s)) hi = { u, s: -sl }; }
      for (const f of [lo, hi]) if (f && f.s > 0.6) { for (let m = heads.length - 1; m >= 0; m--) if (Math.abs(heads[m].u - f.u) < 90) heads.splice(m, 1); heads.push({ u: f.u, sc: 1 }); }
    }
    for (const h of heads) HEADS.push(h.u);
  }
  // how wide the beach is at u (units): wider in the bay's middle, narrow on the flanks
  const beachW = (u, k) => {
    const flat = 1 - clamp(Math.abs(GEO.slope[k]) * 0.9, 0, 0.75);
    return (OPT === "C" ? 20 : OPT === "B" ? 14 : 26) * (0.55 + 0.6 * flat) * (0.75 + 0.5 * fbm(u * 0.012, 3.3, 5));
  };
  // ---- B's rock: where along the shore the headlands stand (0..1)
  const rockAt = (u, k) => {
    if (OPT !== "B") return 0;
    let r = 0; for (const hu of HEADS) r = Math.max(r, 1 - sst(36, 58, Math.abs(u - hu)));
    // the landing cove is sand, no rock
    return r;
  };
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
    const x = (i + 0.5) / K, y = (j + 0.5) / K, idx = j * PW + i;
    const [u, v] = GEO.toUV(x, y), k = clamp(Math.round(u * 2), 0, GEO.n - 1);
    const dn = (GEO.line[k] - v) * GEO.nf[k], dsm = GEO.smooth[k] - v;
    dN[idx] = dn; dS[idx] = dsm;
    if (dn < -60) continue;
    if (x > castleX + 40) continue;
    const lane = laneK(x, y);
    const bw = beachW(u, k) * (1 + 0.5 * lane);
    // the visible waterline wanders a little off the engine's (art only, +-3 units), never into the skiffs' strip
    const flank = sst(0.3, 0.9, Math.abs(GEO.slope[k]));
    const pull = OPT === "C" ? 0.5 + 0.5 * vn(u * 0.2, 1, 3) : clamp((GEO.line[k] - GEO.mid[k]) * 0.8, 0, 6) + flank * 7 * fbm(u * 0.035, 0.5, 2) + 1.4 * vn(u * 0.17, 4.5, 3);
    let dv = dn - pull * (1 - lane * 0.7);
    // A: the ice foot, a grounded ledge on the water side of the visible line (gone at the landing beach)
    const foot = OPT === "A" ? (5 + 6 * fbm(u * 0.04, 6, 41)) * sst(0.22, 0.32, fbm(u * 0.02, 2, 43)) * (1 - sst(0.05, 0.3, lane)) : 0;
    const rk = rockAt(u, k) * (1 - lane);
    const old = get(idx);
    // ---------------- LAND SIDE: the beach ----------------
    if (dv < 0) {
      const into = -dv;   // units inland from the visible waterline
      if (into > bw + 40) continue;
      let col;
      // the snow / drift edge: lobed, with a bank (lit top, blue-violet face toward the beach on a bottom coast)
      const lobe = Math.max((GEO.COAST.sand || 22) + 5, bw * (0.85 + (OPT === "A" ? 0.6 : 0.35) * (fbm(u * 0.05, 7.1, 11) - 0.5) * 2));
      if (into > lobe) {
        const over = into - lobe, reach = 2.5;
        if (over > reach) continue;
        // the drift's lip: a 1-2 unit lit rim, then blend into today's snow by dither
        const rimLit = over < 1.2;
        const fade = sst(1.2, reach, over);
        let c2 = rimLit ? SNOW[0] : fbm(x * 0.06, y * 0.06, 23) > 0.62 ? SNOW[2] : SNOW[1];
        if (bottom && over < 0.6) c2 = SNOW[3];
        if (bay(i, j) < fade) continue;
        col = c2; put(idx, col); zone[idx] = 1; continue;
      }
      // a bank face just below the lip (bottom coasts: we look at it)
      if (bottom && into > lobe - 1.6) { put(idx, into > lobe - 0.8 ? mix(SNOW[2], SNOW[3], 0.5) : SNOW[2]); zone[idx] = 1; continue; }
      // the sand: wet near the water, a tide line, then dry sand with snow patches
      const tide = bw * 0.38 + 2.5 * (vn(u * 0.09, 9, 4) - 0.5);
      const SAND = OPT === "B" ? P("#a9acaa", "#8f9493", "#777d7f", "#5e6568") : P("#c6c5bc", "#adada5", "#8f918d", "#6d7379");
      if (false) {
      } else if (into < 1.1) col = mix(SAND[2], SAND[3], 0.6);
      else if (into < 3.5 + 2 * vn(u * 0.1, 2, 6)) col = SAND[2];
      else if (Math.abs(into - tide) < 0.6 && OPT !== "C" && hs(i >> 1, j >> 1, 5) < 0.4) col = mix(WRACK, SAND[2], 0.4);
      else {
        const sn = fbm(x * 0.07, y * 0.07, 17) + (into / bw) * 0.55 - (OPT === "C" ? -0.25 : 0.15);
        col = sn > 0.78 ? SNOW[1] : sn > 0.72 ? SNOW[2] : (fbm(x * 0.4, y * 0.4, 8) > 0.6 ? SAND[0] : SAND[1]);
        if (OPT === "B" && col !== SNOW[1] && col !== SNOW[2]) { const pb = hs(i >> 1, j >> 1, 9); col = pb < 0.22 ? mix(SAND[1], SAND[2], 0.6) : pb > 0.85 ? mix(SAND[0], SAND[1], 0.4) : SAND[1]; }   // sea shingle, 1-unit pebbles
      }
      put(idx, col); zone[idx] = 1; continue;
    }
    // ---------------- WATER SIDE ----------------
    if (dv < foot) {   // the ice foot's top, lit at its seaward lip
      const lipD = foot - dv, crack = Math.abs(vn(x * 0.25, y * 0.25, 49) - 0.5) < 0.03; const c0 = lipD < 1 ? SNOW[0] : crack ? ICE[3] : dv < -0.5 + 1.2 * vn(u * 0.3, 1, 5) ? SNOW[1] : fbm(x * 0.12, y * 0.12, 47) > 0.5 ? SNOW[0] : ICE[1];
      put(idx, c0); zone[idx] = 3; dN[idx] = -1; continue;
    }
    if (bottom && dv < foot + 4 && foot > 0) {   // its face, seen from the south: blue ice, a dark wet foot, a drip or two
      const f = dv - foot, drip = hs(i, 3, 11) < 0.25 && f < 1.9;
      put(idx, f < 0.7 ? ICE[2] : f < 2.4 ? (drip ? ICE[2] : ICE[4]) : f < 3.4 ? ICE[5] : ICE[6]); zone[idx] = 3; dN[idx] = -1; continue;
    }
    dv -= foot + (bottom && foot > 0 ? 4 : 0);
    dN[idx] = dv;
    zone[idx] = 2;
    if (x >= 0 && y >= 0 && x < GEO.W && y < GEO.H) wetMask[(y | 0) * GEO.W + (x | 0)] = 1;
    let kk;
    if (OPT === "A") {
      // the shelf follows the SMOOTHED line, wide in the bay
      const shelf = 30 + 26 * fbm(x * 0.011, y * 0.011, 12);
      kk = 1 - Math.exp(-Math.max(0, dv) / shelf);
      if (foot > 0) kk = Math.max(kk, 0.55 * Math.exp(-dv / 5));
      kk -= 0.12 * sst(0.55, 0.8, fbm(x * 0.025, y * 0.04, 14)) * (1 - kk);   // sand bars
    } else if (OPT === "B") {
      kk = 1 - Math.exp(-Math.max(0, dv) / (10 + 20 * (1 - rk) * (0.7 + 0.6 * fbm(x * 0.012, y * 0.012, 12)) + 10 * lane));
    } else {
      kk = 1 - Math.exp(-Math.max(0, dv) / 14);
    }
    kk = clamp(kk, 0, 1);
    let st = kk * 7.2 + (bay(i, j) - 0.5) * 0.9 + (fbm(x * 0.05, y * 0.05, 3) - 0.5) * 0.8;
    st = clamp(Math.floor(st), 0, 7);
    let col = SEAW[st];
    // the sky in open water: a few long pale streaks
    if (kk > 0.6 && vn(u * 0.02, v * 0.35, 19) > 0.83) col = mix(col, hex("#7fb2c4"), 0.35);
    // kelp in B's shallows
    if (OPT === "B" && kk < 0.5 && kk > 0.1 && fbm(x * 0.09, y * 0.09, 27) > 0.68) col = mix(col, KELP, 0.55);
    // the wet edge: one shaded pixel row on the land side seen through the water
    if (dv < 0.8) col = mix(col, SEAW[0], 0.5);
    put(idx, col);
  }
  // ---------------- the option's raised pieces ----------------
  const dnAt = GEO.dn;
  if (OPT === "A") {
    // the ice foot: blocks along the waterline (broken at the landing lane and here and there), face toward camera
    for (let u = 8; u < (GEO.along ? GEO.W : GEO.H) - 6; u += 3) {
      const k = clamp(Math.round(u * 2), 0, GEO.n - 1), line = GEO.line[k];
      if (line < 6) continue;
      const [x, y] = GEO.toXY(u, line + 0.5);
      if (x > castleX) continue;
      if (laneK(x, y) > 0.2) continue;
      if (rng(u * 31) > 0.12) continue;
      const w = 5 + Math.floor(rng(u * 7) * 6), h = 4 + Math.floor(rng(u * 7 + 1) * 3);
      flats.push({ sp: lump({ rw: w * 2, rh: h * 2, ht: 2 + Math.floor(rng(u) * 3), seed: u | 0, pal: ICE, snow: 0.55, rough: 0.22, wet: 1 }), x, y: y + (bottom ? 1.5 : -1.5), shadow: 0 });
    }
    // floes: pancakes near the foot, plates further out, all shapes
    for (let n = 0, tries = 0; n < 26 && tries < 900; tries++) {
      const x = rng(tries * 3) * GEO.W, y = rng(tries * 3 + 1) * GEO.H, dd = dnAt(x, y);
      if (dd < 12 || x > castleX - 10 || laneK(x, y, 30) > 0.1) continue;
      if (flats.some((f) => Math.hypot(f.x - x, f.y - y) < 14)) continue;
      const big = dd > 45 && rng(tries) > 0.5, w = big ? 18 + rng(tries + 5) * 26 : 5 + rng(tries + 5) * 9;
      flats.push({ sp: lump({ rw: Math.round(w * 2), rh: Math.round(w * (0.55 + rng(tries + 6) * 0.3) * 2), ht: big ? 3 : 1, seed: tries, pal: ICE, snow: big ? 0.6 : 0.35, rough: big ? 0.32 : 0.2, flat: true, rim: 2 }), x, y, drift: true, shadow: 0.5 });
      n++;
    }
    // two bergs, standing (sorted with the actors: the ship may pass behind)
    for (let n = 0, tries = 0; n < 2 && tries < 400; tries++) {
      const x = 80 + rng(tries * 5 + 99) * (castleX - 160), y = rng(tries * 5 + 98) * GEO.H, dd = dnAt(x, y);
      if (dd < 60 || laneK(x, y, 50) > 0 || stand.some((s) => Math.hypot(s.x - x, s.y - y) < 120)) continue;
      const w = 22 + rng(tries) * 10;
      stand.push({ sp: lump({ rw: Math.round(w * 2), rh: Math.round(w * 1.1), ht: Math.round(w * 1.3), seed: tries + 50, pal: ICE, snow: 0.45, rough: 0.38, peaks: 0.55 }), x, y, ring: w * 0.6, bob: 0 });
      n++;
    }
  } else if (OPT === "B") {
    // headlands: a few granite masses at the noise's peaks along the shore (one big loaf heaped with smaller ones,
    // some awash), shingle coves between them
    const heads = HEADS_RAW;
    for (const h of heads) {
      const k = clamp(Math.round(h.u * 2), 0, GEO.n - 1), line = GEO.line[k];
      const parts = [{ du: 0, back: -6, w: 30 + rng(h.u) * 16, ht: 22 + rng(h.u + 1) * 12 }, { du: (rng(h.u + 2) - 0.5) * 40, back: -14, w: 22 + rng(h.u + 3) * 10, ht: 16 + rng(h.u + 4) * 10 }];
      for (let m = 0; m < 9; m++) { const du = (rng(h.u * 3 + m) - 0.5) * 80; parts.push({ du, back: 8 - rng(h.u * 5 + m) * 30 - Math.abs(du) * 0.15, w: 5 + rng(h.u * 7 + m) ** 2 * 15, ht: 4 + rng(h.u * 11 + m) * 12 }); }
      parts.sort((p1, p2) => p2.back - p1.back);
      for (const pt of parts) {
        const [x, y] = GEO.toXY(h.u + pt.du, line + pt.back);
        if (x > castleX - 8) continue;
        flats.push({ sp: lump({ rw: Math.round(pt.w * 2), rh: Math.round(pt.w * 1.2), ht: Math.round(pt.ht), seed: (h.u * 13 + pt.du) | 0, pal: ROCK, snow: 0.18, rough: 0.26, wet: pt.back > -3 ? 1 : 0, peaks: 0.4 }), x, y, shadow: 1, surf: pt.back > -3 });
      }
    }
    // skerries (low, awash) and stacks (tall, standing) off the headlands
    for (let n = 0, ns = 0, tries = 0; (n < 8 || ns < 4) && tries < 2000; tries++) {
      const x = rng(tries * 3 + 7) * castleX, y = rng(tries * 3 + 8) * GEO.H, dd = dnAt(x, y), u = GEO.u(x, y), k = clamp(Math.round(u * 2), 0, GEO.n - 1);
      if (dd < 20 || laneK(x, y, 40) > 0) continue;
      const nearRock = rockAt(u, k) > 0.4;
      if (!nearRock && rng(tries + 1) > 0.25) continue;
      if (ns < 4 && dd > 26 && dd < 80 && !stand.some((s) => Math.hypot(s.x - x, s.y - y) < 70) && rng(tries + 3) > 0.5) {
        const w = 14 + rng(tries) * 9;
        stand.push({ sp: lump({ rw: Math.round(w * 2), rh: Math.round(w * 1.3), ht: Math.round(28 + rng(tries + 2) * 18), seed: tries + 200, pal: ROCK, snow: 0.3, rough: 0.28, wet: 1, peaks: 0.55 }), x, y, ring: w, bob: 0 });
        ns++; continue;
      }
      if (n < 8 && !flats.some((f) => Math.hypot(f.x - x, f.y - y) < 22)) {
        const w = 7 + rng(tries + 9) * 10;
        flats.push({ sp: lump({ rw: Math.round(w * 2), rh: Math.round(w * 1.1), ht: 3 + Math.floor(rng(tries) * 4), seed: tries + 300, pal: ROCK, snow: 0.2, rough: 0.3, wet: 1 }), x, y, shadow: 0.6, surf: true, ring: w, seals: n % 3 === 1 });
        n++;
      }
    }
  } else {
    // C: the pack. Voronoi plates on jittered seeds in the water, leads where neighbours part.
    const cells = [], cs = 34;
    for (let gy = -2; gy < GEO.H / cs + 2; gy++) for (let gx = -2; gx < GEO.W / cs + 2; gx++) cells.push([(gx + 0.15 + rng(gx * 91 + gy * 7) * 0.7) * cs, (gy + 0.15 + rng(gx * 13 + gy * 101) * 0.7) * cs, hs(gx, gy, 77)]);
    const PACK = P("#f3f7fb", "#e3ecf5", "#c9d6ea", "#b7cbe0", "#9ab8d2", "#7d9fc0");
    const NILAS = P("#5d7f99", "#4c6c86");
    for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
      const idx = j * PW + i; if (zone[idx] !== 2) continue;
      const x = (i + 0.5) / K, y = (j + 0.5) / K, dv = dN[idx];
      if (dv < 13 + 3 * vn(x * 0.05, y * 0.05, 4)) continue;          // the open strip by the shore (skiffs, SEA_CAP)
      const lk = laneK(x, y, 22); if (lk > 0.5) continue;               // the landing lead
      // nearest and second nearest seed (warped a little so plate edges wobble)
      const wx = x + (vn(x * 0.08, y * 0.08, 5) - 0.5) * 8, wy = y + (vn(x * 0.08, y * 0.08, 6) - 0.5) * 8;
      let b1 = 1e9, b2 = 1e9, c1 = null;
      let c2 = null; for (const c of cells) { const dd = (c[0] - wx) ** 2 + (c[1] - wy) ** 2; if (dd < b1) { b2 = b1; c2 = c1; b1 = dd; c1 = c; } else if (dd < b2) { b2 = dd; c2 = c; } }
      const gap = (Math.sqrt(b2) - Math.sqrt(b1));   // ~ distance to the plate's edge x2
            const grp = (c) => Math.floor(fbm(c[0] * 0.011, c[1] * 0.011, 37) * 7);
      const same = c2 && grp(c1) === grp(c2);
      const leadW = same ? 0 : 1.0 + 6 * sst(0.4, 0.8, fbm(wx * 0.012, wy * 0.012, 31)) + 2 * lk;
      if (same && gap < 0.9) { put(idx, PACK[3]); zone[idx] = 3; continue; }   // a hairline crack inside one floe
      if (gap < leadW) { // an open lead: black water, brash in it
        let col = gap < leadW * 0.5 ? SEAW[7] : SEAW[6];
        if (hs(i >> 1, j >> 1, 61) < 0.06) col = ICE[2];
        put(idx, col); continue;
      }
      zone[idx] = 3;
      const tone = hs(grp(c1), 3, 77);
      let col;
      if (tone < 0.12) col = NILAS[(bay(i, j) < 0.5) ? 0 : 1];                           // a thin grey plate of new ice
      else {
        const edge = gap < leadW + 2.2;   // the plate's lit rim / shade face toward the lead
        const ridge = gap < leadW + 4 && tone > 0.6 && fbm(x * 0.2, y * 0.2, 9) > 0.55;   // pressure ridge rubble
        const dome = fbm(x * 0.05, y * 0.05, 13);
        col = tone < 0.35 ? PACK[3 + (dome > 0.55 ? 0 : 1)] : PACK[dome > 0.6 ? 0 : 1];
        if (ridge) col = hs(i, j, 17) < 0.45 ? PACK[0] : PACK[4];
        if (edge) col = bottom ? PACK[5] : PACK[2];
        if (fbm(x * 0.13, y * 0.4, 21) > 0.74 && !edge) col = PACK[2];   // wind streaks of snow on the plates
      }
      put(idx, col);
    }
    // shore ice shoved up on the beach and in the open strip: blocks
    for (let u = 6; u < (GEO.along ? GEO.W : GEO.H) - 6; u += 5) {
      const k = clamp(Math.round(u * 2), 0, GEO.n - 1), line = GEO.line[k];
      if (line < 6) continue;
      const [x, y] = GEO.toXY(u + rng(u) * 3, line - 1 - rng(u + 1) * 5);
      if (x > castleX || laneK(x, y, 30) > 0.05 || fbm(u * 0.04, 3, 5) < 0.35) continue;
      const w = 3 + rng(u * 3) * 5;
      flats.push({ sp: lump({ rw: Math.round(w * 2), rh: Math.round(w * 1.3), ht: 2 + Math.round(rng(u * 5) * 4), seed: u | 0, pal: ICE, snow: 0.4, rough: 0.35 }), x, y, shadow: 0.7 });
    }
    // small floes drifting in the open strip
    for (let n = 0, tries = 0; n < 14 && tries < 800; tries++) {
      const x = rng(tries * 7 + 1) * castleX, y = rng(tries * 7 + 2) * GEO.H, dd = dnAt(x, y);
      if (dd < 3 || dd > 11) continue;
      const w = 2.5 + rng(tries) * 4;
      flats.push({ sp: lump({ rw: Math.round(w * 2), rh: Math.round(w * 1.2), ht: 1, seed: tries + 500, pal: ICE, snow: 0.5, rough: 0.3, flat: true, rim: 1 }), x, y, drift: true, shadow: 0.3 });
      n++;
    }
    // one berg locked in the pack
    for (let tries = 0; tries < 300; tries++) {
      const x = 90 + rng(tries * 5 + 3) * (castleX - 180), y = rng(tries * 5 + 4) * GEO.H;
      if (dnAt(x, y) < 70 || laneK(x, y, 50) > 0) continue;
      stand.push({ sp: lump({ rw: 60, rh: 30, ht: 40, seed: 71, pal: ICE, snow: 0.55, rough: 0.35, peaks: 0.5 }), x, y, ring: 0, bob: 0 });
      break;
    }
  }
  ctx.putImageData(img, 0, 0);
  // flat pieces with their shadows, baked (the drifting ones are drawn live)
  ctx.save(); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
  for (const f of flats) if (!f.drift && f.shadow) shadowOf(ctx, f.x, f.y + 0.5, f.sp.foot[0] / 2, f.sp.foot[1] / 2, 2, f.shadow);
  for (const f of flats.sort((p, q) => p.y - q.y)) if (!f.drift) ctx.drawImage(f.sp.cv, Math.round(f.x * K - f.sp.ax) / K, Math.round(f.y * K - f.sp.ay) / K, f.sp.cv.width / K, f.sp.cv.height / K);
  for (const s of stand) shadowOf(ctx, s.x, s.y, s.sp.foot[0] / 2 * 1.05, s.sp.foot[1] / 2, s.sp.cv.height / 2, 1);
  ctx.restore();
  // keep what the live layer needs: water pixels with their smoothed distance
  const live = [];
  for (let p = 0; p < N; p++) if (zone[p] === 2) live.push(p);
  SEA = { PW, PH, K, zone, dS, dN, live: Int32Array.from(live), flats, stand, frames: new Map(), wetAt: (x, y) => x >= 0 && y >= 0 && x < GEO.W && y < GEO.H && wetMask[(y | 0) * GEO.W + (x | 0)] === 1 };
}

// ---- the moving sea: one overlay per frame of a 3.2 s loop (32 frames at 10 a second), cached ----
const LOOP = 32, FPS = 10;
function seaFrame(fi) {
  if (SEA.frames.has(fi)) return SEA.frames.get(fi);
  const { PW, PH, K, dS, dN, live, zone } = SEA, cv = document.createElement("canvas"); cv.width = PW; cv.height = PH;
  const c = cv.getContext("2d"), img = c.createImageData(PW, PH), d = img.data, ph = fi / LOOP;
  const put = (p, col, a = 255) => { d[p * 4] = col[0]; d[p * 4 + 1] = col[1]; d[p * 4 + 2] = col[2]; d[p * 4 + 3] = a; };
  const glint = warm(hex("#fff6d8"), 1.4);
  for (let n = 0; n < live.length; n++) {
    const p = live[n], i = p % PW, j = (p / PW) | 0, x = (i + 0.5) / K, y = (j + 0.5) / K;
    const dn = dN[p], ds = dS[p];
    if (OPT === "C") {
      // ripples in the leads and the open strip only; small and quick, and a glint now and then
      const r = Math.sin((x * 0.35 + y * 0.9) + ph * Math.PI * 4 + vn(x * 0.1, y * 0.1, 3) * 6);
      if (r > 0.93 && hs(i >> 1, j >> 1, 3) < 0.5) put(p, SEAW[4], 150);
      if (dn < 2.2) { const sw = Math.sin(ph * Math.PI * 2 + x * 0.05) * 0.5 + 0.5; if (dn < 0.6 + sw * 1.5) put(p, FOAM2, 200); }
      continue;
    }
    // the swell: crests along the SMOOTHED shore, rolling in; three crests a loop, wavelength 24 units
    const wl = OPT === "B" ? 20 : 26, q = (ds / wl + ph * 2) % 1;   // two crests pass a point a loop
    const wav = vn(x * 0.03, 1.5, 7) * 0.6 + 0.4;   // crest strength along the shore (sets)
    const near = dn < 18;
    const band = 0.06 + (near ? 0.05 : 0);
    if (q < band && wav > 0.5 && (dn < 60 || (wav > 0.78 && hs(i >> 2, j >> 1, 12) < 0.7))) {
      const brk = dn < 7 ? 1 : dn < 14 ? 0.5 : 0;
      if (brk >= 1 || (brk > 0 && hs(i >> 1, j, 4) < 0.6)) put(p, FOAM);
      else put(p, q < band * 0.5 ? mix(SEAW[2], FOAM2, 0.5) : SEAW[3], dn > 80 ? 120 : 210);
      // the sun on the crest's back
      if (dn > 25 && hs(i, j, Math.floor(ph * 8)) < 0.04 && lit(0, -1) > -0.5) put(p, glint);
    } else if (q > band && q < band + 0.04 && wav > 0.55 && dn > 6 && dn < 60) put(p, SEAW[6], 90);   // the shade under it
    // the surf at the ice foot / the rocks: a white collar that swells and sinks with the crests
    if (dn < 3.2) {
      const surge = Math.max(0, Math.sin((ph * 2 + x * 0.004) * Math.PI * 2));
      if (dn < 1 + surge * 2.2) put(p, hs(i >> 1, j >> 1, 9) < 0.7 ? FOAM : FOAM2);
    }
  }
  // B: surf rings round every rock in the water and the skerries' lee of flat water
  if (OPT === "B") for (const f of [...SEA.flats, ...SEA.stand]) {
    if (!f.surf && !f.ring) continue;
    const rx = f.sp.foot[0] / K + 1, ry = f.sp.foot[1] / K + 0.5, s = Math.sin(ph * Math.PI * 4 + f.x) * 0.5 + 0.5;
    for (let a = 0; a < 64; a++) {
      const an = (a / 64) * Math.PI * 2, rr = 1 + 0.18 * s * (0.5 + 0.5 * Math.sin(an * 3 + f.x)) + 0.08 * Math.sin(an * 5 + ph * 12);
      const x = f.x + Math.cos(an) * rx * rr, y = f.y + Math.sin(an) * ry * rr;
      const i = Math.round(x * K), j = Math.round(y * K); if (i < 0 || j < 0 || i >= PW - 1 || j >= PH - 1) continue;
      const p = j * PW + i; if (zone[p] !== 2) continue;
      if (hs(a, f.x | 0, Math.floor(ph * 16)) < 0.3) continue;
      put(p, FOAM); put(p + 1, FOAM2); if (p + PW < PW * PH && zone[p + PW] === 2) put(p + PW, FOAM2);
    }
  }
  c.putImageData(img, 0, 0);
  SEA.frames.set(fi, cv);
  return cv;
}

function seaLive(ctx, g) {
  if (!SEA) return;
  const t = g.time || 0, fi = Math.floor(t * FPS + 1e-6) % LOOP, ph = fi / LOOP;
  const ov = seaFrame(fi);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(ov, 0, 0, GEO.W, GEO.H);
  // drifting floes: bob a pixel, and the pancakes drift and come round within the loop
  const K = SEA.K;
  for (const f of SEA.flats) {
    if (!f.drift) continue;
    const ang = hs(f.x | 0, f.y | 0, 2) * Math.PI * 2, R = OPT === "C" ? 2.5 : 1.5;
    const ox = Math.round(Math.cos(ph * Math.PI * 2 + ang) * R * K) / K, oy = Math.round(Math.sin(ph * Math.PI * 2 + ang) * R * 0.5 * K) / K;
    ctx.drawImage(f.sp.cv, Math.round((f.x + ox) * K - f.sp.ax) / K, Math.round((f.y + oy) * K - f.sp.ay) / K, f.sp.cv.width / K, f.sp.cv.height / K);
  }
  // C: brash streaming along the leads (born and gone within its life, seamless over the loop)
  if (OPT === "C") {
    ctx.fillStyle = "#cfe6f2";
    for (let n = 0; n < 220; n++) {
      const x0 = hs(n, 1, 8) * GEO.W, y0 = hs(n, 2, 8) * GEO.H, life = (ph + hs(n, 3, 8)) % 1;
      const x = x0 + life * 14, y = y0 + Math.sin(life * 6 + n) * 1.2;
      const i = Math.round(x * K), j = Math.round(y * K); if (i < 0 || j < 0 || i >= SEA.PW || j >= SEA.PH) continue;
      if (SEA.zone[j * SEA.PW + i] !== 2) continue;
      if (life < 0.08 || life > 0.92) continue;
      ctx.fillRect(i / K, j / K, (n % 3 ? 1 : 2) / K, 1 / K);
    }
  }
  ctx.restore();
}

function drawStand(ctx, s, g) {
  const K = SEA.K, t = g.time || 0, fi = Math.floor(t * FPS + 1e-6) % LOOP, ph = fi / LOOP;
  const bob = s.bob ? Math.round(Math.sin(ph * Math.PI * 2) * 1) / K : 0;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(s.sp.cv, Math.round(s.x * K - s.sp.ax) / K, Math.round(s.y * K - s.sp.ay) / K + bob, s.sp.cv.width / K, s.sp.cv.height / K);
  // white water at its foot, in front of it
  if (s.ring !== undefined) {
    const rx = s.sp.foot[0] / K * 1.0 + 0.5, ry = s.sp.foot[1] / K * 0.85, sw = Math.sin(ph * Math.PI * 4 + s.x) * 0.5 + 0.5;
    ctx.fillStyle = "#f4fbff";
    for (let a = 0; a < 40; a++) {
      const an = (a / 40) * Math.PI; if ((a + fi) % 4 === 0) continue;
      const x = s.x + Math.cos(an) * rx * (1 + sw * 0.1), y = s.y + Math.sin(an) * ry * (1 + sw * 0.15) + 0.5;
      ctx.fillRect(Math.round(x * K) / K, Math.round(y * K) / K, 1.5 / K, 1 / K);
    }
  }
  ctx.restore();
}
