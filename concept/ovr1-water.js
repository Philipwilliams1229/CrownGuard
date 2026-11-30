// Rimewater overhaul concept round 1, panel 3: WATER (rivers, bridges, ponds). Brief: art/briefs/overhaul-rime-round1.md
// Lab: /ovr1-water.html?scene=today|A|B|C&ovh=1&ovhset=rime_water&realm=&sun=&x=&y=&w=&h=&zoom=&frames=&dt=&cols=&save=1&name=
// Notes: concept/ovr1-water.md. The real engine and draw() run on the real Rime board; an option replaces the overhaul's
// bakeWater / waterLive / bridgesBack / bridgeFronts / deckLift / drawnSpans slots (registered for this page's own set).
// Nothing under src/ is edited. The approved Greenwood field (field.js) and live water (waterlive.js, a blob copy with
// its palette and a mask hook swapped in) do the work; what changes is the ice, the edges, the stone and the water's colour.
//   A "the rock-and-ice gorge": dark basalt walls under snow cornices, icicles, a shelf of fast ice at both feet, cold
//     dark water between; snowy granite humpbacks (one solid, battered, strips both sides up-screen).
//   B "the frozen river": the river is iced over bank to bank, snow drifted on the ice, pressure cracks; one open black
//     lead winds down it with pans of ice in it; Rime timber trestles with carved, painted post-heads.
//   C "glacial meltwater": the river runs milky turquoise from the glacier between slumped snowbanks and snow-capped
//     erratic boulders; stone piers carrying a plank deck and timber rail.
export async function run(q, body) {
  const scene = q.get("scene") || "today", realmId = q.get("realm") || "glacierfoot", sun = q.get("sun") || "afternoon";
  const MP = await import("/src/data/maps.js"), { selectRealm } = MP;
  const { selectFaction } = await import("/src/data/factions.js");
  const { setWaveWindow } = await import("/src/data/waves.js");
  const T = await import("/src/data/terrain.js");
  const { TOTAL_LEN, posAt, angleAt } = await import("/src/engine/path.js");
  const { updateGame } = await import("/src/engine/update.js");
  const { placeTower, upgradeTower, buildableAt, startWave } = await import("/src/engine/actions.js");
  const { draw } = await import("/src/render/draw.js");
  const { setLevelWeather } = await import("/src/engine/weather.js");
  const { setDay } = await import("/src/data/sun.js");
  const OV = await import("/src/render/overhaul/index.js");
  setDay(sun);
  selectRealm(realmId);
  selectFaction("rime");
  setWaveWindow(null);
  if (q.get("weather")) { const [kind, str] = q.get("weather").split(":"); setLevelWeather({ kind, strength: Number(str ?? 1) }); } else setLevelWeather(null);
  const opt = scene === "today" ? null : scene;
  if (opt) await rimeWater(opt, { q, MP, T, OV, sun });
  const DT = 1 / 60;
  const g = {
    run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, gold: 1e7, lives: 9999, wave: (Number(q.get("wave")) || 6) - 1, phase: "build",
    towers: [], enemies: [], projectiles: [], effects: [], spawnQueue: [], spawnTimer: 0, speed: 1, paused: false,
    selectedId: null, buildMode: null, hover: null, time: 0, shake: 0, snapshot: null, grounds: [],
    cam: { zoom: 1, x: 0, y: 0 }, buildUntil: null, buildMenuOpen: false, victory: false, rush: false, bands: [], militiaCd: 0,
  };
  const finish = (t) => { t.readyAt = 0; t.raised = null; };
  const placed = [];
  const spec = q.get("towers") ?? "archer@0.3:3,knight@0.45:2,wizard@0.62:2";
  if (spec && spec !== "0") for (const s of spec.split(",")) {
    const [kd, rest] = s.split("@"), [at, lv] = rest.split(":").map(Number);
    let spot = null;
    for (let tries = 0; tries < 40 && !spot; tries++) {
      const d0 = ((at + (tries % 2 ? 1 : -1) * Math.ceil(tries / 2) * 0.01) % 1) * TOTAL_LEN, [rx, ry] = posAt(d0), a = angleAt(d0);
      for (let r = 26; r < 200 && !spot; r += 3) for (const sd of [1, -1]) {
        const x = rx + Math.cos(a + Math.PI / 2) * r * sd, y = ry + Math.sin(a + Math.PI / 2) * r * sd;
        if (buildableAt(g, x, y, kd) && (!opt || F0.waterDist(x, y) > 14)) { spot = [x, y]; break; }
      }
    }
    if (!spot) { placed.push(`${kd}: no spot`); continue; }
    placeTower(g, kd, spot[0], spot[1]); const t = g.towers[g.towers.length - 1];
    for (let l = 1; l < (lv || 1); l++) upgradeTower(g, t);
    finish(t); placed.push(`${kd}@${Math.round(spot[0])},${Math.round(spot[1])}`);
  }
  for (let i = 0; i < 30; i++) updateGame(g, DT);
  const hold = () => { g.lives = 9999; if (g.phase === "build") g.buildUntil = null; };
  startWave(g);
  const SECS = Number(q.get("secs") || 8);
  for (let el = 0; el < SECS; el += DT) { updateGame(g, DT); hold(); if (g.phase !== "combat") startWave(g); }
  g.shake = 0;
  const RES = 2, cv = document.createElement("canvas"); cv.width = 840 * RES; cv.height = 560 * RES;
  const t0 = performance.now(); draw(g, cv, { current: null }); const first = performance.now() - t0;
  draw(g, cv, { current: null });
  const t1 = performance.now(); for (let i = 0; i < 5; i++) draw(g, cv, { current: null }); const per = (performance.now() - t1) / 5;
  const crop = (c) => {
    const x = Number(q.get("x") || 0), y = Number(q.get("y") || 0), w = Number(q.get("w") || 840), h = Number(q.get("h") || 560), z = Number(q.get("zoom") || 1);
    const o = document.createElement("canvas"); o.width = Math.round(w * RES * z); o.height = Math.round(h * RES * z);
    const cx = o.getContext("2d"); cx.imageSmoothingEnabled = false; cx.drawImage(c, x * RES, y * RES, w * RES, h * RES, 0, 0, o.width, o.height); return o;
  };
  const save = async (name, c) => { await fetch(`/__shot?name=${name}`, { method: "POST", body: c.toDataURL("image/png").slice(22) }); };
  const base = q.get("name") || `${realmId}_${scene}`;
  const info = [`realm ${MP.REALM.id} scene ${scene} sun ${sun} ovhOn ${OV.ovhOn()} set ${OV.ovhSet()} halls ${placed.join(" ")} foes ${g.enemies.length} first draw ${first.toFixed(0)} ms, a frame ${per.toFixed(2)} ms` + (opt ? `, water bake ${STATE.bakeMs.toFixed(0)} ms, spans ${STATE.spanMs.toFixed(0)} ms` : "")];
  if (q.get("frames")) {
    const N = Number(q.get("frames")), step = Number(q.get("dt") || 100) / 1000, cols = Number(q.get("cols") || 6), rows = Math.ceil(N / cols);
    const fr = [];
    for (let i = 0; i < N; i++) {
      if (i) for (let el = 0; el < step - 1e-9; el += DT) { updateGame(g, Math.min(DT, step - el)); hold(); if (g.phase !== "combat") startWave(g); }
      g.shake = 0; draw(g, cv, { current: null }); fr.push(crop(cv));
    }
    const fw = fr[0].width, fh = fr[0].height, sh = document.createElement("canvas"); sh.width = fw * cols; sh.height = fh * rows;
    fr.forEach((f, i) => sh.getContext("2d").drawImage(f, (i % cols) * fw, Math.floor(i / cols) * fh));
    const fps = Math.round(1000 / Number(q.get("dt") || 100));
    if (q.get("save")) { await save(`ovr1_anim_water_${base}_c${cols}r${rows}_fps${fps}`, sh); await save(`ovr1_anim_water_${base}_still`, fr[0]); }
    info.push(`loop ${N} frames ${fw}x${fh} sheet ${sh.width}x${sh.height}`);
    body.appendChild(fr[Math.floor(N / 2)]);
  } else {
    const out = crop(cv);
    if (q.get("save")) await save(`ovr1_water_${base}`, out);
    body.appendChild(out);
  }
  window.__g = g;
  return info.join("\n");
}

// =====================================================================================================
import { DAY } from "/src/data/sun.js";
import * as F0 from "/src/render/overhaul/field.js";
const { buildField, bodies, clamp, sstep, hs, vn, bay, HFACE, probe } = F0;

const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const pal = (...a) => a.map(hex);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
// the water: the approved ramp's seven steps, in the Rime's colours (cold for A / B, milky glacial for C)
const WCOLD = ["#0e2230", "#15303f", "#1d4250", "#275663", "#366c74", "#4f8a8c", "#79aeaa"];
const WMILK = ["#1d4c5a", "#25626e", "#2f7c84", "#3f9698", "#5cb0ac", "#88cac0", "#b6e2d6"];
let WA = pal(...WCOLD);
const FOAM = hex("#f4f8f8"), FOAM2 = hex("#d2e4e8");
// snow with blue-violet shade (deep winter: shadows on snow blue at every hour), sea / fast ice, basalt, bridge granite,
// tarred clan timber and its painted carving
const SNOW = pal("#46507a", "#66729c", "#8e9cc0", "#b8c4de", "#dbe4f2", "#f6faff");
const ICE = pal("#34546e", "#527692", "#789cb6", "#a2c2d6", "#cae2ee", "#eaf6fb");
const BAS = pal("#171a24", "#232835", "#333a4a", "#454e60", "#5e6878", "#808b9c");
const GRANC = pal("#363a46", "#50566a", "#6c7484", "#8a929e", "#a9b0ba", "#c9ced6");
const WOOD = pal("#1e1b1a", "#34302c", "#4c4640", "#686058", "#867e72", "#a69e90");   // weathered, tarred, silvering
const PAINT = { red: hex("#963828"), och: hex("#c28c3a"), dark: hex("#2a1c16"), white: hex("#e8e0cc") };

const hour = () => {
  const warm = DAY.on ? DAY.warm || 0 : 0, rose = DAY.tone === "rose";
  return { warm, tint: rose ? hex("#6a5a8a") : hex("#6a6a8a"), glit: rose ? hex("#ffc8b0") : hex("#ffd890"), hot: hex(DAY.col || "#ffffff"), shadeTint: hex("#2a2458") };
};
const faceTone = (fnx, fny) => {
  const L = DAY.L, l = Math.hypot(L[0], L[1]) || 1, lit = (fnx * L[0] + fny * L[1]) / l;
  return Math.max(1.85, 2.35 + lit * 1.45 + (fny > 0 ? 0.65 * fny : 0));
};
const snowAt = (t, X, Y, HR) => {   // snow pixel for a tone 0..5, a warm kiss on its lit tops at low sun
  let c = SNOW[clamp(Math.round(t), 0, 5)];
  if (HR.warm > 0.3 && t > 4.4) c = lerp(c, HR.hot, 0.16 * HR.warm);
  return c;
};

// ---- the faces ----
// A: dark basalt in blocky columns, a snow cap on each ledge, icicles hanging from the cornice and the ledges
function basaltFace(hf, fw, e, X, Y, s, tone, HR, faceUs) {
  // e runs from the lip (0) down the wall to the water (fw): a bright snow lip, its shadow, then dark jointed basalt
  if (e < 1.5) return snowAt(tone + 1.5, X, Y, HR);
  if (e < 2.5) return SNOW[0];
  const ss = s * 2 + vn(e / 3, s / 9, 36) * 3, colw = 9 + Math.floor(hs(Math.floor(s / 5), 1, 30) * 6), col = Math.floor(ss / colw);
  const ic = hs(Math.floor(ss), 7, 31), icLen = 1 + ic * Math.min(7, fw * 0.5);
  if (faceUs && ic > 0.72 && hs(Math.floor(ss) - 1, 7, 31) <= 0.72 && e - 2.5 < icLen) return ICE[clamp(Math.round(5 - (e - 2.5) / icLen * 2.5), 2, 5)];   // icicles off the lip
  const joint = faceUs && (ss % colw) < 1 && hs(col, Math.floor(e / 4), 37) > 0.35;
  let c = BAS[clamp(Math.round(tone - 0.2 + (hs(col, 3, 34) - 0.5) * 0.9 - (joint ? 1.4 : 0) - hf * 0.8), 0, 5)];
  if (hf > 0.78) c = lerp(c, ICE[2], 0.5);                                          // glazed at the foot
  if (HR.warm > 0.4 && tone > 3.2 && !joint) c = lerp(c, HR.hot, 0.1 * HR.warm);
  return c;
}
// B / C: a slumped snowbank face: smooth snow, blue in its lee, a wet grey foot
function snowFace(hf, fw, e, X, Y, s, tone, HR) {
  if (hf > 0.82) return lerp(SNOW[1], WA[2], 0.5);
  return snowAt(tone + 0.8 - hf * 2.2 + (vn(s / 3, e / 2, 41) - 0.5) * 0.6, X, Y, HR);
}

const LO = {};
const STATE = { opt: null, sp: [], bakeMs: 0, spanMs: 0, mask: null, Fd: null };
function paintField(Fd) {
  const { w, h, D, S, Q, NX, NY, BODY, KIND, KW, FW, SIDE } = Fd;
  const out = new ImageData(w, h), P = out.data, HR = hour(), fall = DAY.fall, slen = DAY.on ? DAY.len || 0 : 0, opt = STATE.opt;
  const mask = new Uint8Array(w * h); STATE.mask = mask;
  const put = (p, c, a = 1) => { const o = p * 4; P[o] = c[0]; P[o + 1] = c[1]; P[o + 2] = c[2]; P[o + 3] = Math.round(a * 255); };
  const ax0 = Math.round(Fd.x0 * 2), ay0 = Math.round(Fd.y0 * 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = j * w + i, bi = BODY[p]; if (bi < 0) continue;
    const Bd = Fd.bodies[bi], lake = Bd.type === "lake";
    const nx = NX[p] / 127, ny = NY[p] / 127, isNear = ny > 0.35, s = S[p] * 2;
    const fwp = FW[p] / 8, sh = opt === "A" ? fwp + (isNear ? 1.6 : 0) : fwp * 0.6 + 2.2;
    const d = D[p] - sh; if (d > 26) continue;
    const X = ax0 + i, Y = ay0 + j, tone = faceTone(-nx, -ny);
    if (d >= 0) {
      // ---- the land side: the bank's top, laid over today's snow and fading into it ----
      if (opt === "A") {
        const cw = (isNear ? 6 : 10) + vn(s / 14, 5, 91) * 9;
        if (d < cw) {   // a snow cornice: a bright rounded lip, a blue trough behind, the odd black rock showing through
          const r = d / cw, rock = hs(Math.floor(X / 3), Math.floor(Y / 2), 92) > 0.9 && r > 0.25 && r < 0.8;
          const t = r < 0.22 ? tone + 1.4 : r < 0.5 ? tone - 0.6 : tone + 0.2 + r * 0.6;
          put(p, rock ? BAS[clamp(Math.round(tone), 1, 4)] : snowAt(t, X, Y, HR), r > 0.7 ? (1 - r) / 0.3 : 1);
        }
      } else if (opt === "B") {
        if (d < 6) put(p, snowAt(tone + 0.6 - (1 - d / 6) * 1.4, X, Y, HR), (1 - d / 6) * 0.85);   // drifted lip, blue at the bank's foot
      } else {
        if (d < 7) put(p, snowAt(tone - (1 - d / 7) * 1.8 + (vn(X / 4, Y / 3, 93) - 0.5), X, Y, HR), (1 - d / 7) * 0.9);   // slumped, wet-shaded
      }
      continue;
    }
    // ---- the water side ----
    const e = -d, fw = opt === "A" ? fwp : 0;
    if (e < fw) { mask[p] = 1; put(p, basaltFace(e / fw, fw, e, X, Y, s, tone, HR, ny < -0.45)); continue; }
    const ew = e - fw;
    if (opt !== "A" && ew < 2.2) { mask[p] = 1; put(p, snowFace(ew / 2.6, 2.6, ew, X, Y, s, tone, HR)); continue; }
    // A: the shelf of fast ice along both feet
    if (opt === "A") {
      const shw = (isNear ? 5 : 4) + vn(s / 11, 3, 61) * 8;
      if (ew < shw) {
        mask[p] = 1;
        const edge = ew > shw - 1.2, crack = vn(s / 2.2, ew / 1.5, 62) > 0.8;
        const dust = vn(X / 9, Y / 6, 64) > 0.5;
        put(p, edge ? (isNear ? ICE[2] : ICE[5]) : crack ? ICE[3] : dust ? snowAt(tone + 0.8, X, Y, HR) : ICE[4]);
        continue;
      }
      if (ew < shw + 1.1 && !isNear) { put(p, WA[0]); continue; }                   // the dark wet line under the shelf's lip
    }
    // B: the ice sheet with one open lead winding down it
    if (opt === "B") {
      const Qp = lake ? clamp(-D[p] / 34, 0, 1) * 0.85 : Q[p];   // a mere's depth from the union's shore: overlapping meres are one bowl
    const side = SIDE[p] || 1, lat = lake ? 1 - Qp : side * clamp(1 + (D[p] / 2) / Math.max(4, F0.lineAt(Bd, S[p], LO).hw), 0, 1);   // -1..1 across the channel
      const sl = lake ? Math.atan2(Y - Bd.c[1] * 2, X - Bd.c[0] * 2) * 30 : s;
      const off = lake ? 0 : (vn(sl / 140, 1, 64) - 0.5) * 0.5, half = lake ? 0.28 + vn(sl / 40, 2, 65) * 0.18 : 0.24 + vn(sl / 70, 2, 65) * 0.16;
      const dl = Math.abs(lat - off) - half;            // < 0 in the lead
      if (dl >= 0) {
        mask[p] = 1;
        const rimN = dl < 0.05;                          // the ice's broken edge at the lead
        const t = 3.3 + (vn(X / 44, Y / 30, 66) - 0.5) * 1.1 + (bay(X, Y) - 0.5) * 0.5;
        const drift = vn(X / 46 + Y / 90, Y / 22, 67) + (bay(X, Y) - 0.5) * 0.06, crack = Math.abs(vn(X / 60, Y / 60, 70) - 0.5) < 0.011;
        let c;
        if (drift > 0.55) c = snowAt(drift < 0.585 ? tone - 0.4 : tone + 0.9, X, Y, HR);   // snow drifted on the ice, a blue lee at its edge
        else c = ICE[clamp(Math.round(t), 3, 4)];                                        // bare black-blue ice, calm
        if (crack && drift <= 0.55) c = ICE[2];                                          // a long crack now and then
        if (rimN) c = (lat - off) * (lake ? 1 : 1) > 0 ? ICE[5] : ICE[1];
        put(p, c); continue;
      }
      if (dl > -0.035) { put(p, WA[0]); continue; }     // wet black line round the lead
    }
    // the water: the approved recipe (depth ramp, a little noise, sky, shade from the bank)
    const SQ = Bd.plan.sq || 0.7, qe = clamp(ew / 20, 0, 1);
    let qq = Math.min(lake ? clamp(-D[p] / 34, 0, 1) * 0.85 : Q[p], 0.2 + qe * 0.8 * SQ) + (vn(X / 22, Y / 12, 41) - 0.5) * 0.12; if (opt === "A") qq = Math.max(qq, 0.5);
    let idx = 6 - qq * 6.2 + (bay(X, Y) - 0.5) * 0.3 + (vn(X / 7, Y / 3, 42) - 0.5) * 0.9;
    if (opt === "B") idx = Math.max(0, idx - 0.8);      // a lead runs deep
    if (opt === "C") idx += (vn(X / 30, Y / 12, 71) - 0.5) * 1.1;   // silt swirls in the milk
    let c = WA[clamp(Math.round(idx), 0, 6)];
    const fdot = -(nx * fall[0] + ny * fall[1]), Hs = opt === "A" ? HFACE.cut : 4;
    const shadeLen = (isNear ? 0 : Math.max(0, -ny) * Hs * 0.45) + Math.max(0, fdot) * Hs * (0.3 + slen * 0.55) + (isNear ? 2.5 : 0);
    let shade = 0; if (ew < shadeLen) shade = ew < shadeLen - 1.5 ? 0.66 : 0.8;
    { const cl = vn(X / 60, Y / 22, 72 + bi); if (cl > 0.66 + bay(X, Y) * 0.08 && ew > 8) c = lerp(c, opt === "C" ? hex("#d8f0ea") : hex("#a8c0d8"), 0.14); }
    if (HR.warm > 0) c = lerp(c, HR.tint, 0.1 * HR.warm);
    if (HR.warm > 0.4 && !shade && ew > 5) {
      const g2 = vn(X / 6, Y / 1.4, 80), band = vn(X / 90, Y / 70, 81), sx = clamp(X / (840 * 2), 0, 1), wt = DAY.side < 0 ? 1 - sx : sx;
      if (band > 0.7 - wt * 0.18 && g2 > 0.86 && (Y % 2 === 0)) c = lerp(c, HR.glit, 0.5 * HR.warm);
    }
    if (shade) c = lerp(mul(c, shade), HR.shadeTint, 0.14);
    put(p, c);
  }
  return out;
}

const setPx = (Fd, img, X, Y, c, a = 255) => { const i = Math.round(X) - Math.round(Fd.x0 * 2), j = Math.round(Y) - Math.round(Fd.y0 * 2); if (i < 0 || j < 0 || i >= Fd.w || j >= Fd.h) return; const o = (j * Fd.w + i) * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = a; if (STATE.mask) STATE.mask[j * Fd.w + i] = 1; };
// a snow-capped erratic: a solid loaf lit from the sun's side (few lines on its face), a snow cap, foam / ice at its foot
function erratic(Fd, img, X, Y, rx, ry, seed, foot) {
  const tl = DAY.side < 0 ? 1 : -1;
  for (let dy = -ry - 1; dy <= ry + 1; dy++) for (let dx = -rx - 1; dx <= rx + 1; dx++) {
    const r = Math.hypot(dx / (rx + 0.5), dy / (ry + 0.5)); if (r > 1 + (hs(dx, dy, seed) - 0.5) * 0.18) continue;
    const cap = dy < -ry * 0.1 + Math.sin(dx * 0.9 + seed) * 0.9 - Math.abs(dx) / rx * ry * 0.3;
    const lit = (-dy / ry) * 0.5 + (-dx * tl / rx) * 0.6, ti = clamp(Math.round(1.6 + lit * 1.8), 0, 4);
    setPx(Fd, img, X + dx, Y + dy, r > 0.86 ? (cap ? SNOW[2] : GRANC[0]) : cap ? SNOW[clamp(ti + 2, 3, 5)] : GRANC[ti]);
  }
  if (foot) for (let dx = -rx - 1; dx <= rx + 1; dx++) if (hs(dx, 1, seed + 2) > 0.3) setPx(Fd, img, X + dx, Y + ry + 1, foot === "ice" ? ICE[4] : hs(dx, 2, seed + 3) > 0.5 ? FOAM : FOAM2);
}
// an ice pan drifting in the lead (static in the bake: the live loop moves a few more)
function pan(Fd, img, X, Y, rx, ry, seed) {
  for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
    const r = Math.hypot(dx / (rx + 0.4), dy / (ry + 0.4)); if (r > 1 + (hs(dx, dy, seed) - 0.5) * 0.35) continue;
    setPx(Fd, img, X + dx, Y + dy, dy === ry || r > 0.85 && dy > 0 ? ICE[1] : r > 0.8 ? ICE[5] : ICE[3 + (hs(dx, dy, seed + 1) > 0.6 ? 1 : 0)]);
  }
}
function dress(Fd, img, opt) {
  for (const [bi, B] of Fd.bodies.entries()) {
    if (B.type !== "river") continue;
    const o = {};
    for (let s = 12; s < B.total; s += (opt === "C" ? 13 : 38) + hs(Math.floor(s), bi, 2) * 14) {
      F0.lineAt(B, s, o);
      const cell = Math.floor(s / 7) + bi * 101;
      if (opt === "C") {   // erratics: along the banks (snow-capped, half in the water) and a few mid-stream with foam
        const side = hs(cell, 1, 12) > 0.5 ? 1 : -1, nx = -o.uy * side, ny = o.ux * side;
        if (hs(cell, 2, 13) > 0.5) { const n = 1 + Math.floor(hs(cell, 9, 13) * 3); for (let k = 0; k < n; k++) { const t = o.hw - 3 - hs(cell, 3 + k, 14) * 5 + k * 4, ds = (k - 1) * 5 + hs(cell, k, 24) * 3, big = hs(cell, 4 + k, 15) * (k ? 0.6 : 1); erratic(Fd, img, (o.x + o.ux * ds + nx * t) * 2, (o.y + o.uy * ds + ny * t) * 2, 4 + Math.floor(big * 8), 3 + Math.floor(big * 4), cell * 3 + k, "foam"); } }
        if (hs(cell, 6, 17) > 0.82) { const t = (hs(cell, 7, 18) - 0.5) * o.hw * 0.9; erratic(Fd, img, (o.x - o.uy * t) * 2, (o.y + o.ux * t) * 2, 3 + Math.floor(hs(cell, 8, 19) * 4), 3, cell + 5, "foam"); }
      } else if (opt === "A" && hs(cell, 2, 13) > 0.55) {   // an ice-glazed boulder fallen to the shelf's edge
        const side = hs(cell, 1, 12) > 0.5 ? 1 : -1, t = o.hw - 3.5;
        erratic(Fd, img, (o.x - o.uy * side * t) * 2, (o.y + o.ux * side * t) * 2, 2 + Math.floor(hs(cell, 4, 15) * 3), 2, cell, "foam");
      } else if (opt === "B") {   // pans of ice drifting in the lead
        const t = (vn(s / 140, 1, 64) - 0.5) * 0.5 * o.hw;
        if (hs(cell, 2, 13) > 0.3) pan(Fd, img, (o.x - o.uy * (t + (hs(cell, 3, 21) - 0.5) * o.hw * 0.15)) * 2, (o.y + o.ux * (t + (hs(cell, 3, 21) - 0.5) * o.hw * 0.15)) * 2, 2 + Math.floor(hs(cell, 4, 22) * 3), 1 + Math.floor(hs(cell, 5, 23) * 2), cell);
      }
    }
  }
}

// =====================================================================================================
// THE BRIDGES: one solid per span in its own frame (u along the road, v across, z up), ray-cast at bake time
// (screen = x, y - z), battered so an up-screen span shows strips on BOTH flanks (art/briefs/bridges-upscreen-rule.md).
// Kinds: "stone" (A: snowy granite humpback), "timber" (B: a Rime trestle with carved post-heads on stone abutments),
// "mixed" (C: stone piers and arches carrying a plank deck and a timber rail). Snow on every top, icicles under soffits.
// =====================================================================================================
let ROAD = pal("#5c6478", "#747c90", "#8a92a6", "#9ea6b8", "#b2b9c8", "#c6ccd8");
function makeSolid(sp) {
  const U = sp.U, Wd = sp.W, Hc = sp.Hc, k = sp.up ? 0.6 : 0.12, kind = sp.kind;
  const ua = sp.ua, zt = sp.zt;
  const zd = kind === "timber" ? (u) => { const a = Math.abs(u); return a <= ua ? zt : a >= U / 2 ? 0 : zt * (U / 2 - a) / (U / 2 - ua); }
    : (u) => (Math.abs(u) >= U / 2 ? 0 : Hc * Math.cos((u / U) * Math.PI));
  const archAt = (u) => {
    if (kind === "timber") return null;
    for (const a of sp.arches) { const f = (u - a.c) / a.ua; if (Math.abs(f) < 1) { const r = Math.min(a.Ha * Math.sqrt(1 - f * f), zd(u) - 2.4); return r > 0.2 ? r : null; } }
    return null;
  };
  const bents = sp.bents || [];
  const solid = (u, v, z) => {
    if (z <= 0.05) return 0;
    const au = Math.abs(u), av = Math.abs(v);
    if (au > U / 2 + 0.01) return 0;
    const top = zd(u);
    if (kind === "timber") {
      // the carved post-heads at both bridge heads: a tall painted post, its beast-head curling out over the road's end
      for (const sg of [-1, 1]) {
        const du = (u - sg * ua) * sg;   // > 0 outward
        if (av >= Wd / 2 - 1.6 && av <= Wd / 2 + 0.5) {
          if (Math.abs(du) < 1.3 && z <= zt + 7.5) return 6;
          if (du >= 0 && du < 3.8 && z > zt + 5.4 - du * 0.3 && z <= zt + 7.5 - du * 0.45) return 6;
        }
      }
      if (au > ua) {   // the stone abutment ramps, with the timber rail running on
        const hw = Wd / 2 + k * Math.max(0, top - z);
        if (av <= hw && z <= top) return 1;
        if (av >= Wd / 2 - 1.0 && av <= Wd / 2 + 0.3 && z > top && z <= top + 2.6 && (((u + 99) % 5.5) < 0.9 || z > top + 2.0)) return 2;
        return 0;
      }
      if (av <= Wd / 2 + 0.6 && z > zt - 1.9 && z <= zt) return 2;                    // the plank deck and its fascia
      if (av >= Wd / 2 - 1.0 && av <= Wd / 2 + 0.3 && z > zt && z <= zt + 2.6 && (((u + 99) % 5.5) < 0.9 || z > zt + 2.0)) return 2;   // rail
      for (const pu of bents) {
        if (av > Wd / 2 && av <= Wd / 2 + 3.6 && Math.abs(u - pu) < 1.8 && z > zt - 1.9 && z <= zt - 0.8) return 2;   // cap beam ends
        if (z <= zt - 1.9 && Math.abs(u - pu) < 1.0) {
          const outer = Wd / 2 + 2.8 - 0.3 * (zt - z);                                 // raked outer piles
          if (Math.abs(av - outer) < 1.0 || av < 1.0 || Math.abs(av - Wd / 4) < 0.9) return 2;
        }
      }
      // X-braces between bents in each flank's plane
      for (let i = 0; i < bents.length - 1; i++) {
        const a0 = bents[i], a1 = bents[i + 1], tt = z / (zt - 1.9); if (tt > 1) break;
        const outer = Wd / 2 + 2.8 - 0.3 * (zt - z);
        if (Math.abs(av - outer) < 0.9 && u > a0 && u < a1 && (Math.abs(u - (a0 + (a1 - a0) * tt)) < 0.7 || Math.abs(u - (a1 - (a1 - a0) * tt)) < 0.7)) return 2;
      }
      return 0;
    }
    const hw = Wd / 2 + k * Math.max(0, top - z);
    if (av > hw) return 0;
    if (z > top) {
      if (kind === "mixed") { if (av >= Wd / 2 - 1.0 && z <= top + 2.6 && (((u + 99) % 5.5) < 0.9 || z > top + 2.0)) return 2; return 0; }
      if (av >= Wd / 2 - 2.2 && z <= top + 2.4) return 1;
      return 0;
    }
    const ar = archAt(u); if (ar != null && z < ar) return 0;
    if (kind === "mixed" && z > top - 1.6 && av <= Wd / 2) return 2;                   // the plank deck on the stone
    return 1;
  };
  return { solid, zd, archAt };
}

function shadeHit(sp, hit, HR) {
  const { X, z, u, v, mat } = hit;
  let face = hit.face;
  // the battered flank reads as an upward slope to the face test: it is a wall, shade it as one (no snow on it)
  if (face === "top" && Math.abs(v) > sp.W / 2 + 0.3 && mat !== 6) face = sp.up ? (v > 0 ? "E" : "W") : (v > 0 ? "S" : "N");
  const tone = face === "top" ? 3.35 : face === "S" ? faceTone(0, 1) : faceTone(face === "E" ? 1 : -1, 0) - 0.2;
  const along = face === "S" || face === "N" ? X : hit.Y;
  if (mat === 6) {   // painted carving: dark-red and ochre bands, an eye of white on the head
    if (z > sp.zt + 5.2) return hs(Math.floor(u * 2), Math.floor(z * 2), 9) > 0.85 ? PAINT.white : lerp(PAINT.och, PAINT.dark, face === "top" ? 0 : 0.25);
    return Math.floor(z * 1.4) % 2 ? lerp(PAINT.red, PAINT.dark, face === "S" ? 0.1 : 0.35) : PAINT.dark;
  }
  if (face === "top") {
    // snow lies on every top: rails, parapet copings, and along the deck's edges; the trodden middle shows the deck
    const drift = Math.abs(v) > sp.W / 2 - 3.5 - vn(u / 4, 3, 7) * 3.5;
    if (mat === 2 && hit.z > zdOf(sp, u) + 0.6) return snowAt(4.4, X, hit.Y, HR);
    if (mat === 1 && Math.abs(v) >= sp.W / 2 - 2.2 && hit.z > zdOf(sp, u) + 0.5) return snowAt(4.6, X, hit.Y, HR);
    if (drift) return snowAt(3.8 + vn(u, v, 8) * 1.2 + hit.slope * 0.4, X, hit.Y, HR);
    if (mat === 2) {
      // planks laid across the road, 3 art px each, each its own tone; a dark joint; snow packed in a few joints
      const pk = Math.floor(u * 2 / 4), inP = ((u * 2) % 4 + 4) % 4;
      let c = WOOD[clamp(Math.round(tone - 0.3 + hit.slope + (hs(pk, 1, 13) - 0.5) * 1.2), 2, 5)];
      if (inP < 0.8) c = hs(pk, Math.floor(v / 6), 14) > 0.75 ? SNOW[3] : WOOD[2];
      else if (hs(pk, Math.floor(v * 2 / 9), 15) > 0.93) c = WOOD[2];               // a butt joint
      return c;
    }
    const FU = 14, FV = 20, uu = u * 2, vv = v * 2, row = Math.floor(uu / FU), off = (row & 1) * FV * 0.5, col = Math.floor((vv + off) / FV);
    const joint = ((uu % FU) + FU) % FU < 1 || (((vv + off) % FV) + FV) % FV < 1;
    const ti = clamp(Math.round(tone + (hs(col, row, 61) - 0.5) * 1.1 + hit.slope - clamp(Math.abs(u) / (sp.U / 2) - 0.55, 0, 1) * 1.4), 1, 5);
    let c = joint ? ROAD[Math.max(0, ti - 2)] : ROAD[ti];
    if (hs(Math.floor(uu / 2), Math.floor(vv / 2), 62) > 0.9) c = lerp(c, SNOW[4], 0.55);   // packed snow in the hollows
    return c;
  }
  if (mat === 2) {
    const grain = vn(u * 1.1, z * 1.6, 13);
    let c = WOOD[clamp(Math.round(tone + (grain - 0.5) * 1.5 - 0.6 - (Math.abs(v) > sp.W / 2 + 1.8 ? 1.2 : 0) - (z < 1.2 ? 1 : 0)), 0, 5)];
    if (z < 1.4) c = lerp(c, ICE[3], 0.5 * (1 - z / 1.4));                            // ice collared round the pile feet
    return c;
  }
  // masonry faces: cool granite courses, snow on the courses' tops now and then, glazed at the waterline
  const a2 = along * 2, z2 = z * 2, ch = 2.4, row = Math.floor(z2 / (ch * 2)), off = (row & 1) * 5, blw = 10 + (hs(row, 1, 4) > 0.5 ? 3 : 0), bl = Math.floor((a2 + off) / blw);
  const joint = ((z2 % (ch * 2)) + ch * 2) % (ch * 2) < 1 || (((a2 + off) % blw) + blw) % blw < 1;
  const ti = clamp(Math.round(tone + (hs(bl, row, 71) - 0.5) * 1.5 - (z < 1.6 ? 0.6 : 0)), 1, 5);
  let c = joint ? GRANC[Math.max(0, ti - 2)] : GRANC[ti];
  if (joint && ((z2 % (ch * 2)) + ch * 2) % (ch * 2) < 1 && hs(bl, row, 73) > 0.6) c = SNOW[3];   // snow in a course joint
  if (z < 1.8) c = lerp(c, ICE[2], 0.55 * (1 - z / 1.8));
  if (hit.vous) { c = (Math.floor(hit.vous.ang * 9) % 2 === 0) ? GRANC[clamp(ti + 1, 1, 5)] : GRANC[clamp(ti, 1, 5)]; if (hit.vous.key) c = GRANC[5]; }
  if (HR.warm > 0.4 && tone > 2.6) c = lerp(c, HR.hot, 0.22 * HR.warm);
  return c;
}
const zdOf = (sp, u) => (sp.solidFns || (sp.solidFns = makeSolid(sp))).zd(u);

function castShadow(solid, local, X, Y, sp) {
  const f = DAY.fall, len = DAY.len || 1;
  for (let z = 0.8; z < sp.top; z += 0.9) { const [u, v] = local(X - f[0] * len * z, Y - f[1] * len * z); if (solid(u, v, z)) return true; }
  return false;
}
function bakeSpan(sp, layer) {
  const { solid, zd, archAt } = sp.solidFns || (sp.solidFns = makeSolid(sp));
  const HR = hour(), L = DAY.L, ll = Math.hypot(L[0], L[1]) || 1;
  const ex = sp.up ? sp.W / 2 + 12 : sp.U / 2 + 14, ey = sp.up ? sp.U / 2 + 10 : sp.W / 2 + 12, top = sp.top + 6;
  const x0 = Math.floor(sp.cx - ex), x1 = Math.ceil(sp.cx + ex), y0 = Math.floor(sp.cy - ey - top), y1 = Math.ceil(sp.cy + ey);
  const w = (x1 - x0) * 2, h = (y1 - y0) * 2, im = new ImageData(w, h), P = im.data, ic = new Uint8Array(w * h);
  const local = (X, Y) => (sp.up ? [Y - sp.cy, X - sp.cx] : [X - sp.cx, Y - sp.cy]);
  const S = (X, y, z) => { const [u, v] = local(X, y); return solid(u, v, z); };
  const E = 0.34, isFront = (hit) => sp.up ? false : hit.v > 0 && ((hit.mat === 1 && hit.z > zd(hit.u) - 0.2 && hit.v >= sp.W / 2 - 2.2) || ((hit.mat === 2 || hit.mat === 6) && hit.z > zd(hit.u) + 0.2 && hit.v >= sp.W / 2 - 1.8));
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const X = x0 + (px + 0.5) / 2, Y = y0 + (py + 0.5) / 2;
    let hit = null, passedVoid = false;
    for (let z = top; z >= 0; z -= 0.25) {
      const y = Y + z, [u, v] = local(X, y), m = solid(u, v, z);
      if (!m) { const ar = archAt(u); if (z < top - 1 && ((ar != null && z < ar) || (sp.kind === "timber" && Math.abs(u) < sp.ua && z < sp.zt - 1.9)) && Math.abs(v) < sp.W / 2 + 0.5) passedVoid = true; continue; }
      hit = { X, Y: y, z, u, v, mat: m }; break;
    }
    let col = null, alpha = 255;
    if (hit) {
      const { X: hx, Y: hy, z: hz } = hit, up = !S(hx, hy, hz + E), south = !S(hx, hy + E, hz), east = !S(hx + E, hy, hz), west = !S(hx - E, hy, hz), north = !S(hx, hy - E, hz);
      hit.face = up ? "top" : south ? "S" : east ? "E" : west ? "W" : north ? "N" : "top";
      hit.slope = 0;
      if (hit.face === "top") { const dzx = zd(local(hx + 0.5, hy)[0]) - zd(local(hx - 0.5, hy)[0]), dzy = zd(local(hx, hy + 0.5)[0]) - zd(local(hx, hy - 0.5)[0]); const nx = sp.up ? 0 : -dzx, ny = sp.up ? -dzy : 0; hit.slope = (nx * L[0] + ny * L[1]) / ll * 2.6; }
      if (hit.face !== "top" && hit.mat === 1 && hit.z < zd(hit.u) - 0.2 && sp.arches.length) {
        const ar0 = archAt(hit.u), roof = !solid(hit.u, hit.v, hit.z - 1.5) && ar0 != null && hit.z - 1.5 < ar0;
        const sideL = archAt(hit.u - 1.5) != null && hit.z < archAt(hit.u - 1.5), sideR = archAt(hit.u + 1.5) != null && hit.z < archAt(hit.u + 1.5);
        if (roof || sideL || sideR) {
          let best = sp.arches[0]; for (const a of sp.arches) if (Math.abs(hit.u - a.c) < Math.abs(hit.u - best.c)) best = a;
          hit.vous = { ang: Math.atan2(hit.z / best.Ha, (hit.u - best.c) / best.ua) / 0.33, key: Math.abs(hit.u - best.c) < 0.8 && roof };
          if (roof && (hit.face === "S" || hit.face === "E" || hit.face === "W")) ic[py * w + px] = 1;
        }
      }
      if (hit.face === "S" && hit.mat === 2 && sp.kind === "timber" && Math.abs(hit.u) < sp.ua && hit.z < sp.zt - 1.4 && hit.z > sp.zt - 2) ic[py * w + px] = 1;   // the deck's fascia
      col = shadeHit(sp, hit, HR);
      const fr = isFront(hit); if (layer === "front" ? !fr : fr) col = null;
    } else if (layer === "back" && DAY.on && !passedVoid && castShadow(solid, local, X, Y, sp)) { col = [22, 20, 56]; alpha = 86; }
    else if (passedVoid && layer === "back") { col = [10, 18, 34]; alpha = 120; }
    if (col) { const o = (py * w + px) * 4; P[o] = col[0]; P[o + 1] = col[1]; P[o + 2] = col[2]; P[o + 3] = alpha; }
  }
  // icicles hang from the marked soffits and fascias (back layer: they are under the deck)
  if (layer === "back") for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    if (!ic[py * w + px] || hs(px, 3, 41) < 0.5 || (px & 1)) continue;
    const L2 = 1 + Math.floor(hs(px, py, 42) * 5);
    for (let k = 1; k <= L2 && py + k < h; k++) { const o = ((py + k) * w + px) * 4; if (P[o + 3] === 255 && !ic[(py + k) * w + px]) break; const c = ICE[clamp(5 - Math.floor(k * 4 / L2), 2, 5)]; P[o] = c[0]; P[o + 1] = c[1]; P[o + 2] = c[2]; P[o + 3] = 255; }
  }
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; cv.getContext("2d").putImageData(im, 0, 0);
  return { cv, x0, y0, w: w / 2, h: h / 2 };
}

function planSpans(T, kind) {
  const o = {}, out = [];
  T.BRIDGES.forEach((b) => {
    const up = Math.abs(Math.sin(b.a)) > 0.7, pr = probe(b.x, b.y, o), hw = pr.B ? pr.hw * STATE.wide : 17;
    const clear = hw * 2, n = clear > 48 ? 3 : 1, PW = 3.2, ua = n === 1 ? hw + 3 : (clear - 2 * PW) / 3 / 2 + 3.2;
    const U = Math.max(b.d1 - b.d0, n === 1 ? 2 * ua + 22 : n * 2 * ua + (n - 1) * PW + 18);
    const Hc = kind === "mixed" ? 8.5 : n === 1 ? 10 : 11.5, Ha = Hc - 3.6, arches = [], feet = [];
    for (let a = 0; a < n; a++) arches.push({ c: (a - (n - 1) / 2) * (2 * ua + PW), ua, Ha: n === 1 ? Ha : Ha + 0.6 });
    for (let a = 0; a < n - 1; a++) feet.push((a - (n - 2) / 2) * (2 * ua + PW));
    const sp = { cx: b.x, cy: b.y, up, U, W: 60, Hc, arches, feet, kind, top: Hc + 6 };
    if (kind === "timber") {
      const tu = hw + 4, zt = 7.5, nb = Math.max(3, Math.round(2 * tu / 12) + 1), bents = [];
      for (let i = 0; i < nb; i++) bents.push(-tu * 0.88 + (2 * tu * 0.88) * i / (nb - 1));
      Object.assign(sp, { ua: tu, zt, bents, arches: [], feet: bents, U: Math.max(U, 2 * tu + 24), top: zt + 9 });
    }
    out.push(sp);
  });
  return out;
}

async function liveModule() {
  let src = await (await fetch("/src/render/overhaul/waterlive.js")).text();
  src = src.replace(/from "(\/[^"]+)"/g, (m, p) => `from "${location.origin}${p}"`);
  src = src.replace(/import \{ ovhBridgePiers \} from "[^"]+";/, 'const ovhBridgePiers = () => (globalThis.__RW_PIERS ? globalThis.__RW_PIERS() : []);');
  src = src.replace(/const WA = \[[^\]]+\]/, "const WA = globalThis.__RW_WA");
  src = src.replace("if (F.D[q] > -4) continue;", "if (F.D[q] > -4) continue; if (globalThis.__RW_SKIP && globalThis.__RW_SKIP(q)) continue;");
  src = src.replace("F.D[q] > -(F.FW[q] / 8 + 6)) continue;", "F.D[q] > -(F.FW[q] / 8 + 6)) continue; if (globalThis.__RW_SKIP && globalThis.__RW_SKIP(q)) continue;");
  src = src.replace("feet.push({", "if (!globalThis.__RW_NOFEET) feet.push({");
  return import(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
}
const boardRect = () => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const B of bodies()) { x0 = Math.min(x0, B.box[0]); y0 = Math.min(y0, B.box[1]); x1 = Math.max(x1, B.box[2]); y1 = Math.max(y1, B.box[3]); }
  return [Math.max(-2, Math.floor(x0)), Math.max(-2, Math.floor(y0)), Math.min(842, Math.ceil(x1)), Math.min(562, Math.ceil(y1))];
};
const toCanvas = (img) => { const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height; cv.getContext("2d").putImageData(img, 0, 0); return cv; };
function bakeRime(ctx) {
  STATE.live.buildLive(null);
  if (!bodies().length) return;
  const T0 = performance.now();
  const was = { cut: HFACE.cut, quay: HFACE.quay };
  HFACE.cut = STATE.opt === "A" ? 22 : 0; HFACE.quay = 0;
  try {
    const [x0, y0, x1, y1] = boardRect(), Fd = buildField(x0, y0, x1, y1, 2); STATE.Fd = Fd;
    const img = paintField(Fd);
    dress(Fd, img, STATE.opt);
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(toCanvas(img), x0, y0, Fd.w / 2, Fd.h / 2); ctx.imageSmoothingEnabled = sm;
    STATE.live.buildLive(Fd, img);
  } finally { HFACE.cut = was.cut; HFACE.quay = was.quay; }
  STATE.bakeMs = performance.now() - T0;
}

export async function rimeWater(opt, env) {
  const { q, MP, T, OV } = env, id = MP.REALM.id, SET = OV.ovhSet();
  MP.REALM.rimeIce = { ...(MP.REALM.rimeIce || {}), mere: false };   // today's mere ice (scenery-rime.js iceBake) is ours to draw now
  STATE.opt = opt; WA = pal(...(opt === "C" ? WMILK : WCOLD));
  globalThis.__RW_WA = (opt === "C" ? WMILK : WCOLD).slice();
  globalThis.__RW_SKIP = (q2) => !!(STATE.mask && STATE.mask[q2]);
  globalThis.__RW_NOFEET = opt !== "C";
  STATE.live = await liveModule();
  OV.OVH.flags.bridgeCast = false;
  OV.register("key", () => `ovr1w${opt}${DAY.id}${id}`, SET);
  // widths (art only here; the engine's rivers would have to widen to match: see the notes)
  const wide = STATE.wide = opt === "A" ? 1.2 : opt === "B" ? 1.3 : 1.1;
  for (const b of bodies()) if (b.type === "river") {
    for (const sg of b.segs) { sg.hw1 *= wide; sg.hw2 *= wide; }
    const m = (wide - 1) * b.hwMax; b.hwMax *= wide; b.box = [b.box[0] - m, b.box[1] - m, b.box[2] + m, b.box[3] + m];
    b.plan = { def: opt === "A" ? "cut" : "lip", flow: opt === "B" ? 0.55 : opt === "C" ? 1.25 : 1, faceMax: 30, sq: opt === "C" ? 0.62 : 0.76, zones: [] };
  } else {
    // the meres: a plain wobbling ellipse each (the Greenwood lake kinds carry islands and inlets; a Rime mere is a
    // simple bowl), so overlapping meres join cleanly in the field's union
    const P = b.pond, rx = P.w / 2, ry = P.h / 2, li = b.li;
    b.shape = (x, y) => (Math.hypot((x - P.x) / rx, (y - P.y) / ry) - 1) * Math.min(rx, ry) + 1 + (vn(x / 9, y / 9, 501 + li) - 0.5) * 3;
    b.kind = opt === "A" ? () => "cut" : () => "lip";
  }
  const kind = (q.get("bk") || { A: "stone", B: "timber", C: "mixed" }[opt]);
  STATE.sp = planSpans(T, kind);
  const SPR = new Map();
  const WL = await import("/src/render/world.js"), PT = await import("/src/engine/path.js"); let roadDone = false;
  const sampleRoad = () => {
    roadDone = true;
    try {
      const b = T.BRIDGES[0], [px, py] = PT.posAt(b.d0 - 44), gl = WL.groundLayer(), R = gl.width / 840;
      const d = gl.getContext("2d").getImageData(Math.round((px - 8) * R), Math.round((py - 8) * R), Math.round(16 * R), Math.round(16 * R)).data; let r = 0, g2 = 0, bl = 0, n = 0;
      for (let k = 0; k < d.length; k += 4) { r += d[k]; g2 += d[k + 1]; bl += d[k + 2]; n++; }
      const m = [r / n, g2 / n, bl / n]; ROAD = [0.58, 0.74, 0.86, 0.96, 1.06, 1.16].map((f) => m.map((c) => Math.min(255, c * f)));
    } catch (e) { /* keep the default */ }
  };
  const sprite = (i, layer) => { if (!roadDone) sampleRoad(); const key = `${i}${layer}${DAY.id}`; if (!SPR.has(key)) { const t0 = performance.now(); SPR.set(key, bakeSpan(STATE.sp[i], layer)); STATE.spanMs += performance.now() - t0; } return SPR.get(key); };
  globalThis.__RW_PIERS = () => STATE.sp.flatMap((sp) => {
    const out = [];
    for (const pu of sp.feet || []) for (const sgn of [1, -1]) { const v = sgn * (sp.W / 2 + (sp.kind === "timber" ? 2.8 : 0)); out.push({ x: sp.up ? sp.cx + v : sp.cx + pu, y: sp.up ? sp.cy + pu : sp.cy + v, r: sp.kind === "timber" ? 1.1 : 1.6 }); }
    return out;
  });
  OV.register("bakeWater", bakeRime, SET);
  OV.register("waterLive", (ctx, g) => STATE.live.drawLive(ctx, g), SET);
  OV.register("openWater", (x, y) => { const o = probe(x, y, {}); return !!o.B && o.d < -3 && opt !== "B"; }, SET);
  OV.register("bridgesBack", (ctx) => { STATE.sp.forEach((sp, i) => { const s = sprite(i, "back"); ctx.drawImage(s.cv, s.x0, s.y0, s.w, s.h); }); }, SET);
  OV.register("bridgeFronts", (list, ctx) => {
    STATE.sp.forEach((sp, i) => { if (sp.up) return; const s = sprite(i, "front"); list.push({ y: sp.cy + sp.W / 2, fn: () => ctx.drawImage(s.cv, s.x0, s.y0, s.w, s.h) }); });
  }, SET);
  OV.register("deckLift", (x, y) => {
    for (const sp of STATE.sp) { const u = sp.up ? y - sp.cy : x - sp.cx, v = sp.up ? x - sp.cx : y - sp.cy; if (Math.abs(u) < sp.U / 2 && Math.abs(v) < sp.W / 2 + 3) return zdOf(sp, u); }
    return 0;
  }, SET);
  OV.register("drawnSpans", () => STATE.sp.map((sp) => ({ x: sp.cx, y: sp.cy, a: sp.up ? Math.PI / 2 : 0, d0: -sp.U / 2, d1: sp.U / 2 })), SET);
  OV.register("apronRiver", () => {}, SET);
}
