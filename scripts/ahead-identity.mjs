// Is a board made ready ahead (src/render/ahead.js, while the level's card is read) the board its first frame would paint? Each level's
// board is opened both ways in pages of their own, dice and clocks fixed, and the battle's pixels hashed at five moments: the first
// frame, two in the build phase, two in the first wave. Exit 1 if any differs. Run it after touching a painter that bakes on first use:
// one that bakes to WHOEVER ASKS FIRST must be asked in draw()'s own order (ahead.js keeps to it; three were found this way).
//   node scripts/ahead-identity.mjs [from=0] [to=60] [ways=full] [light=0|1] [old=http://127.0.0.1:<port>]      CG_DEV= the dev server
// ways: full (all of it ready), part (1500 steps of it), swap (another board begun first), back (all of it ready, another board of
// the chapter begun, then this one again), flick (its card left while its shadows are being laid, and again once all is
// ready, for a moment's look at another hour's board). old= paints the first-frame side on another server (the code before a change), so one run
// proves both. About 15 s a board.
import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const A = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return [a.slice(0, i), a.slice(i + 1)]; }));
const NEW = process.env.CG_DEV || "http://127.0.0.1:5173", b = await chromium.launch(); let bad = 0;
const fresh = async (base) => { const p = await (await b.newContext()).newPage(); p.on("pageerror", (e) => { bad++; console.log("page error:", e.message); }); await p.goto(`${base}/privacy.html`); return p; };
const open = async (base, lv, way, light) => {
  const p = await fresh(base);
  const r = await p.evaluate(async ({ realm, sun, faction, way, light }) => {
    const real = performance.now.bind(performance); let clock = 1000, a = 0;
    Date.now = () => 1.7e12 + clock; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    // the whole game's modules first, in its own order: the sculptor numbers its materials as they load, and a tie of one pixel goes by number
    Object.assign(window, { __vite_plugin_react_preamble_installed__: true, $RefreshReg$: () => {}, $RefreshSig$: () => (t) => t }); await import("/src/CrownguardGame.jsx");
    const at = (n) => import(/* @vite-ignore */ `/src/${n}.js`), { prefs } = await at("data/prefs"); prefs.spellLight = prefs.weatherFx = light;
    const M = await at("data/maps"), F = await at("data/factions"), W = await at("data/waves"), P = await at("engine/path"), V = await at("render/view"), U = await at("engine/update"), E = await at("engine/actions"), D = await at("render/draw"), X = await at("engine/weather"), S = await at("data/sun");
    await (await at("render/pix/newhalls/index")).loadHalls(); await (await at("render/city/index")).askCity(realm); await document.fonts.ready;
    const { emptyWorks } = await at("data/castle"), view = { x0: -90, y0: -12, x1: 840, y1: 572 }, t0 = real();
    if (way) { const R = await at("render/ahead"), go = (n) => { for (let i = 0; i < n && R.stepBoard(0); i++); };
      if (way === "swap") { R.prepareBoard(realm === "ironford" ? "millrace" : "ironford", "golden", view); go(2600); }
      if (way === "back") { R.prepareBoard(realm, sun, view); go(1e9); R.prepareBoard({ rime: "saltreach", hollow: "bellmarsh", iron: "stonewatch" }[faction] || "millrace", sun, view); go(2600); }
      if (way === "flick") { const { GROUND_PROF } = await at("render/world"), glance = () => { R.prepareBoard(realm === "ironford" ? "millrace" : "ironford", sun === "golden" ? "early" : "golden", view); go(40); }; R.prepareBoard(realm, sun, view); while (GROUND_PROF.water == null && R.stepBoard(0)); go(150); glance(); R.prepareBoard(realm, sun, view); go(1e9); glance(); }
      R.prepareBoard(realm, sun, view); go(way === "part" ? 1500 : 1e9); if (!R.boardReady(realm, sun)) throw new Error("not made ready"); R.dropBoard(); } else M.selectRealm(realm);
    const ahead = real() - t0; performance.now = () => clock; S.setDay(sun); V.setView(view); F.selectFaction(faction); W.setWaveWindow(null); X.setLevelWeather(null);
    const g = { run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, gold: 1e7, lives: 9999, wave: 8, phase: "build", freeplay: true, castle: emptyWorks(), castleRanks: {}, towers: [], enemies: [], projectiles: [], effects: [], spawnQueue: [], spawnTimer: 0, speed: 1, paused: false, selectedId: null, buildMode: null, hover: null, time: 0, shake: 0, snapshot: null, grounds: [], cam: { zoom: 1, x: 0, y: 0 }, buildUntil: null, buildMenuOpen: false, victory: false, rush: false, bands: [], militiaCd: 0 };
    const cv = document.createElement("canvas"), px = []; let first = 0;
    const shot = () => { const d = new Uint32Array(cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data.buffer); let h = 0x811c9dc5; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 0x01000193); px.push((h >>> 0).toString(16).padStart(8, "0")); };
    const tick = (dt) => { clock += dt * 1000; U.updateGame(g, dt); }, draw = (i) => { a = 0xC0FFEE + i; const t = real(); D.draw(g, cv, { current: null }); return real() - t; };
    for (let i = 0; i < 60; i++) { a = 0xC0FFEE + i; tick(0.033); const ms = draw(i); if (!i) first = ms; if (i === 0 || i === 20 || i === 59) shot(); }
    a = 7; for (const k of ["archer", "wizard", "knight"]) for (let n = 0; n < 900; n++) { const [rx, ry] = P.posAt(Math.random() * P.TOTAL_LEN * 0.9), x = rx + (Math.random() - 0.5) * 170, y = ry + (Math.random() - 0.5) * 170; if (E.buildableAt(g, x, y, k)) { E.placeTower(g, k, x, y); break; } }
    E.startWave(g); for (let i = 0; i < 400; i++) tick(0.0166); for (let i = 0; i < 30; i++) { a = 0xBEEF + i; tick(0.033); draw(i); if (i % 29 === 0) shot(); }
    return { px, first: Math.round(first), ahead: Math.round(ahead) };
  }, { ...lv, way, light });
  await p.context().close(); return r;
};
const p = await fresh(NEW), levels = await p.evaluate(async () => { const { LEVELS } = await import("/src/data/campaign.js"), { sunFor } = await import("/src/data/sun.js"); return LEVELS.map((l) => ({ name: l.name, realm: l.realm, sun: sunFor(l) || "noon", faction: l.chapter.faction })); }); await p.context().close();
for (const [i, lv] of levels.entries()) { if (i < +(A.from || 0) || i >= +(A.to || 60)) continue;
  const light = A.light ? A.light === "1" : !!(i % 2), x = await open(A.old || NEW, lv, "", light);
  for (const way of (A.ways || "full").split(",")) { const y = await open(NEW, lv, way, light), off = x.px.flatMap((v, k) => (v === y.px[k] ? [] : [k])); if (off.length) bad++;
    console.log(off.length ? "DIFF" : "same", lv.name, lv.sun, way, off.length ? `differs at ${off}: ${x.px.join(" ")} | ${y.px.join(" ")}` : "", `first frame ${x.first} -> ${y.first} ms (${y.ahead} ahead)`); } }
await b.close(); console.log(bad ? `${bad} failed` : "all the same"); process.exit(bad ? 1 : 0);
