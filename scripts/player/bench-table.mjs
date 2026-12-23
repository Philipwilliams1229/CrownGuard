// ============ THE PLAYER'S PRICE BOOK ============
// Measures every form of every hall on the REAL engine against six plain streams of foes and writes
// scripts/player/table.json: { kind: { form: { light, fast, orc, armor, heavy, air } } }, damage a second
// while a foe is in reach. The headless player (play.mjs) buys by it, so rerun this after any change to a
// hall's combat numbers (prices are read live from towers.js):
//   node scripts/player/bench-table.mjs [kind ...] [--cols pips,wall]     (--cols: only these columns, the rest kept)
// Knight halls and Warden Mages are measured by what they ADD beside an Archer and a Wizard (holding and
// slowing foes is most of their worth), the rest alone. (The Covert is left out: its blades hunt by order, never plain streams.)
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import os from "node:os";

const OUT = new URL("./table.json", import.meta.url);
const KINDS = ["archer", "knight", "wizard", "catapult", "spiker", "support", "riverwatch", "trapsmith", "falconry", "assassin", "gunpowder", "sunforge"];
const FORMS = ["1", "2", "3", "3a", "3b", "3aa", "3ab", "3ba", "3bb"];
// [type, game-ms between heads, health x]
const MIX = { light: ["goblin", 240, 2.2], fast: ["wolf", 260, 2.2], orc: ["orc", 520, 2], armor: ["armored", 650, 2], heavy: ["troll", 1300, 2], air: ["bat", 240, 3], ghost: ["wraith", 900, 1.6],
  // (the Iron Marches, 2026-12-22) `pips`: blue shields knocked off a second, x PIP, by a stream of levies whose shields never
  // run out; `wall`: a siege ram every 6 s
  pips: ["levy", 240, 40], wall: ["ram", 6000, 1.5],
  // `captain`: a chaplain every 2.5 s behind his own three shields (the Covert's prey)
  captain: ["chaplain", 2500, 1.5],
  // `wing`: armoured fliers (gryphons; arrows glance off their plate, magic does not)
  wing: ["gryphon", 900, 1.5] };
const PIP = 30;
// `ghost` (the Hollowfen's wraiths: only magic and holy blows hurt them, and only once steel has broken their shield) is measured beside
// an Archer that strips the shields; a plain knight hall counts 0 (whoever it loses rises as another wraith).
//   --cols ghost,pips   measures those columns and keeps the rest of the table

if (isMainThread) {
  const argv = process.argv.slice(2), ci = argv.indexOf("--cols"), cols = ci < 0 ? null : argv[ci + 1].split(","), names = ci < 0 ? argv : argv.slice(0, ci);
  const want = names.length ? names : KINDS;
  const jobs = want.flatMap((k) => FORMS.map((f) => [k, f]));
  const table = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};
  const n = Math.min(os.cpus().length, 4);
  await Promise.all(Array.from({ length: n }, () => new Promise((done) => {
    const w = new Worker(new URL(import.meta.url), { workerData: 1 });
    const next = () => { const j = jobs.shift(); if (!j) { w.terminate(); return done(); } w.postMessage([...j, cols]); };
    w.on("message", ({ kind, form, row }) => { (table[kind] ||= {})[form] = { ...table[kind][form], ...row }; console.log(kind.padEnd(10), form.padEnd(4), Object.entries(row).map(([m, v]) => `${m} ${String(v).padStart(4)}`).join("  ")); next(); });
    w.on("error", (e) => { console.error(e); process.exit(1); });
    next();
  })));
  const sorted = Object.fromEntries(KINDS.filter((k) => table[k]).map((k) => [k, Object.fromEntries(FORMS.map((f) => [f, table[k][f]]))]));
  writeFileSync(OUT, JSON.stringify(sorted, null, 1).replace(/\n\s{3,}/g, " ").replace(/ \n?\s*}/g, " }") + "\n");
} else {
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  let s = 1; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const { selectRealm } = await import("../../src/data/maps.js");
  const { selectFaction } = await import("../../src/data/factions.js");
  const { setLevelWeather } = await import("../../src/engine/weather.js");
  const P = await import("../../src/engine/path.js");
  const { updateGame, spawnAt } = await import("../../src/engine/update.js");
  const A = await import("../../src/engine/actions.js");
  const { nearestOnPath } = P;
  const { rollAim } = await import("./board.mjs");
  const near = (g, kind, at) => {        // the clear spot nearest the road at `at` of its length
    const [rx, ry] = P.posAt(at * P.TOTAL_LEN); let best = null, bd = 1e9;
    for (let y = 24; y < 550; y += 6) for (let x = 20; x < 730; x += 6) { const d = Math.hypot(x - rx, y - ry); if (d < bd && d < 200 && A.buildableAt(g, x, y, kind)) { bd = d; best = [x, y]; } }
    return best;
  };
  const raise = (g, kind, form, at, type) => {
    const sp = near(g, kind, at); if (!sp) return null;
    A.placeTower(g, kind, sp[0], sp[1]); const t = g.towers.at(-1);
    for (let l = 1; l < +form[0]; l++) A.upgradeTower(g, t);
    if (form[1]) A.branchTower(g, t, form[1]);
    if (form[2]) A.ascendTower(g, t, form[2]);
    t.readyAt = 0; t.raised = null;
    if ((kind === "wizard" && type !== "wraith") || kind === "catapult") t.aim = "most";
    if (kind === "assassin") t.aim = "healer";
    if (kind === "catapult" && form[1] === "b") t.logAim = rollAim(t);
    if (kind === "knight") { const p = nearestOnPath(...P.posAt(at * P.TOTAL_LEN)); t.rally = { x: p.x, y: p.y }; }
    return t;
  };
  const run = (kind, form, [type, gap, mult], at, seed, friends) => {
    s = seed * 7919;
    const g = { run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, gold: 1e7, lives: 1e6, wave: 12, phase: "combat", towers: [], enemies: [], projectiles: [], effects: [], spawnQueue: [], spawnTimer: 0, speed: 1, paused: false, time: 0, shake: 0, cam: { zoom: 1, x: 0, y: 0 }, bands: [], militiaCd: 0, freeplay: true };
    if (friends) { raise(g, "archer", "3", at); if (friends !== "steel") raise(g, "wizard", "2", at); }
    const t = kind ? raise(g, kind, form, at, type) : null;
    if (kind && !t) return null;
    let next = 0, lost = 0, on = false, t0 = 0;
    while (g.time < 48) {
      while (g.time * 1000 >= next) { spawnAt(g, type, mult, Math.max(0, at * P.TOTAL_LEN - 260), g.time * 1000); next += gap; }
      if (!on && g.time > 8) { on = true; t0 = t?.formTime || 0; }
      g.phase = "combat"; g.lives = 1e6;
      if (type === "levy") for (const e of g.enemies) e.guard = 1e6;
      const pre = on ? g.enemies.map((e) => [e, Math.max(0, e.hp)]) : null;
      updateGame(g, 1 / 30);
      if (pre) for (const [e, was] of pre) { if (type === "levy") { lost += (1e6 - e.guard) * PIP; continue; } const now = Math.max(0, e.hp); if (now < was) lost += was - now; }
      g.effects.length = 0;
    }
    return lost / (friends || kind === "riverwatch" || kind === "trapsmith" || kind === "catapult" ? 40 : Math.max(8, (t.formTime || 0) - t0));
  };
  const alone = {};
  parentPort.on("message", ([kind, form, cols]) => {
    selectRealm(kind === "riverwatch" ? "wolfrun" : "greenwood"); selectFaction("greenwood"); setLevelWeather(null);
    const row = {};
    for (const [m, mix] of Object.entries(MIX)) {
      if (cols && !cols.includes(m)) continue;
      if (m === "ghost" && kind === "knight" && form[1] !== "a") { row[m] = 0; continue; }
      const pair = kind === "knight" || kind === "support" || (m === "ghost" && "steel");
      let sum = 0, n = 0;
      for (const at of [0.35, 0.6]) {
        const v = run(kind, form, mix, at, 1, pair); if (v == null) continue;
        const base = pair ? (alone[m + at] ??= run(null, null, mix, at, 1, true)) : 0;
        sum += v - base; n++;
      }
      row[m] = n ? Math.max(0, Math.round(sum / n)) : 0;
    }
    parentPort.postMessage({ kind, form, row });
  });
}
