// PLAY TEST: a robot plays the real game by its real buttons, in headless Chromium, and says what went wrong.
//
//   node scripts/play-test.mjs                          the dev server on 5173, a phone on its side (844x390, touch); 2-3 minutes, twice that on a busy machine
//   CG_DEV=http://127.0.0.1:5208 node scripts/play-test.mjs [only=campaign,menus,free,boss,storm,fog,blizzard,moon] [view=1180x820] [shots=<dir>] [jobs=3]
//   ... view=874x402 notch=62                           an iPhone with its camera on the left (-62: on the right): what the bare strips push about
//
// It works on a built copy too (`npx vite preview`): nothing of the game's own is called, the battle's state is only read, out of
// React's tree. Where a battle must be hurried or lost it cheats openly (`poke`): foes' health cut to a sliver or past killing, one heart left, waves skipped.
// A FAULT (exit 1) is: a console error or warning, an unhandled rejection, a failed file; a button missing, covered or dead; words off
// the screen, cut, or over other words; a battle that comes back different from a retry, a restart, Continue or a reload; a clock that
// runs while hidden or stands while played. Long freezes are printed, not failed: they depend on the machine.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { selectRealm } from "../src/data/maps.js";
import "../src/engine/update.js";
import { LEVELS, levelById } from "../src/data/campaign.js";
import { footsClash } from "../src/engine/footing.js";
import { spotsOf, survey, watched, road } from "./player/board.mjs";

const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split(/=(.*)/s).slice(0, 2)));
const BASE = (process.env.CG_DEV || "http://127.0.0.1:5173").replace(/\/$/, "");
const [VW, VH] = (arg.view || "844x390").split("x").map(Number), NOTCH = +(arg.notch || 0);
const chromium = await (async () => {
  try { return (await import("playwright")).chromium; } catch { /* not a project dependency */ }
  for (const root of ["/opt/node22/lib/node_modules/", "/usr/lib/node_modules/", "/usr/local/lib/node_modules/"])
    try { return createRequire(root)("playwright").chromium; } catch { /* try the next */ }
  throw new Error("playwright not found");
})();

// ---- in the page, before the game: a clock that can be hurried, and the way to the battle's state ----
const INIT = (seed) => {
  if (!sessionStorage.getItem("seeded")) { sessionStorage.setItem("seeded", "1"); for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v); }
  // __turbo(n): n frames of 66 ms for each of the screen's own
  const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window), due = new Map(); let off = 0, turbo = 0, id = 1, on = false;
  performance.now = () => now() + off;
  const tick = () => { on = false; for (let i = Math.max(1, turbo); i && due.size; i--) { if (turbo) off += 66; const run = [...due.values()]; due.clear();
      for (const f of run) try { f(performance.now()); } catch (e) { reportError(e); } } if (due.size && !on) { on = true; raf(tick); } };
  window.requestAnimationFrame = (f) => { due.set(++id, f); if (!on) { on = true; raf(tick); } return id; };
  window.cancelAnimationFrame = (n) => due.delete(n);
  window.__turbo = (n) => { turbo = n; };
  addEventListener("unhandledrejection", (e) => console.error("UNHANDLED REJECTION " + (e.reason?.stack || e.reason)));
  window.__long = []; try { new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (e.duration > 1500) window.__long.push(`${window.__step || "opening"}: ${(e.duration / 1000).toFixed(1)} s`); }).observe({ entryTypes: ["longtask"] }); } catch { /* none */ }
  // the component's two refs: the battle (towers, cam) and where the board lies (vw, w)
  let G = null, B = null;
  const find = () => { const root = document.getElementById("root"), c = root[Object.keys(root).find((k) => k.startsWith("__reactContainer$"))], st = [c?.stateNode?.current || c]; G = B = null;
    while (st.length && !(G && B)) { const f = st.pop(); if (!f) continue;
    if (typeof f.type === "function") for (let h = f.memoizedState; h && typeof h === "object" && "next" in h; h = h.next) { const r = h.memoizedState?.current;
      if (r?.towers && r.cam) G = h.memoizedState; else if (r?.vw && r.w && "x" in r) B = h.memoizedState; } st.push(f.sibling, f.child); } };
  window.__G = () => { if (!G?.current) find(); return G?.current; };
  window.__at = (x, y) => { if (!B) find();
    const b = B.current, g = window.__G(), z = g.cam.zoom * b.w / 840, cell = [...document.querySelectorAll(".cg-hud canvas")].map((c) => c.parentElement).find((e) => getComputedStyle(e).position === "absolute")?.getBoundingClientRect() || { left: 0, top: 0 };
    return [cell.left + b.x + (x - g.cam.x) * z, cell.top + b.y + Math.round((b.vh - b.h) / 2) + (y - g.cam.y) * z]; };
  window.__s = () => { const g = window.__G();
    return g && !g.left ? { t: g.time, gold: Math.floor(g.gold), lives: g.lives, wave: g.wave, phase: g.phase, paused: !!g.paused, foes: g.enemies.length, halls: g.towers.map((t) => ({ id: t.id, k: t.kind, L: t.level, x: Math.round(t.x), y: Math.round(t.y) })), sel: g.selectedId, build: g.buildMode, rally: g.rallyFor ?? null, speed: g.speed, zoom: g.cam.zoom, cx: g.cam.x, heroes: g.bands.filter((b) => b.kind === "hero").map((b) => b.hero), wx: g.weather ? g.weather.k || 0 : null } : null; };
};
// ---- what should not be on a screen: words off it, cut by their box, out of their button, over other words ----
const LOOK = () => {
  const out = new Set(), W = innerWidth, H = innerHeight, seen = [], all = document.createElement("style"); all.textContent = "*{pointer-events:auto !important}";
  document.head.append(all);   // (elementsFromPoint skips what lets taps through)
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const s = n.nodeValue.trim(), el = n.parentElement; if (!s || /^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(el.tagName)) continue;
    let hid = false, c = null; for (let p = el; p && p !== document.body; p = p.parentElement) { const q = getComputedStyle(p);
      if (+q.opacity < 0.05 || q.visibility === "hidden" || q.display === "none") { hid = true; break; }
      if (q.overflowX + q.overflowY !== "visiblevisible") { const r = p.getBoundingClientRect(), sc = /auto|scroll/.test(q.overflowX + q.overflowY);
        c = c ? { left: Math.max(c.left, r.left), top: Math.max(c.top, r.top), right: Math.min(c.right, r.right), bottom: Math.min(c.bottom, r.bottom), sc: c.sc || sc } : { left: r.left, top: r.top, right: r.right, bottom: r.bottom, sc }; } }
    if (hid) continue;
    const g = document.createRange(), dots = getComputedStyle(el).textOverflow === "ellipsis"; g.selectNodeContents(n);   // (a name ending in ... is meant to)
    for (const r of g.getClientRects()) {
      const x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.width < 2 || r.height < 2 || x < 0 || y < 0 || x > W || y > H || (c?.sc && (y < c.top || y > c.bottom || x < c.left || x > c.right))) continue;
      const st = document.elementsFromPoint(x, y), i = st.indexOf(el); if (i < 0) continue;
      if (st.slice(0, i).some((e) => { if (el.contains(e) || e.contains(el)) return false; const q = getComputedStyle(e), a = q.backgroundColor.match(/[\d.]+/g).map(Number);
        return e.tagName === "CANVAS" || (a[3] ?? 1) > 0.6 || q.backgroundImage !== "none"; })) continue;   // something solid lies over it
      const past = (b, dx, dy) => r.left < b.left - dx || r.right > b.right + dx || (!c?.sc && (r.top < b.top - dy || r.bottom > b.bottom + dy)), btn = el.closest("button");
      const why = past({ left: 0, top: 0, right: W, bottom: H }, 1, 1) ? "off the screen" : c && !c.sc && past(c, 2, 3) ? "cut by its box" : btn && past(btn.getBoundingClientRect(), 1, 1) ? "out of its button" : null;
      if (why && !dots) out.add(`${why}: "${s.slice(0, 50)}"`);
      seen.push([r, s, el]);
    }
  }
  for (let i = 0; i < seen.length; i++) for (let j = i + 1; j < seen.length; j++) { const [a, s, e] = seen[i], [b, u, f] = seen[j]; if (e === f) continue;
  if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.height, b.height) * 0.45) out.add(`words over words: "${s.slice(0, 30)}" and "${u.slice(0, 30)}"`); }
  const rib = document.querySelector(".cg-ribbon")?.getBoundingClientRect();   // (the parchment hint and the gold, the lives, the chapter in the corner)
  if (rib) for (const e of document.querySelectorAll(".cg-chip")) { const r = e.getBoundingClientRect(); if (r.right > rib.left && r.left < rib.right && r.bottom > rib.top && r.top < rib.bottom) out.add(`the hint lies over "${e.innerText.replace(/\s+/g, " ")}"`); }
  all.remove(); return [...out];
};

// ---- the saves the parts begin from ----
const upTo = (id, treasury = 7000) => { const i = LEVELS.findIndex((l) => l.id === id), won = LEVELS.slice(0, i); return {
  "crownguard.campaign.v1": JSON.stringify({ order: 2, cleared: Object.fromEntries(won.map((l) => [l.id, true])), castle: {}, castles: {}, heroes: {}, treasury }),
  "crownguard.profile.v1": JSON.stringify({ xp: 100 * i, starScale: 5, starsSpent: 0, stars: Object.fromEntries(won.map((l) => [l.id, 4])), stats: { levelsCleared: i, wavesCleared: 20 * i, kills: 300 * i }, towerXp: {} }) }; };
// where a person would build: clear ground by the road that watches the most of it, none on another's feet, none under the HUD
const spots = (realm, plan) => { selectRealm(realm); survey(); const N = road().length, have = [];
  for (const kind of plan) { let best = null, most = 0;
  for (const p of spotsOf(kind)) { if (p.x < 170 || p.y < 60 || p.y > 430 || have.some((h) => footsClash(h.kind, h.x, h.y, kind, p.x, p.y))) continue;
    const w = watched(kind, p, 100).filter((i) => i > N * 0.15 && i < N * 0.85).length; if (w > most) { most = w; best = { kind, x: p.x, y: p.y }; } } if (best) have.push(best); }
  return have; };
const HALL = { archer: "Archer Tower", wizard: "Wizard Spire" };

const browser = await chromium.launch(), faults = [], T0 = Date.now(); if (arg.shots) mkdirSync(arg.shots, { recursive: true });
async function robot(part, seed = {}) {
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, hasTouch: true, deviceScaleFactor: 2, permissions: ["clipboard-read", "clipboard-write"] }); await ctx.addInitScript(INIT, seed);
  if (NOTCH) await ctx.addInitScript((a) => Object.defineProperty(window, "orientation", { configurable: true, get: () => (innerWidth > innerHeight ? a : 0) }), NOTCH > 0 ? 90 : -90);
  const p = await ctx.newPage(), R = { p }; let step = "launch", shots = 0, cdp;
  // an iPhone's bare strips: iOS pads both long edges alike, whichever side the camera is on
  if (NOTCH) { cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { left: Math.abs(NOTCH), right: Math.abs(NOTCH), bottom: 21 } }); }
  const fault = R.fault = (s) => { const t = `${part} / ${step}: ${s}`; if (!faults.includes(t)) { faults.push(t); console.log("FAULT", t); } };
  p.on("pageerror", (e) => fault("page error " + (e.stack || e.message).slice(0, 400)));
  p.on("console", (m) => { if (/^(error|warning)$/.test(m.type()) && !/favicon|willReadFrequently|GPU stall|AudioContext was not allowed|using link preload but not used|\[vite\]/.test(m.text())) fault(`console ${m.type()} ${m.text().slice(0, 400)}`); });
  p.on("requestfailed", (r) => { if (!/ERR_ABORTED/.test(r.failure()?.errorText)) fault("not loaded " + r.url()); });
  p.on("response", (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) fault(`${r.status()} ${r.url()}`); });
  R.nap = (ms) => p.waitForTimeout(ms);
  R.at = (s) => { step = s; return p.evaluate((s) => { window.__step = s; }, `${part} / ${s}`); };
  R.s = () => p.evaluate(() => window.__s());
  R.until = async (f, ms = 15000, a, every = 80) => { for (const t = Date.now(); Date.now() - t < ms;) { const v = await p.evaluate(f, a).catch(() => null); if (v) return v; await R.nap(every); } return null; };
  R.ready = () => p.waitForFunction(() => document.querySelector("#root button"), null, { timeout: 60000 });
  R.has = async (re) => re.test(await p.evaluate(() => document.body.innerText));
  const pick = (q) => (typeof q === "string" ? p.locator(q) : q instanceof RegExp ? p.getByRole("button", { name: q }) : q);
  R.see = async (q) => { for (const e of await pick(q).all()) if (await e.isVisible() && !(await e.evaluate((x) => !!x.closest("[aria-hidden=true]")))) return e; return null; };
  R.touch = async (x, y) => { await p.touchscreen.tap(x, y); await R.nap(120); };
  // a finger on a button: it must be there, awake, and nothing may lie over its middle
  R.tap = async (q, wait = 8000) => { let e; for (const t = Date.now(); !(e = await R.see(q)) && Date.now() - t < wait;) await R.nap(100); if (!e) return fault(`no button ${q}`), false;
    await e.scrollIntoViewIfNeeded().catch(() => {}); const r = await e.boundingBox(); if (!r) return fault(`button ${q} went away`), false; const x = r.x + r.width / 2, y = r.y + r.height / 2;
    const over = await e.evaluate((el, [x, y]) => { const t = document.elementFromPoint(x, y);
        return t && (el.contains(t) || t.contains(el)) ? null : t ? t.outerHTML.slice(0, 80) : "nothing: it is off the screen"; }, [x, y]); if (over) return fault(`button ${q} lies under ${over}`), false;
    if (await e.evaluate((x) => x.disabled)) return fault(`button ${q} is dead`), false; await R.touch(x, y); return [x, y]; };
  // a button that asks twice: the first tap changes only its words, the second acts (`did`; tried again, since on a slow machine the asking runs out)
  R.twice = async (q, what, did) => { let was, now;
    for (let i = 0; i < 3; i++) { const e = await R.see(q); if (!e) break; was = await e.innerText(); const at = await R.tap(q); if (!at) return; now = await e.innerText().catch(() => was);
      if (await did()) return fault(`${what}: one tap was enough`); await R.touch(...at);
      for (let k = 0; k < 12; k++) { if (await did()) return now === was && fault(`${what}: nothing asked for the second tap (${was})`); await R.nap(100); } }
    fault(`${what}: two taps did nothing (${was} / ${now})`); };
  R.fingers = async (type, ...pts) => { cdp ||= await ctx.newCDPSession(p); await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([id, x, y]) => ({ id, x, y })) }); await R.nap(16); };
  R.slide = async (a, b, up = true) => { await R.fingers("touchStart", [1, ...a]);
    for (let i = 1; i <= 8; i++) await R.fingers("touchMove", [1, a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8]); if (up) await R.fingers("touchEnd"); await R.nap(80); };
  R.pinch = async ([x, y], from, to) => { await R.fingers("touchStart", [1, x - from, y], [2, x + from, y]);
    for (let i = 1; i <= 10; i++) { const d = from + (to - from) * i / 10; await R.fingers("touchMove", [1, x - d, y], [2, x + d, y]); } await R.fingers("touchEnd"); await R.nap(200); };
  R.look = async (name) => { await p.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime < 3000).map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 4000))]).then(() => {}));   // (a card still popping in is not yet where it will stand)
    for (const s of await p.evaluate(LOOK)) fault(`${name}: ${s}`); if (arg.shots) await p.screenshot({ path: `${arg.shots}/${part}-${String(++shots).padStart(2, "0")}-${name.replace(/\W+/g, "-")}.png` }); };
  // upright and back: the card that asks for the turn, then the same screen
  R.turn = async (name) => { await p.setViewportSize({ width: VH, height: VW }); await R.nap(400);
    if (VH < VW && !(await R.has(/TURN YOUR DEVICE/i))) fault(`${name}: upright, nothing asks to turn the device`); await p.setViewportSize({ width: VW, height: VH }); await R.nap(500);
    await R.look(name + " turned and back"); };
  R.hide = (h) => p.evaluate((h) => { if (h) for (const [k, v] of [["hidden", true], ["visibilityState", "hidden"]]) Object.defineProperty(document, k, { configurable: true, get: () => v }); else {
      delete document.hidden; delete document.visibilityState; } document.dispatchEvent(new Event("visibilitychange")); }, h);
  R.reloads = (what, act) => Promise.all([p.waitForNavigation({ timeout: 40000, waitUntil: "commit" }).catch(() => fault(what + " did not load the game again")), act()]).then(R.ready).then(() => R.nap(1200));
  // in a battle
  R.battle = async () => { if (!(await R.until(() => window.__s() && document.querySelector('button[aria-label="Pause and open the menu"]'), 60000))) fault("no battle came"); await R.nap(1000); };
  R.where = (x, y) => p.evaluate(([x, y]) => window.__at(x, y), [x, y]);
  R.horn = async () => { await R.tap('button[aria-label^="Sound the horn"]'); if (!(await R.until(() => window.__s().phase === "combat", 4000))) fault("the horn did not start the wave"); };
  R.pause = async () => { await R.tap('button[aria-label="Pause and open the menu"]'); if (!(await R.until(() => window.__s().paused, 3000))) fault("the pause button did not pause"); await R.nap(200); };
  R.resume = async () => { await R.tap(/^\s*Resume\s*$/i); const t = (await R.s()).t; if (!(await R.until((t) => !window.__s().paused && window.__s().t > t, 4000, t))) fault("Resume left the clock standing"); };
  R.raise = async ({ kind, x, y }, drag) => { const n = (await R.s()).halls.length, b = await (await R.see(p.locator(".cg-hud button", { has: p.locator(`text="${HALL[kind]}"`) })))?.boundingBox();
    if (!b) return fault(`no ${kind} in the tray`); const from = [b.x + b.width / 2, b.y + b.height / 2], to = await R.where(x, y);
    if (drag) await R.slide(from, to); else { await R.touch(...from); await R.until((k) => window.__s().build === k, 1500, kind); await R.touch(...to); }
    const h = await R.until((n) => window.__s().halls[n], 2000, n); if (!h) fault(`a ${kind} ${drag ? "dragged" : "tapped"} to ${x},${y} was not built`); return h; };
  R.fold = async () => { if ((await R.s()).sel == null) return; await R.touch(VW * 0.42, 24); if ((await R.s()).sel != null) fault("a tap on the field left the hall's menu open"); };
  R.brief = () => p.evaluate(() => { const s = window.__s(); return JSON.stringify([s.gold, s.lives, s.wave, s.phase, s.halls.map((h) => h.k + h.L + "@" + h.x + "," + h.y)]); });
  R.same = async (was, what) => { const is = await R.brief(); if (is !== was) fault(`${what}: ${was} came back as ${is}`); };
  // hurried on until `done`, by the battle's own horn, at 4x; foes at a sliver of health and a gate that holds, or past killing to `lose`; `skip`: on to the horn of a later wave
  R.hurry = async (done, { lose = false, ms = 150000, turbo = 8, skip = 0 } = {}) => { for (let i = 0; i < 4 && (await R.s()).speed !== 4; i++) await R.tap('button[aria-label^="Game speed"]');
    await p.evaluate((n) => window.__turbo(n), turbo);
    const v = await R.until(([lose, done, skip]) => { const g = window.__G(), s = window.__s(); if (!s) return null; const ok = new Function("s", "return " + done)(s); if (ok) return ok;
      if (lose) { for (const e of g.enemies) e.hp = 1e6; g.lives = Math.min(g.lives, 1); } else { for (const e of g.enemies) { e.hp = Math.min(e.hp, 3); e.guard = 0; }
        if (/build|combat/.test(s.phase)) g.lives = 900; } if (s.phase === "build") { if (g.wave < skip) g.wave = skip; document.querySelector('button[aria-label^="Sound the horn"]')?.click(); }
      return null; }, ms, [lose, done, skip], 120); await p.evaluate(() => { window.__turbo(0); const g = window.__G(); if (g.lives > 100) g.lives = 20; });
    if (!v) fault(`never came to: ${done} (${await R.brief().catch(() => "")})`); await R.nap(600); return v; };
  // every switch on the Settings page shown, turned and turned back
  R.flips = async () => { const panel = p.locator('[role="tabpanel"] button');
    for (const x of (await panel.allInnerTexts()).filter((x) => /: (on|off)$/i.test(x) && !/offline/i.test(x)).reverse()) { const b = panel.filter({ hasText: x.replace(/: .*/, "") }).first();
      for (const back of ["", " back"]) { const a = await b.innerText(); await R.tap(b); await R.nap(60); if ((await b.innerText()) === a) fault(`the switch ${a} does not turn${back}`); } } };
  R.save = () => p.evaluate(() => { const c = JSON.parse(localStorage["crownguard.campaign.v1"] || "{}"), q = JSON.parse(localStorage["crownguard.profile.v1"] || "{}");
    return { gold: c.treasury || 0, held: Object.keys(c.cleared || {}).length, spent: q.starsSpent || 0 }; });
  R.end = async () => { for (const l of await p.evaluate(() => window.__long).catch(() => [])) console.log("  froze", l); await ctx.close(); };
  await p.goto(BASE + "/", { waitUntil: "domcontentloaded" }); await R.ready(); await R.nap(1200); return R;
}

async function weather(name, id, up, skip) {
  const R = await robot(name, upTo(id)), { p } = R, L = levelById(id); await R.tap(/^CONTINUE CAMPAIGN/); await R.at("card"); await R.until(() => !/unrolling/i.test(document.body.innerText), 40000);
  await R.look("level card"); await R.tap(/^March on/i); await R.at("battle"); await R.battle(); for (const q of spots(L.realm, ["archer", "wizard"])) await R.raise(q, false); await R.horn();
  await R.hurry("s.wx > " + up, { turbo: 12, skip }); await p.evaluate(() => { window.__G().lives = 900; }); await R.look("effects off");
  for (const on of ["on", "off"]) { await R.pause(); await R.tap(/^Settings$/i); await R.nap(200); await R.tap(p.locator('[role="tab"]', { hasText: "Display" }));
    for (const n of ["Lighting effects", "Weather effects"]) await R.tap(p.locator('[role="tabpanel"] button', { hasText: n }));
    if ((await p.locator('[role="tabpanel"] button', { hasText: /effects: on/i }).count()) !== (on === "on" ? 2 : 0)) R.fault("the effects switches did not turn " + on); await R.tap(/^Done$/i);
    await R.resume(); await R.nap(900); await R.look("effects " + on); } await R.end();
}
const PARTS = {
  // a new save: the first level, a loss, every way of leaving and coming back, a win, the War Room off the card, the march to the second
  async campaign() {
    const R = await robot("campaign", { "crownguard.lessons.v1": '{"off":true}' }), { p } = R, [a, b, c] = spots("greenwood", ["archer", "archer", "archer"]);   // (the lessons have a test of their own: lessons-test.mjs)
    await R.look("title"); await R.tap(/NEW CAMPAIGN/); await R.at("the map"); await R.until(() => !/unrolling/i.test(document.body.innerText), 40000); await R.nap(1500); await R.look("map"); await R.turn("map");
    await R.tap(/^March on/i); await R.at("the first battle"); await R.battle(); await p.evaluate(() => { window.__G().gold += 600; }); const h = await R.raise(a, true); await R.raise(b, false); await R.look("two halls");
    if (h) { await R.touch(...await R.where(h.x, h.y - 4)); await R.nap(300); await R.look("tower menu"); await R.tap('button[aria-label^="Targets"]'); await R.nap(250); await R.look("targets");
    await R.tap(p.locator('[role="option"]').nth(1));
      await R.twice(`button[data-arm^="up:${h.id}:"]:not([data-arm$=":sell"])`, "the upgrade", async () => (await R.s()).halls[0].L === 2); await R.tap('button[aria-label^="About this tower"]');
      await R.nap(250); await R.look("upgrade tree"); await R.tap(/Field Guide/i); await R.nap(300); await R.look("the guide on this hall"); await R.tap('button[aria-label="Close field guide"]');
      await R.fold(); }
    await R.tap('button[aria-label^="Show wave info"]'); await R.nap(300); await R.look("wave info"); await R.tap('button[aria-label="Hide wave info"]');
    await R.horn(); await R.hurry("s.wave === 1 && s.phase === 'build'"); await R.at("a wave lost and retried"); const w2 = await R.brief(); await R.horn();
    await R.hurry("s.phase === 'lost'", { lose: true }); await R.look("defeat card"); await R.twice('[data-arm="retry-wave"]', "Retry Wave", async () => (await R.s()).phase === "build");
    const bare = (s) => s.replace(/^\[\d+,/, "["); if (bare(await R.brief()) !== bare(w2)) R.fault(`the wave retried: ${w2} came back as ${await R.brief()}`);   // (the purse aside: the horn pays for the seconds skipped)
    await R.at("a wave restarted"); await R.horn(); await R.nap(800); await R.pause(); await R.look("pause menu"); await R.tap(/Field Guide/i); await R.nap(300);
    await R.look("the guide off the pause menu"); await R.tap('button[aria-label="Close field guide"]'); await R.tap(/^Settings$/i);
    for (const n of ["Sound", "Display"]) { await R.tap(p.locator('[role="tab"]', { hasText: n })); await R.nap(200); await R.flips(); } await R.tap(/^Done$/i); await R.nap(200);
    await R.twice('[data-arm="restart-wave"]', "Restart Wave", async () => (await R.s()).phase === "build");
    if (bare(await R.brief()) !== bare(w2)) R.fault(`the wave restarted: ${w2} came back as ${await R.brief()}`);
    await R.at("left and continued"); await p.evaluate(() => { window.__G().gold += 200; }); await R.raise(c, false); const kept = await R.brief(); await R.pause(); await R.tap(/^Main Menu$/i);
      await R.nap(700); await R.look("title with a kept battle"); if (!(await R.has(/wave 2 next/i))) R.fault("the title does not say which wave comes next"); await R.tap(/CONTINUE CAMPAIGN/);
      await R.battle(); await R.same(kept, "left for the title and continued");
    await R.at("closed in mid-wave"); await R.horn(); await R.nap(1500); await R.reloads("the reload", () => p.reload()); await R.tap(/CONTINUE CAMPAIGN/); await R.battle(); await R.same(kept, "closed in mid-wave and continued");
    await R.at("put away and turned"); await R.horn(); await R.hide(true); await R.nap(200); const t = (await R.s()).t; await R.nap(700);
    if ((await R.s()).t !== t) R.fault("the clock runs while the game is hidden"); await R.hide(false); await R.nap(300); if (!(await R.has(/PAUSED/))) R.fault("no pause menu on coming back");
    await R.resume(); await R.turn("battle"); if (await R.see(/^\s*Resume\s*$/i)) await R.resume();
    await R.at("two fingers"); { const m = await R.where(420, 280); await R.pinch(m, 30, 110); const z = (await R.s()); if (!(z.zoom > 1.3)) R.fault(`a pinch did not zoom (${z.zoom})`); await R.slide(m, [m[0] - 90, m[1]]); if ((await R.s()).cx === z.cx) R.fault("a drag did not move the zoomed board"); await R.look("zoomed in"); await R.pinch(m, 130, 20); await R.pinch(m, 130, 20); if ((await R.s()).zoom > 1.01) R.fault("a pinch did not bring the whole board back"); }
    await R.at("a win"); await R.hurry("s.phase === 'won'", { skip: 8 }); await R.nap(1500); await R.look("victory card"); const g0 = (await R.save()).gold; await R.tap(/^War Room$/i);
    await R.nap(500); await R.look("War Room off the card"); await R.twice('button[data-arm^="work:"]:not([disabled])', "a castle work", async () => (await R.save()).gold < g0); await R.tap(/Back/);
    await R.nap(300);
    await R.at("the march on"); await R.tap(/^March On/); await R.nap(6000); await R.look("map after the first win"); await R.tap(/^March on Thornbrook/i, 15000); await R.battle();
    await R.look("second level"); await R.horn(); await R.pause(); await R.twice('[data-arm="restart-level"]', "Restart Level", async () => (await R.s()).phase === "build"); await R.nap(500);
    const s = await R.s(); if (s.wave || s.phase !== "build" || s.halls.length || s.lives !== 20) R.fault("Restart Level left " + JSON.stringify(s)); await R.end();
  },
  // every window off the title, on a rich save: what is bought is paid for and comes back whole; files, code, start over, erase
  async menus() {
    const R = await robot("menus", upTo("ir1", 90000)), { p } = R; await R.look("title"); await R.turn("title");
    await R.pinch([VW * 0.8, VH / 2], 30, 90); if (await p.evaluate(() => visualViewport.scale > 1.01)) { R.fault("two fingers zoom the whole page"); await R.pinch([VW * 0.5, VH / 2], 150, 15); }
    await R.at("War Room"); await R.tap(/^WAR ROOM/); await R.nap(500); await R.look("castle");
    const s0 = await R.save(), tab = async (n) => { await R.tap(p.locator("button[aria-pressed]", { hasText: n }).first()); await R.nap(400); await R.look(n); };
    for (let i = 0; i < 3; i++) { const { gold } = await R.save();
      await R.twice(p.locator('button[data-arm^="work:"]:not([disabled])').nth(i), "castle work " + i, async () => (await R.save()).gold < gold); } await R.look("castle bought");
    await R.twice('button[data-arm^="refund:castle"]', "the refund in full", async () => (await R.save()).gold === s0.gold);
    await tab("TOWERS"); await R.twice('button[data-arm^="sk:"]:not([disabled])', "a skill", async () => (await R.save()).spent > 0);
    await R.twice('button[data-arm^="refund:towers"]', "the skills' refund", async () => !(await R.save()).spent); await tab("HEROES"); await R.turn("War Room"); await R.tap(/Back/);
    await R.at("Stats and Field Guide"); await R.tap(/^STATS/); await R.nap(300); await R.look("stats"); await R.tap('button[aria-label="Close"]'); await R.tap(/^FIELD GUIDE/); await R.nap(500);
    const guide = p.locator('[aria-label="Field guide"] button'); for (const n of ["FOES", "BASICS", "TOWERS"]) { await R.tap(guide.filter({ hasText: n }).first()); await R.nap(300); await R.look(n); }
    await R.tap(guide.filter({ hasText: "Trapsmith" })); await R.nap(300); await R.look("a hall in the guide"); await R.tap('button[aria-label="Close field guide"]');
    await R.at("Settings"); await R.tap(/^SETTINGS/); await R.nap(300); await R.look("sound"); const set = async (n) => { await R.tap(p.locator('[role="tab"]', { hasText: n })); await R.nap(250); await R.look(n); };
    await R.flips(); await set("Display"); await R.flips(); await set("Progress");
    await R.tap(/Copy save code/); await R.nap(300); const code = await p.locator('[aria-label="Your save code"]').inputValue();
    await R.twice(p.locator('[role="tabpanel"] button', { hasText: /start/i }), "Start the campaign over", async () => !(await R.save()).held);
    const back = p.locator('[role="tabpanel"] button', { hasText: /restore/i }); await p.locator('[aria-label="Paste a save code"]').fill("rubbish"); await R.tap(back); await R.nap(200);
    if (!(await p.getByText(/isn't a Crownguard save code/).evaluate((e) => { const r = e.getBoundingClientRect(), b = e.closest('[role="tabpanel"]').getBoundingClientRect();
      return r.top > b.top - 2 && r.bottom < b.bottom + 2; }, null, { timeout: 2000 }).catch(() => false))) R.fault("a bad save code is refused out of sight");
    await p.locator('[aria-label="Paste a save code"]').fill(code); await R.tap(back); await R.look("restore asks again"); await R.reloads("Restore", () => R.tap(back));
    if ((await R.save()).held !== s0.held) R.fault(`the save code brought back ${(await R.save()).held} of ${s0.held} levels`);
    await R.at("save files"); const files = async () => { await R.tap(/^SAVE FILES/); await R.nap(300); }; await files(); await R.look("save files");
      await R.reloads("New Game", () => R.tap(p.locator("button", { hasText: /^NEW GAME$/ }).first())); if (!(await R.see(/NEW CAMPAIGN/))) R.fault("file 2 is no new game"); await files();
      await R.reloads("Play", () => R.tap(p.locator("button", { hasText: /^PLAY$/ }).first())); if ((await R.save()).held !== s0.held) R.fault("file 1 did not come back whole");
    await files(); await R.tap('[data-arm="erase1"]'); await R.reloads("Erase", () => R.tap('[data-arm="erase1"]')); if ((await R.save()).held) R.fault("the erased file still holds levels"); await R.end();
  },
  // Free Play: every page of the setup, a preset, two more heroes; the sandbox's own controls; the castle, the master builds, another realm
  async free() {
    const R = await robot("free", upTo("ir1")), { p } = R, root = p.locator(".sbs-root"); await R.tap(/^FREE PLAY/); await R.nap(600); await R.at("setup");
    for (let i = 0; i < 6; i++) { await R.tap(root.locator('[role="tab"]').nth(i)); await R.nap(200); await R.look("page " + (i + 1)); } await R.turn("setup");
    await R.tap(root.locator("button", { hasText: "Builder's Yard" }).first()); for (const n of ["Wren", "Captain Hale"]) await R.tap(`button[aria-label="${n} alongside"]`);
    await R.tap(root.locator(".cg-btn--gold").last()); await R.at("battle"); await R.battle();
    if ((await R.s()).heroes.length !== 3) R.fault("three heroes were asked for, there are " + (await R.s()).heroes.length);
    for (const q of spots("greenwood", ["archer", "wizard", "archer"])) await R.raise(q, false); await R.fold(); await R.nap(300); await R.look("battle");
    await R.at("sandbox panel"); const open = () => R.tap('button[aria-label="Open the sandbox controls"]'); await open(); await R.nap(400); await R.look("panel");
      await R.tap('button[aria-label="Health up"]'); await R.tap(p.locator('[role="group"][aria-label="How many"] button').last());
      for (const i of [0, 3, 30]) await R.tap(p.locator('button[aria-label^="Summon "]').nth(i)); await R.nap(700); if (!(await R.s()).foes) R.fault("summoned foes did not come"); await R.look("summoned");
      await R.twice('[data-arm="sbp-clear"]', "Clear the road", async () => !(await R.s()).foes); await R.tap('button[aria-label="Close the sandbox"]');
    await R.at("castle and masters"); await R.tap('button[aria-label="Open the castle works"]'); await R.nap(400); await R.look("castle works");
    await R.twice('button[data-arm^="work:"]:not([disabled])', "a castle work", () => p.evaluate(() => /"\w+":1/.test(JSON.stringify(window.__G().castle))));
    await R.tap('button[aria-label="Close castle works"]'); await R.tap(p.locator('button[title^="Master Builds"]')); await R.nap(400); await R.look("master builds"); await R.pause();
    await R.look("pause menu"); await R.tap(/Choose Realm/i); await R.nap(700); if (!(await root.count())) R.fault("Choose Realm did not open the setup"); await R.look("setup again"); await R.end();
  },
  // each weather at its height, with Lighting and Weather effects off, then on, then off again
  storm: () => weather("storm", "ir3", 0.5), fog: () => weather("fog", "cinderholt", 0.5), blizzard: () => weather("blizzard", "glacierfoot", 0.5), moon: () => weather("moon", "bellmarsh", 0.7, 13),
  // a chapter's last level with its three heroes: their tiles and menus, the win, the Endless March, the fall
  async boss() {
    const R = await robot("boss", upTo("gw5")), { p } = R; await R.tap(/^CONTINUE CAMPAIGN/); await R.tap(/^March on/i, 40000); await R.at("three heroes"); await R.battle();
    const n = (await R.s()).heroes.length, tiles = p.locator('button[aria-label$="move and abilities"]'); if (n !== 3 || (await tiles.count()) !== 3) R.fault(`${n} heroes, ${await tiles.count()} tiles`);
    for (let i = 0; i < n; i++) { await R.tap(tiles.nth(i)); await R.nap(200); await R.look("hero " + (i + 1)); if ((await R.s()).rally !== "hero") R.fault("his button did not arm the move");
      await R.touch(...await R.where(420, 280)); if ((await R.s()).rally) R.fault("still armed after a tap on the field"); await R.tap(tiles.nth(i)); }
    for (const q of spots(levelById("gw5").realm, ["archer", "wizard", "archer", "wizard"])) await R.raise(q, false);
    await R.at("the win"); await R.horn(); await R.hurry("s.phase === 'won'", { turbo: 12, skip: 28 }); await R.nap(1500); await R.look("victory card"); await R.at("the Endless March");
    await R.tap(/Endless March/i); await R.nap(600); if (!/build|combat/.test((await R.s())?.phase)) R.fault("the Endless March did not begin"); await R.look("endless");
    await R.hurry("s.phase === 'lost'", { lose: true, turbo: 12 }); await R.look("fallen"); await R.tap(/^Main Menu$/i); await R.nap(700);
    if (await R.has(/wave \d+ next/i)) R.fault("a fallen Endless March is offered to resume"); await R.end();
  },
};
const want = arg.only ? arg.only.split(",") : Object.keys(PARTS), run = async () => {
for (let k; (k = want.shift());) { const t = Date.now();
  try { await PARTS[k](); } catch (e) { faults.push(`${k}: ${e.message}`); console.log("FAULT", k, "stopped:", (e.stack || e.message).slice(0, 600)); }
  console.log(`${k}: ${Math.round((Date.now() - t) / 1000)} s`); } };
await Promise.all(Array.from({ length: +(arg.jobs || 3) }, run)); await browser.close();
console.log(faults.length ? `${faults.length} FAULTS` : "no faults", `in ${Math.round((Date.now() - T0) / 1000)} s (${BASE}, ${VW}x${VH})`); process.exit(faults.length ? 1 : 0);
