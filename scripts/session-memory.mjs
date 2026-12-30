// Ten late-wave battles in one page, through the real game: startLevel -> a long stretch of late waves on the real main loop -> the campaign map -> the title -> the next level.
//   node scripts/session-memory.mjs [port=5173] [json=<file>] [levels=gw5,ir3,...] [frames=600] [lights=1|0]      prints a line a stop: the canvases held
// (by the file that made them), sound nodes, page elements, listeners, timers, and any picture drawn after it was released ("ghosts", must be none).
// What each level opens with must not climb. About 5 minutes; nothing else of yours should run beside it.
// The game's own rAF loop is driven with made-up times while a battle runs (so it isn't at the machine's mercy), and left alone for the map and the title.
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const A = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return [a.slice(0, i), a.slice(i + 1)]; }));
const port = A.port || 5173, list = A.levels || "gw5,wolfrun,ir3,crowstair,hl4,hl3,frostmere,jarlsfjord,ir5,gw5", frames = A.frames || "600", lights = A.lights || "1";
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required", "--enable-precise-memory-info"] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true }), p = await ctx.newPage(), errs = [];
p.on("pageerror", (e) => errs.push("PE " + e.message)); p.on("console", (m) => { if (m.type() === "error" || /failed/.test(m.text())) errs.push("CE " + m.text().slice(0, 300)); });
await p.addInitScript(() => {
  // (the dev server's own socket is left dead: a file saved while this runs must not reload the page)
  window.WebSocket = class { constructor() { this.readyState = 0; } addEventListener() {} removeEventListener() {} send() {} close() {} };
  let a = 7; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  Error.stackTraceLimit = 40; const C = window.__mk = { list: [] };
  const who = () => new Error().stack.split("\n").slice(1).map((s) => { const m = /at (?:(.*?) \()?.*?\/src\/([^?:)]+)[^:]*:(\d+)/.exec(s); return m ? [m[2], (m[1] || "").replace(/^Object\./, ""), m[3]] : null; }).filter((s) => s && !/canvaswatch|render\/paint\.js|pix\/pix\.js/.test(s[0]));
  // (rec: its size as last set, so a canvas collected without having been released can be told and counted; dead: released, to catch one drawn again)
  const REC = new WeakMap(), dead = new WeakSet(), penned = new WeakSet(); window.__lost = {}; window.__ghosts = {}; window.__rel1 = 0;
  const note = (el) => { const s = who(), rec = { w: el.width || 0, h: el.height || 0 }; REC.set(el, rec); C.list.push([new WeakRef(el), s[0]?.[0] || "dom", s.slice(0, 3).map((x) => `${x[0].replace(/.*\//, "")}:${x[2]} ${x[1]}`).join(" < "), rec]); return el; };
  for (const P of [HTMLCanvasElement.prototype, window.OffscreenCanvas?.prototype]) if (P) for (const k of ["width", "height"]) { const d = Object.getOwnPropertyDescriptor(P, k);
    Object.defineProperty(P, k, { configurable: true, enumerable: d.enumerable, get: d.get, set(v) { const r = REC.get(this); if (k === "width") { if (v === 1 && d.get.call(this) > 1 && penned.has(this)) dead.add(this); else dead.delete(this); } if (r) r[k[0]] = v; d.set.call(this, v); } }); }
  const ghost = (what) => { const k = `${what} ${who().slice(0, 3).map((x) => `${x[0].replace(/.*\//, "")}:${x[2]} ${x[1]}`).join(" < ")}`; window.__ghosts[k] = (window.__ghosts[k] || 0) + 1; };
  const di = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (c, ...r) { if (dead.has(c)) ghost("draw"); return di.call(this, c, ...r); };
  const cp = CanvasRenderingContext2D.prototype.createPattern; CanvasRenderingContext2D.prototype.createPattern = function (c, r) { if (dead.has(c)) ghost("pattern"); return cp.call(this, c, r); };
  const gcx = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (...r) { if (dead.has(this)) ghost("ctx"); penned.add(this); return gcx.apply(this, r); };
  const make = Document.prototype.createElement; Document.prototype.createElement = function (t, o) { const el = make.call(this, t, o); if (String(t).toLowerCase() === "canvas") note(el); return el; };
  const OC = window.OffscreenCanvas; if (OC) window.OffscreenCanvas = class extends OC { constructor(w, h) { super(w, h); note(this); } };
  const cib = window.createImageBitmap; window.createImageBitmap = async (...x) => { const s = note; const bm = await cib(...x); return s(bm); };
  // timers and listeners still standing
  const T = window.__tm = { to: new Map(), iv: new Map(), ls: new Map() }, st = window.setTimeout, ct = window.clearTimeout, si = window.setInterval, ci = window.clearInterval, tag = () => who().slice(0, 1).map((x) => `${x[0]}:${x[2]}`)[0] || "?";
  window.setTimeout = (f, ms, ...r) => { const id = st((...z) => { T.to.delete(id); return typeof f === "function" ? f(...z) : 0; }, ms, ...r); T.to.set(id, tag()); return id; };
  window.clearTimeout = (id) => { T.to.delete(id); ct(id); };
  window.setInterval = (f, ms, ...r) => { const id = si(f, ms, ...r); T.iv.set(id, tag()); return id; }; window.clearInterval = (id) => { T.iv.delete(id); ci(id); };
  for (const [nm, o] of [["window", window], ["document", document], ["visual", window.visualViewport]]) if (o) { const add = o.addEventListener.bind(o), rem = o.removeEventListener.bind(o);
    o.addEventListener = (t, f, x) => { const k = `${nm} ${t}`; let s = T.ls.get(k); if (!s) T.ls.set(k, s = new Set()); s.add(f); return add(t, f, x); }; o.removeEventListener = (t, f, x) => { T.ls.get(`${nm} ${t}`)?.delete(f); return rem(t, f, x); }; }
  // the game's loop: driven by hand while a battle runs
  const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window); let q = new Map(), id = 1e6, hold = false; const live = new Map();
  window.requestAnimationFrame = (f) => { const me = ++id; if (hold) q.set(me, f); else { q.set(me, f); live.set(me, raf((t) => { live.delete(me); if (q.has(me) && !hold) { q.delete(me); f(performance.now()); } })); } return me; };
  window.cancelAnimationFrame = (me) => { q.delete(me); if (live.has(me)) { caf(live.get(me)); live.delete(me); } };
  window.__drive = (n, ms, each) => { hold = true; let t = window.__t = Math.max(window.__t || 0, performance.now()); for (let i = 0; i < n; i++) { each?.(i); t += ms; const now = q; q = new Map(); for (const f of now.values()) f(t); } window.__t = t; };
  window.__free = () => { hold = false; const now = q; q = new Map(); for (const f of now.values()) window.requestAnimationFrame(f); };
});
p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.goto(`http://127.0.0.1:${port}/privacy.html`);
await p.evaluate(async (lights) => { const { LEVELS } = await import("/src/data/campaign.js"); localStorage.setItem("crownguard.campaign.v1", JSON.stringify({ order: 2, cleared: Object.fromEntries(LEVELS.map((l) => [l.id, true])), treasury: 5000 })); localStorage.setItem("crownguard.prefs.v1", JSON.stringify({ spellLight: lights, weatherFx: lights, lightV: 1 })); }, lights === "1");
const cdp = await ctx.newCDPSession(p); await cdp.send("Performance.enable");
await p.goto(`http://127.0.0.1:${port}/`); await p.waitForFunction(() => window.__cg, null, { timeout: 90000 }); await p.touchscreen.tap(422, 8); await p.waitForTimeout(3000);
const out = []; const t0 = Date.now();
const census = async (what) => {
  await p.waitForTimeout(300); for (let i = 0; i < 3; i++) await cdp.send("HeapProfiler.collectGarbage"); await p.waitForTimeout(50);
  const r = await p.evaluate(() => { const by = {}, at = {}; let n = 0, mb = 0; window.__mk.list = window.__mk.list.filter((e) => { if (e[0].deref()) return true; const m = e[3].w * e[3].h * 4 / 1048576; if (m > 0.0001) { (window.__lost[e[2]] ||= [0, 0])[0]++; window.__lost[e[2]][1] += m; } return false; });
    for (const [w, k, s] of window.__mk.list) { const cv = w.deref(); if (!cv) continue; const m = cv.width * cv.height * 4 / 1048576; n++; mb += m; (by[k] ||= [0, 0])[0]++; by[k][1] += m; (at[s] ||= [0, 0])[0]++; at[s][1] += m; }
    const T = window.__tm, cnt = (m) => { const o = {}; for (const v of m.values()) o[v] = (o[v] || 0) + 1; return o; }, ls = {}; for (const [k, s] of T.ls) if (s.size) ls[k] = s.size;
    return { n, mb, by, at, audio: window.__cg.TIDY.made - window.__cg.TIDY.unplugged, swept: window.__cg.TIDY.swept, astate: window.__cg.sfx.state, dom: document.getElementsByTagName("*").length, to: cnt(T.to), iv: cnt(T.iv), ls, rel: { ...window.__cg.RELEASED }, lost: JSON.parse(JSON.stringify(window.__lost)), ghosts: { ...window.__ghosts } }; });
  const m = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value])); const h = await cdp.send("Runtime.getHeapUsage");
  Object.assign(r, { what, nodes: m.Nodes, listeners: m.JSEventListeners, heap: h.usedSize / 1048576, backing: (h.backingStorageSize || 0) / 1048576 });
  out.push(r); const prev = [...out].reverse().find((o, i) => i && o.what.split(" ")[0] === what.split(" ")[0]);
  const top = Object.entries(r.by).sort((x, y) => y[1][1] - x[1][1]).slice(0, 12).map(([k, v]) => `${k.replace("render/", "").replace(".js", "")} ${v[1].toFixed(1)}`).join(" ");
  console.log(`${((Date.now() - t0) / 1000).toFixed(0).padStart(4)}s ${what.padEnd(18)} ${String(r.n).padStart(5)} cv ${r.mb.toFixed(1).padStart(6)}MB${prev ? (r.mb - prev.mb >= 0 ? " +" : " ") + (r.mb - prev.mb).toFixed(1) : ""} | heap ${r.heap.toFixed(0)} back ${r.backing.toFixed(0)} | audio ${r.audio}/${r.swept} dom ${r.dom} nodes ${r.nodes} lis ${r.listeners} to ${Object.values(r.to).reduce((a, x) => a + x, 0)} iv ${Object.values(r.iv).reduce((a, x) => a + x, 0)} | ${top}`);
  if (A.json) fs.writeFileSync(A.json, JSON.stringify(out)); };
await census("title 0"); let i = 0;
for (const lv of list.split(",")) { i++;
  await p.evaluate((id) => { if (!id.startsWith('free:')) return window.__cg.startLevel(window.__cg.levelById(id)); const [, realm, army, sun] = id.split(':'); window.__cg.startSandboxRun({ realm, army, sun, startWave: 1, gold: 5000 }); }, lv); await p.waitForFunction(() => window.__cg.screen === "game", null, { timeout: 30000 }); await p.waitForTimeout(700);
  await census(`open ${i} ${lv}`);
  await p.evaluate((set) => { const cg = window.__cg, g = cg.G.current; Object.assign(g.castle, { archers: 4, ballista: 4, guards: 4, masons: 4, wizards: 4, militia: 4 });
    const kinds = ["riverwatch", "archer", "knight", "wizard", "catapult", "spiker", "support", "gunpowder", "goldworks", "trapsmith", "sunforge", "band", "falconry", "assassin"], FORMS = [[1], [2], [3], [3, "a"], [3, "a", "a"], [3, "a", "b"], [3, "b"], [3, "b", "a"], [3, "b", "b"]];
    let seed = 7 + set * 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [i, k] of kinds.entries()) for (let n = 0; n < 1500; n++) { const x = 60 + rnd() * 640, y = 60 + rnd() * 470, was = g.towers.length; if (!cg.buildableAt(g, x, y, k)) continue; g.gold = 1e6; cg.placeTower(g, k, x, y);
      if (g.towers.length > was) { const [l, br, r] = FORMS[(i + set) % 9], t = g.towers[was]; t.level = l; t.branch = br || null; t.rank4 = r || null; break; } }
    g.wave = 13; }, i * 3);
  for (let k = 0; k < +frames; k += 100) { await p.evaluate(() => window.__drive(100, 33.4, (i) => { const g = window.__cg.G.current; if (i % 5) return; g.lives = 9999; g.gold = 1e5; g.speed = 3; if (g.phase === "build") window.__cg.startWave(g); })); await p.waitForTimeout(30); }
  const f = await p.evaluate(() => { const g = window.__cg.G.current; window.__free(); return `${g.enemies.length}f w${g.wave}`; });
  await census(`battle ${i} ${lv} ${f}`);
  await p.evaluate(() => window.__cg.openMap()); await p.waitForTimeout(2500); await census(`map ${i}`);
  await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^\W*Menu$/i.test(x.textContent.trim())); b?.click(); }); await p.waitForTimeout(1500); await census(`title ${i} ${await p.evaluate(() => window.__cg.screen)}`);
}
const L = out.at(-1), F = out[0]; console.log("listeners by target, first -> last", JSON.stringify(F.ls), JSON.stringify(L.ls)); console.log("timers last", JSON.stringify(L.to), JSON.stringify(L.iv)); const lost = Object.entries(L.lost).sort((x, y) => y[1][1] - x[1][1]); console.log(`collected without release: ${lost.reduce((a, x) => a + x[1][1], 0).toFixed(1)}MB`); for (const [k, v] of lost.slice(0, 25)) console.log(`   ${v[1].toFixed(1)}MB x${v[0]} ${k}`);
console.log("released pictures used again:", Object.keys(L.ghosts).length, JSON.stringify(L.ghosts).slice(0, 1500));
console.log("errs", errs.length, errs.slice(0, 8)); await b.close();
