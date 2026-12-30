// Two copies of the engine fight the same battles in step, on the same dice, and every field of the two games is compared as they go
// (every float exact, by name): the check for a change to src/engine that must not change play. No browser. About a minute for all of it.
//   node scripts/engine-identity.mjs <src folder of the code before> [<src folder now, default this repo's src>] [cases=citadel,ford,...] [secs=55] [skip=field,field] [halls=34]
// The code before: `git worktree add <folder> <commit>` (or any copy of src/ with a package.json saying "type": "module" beside it).
// Exit 1 at the first difference of a case, which it names: battle second, path and both values. `skip` leaves out fields by name (one the
// change adds or renames on purpose); names that begin with _ (caches) are never compared.
// A case: a level's last wave (or a wave of your choosing) against 34 halls, every castle work at its top,
// the heroes named, their abilities, the militia and the barricades called on a clock. `quiet` fights two small waves to the end with the
// build phase between them, so what runs while no wave is on is compared too. Between them the cases field every kind of hall at level 3
// and in all four finals (none has them all). Boards differ by water, weather and army: add one if your
// change touches a rule none of these has.
import { pathToFileURL, fileURLToPath } from "node:url";
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const A = process.argv.slice(2), dirs = A.filter((a) => !a.includes("=")), O = Object.fromEntries(A.filter((a) => a.includes("=")).map((a) => a.split("=")));
if (!dirs[0]) { console.log("which code before? node scripts/engine-identity.mjs <src folder>"); process.exit(2); }
const SECS = +(O.secs || 55), HALLS = +(O.halls || 34), SKIP = new Set((O.skip || "").split(",").filter(Boolean));
const CASES = {
  citadel: { level: "ir5", heroes: ["aldric", "wren"] },               // the storm, rams, shields
  warrens: { level: "gw5", heroes: ["hale", "ysolde"], speed: 4 },     // the lingering fog; 4x, as a player speeds it
  throne: { level: "hl5", heroes: ["osric", "wren"], dt: 1 / 30 },     // the blood moon; Power saver's 30 a second
  fjord: { level: "jarlsfjord", heroes: ["aldric", "hale"] },          // coast, landings, ice, sea monsters
  ford: { level: "ir3", wave: 14, heroes: ["ysolde"] },                // a river, its boats and bridges
  quiet: { level: "gw3", wave: 9, waves: 2, heroes: ["osric"], secs: 400, dt: 1 / 30 },
};
const ORDER = ["archer", "knight", "wizard", "support", "catapult", "spiker", "falconry", "gunpowder", "trapsmith", "riverwatch", "goldworks", "assassin", "sunforge", "band"];
const FORMS = [["a", "a"], ["b", "b"], [null, null], ["a", "b"], ["b", "a"]];   // (null: level 3, no path yet)
// one seeded stream of dice an engine, so the two never draw from each other's
const dice = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const load = async (dir) => {
  const m = (p) => import(pathToFileURL(dir.replace(/\/$/, "")).href + "/" + p), M = {};
  Object.assign(M, await m("data/constants.js"), await m("data/campaign.js"), await m("data/towers.js"), await m("data/castle.js"), await m("engine/path.js"), await m("engine/ids.js"), await m("engine/towers.js"), await m("engine/actions.js"), await m("engine/update.js"));
  M.selectRealm = (await m("data/maps.js")).selectRealm; M.selectFaction = (await m("data/factions.js")).selectFaction; M.setWaveWindow = (await m("data/waves.js")).setWaveWindow;
  M.setLevelWeather = (await m("engine/weather.js")).setLevelWeather; M.weatherFor = (await m("data/weather-plan.js")).weatherFor; M.heroAbilities = (await m("data/bands.js")).heroAbilities;
  (await m("data/towerxp.js")).XP_RULES.gate = false;
  return M;
};
const on = (E, fn) => { const keep = Math.random; Math.random = E.rnd; try { return fn(E.M, E.g); } finally { Math.random = keep; } };
// the halls' places are found once, by the code before (the best-covered legal spot for each in turn), and both engines are given them
const plan = (M, n, turn) => {
  const g = blank(1), road = [], out = [], nth = {}, full = new Set();
  for (let d = 0; d < M.TOTAL_LEN; d += 8) road.push(M.posAt(d));
  for (let i = 0; out.length < n && full.size < ORDER.length && i < 300; i++) {
    const kind = ORDER[i % ORDER.length]; if (full.has(kind)) continue;
    const r = ["knight", "assassin"].includes(kind) ? 110 : Math.min(260, M.TOWERS[kind].levels[0].range || 100);
    let best = null, bs = -1;
    for (let y = 28; y < M.H - 20; y += 20) for (let x = 24; x < M.W - 24; x += 20) {
      let s = 0; for (const [px, py] of road) if ((px - x) ** 2 + (py - y) ** 2 <= r * r) s++;
      if (s > bs && M.buildableAt(g, x, y, kind)) { bs = s; best = [x, y]; }
    }
    if (!best) { full.add(kind); continue; }
    const f = FORMS[((nth[kind] = (nth[kind] || 0) + 1) + i % ORDER.length + turn) % 5], t = { kind, x: best[0], y: best[1], branch: f[0], rank4: f[1] };
    out.push(t); g.towers.push(M.makeTower(kind, t.x, t.y, 3, t.branch, 1000, t.rank4));
  }
  return out;
};
const blank = (speed) => ({ run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, towerXp: {}, gold: 1e6, lives: 99999, wave: 0, phase: "build", towers: [], enemies: [], projectiles: [], effects: [], spawnQueue: [], spawnTimer: 0, speed, paused: false,
  selectedId: null, buildMode: null, hover: null, time: 0, shake: 0, snapshot: null, cam: { zoom: 1, x: 0, y: 0 }, buildUntil: null, victory: false, rush: false, bands: [], militiaCd: 0, freeplay: true });
const field = (M, c, halls) => {
  const lv = M.LEVELS.find((l) => l.id === c.level), g = blank(c.speed || 1);
  g.wave = (c.wave ?? lv.window.count) - 1;
  g.castle = { archers: 4, ballista: 4, guards: 4, masons: 4, wizards: 4, militia: 4 };
  c.heroes.forEach((k, i) => { const [x, y] = M.posAt(M.TOTAL_LEN * (0.45 + 0.3 * i)); M.fieldHero(g, k, 8, x, y); });
  for (const h of halls) g.towers.push(M.makeTower(h.kind, h.x, h.y, 3, h.branch, 1000, h.rank4));
  return g;
};
const realm = (M, c) => { const lv = M.LEVELS.find((l) => l.id === c.level); M.selectRealm(lv.realm); M.selectFaction(lv.chapter.faction); M.setWaveWindow(lv.window); M.setLevelWeather(M.weatherFor(lv)); };
// what a player does, on a clock: every hero's abilities at the foremost foe, the militia, a barricade
const orders = (M, g) => {
  const e = g.enemies.reduce((b, x) => (!x.dead && !x.neutral && (!b || x.dist > b.dist) ? x : b), null); if (!e) return;
  for (const b of g.bands.filter((x) => x.kind === "hero")) for (const a of M.heroAbilities(b.hero)) M.fireHeroAbility(g, a.id, e.x, e.y, b.id);
  M.callMilitia(g, e.x, e.y);
  const [x, y] = M.posAt(M.TOTAL_LEN * 0.8); M.placeBarricade(g, x, y);
};
// the first field in which two games differ, or null
const differ = (a, b, at = "g", seen = new Set()) => {
  if (Object.is(a, b) || (typeof a === "function" && typeof b === "function")) return null;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return [at, a, b];
  if (seen.has(a)) return null; seen.add(a);
  if (a instanceof Map || a instanceof Set) { a = [...a]; b = b instanceof Map || b instanceof Set ? [...b] : []; }
  if (Array.isArray(a) && a.length !== b.length) return [at + ".length", a.length, b.length];
  for (const k in a) { if (k[0] === "_" || SKIP.has(k)) continue; const d = differ(a[k], b[k], Array.isArray(a) ? `${at}[${k}]` : `${at}.${k}`, seen); if (d) return d; }
  for (const k in b) if (k[0] !== "_" && !SKIP.has(k) && a[k] === undefined && b[k] !== undefined) return [`${at}.${k}`, undefined, b[k]];
  return null;
};
const here = fileURLToPath(new URL("../src", import.meta.url)), E = [{ M: await load(dirs[0]) }, { M: await load(dirs[1] || here) }];
let bad = 0;
for (const name of (O.cases || Object.keys(CASES).join(",")).split(",")) {
  const c = CASES[name], dt = c.dt || 1 / 60, t0 = performance.now(), ms = [0, 0];
  let halls = null, d = null, peak = 0, ticks = 0, quiet = 0, left = c.waves || 1;
  for (const e of E) { e.rnd = dice(11); on(e, (M) => { realm(M, c); halls ||= plan(M, HALLS, Object.keys(CASES).indexOf(name)); }); }
  for (let [a, b] = E.map((e) => e.M.nextId()); a !== b;) if (a < b) a = E[0].M.nextId(); else b = E[1].M.nextId();   // (the planning used up numbers in one of them)
  for (const e of E) { e.rnd = dice(12); on(e, (M) => { e.g = field(M, c, halls); }); }
  const both = (fn) => { for (const e of E) on(e, fn); }, sec = () => E[0].g.time;
  const step = () => { E.forEach((e, i) => { const t = performance.now(); on(e, (M, g) => M.updateGame(g, dt)); ms[i] += performance.now() - t; }); ticks++; peak = Math.max(peak, E[0].g.enemies.length); };
  for (let i = 0; i < 20; i++) step();
  both((M, g) => M.startWave(g));
  const end = sec() + (c.secs || SECS);
  let ask = sec() + 6;
  while (!d && sec() < end) {
    step();
    if (sec() >= ask) { ask += 6; both(orders); }
    if (E[0].g.phase !== "combat") { if (++quiet > 6 / dt) { if (--left <= 0) break; quiet = 0; both((M, g) => M.startWave(g)); } }
    if (ticks % 12 === 0 || E[0].g.phase !== "combat") d = differ(E[0].g, E[1].g);
  }
  d ||= differ(E[0].g, E[1].g);
  if (d) bad++;
  console.log(`${d ? "DIFF" : "same"} ${name.padEnd(8)} ${E[0].g.towers.length} halls, ${ticks} ticks, up to ${peak} foes, ${sec().toFixed(1)} s of battle | a tick ${ms.map((v) => (v / ticks).toFixed(2)).join(" -> ")} ms | ${((performance.now() - t0) / 1000).toFixed(0)} s`);
  if (d) console.log(`  at ${sec().toFixed(2)} s  ${d[0]}: ${String(d[1])} -> ${String(d[2])}`);
}
process.exit(bad ? 1 : 0);
