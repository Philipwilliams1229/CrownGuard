// LESSONS TEST: a brand-new player follows Sir Aldric's cards through the intro level, the War Room and the map, by the real
// buttons in headless Chromium, and does exactly what each card says and nothing else.
//   node scripts/lessons-test.mjs [view=844x390] [shots=.shots/lessons]      the dev server on 5173 (or CG_DEV=); ~1 min
//   ... part=open | fight | win | skip | second | later | kept   one part alone (all run side by side otherwise: from the first card; from wave 4; from wave 8 to the map; the skip; Thornbrook Ford's first waves: the Bladewheel, the heroes, the clock, the bats, the treasury once it is won; The Barrowfields won, why the mages come, and Wolfrun Ford; the same win on an older save that had the wizard already)
// FAULTS (exit 1): a lesson that never comes, comes back, or can't be done by touching what glows; a card over what it speaks of or
// off the screen; the horn open while a lesson holds it back; the level lost; a console error; a skip that does not last.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split(/=(.*)/s).slice(0, 2)));
const BASE = (process.env.CG_DEV || "http://127.0.0.1:5173").replace(/\/$/, ""), [VW, VH] = (arg.view || "844x390").split("x").map(Number), DIR = arg.shots || ".shots/lessons";
const chromium = createRequire("/opt/node22/lib/node_modules/")("playwright").chromium;
mkdirSync(DIR, { recursive: true });
if (!arg.part) {
  const codes = await Promise.all(["open", "fight", "win", "skip", "second", "later", "kept"].map((part) => new Promise((ok) => { let out = ""; const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2), `part=${part}`]);
    c.stdout.on("data", (d) => { out += d; }); c.stderr.on("data", (d) => { out += d; }); c.on("close", (n) => { console.log(`---- ${part}\n${out}`); ok(n); }); })));
  process.exit(codes.some(Boolean) ? 1 : 0);
}
// each part: the lessons it must see, and the wave it begins after (with the halls and the lessons a player has by then)
const ALL = ["goal", "archer", "knight", "horn", "upgrade", "hero", "volley", "wolves", "militia", "rally", "orcs", "last", "stars", "learn", "gift", "works", "skills", "valor", "march"];
const [FROM, TO, WAVE] = { open: ["goal", "hero", 0], fight: ["volley", "rally", 3], win: ["orcs", "march", 7], skip: ["goal", "goal", 0], second: ["goal", "goal", 0], later: ["goal", "goal", 0], kept: ["goal", "goal", 0] }[arg.part], want = ALL.slice(ALL.indexOf(FROM), ALL.indexOf(TO) + 1);
const faults = [], fault = (s) => { faults.push(s); console.log("  FAULT", s); };
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: VW, height: VH }, hasTouch: true, deviceScaleFactor: 2 }), p = await ctx.newPage();
p.on("pageerror", (e) => fault(`page error: ${e.message} ${(e.stack || "").split("\n").slice(1, 4).map((x) => x.trim().replace(/http.*src\//, "")).join(" < ")}`)); p.on("console", (m) => { if (m.type() === "error") fault(`console: ${m.text().slice(0, 200)}`); });
const nap = (ms) => p.waitForTimeout(ms);
const G = (f, a) => p.evaluate(`(${f})(window.__cg.G.current, ${JSON.stringify(a ?? null)})`);
const card = () => p.evaluate(() => { const e = document.querySelector("[data-lesson]"); if (!e) return null; const r = (x) => { const q = x.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; };
  return { id: e.dataset.lesson, box: r(e), marks: [...document.querySelectorAll(".cg-teach")].map((x) => ({ box: r(x), spot: x.classList.contains("is-spot") })), ok: !!e.querySelector(".cg-btn--gold"), text: e.innerText.replace(/\s+/g, " ").slice(0, 160) }; });
const tapAt = async (box) => { await p.touchscreen.tap((box[0] + box[2]) / 2, (box[1] + box[3]) / 2); await nap(350); };
const button = async (re) => { await p.locator("button", { hasText: re }).filter({ visible: true }).first().tap(); await nap(500); };
const drag = async (a, c) => { const cdp = await ctx.newCDPSession(p), mid = (q) => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2], [x0, y0] = mid(a), [x1, y1] = mid(c), at = (x, y) => [{ x, y }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(x0, y0) });
  for (let i = 1; i <= 14; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(x0 + (x1 - x0) * i / 14, y0 + (y1 - y0) * i / 14) }); await nap(25); if (i === 12) await p.screenshot({ path: `${DIR}/${VW}_drag.png` }); }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await nap(400); };

if (WAVE) await p.addInitScript((done) => { if (!localStorage.getItem("crownguard.lessons.v1")) localStorage.setItem("crownguard.lessons.v1", JSON.stringify({ done })); }, ALL.slice(0, ALL.indexOf(FROM)));
if (arg.part === "second") await p.addInitScript((done) => { if (!localStorage.getItem("crownguard.lessons.v1")) { localStorage.setItem("crownguard.lessons.v1", JSON.stringify({ done })); localStorage.setItem("crownguard.campaign.v1", JSON.stringify({ order: 3, cleared: { gw1: true } })); } }, ALL);
if (["later", "kept"].includes(arg.part)) await p.addInitScript(([ids, order]) => { if (!localStorage.getItem("crownguard.campaign.v1")) localStorage.setItem("crownguard.campaign.v1", JSON.stringify({ order, cleared: Object.fromEntries(ids.map((i) => [i, true])) })); }, [["gw1", "gw2", "gullwick", "millrace", "foxmere", "gw3", "bramblewick"], arg.part === "kept" ? 2 : 3]);
const toBattle = async () => { await p.locator("button").first().waitFor(); await nap(1200); await button(/campaign|continue/i); await nap(1500); if (await card()) fault("a card on the map before anything was played"); await button(/^March on/i); await p.locator('[data-teach="horn"]').waitFor({ timeout: 60000 }); };
await p.goto(BASE); await toBattle();
if (WAVE) await G((g, w) => { const cg = window.__cg; g.gold = 2000; cg.placeTower(Object.assign(g, { buildMode: "archer" }), "archer", 515, 325); cg.placeTower(Object.assign(g, { buildMode: "knight" }), "knight", 455, 340); cg.upgradeTower(g, g.towers[0]); g.gold = 200; g.buildMode = null; g.wave = w; g.bands[0].rally = { x: 555, y: 400 }; }, WAVE);
for (let i = 0; i < 80 && !(await card()) && FROM !== "volley" && !["second", "later", "kept"].includes(arg.part); i++) await nap(250);
if (arg.part === "skip") {
  await p.locator("[data-lesson] button", { hasText: /skip/i }).tap(); await nap(200); await p.screenshot({ path: `${DIR}/${VW}_skip.png` }); await p.locator("[data-lesson] button", { hasText: /again/i }).tap(); await nap(500);
  if (await card()) fault("skipped, and a card is still there"); if (await p.locator('[data-teach="horn"]').isDisabled()) fault("skipped, and the horn is still held");
  await p.reload(); await toBattle(); await nap(1500); if (await card()) fault("skipped, and back after a reload");
  await b.close(); console.log(faults.length ? `${faults.length} FAULTS` : "OK", `${Math.round(performance.now() / 1000)} s`); process.exit(faults.length ? 1 : 0);
}
if (arg.part === "second") {   // each card in its turn, by what glows; `see` waits for it, looks it over and takes its picture
  const see = async (id, n = 1) => { let c; for (let i = 0; i < 40 && (c = await card())?.id !== id; i++) await nap(250); await nap(200); c = await card(); await p.screenshot({ path: `${DIR}/${VW}_second_${id}${n}.png` });
    if (c?.id !== id) { fault(`${id} never came (${c?.id})`); return null; } console.log(`${id}: ${c.text}`); const [x0, y0, x1, y1] = c.box; if (!c.marks.length) fault(`${id}: nothing glows`);
    if (x0 < -1 || y0 < -1 || x1 > VW + 1 || y1 > VH + 1) fault(`${id}: off the screen`); for (const m of c.marks) if (Math.min(x1, m.box[2]) - Math.max(x0, m.box[0]) > 3 && Math.min(y1, m.box[3]) - Math.max(y0, m.box[1]) > 3) fault(`${id}: over what glows`); return c; };
  const horn = p.locator('[data-teach="horn"]'), ribbons = () => p.locator('[data-teach="ribbon"]').count(), got = () => p.locator("[data-lesson] .cg-btn--gold").tap();
  let c = await see("blade"); if (!(await horn.isDisabled())) fault("blade: the horn is open"); const spot = c.marks.find((m) => m.spot); if (!spot) fault("blade: no light on the ground"); else await drag(c.marks[0].box, spot.box);
  const at = await G((g) => g.towers.map((t) => `${t.kind} ${t.x},${t.y}`)); console.log("  built:", at.join()); if (at.length !== 1 || !/^spiker/.test(at[0])) fault("the Bladewheel did not land on its light");
  c = await see("heroes"); await tapAt(c.marks[0].box); if (await ribbons()) fault("heroes: the ribbon talks over the card"); c = await see("heroes", 2); await tapAt(c.marks[0].box); await see("heroes", 3);
  const was = await G((g) => g.bands[0].hero); await p.locator('[aria-label^="Change hero to"]').first().tap(); await nap(700); if (await G((g) => g.bands[0].hero) === was && !(await G((g) => !!g.heroSwap && Object.keys(g.heroSwap).length))) fault("the hero did not change");
  for (let i = 0; i < 40 && (await card()); i++) await nap(250); if (await card()) fault("heroes: still there after the change"); await nap(500);
  const clear = async () => { await horn.tap(); for (let i = 0; i < 120 && (await G((g) => g.phase)) === "combat"; i++) { await G((g) => { g.speed = 4; for (const e of g.enemies) e.hp = 0; g.enemies.length = 0; }); await nap(150); } };
  await clear(); await see("clock"); await got(); await nap(400); await clear(); await see("bats"); await got(); await nap(500); if (await card()) fault("a card after the bats'");
  await G((g) => { g.wave = 19; g.gold = 300; }); await horn.tap(); for (let i = 0; i < 100 && (await G((g) => g.phase)) !== "won"; i++) { await G((g) => { g.speed = 4; g.spawnQueue.length = Math.min(g.spawnQueue.length, 1); for (const e of g.enemies) e.hp = 0; g.enemies.length = 0; }); await nap(200); }
  await see("bank"); await got(); await nap(500); if (await card()) fault("a card after the treasury's");
  await b.close(); console.log(faults.length ? `${faults.length} FAULTS` : "OK", `${Math.round(performance.now() / 1000)} s`); process.exit(faults.length ? 1 : 0);
}
if (["later", "kept"].includes(arg.part)) {   // the last wave of The Barrowfields, its foes felled as they come
  await G((g) => { g.wave = 24; g.speed = 4; }); await p.locator('[data-teach="horn"]').tap();
  for (let i = 0; i < 100 && (await G((g) => g.phase)) !== "won"; i++) { await G((g) => { g.spawnQueue.length = Math.min(g.spawnQueue.length, 1); for (const e of g.enemies) e.hp = 0; g.enemies.length = 0; }); await nap(200); }
  if ((await G((g) => g.phase)) !== "won") fault("The Barrowfields never ended");
  await nap(3500); const m = await card(), hall = await p.locator('[data-teach="new-wizard"]').count(); await p.screenshot({ path: `${DIR}/${VW}_${arg.part}_mages.png` }); console.log(m?.text);
  if (arg.part === "kept") { if (m || hall) fault("an older save is told of a wizard it had already"); await b.close(); console.log(faults.length ? `${faults.length} FAULTS` : "OK"); process.exit(faults.length ? 1 : 0); }
  if (m?.id !== "mages") fault("no word of why the mages come"); if (!m?.marks.length) fault("the new Wizard Spire does not glow");
  await p.locator("[data-lesson] .cg-btn--gold").tap(); await nap(400); await button(/^\W*March On/); await nap(3500); await p.screenshot({ path: `${DIR}/${VW}_later_map.png` }); await p.locator('[data-teach="march"]').first().tap({ timeout: 15000 }); await p.locator('[data-teach="tile-wizard"]').waitFor({ timeout: 60000 }); await nap(1500);
  const c = await card(); await p.screenshot({ path: `${DIR}/${VW}_plate.png` }); console.log(c?.text); if (c?.id !== "plate") fault("no card about plate and magic"); if (!c?.marks.length) fault("the Wizard Spire does not glow");
  await b.close(); console.log(faults.length ? `${faults.length} FAULTS` : "OK"); process.exit(faults.length ? 1 : 0);
}
const seen = [], shot = new Set(); let last = null, stuck = 0, phase = null;
const t0 = Date.now();
while (Date.now() - t0 < 80000) {
  const c = await card(), st = await G((g) => ({ w: g.wave, ph: g.phase, lives: g.lives, gold: Math.floor(g.gold), held: g.teachHold > performance.now(), sp: g.speed }));
  if (st.ph === "lost") { fault(`the level was lost on wave ${st.w}`); break; }
  if (`${st.w}${st.ph}` !== phase) { phase = `${st.w}${st.ph}`; console.log(`  wave ${st.w} ${st.ph}, ${st.lives} hearts, ${st.gold} gold`); }
  if (!c) {
    stuck = 0;
    const back = p.locator("button", { hasText: /^\W*back/i }).filter({ visible: true }); if (seen.includes("valor") && await back.count()) { await back.first().tap(); await nap(400); }
    if (seen.includes(TO)) break;
    if (st.ph === "build" && st.w < 10) { await nap(500); if (await card()) continue; await p.locator('[data-teach="horn"]').tap(); await G((g) => { g.speed = 4; }); }
    else if (st.ph === "combat" && st.w !== 4 && st.w !== 5) await G((g) => { if (g.enemies.length) for (const e of g.enemies) e.hp = Math.min(e.hp, 1); });   // (hurried openly, but for the two waves with a lesson in them: player/campaign.mjs says how hard the level is)
    else if (st.ph === "won" && seen.includes("valor")) { const x = p.locator("button", { hasText: /March On/ }).filter({ visible: true }); if (await x.count()) await x.first().tap(); }
    await nap(400); continue;
  }
  const step = `${c.id}: ${c.text}`;
  if (c.id !== last) { if (seen.includes(c.id)) fault(`${c.id} came back`); seen.push(c.id); last = c.id; }
  if (step !== stuck.step) stuck = { step, n: 0 };
  if (++stuck.n > 25) { fault(`stuck at ${step} ${JSON.stringify(st)}`); await p.screenshot({ path: `${DIR}/${VW}_stuck.png` }); break; }
  if (!shot.has(step)) { shot.add(step); await p.screenshot({ path: `${DIR}/${VW}_${String(shot.size).padStart(2, "0")}_${c.id}.png` }); console.log(`${step}`);
    const [x0, y0, x1, y1] = c.box; if (x0 < -1 || y0 < -1 || x1 > VW + 1 || y1 > VH + 1) fault(`${c.id}: the card is off the screen ${c.box.map(Math.round)}`);
    for (const m of c.marks) if (Math.min(x1, m.box[2]) - Math.max(x0, m.box[0]) > 3 && Math.min(y1, m.box[3]) - Math.max(y0, m.box[1]) > 3) fault(`${c.id}: the card lies over what glows`);
    if (["goal", "archer", "knight", "upgrade", "hero", "rally", "orcs"].includes(c.id) && !(await p.locator('[data-teach="horn"]').isDisabled())) fault(`${c.id}: the horn is open`); }
  if (c.id === "volley" && await p.locator('[data-teach="ribbon"]').filter({ hasText: /awaits/ }).count()) fault("volley: the ribbon asks for something else");
  if (["volley", "militia"].includes(c.id) && !st.held) fault(`${c.id}: the battle ran on`);
  if (c.id === "works") { const x = p.locator('[data-arm="work:archers"]'); await x.scrollIntoViewIfNeeded(); await x.tap(); await nap(300); await x.tap(); await nap(500); continue; }
  if (c.id === "skills" && c.ok) { const free = () => p.evaluate(() => JSON.parse(localStorage.getItem("crownguard.profile.v1"))?.perks || {}), x = p.locator('[data-teach="skill"]').first(); await x.tap(); await nap(300); await x.tap(); await nap(500); if (!Object.keys(await free()).length) fault("skills: no skill was bought"); continue; }
  if (c.id === "valor" && c.ok && !c.marks.length) fault("valor: nothing glows");
  if (c.ok) { await p.locator("[data-lesson] .cg-btn--gold").tap(); await nap(350); continue; }
  if (!c.marks.length) { fault(`${c.id}: nothing glows`); break; }
  const spot = c.marks.find((m) => m.spot);
  if (c.id === "orcs" && c.marks.length > 1) await tapAt(spot.box);
  else if (["archer", "knight"].includes(c.id) && spot) await drag(c.marks[0].box, spot.box);
  else { await tapAt((spot || c.marks[0]).box); if (["upgrade", "orcs"].includes(c.id) && c.marks.length === 1 && !spot) await tapAt(c.marks[0].box); if (c.id === "horn") await G((g) => { g.speed = 4; }); }
}
for (const w of want) if (!seen.includes(w)) fault(`${w} never came`);
await p.screenshot({ path: `${DIR}/${VW}_end_${arg.part}.png` });
console.log("order:", seen.join(" "), "| hearts at the end:", await G((g) => g.lives));
if (TO === "march") { await p.reload(); await p.locator("button").first().waitFor(); await nap(1200); await button(/continue|campaign/i); await nap(2000); if (await card()) fault("a card after a reload: " + (await card()).id); }
await b.close(); console.log(faults.length ? `${faults.length} FAULTS` : "OK", `${Math.round(performance.now() / 1000)} s`); process.exit(faults.length ? 1 : 0);
