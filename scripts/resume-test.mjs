// Checks "What a kept wave holds" (src/engine/actions.js): a wave retried, and a campaign battle picked up after the game was
// closed, must give back everything the player had as the horn sounded. On the real engine, each record sent through JSON.
//   node scripts/resume-test.mjs                (a few seconds; exit 1 on a loss)
//   node scripts/resume-test.mjs --src <dir>    another copy of src/
// Something new that lasts from one wave to the next: add it to the record there, set it in `ironford` and show it in `see`.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const at = process.argv.indexOf("--src");
const SRC = pathToFileURL(resolve(at > 0 ? process.argv[at + 1] : new URL("../src", import.meta.url).pathname)).href + "/";
const store = new Map();
globalThis.localStorage = { get length() { return store.size; }, key: (i) => [...store.keys()][i] ?? null,
  getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } };
let a = 7;
Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const load = (p) => import(SRC + p);
const { W, H } = await load("data/constants.js"), { selectRealm } = await load("data/maps.js"), { selectFaction } = await load("data/factions.js");
const { setWaveWindow } = await load("data/waves.js"), { endSandbox, startSandbox, fromPreset } = await load("data/sandbox.js");
const { LEVELS } = await load("data/campaign.js"), { weatherFor } = await load("data/weather-plan.js"), { XP_RULES } = await load("data/towerxp.js");
const P = await load("engine/path.js"), { nearestOnPath } = P, { setLevelWeather, forecast } = await load("engine/weather.js");
const { updateGame } = await load("engine/update.js"), A = await load("engine/actions.js"), { getStats, powderCrew } = await load("engine/towers.js");
const { syncBirds } = await load("engine/muzzles.js"), { pickSolo } = await load("engine/band.js"), { sandboxSpawn } = await load("engine/sandboxTools.js");
const { emptyWorks } = await load("data/castle.js"), { saveCheckpoint, loadCheckpoint, clearCheckpoint } = await load("data/checkpoint.js");
XP_RULES.gate = false;
const road = (f) => P.posAt(P.TOTAL_LEN * f);   // (read live: each board has its own road)

let fails = 0;
const check = (what, ok, why = "") => { console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok || !why ? "" : `\n       ${why}`}`); if (!ok) fails++; };
const near = (p, q) => (typeof p === "number" && typeof q === "number" ? Math.abs(p - q) < 0.06 : JSON.stringify(p) === JSON.stringify(q));
const same = (what, was, is) => {
  const lost = Object.keys({ ...was, ...is }).filter((k) => !near(was[k], is[k]));
  check(what, !lost.length, lost.map((k) => `${k}: ${JSON.stringify(was[k])} -> ${JSON.stringify(is[k])}`).join("\n       "));
};
const json = (o) => JSON.parse(JSON.stringify(o));
const fresh = (o = {}) => ({ run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, towerXp: {}, gold: 1e6, lives: 20, wave: 0, phase: "build", castle: emptyWorks(),
  towers: [], enemies: [], projectiles: [], effects: [], bands: [], spawnQueue: [], spawnTimer: 0, speed: 1, paused: false, time: 0, shake: 0, snapshot: null, militiaCd: 0, victory: false, freeplay: false, ...o });
const level = (id) => {
  const lv = LEVELS.find((l) => l.id === id);
  selectRealm(lv.realm); endSandbox(lv.chapter.faction); selectFaction(lv.chapter.faction); setWaveWindow(lv.window); setLevelWeather(weatherFor(lv));
  return lv;
};
const run = (g, s) => { for (let i = 0; i < Math.round(s * 30); i++) updateGame(g, 1 / 30); };
// as the game picks a kept battle up: a new battle on the level, the record laid on it (CrownguardGame.jsx resumeBattle)
const resume = (snap, o) => { const g = fresh({ gold: 100, ...o }); updateGame(g, 1 / 30); g.snapshot = json(snap); A.restartWave(g); return g; };

// ---- a battle with everything in it (Ironford, Iron 13: a river for the boats, a storm) ----
const ironford = () => {
  const g = fresh({ castle: { ...emptyWorks(), masons: 4, guards: 2 }, castleRanks: { archers: 1 }, wave: 8, towerXp: { archer: 321, wizard: 12 } });
  const put = (kind, path = null, final = null, up = 2) => {
    for (let y = 60; y < H - 40; y += 10) for (let x = 40; x < W - 110; x += 10) {
      if (!A.buildableAt(g, x, y, kind) || nearestOnPath(x, y).d > 90) continue;
      A.placeTower(g, kind, x, y);
      const t = g.towers.at(-1);
      for (let i = 0; i < up; i++) A.upgradeTower(g, t);
      if (path) A.branchTower(g, t, path);
      if (final) A.ascendTower(g, t, final);
      return t;
    }
  };
  const h = {};
  for (const k of ["riverwatch", "falconry", "gunpowder", "assassin", "trapsmith", "goldworks", "archer", "wizard"]) h[k] = put(k);
  h.knight = put("knight", "a", "b"); h.log = put("catapult", "b"); h.band = put("band", "b"); h.archer2 = put("archer", null, null, 0);
  A.fieldHero(g, "aldric", 1, ...road(0.6)); A.fieldHero(g, "wren", 1, ...road(0.5));
  for (let f = 0.3; f < 0.9 && !(g.barricades?.length === 2); f += 0.01) { g.masonCd = 0; A.placeBarricade(g, ...road(f)); g.time += 0.1; }
  run(g, 25);
  // the orders, hall by hall and man by man
  h.wizard.aim = "strong"; h.archer.aim = "last";
  h.riverwatch.units[0].aim = "strong"; h.riverwatch.units[1].aim = "last";
  syncBirds(h.falconry, getStats(h.falconry)); h.falconry.birds[1].aim = "weak"; h.falconry.birds[2].aim = "strong";
  powderCrew(h.gunpowder)[0].aim = "strong"; powderCrew(h.gunpowder)[1].aim = "last";
  h.assassin.units[1].aim = "healer";
  h.knight.rally = { x: Math.round(h.knight.rally.x) - 5, y: Math.round(h.knight.rally.y) + 3 };
  const st = getStats(h.band), off = (o) => Math.hypot(o.x - h.band.x, o.y - h.band.y);
  // (the farthest halls it can play for: the nearest are what it takes unasked)
  for (const o of g.towers.filter((t) => t !== h.band && off(t) <= st.range).sort((p, q) => off(q) - off(p)).slice(0, st.picks)) pickSolo(h.band, st, o, g.towers);
  // what the halls have made and done
  h.trapsmith.charges = 7; h.trapsmith.chargeCd = 900; h.goldworks.mintBonus = 14; h.goldworks.paidTotal = 333;
  Object.assign(h.wizard, { kills: 41, dmgOut: 5100, liveTime: 77, formDmg: 2100, formTime: 30 });
  // the purse, the clocks, a hero with a past, and a barricade half hacked down with a wreck beside it
  Object.assign(g, { gold: 1234, goldCarry: 0.4, lives: 13, militiaCd: 8000, masonCd: 41000 });
  const b = A.heroBands(g)[0]; b.level = 7; b.xp = 12; b.abCd = { charge: 9000 }; b.talents = { hp: 2 };
  if (g.barricades?.length > 1) { g.barricades[0].segs[0].hp = 55; g.barricades[0].segs[0].hitAt = g.time * 1000 - 40; }
  return { g, h };
};
// everything of it the player would miss, without ids or times
const see = (g) => {
  const v = { wave: g.wave, gold: g.gold, carry: +(g.goldCarry || 0).toFixed(6), lives: g.lives, militia: Math.round(g.militiaCd / 100), masons: Math.round(g.masonCd / 100),
    castle: g.castle, ranks: g.castleRanks, xp: g.towerXp };
  const n = (t) => `${t.kind} ${g.towers.indexOf(t)}`, aims = (l) => l?.map((m) => m.aim ?? null);
  for (const t of g.towers) {
    if (t.kind === "falconry") syncBirds(t, getStats(t));   // (a bird is made as she first hunts)
    v[n(t)] = [t.x, t.y, t.level, t.branch, t.rank4, t.invested, t.aim];
    v[`${n(t)} post`] = t.rally;
    v[`${n(t)} record`] = [t.kills || 0, Math.round(t.dmgOut || 0), Math.round(t.liveTime || 0), Math.round(t.formDmg || 0), Math.round(t.formTime || 0)];
    if (t.kind === "goldworks") v[`${n(t)} wages`] = [t.mintBonus, t.paidTotal];
    if (t.kind === "trapsmith") v[`${n(t)} rack`] = t.charges;
    if (t.kind === "band") v[`${n(t)} plays for`] = (t.solo || []).map((id) => g.towers.findIndex((o) => o.id === id));
    if (["riverwatch", "assassin", "falconry", "gunpowder"].includes(t.kind)) v[`${n(t)} men's orders`] = aims(t.kind === "falconry" ? t.birds : t.kind === "gunpowder" ? powderCrew(t) : t.units);
  }
  A.heroBands(g).forEach((b, i) => { v[`hero ${i}`] = [b.hero, b.level, b.xp, b.talents, b.rally, Object.fromEntries(Object.entries(b.abCd || {}).filter(([, c]) => c > 0).map(([k, c]) => [k, Math.round(c / 100)]))]; });
  v.barricades = (g.barricades || []).filter((r) => !r.brokeAt).map((r) => [Math.round(r.dist), ...r.segs.map((sg) => Math.round(sg.hp))]);
  return v;
};
// ... and nothing of the fight
const swept = (what, g) => {
  const left = ["enemies", "projectiles", "spawnQueue", "corpses", "traps", "logs", "bombs", "strikes", "grounds", "volleys", "blastHits", "ghastHits"].filter((k) => g[k]?.length);
  if (g.bands.some((b) => b.kind !== "hero" && b.kind !== "retinue" && b.kind !== "guard")) left.push("bands");
  if (g.summonFight) left.push("summonFight");
  if (g.shipWave != null && g.shipWave > g.wave) left.push("shipWave");
  check(what, !left.length && g.phase === "build", `still there: ${left.join(", ")}`);
};
level("ir3");
{
  const { g, h } = ironford(), was = json(see(g));
  A.startWave(g);
  const rec = json(g.snapshot);
  run(g, 6);
  // the fight does its worst, and the player changes everything in the middle of it
  for (const t of g.towers) { t.aim = "first"; for (const l of [t.units, t.birds, t.crew]) for (const m of l || []) m.aim = null; t.solo = []; t.charges = 0; }
  A.callMilitia(g, ...road(0.4)); A.sellTower(g, h.wizard);
  g.gold += 500; g.lives -= 6; if (g.barricades?.length) for (const sg of g.barricades[0].segs) sg.hp = 0;
  run(g, 2);
  A.restartWave(g);
  swept("retry: the fight is swept away", g);
  const blades = (g) => JSON.stringify(g.towers.find((t) => t.kind === "assassin").units.map((u) => [Math.round(u.x), Math.round(u.y)]));
  check("retry: a Covert's blades come out where a resume puts them", blades(g) === blades(resume(rec)), `${blades(g)}, resumed ${blades(resume(rec))}`);
  run(g, 1 / 30);
  same("retry: everything as the horn found it", was, json(see(g)));
  const once = json(A.takeSnapshot(resume(rec)));
  same("laid out and kept again, the record is the same", once, json(A.takeSnapshot(resume(once))));
  // the phone is hidden in this build phase before anything has moved, and the game reopened
  const again = resume(once);
  swept("resume: no fight", again); run(again, 1 / 30);
  same("resume: everything as the horn found it (kept twice)", was, json(see(again)));
  // no shudder, no hammering on arrival; a row set now is the younger one
  const rows = resume(rec).barricades || [];
  check("barricades: none shaking, all older than a new one", rows.length === 2 && rows.every((r) => r.at <= 0 && r.segs.every((sg) => !(sg.hitAt > 0))), JSON.stringify(rows.map((r) => [r.at, r.segs.map((sg) => sg.hitAt)])));
}
{ // a hero changed before the first horn: whoever the player chose rides, and one hero stands for one
  const g = fresh(); A.fieldHero(g, "aldric", 1, ...road(0.6)); run(g, 0.2);
  A.swapHero(g, "wren", { dmg: 1 }); run(g, 0.2);
  A.startWave(g); const k = resume(g.snapshot);
  check("a hero on his way out at the horn: the new one is kept", A.heroBands(k).map((b) => b.hero).join() === "wren" && A.heroBands(k)[0].talents.dmg === 1, A.heroBands(k).map((b) => b.hero).join());
  A.restartWave(g); run(g, 20);
  check("  and he does not come out twice", A.heroBands(g).map((b) => b.hero).join() === "wren", A.heroBands(g).map((b) => b.hero).join());
}
{ // the first row ever, set in the wave that was lost
  const g = fresh({ castle: { ...emptyWorks(), masons: 1 } }); A.startWave(g); run(g, 1);
  for (let f = 0.3; f < 0.9 && !g.barricades?.length; f += 0.01) A.placeBarricade(g, ...road(f));
  const n = g.barricades?.length; A.restartWave(g);
  check("a barricade set in the lost wave goes with it (its recharge came back)", n === 1 && !(g.barricades?.length) && !(g.masonCd > 0), `${n} set, ${g.barricades?.length} left`);
}

// ---- the weather meets the wave as it did the first time ----
const sky = (g) => { const w = g.weather || {}, r = (v) => +(v || 0).toFixed(3); return { kind: w.kind, phase: w.phase, k: r(w.k), clock: r(w.clock), wet: r(w.wet), pud: r(w.pud), fog: r(w.fogP), moon: !!g.moonUp, says: forecast(g, g.wave + 1)?.text }; };
// (its own clock: a hard blow holds the battle still for a moment, differently each time)
// (and with nobody shooting the wave can run out before `s` is up, a moment sooner or later with the dice: a last foe is kept back at the wood)
const stay = (g) => { if (!g.spawnQueue.length) for (const e of g.enemies.slice(0, 1)) { e.dist = Math.min(e.dist, 5); e.hp = e.maxHp; } };
const fight = (g, s) => { A.startWave(g); const c = g.weather.clock; if (g.weather.kind === "fog") return run(g, s); while (g.weather.clock < c + s && g.phase === "combat") { stay(g); updateGame(g, 1 / 30); } };
for (const [id, wave, secs, name] of [["ir3", 6, 70, "storm (Ironford, Iron 13)"], ["frostmere", 6, 45, "blizzard (Frostmere, Rimewater 11)"], ["gw4", 5, 30, "fog (The Barrowfields, Greenwood 8)"],
  ["gw4", 24, 30, "fog's return, last wave"], ["bellmarsh", 12, 60, "blood moon at its horn (Bellmarsh, Hollowfen 4)"], ["bellmarsh", 14, 30, "blood moon already up"]]) {
  level(id);
  const g = fresh({ wave: wave - 1, lives: 1e6 });
  run(g, 1); fight(g, 90); g.enemies = []; g.spawnQueue = []; run(g, 1);   // (the wave before, so its clock has run)
  const before = sky(g); fight(g, secs); const rec = json(g.snapshot), mid = sky(g);
  A.restartWave(g); const r0 = sky(g); fight(g, secs); const r1 = sky(g);
  const f = resume(rec), f0 = sky(f); fight(f, secs);
  same(`${name}: retried, before the horn`, before, r0); same(`${name}: retried, ${secs} s in`, mid, r1);
  same(`${name}: resumed, before the horn`, before, f0); same(`${name}: resumed, ${secs} s in`, mid, sky(f));
}

// ---- Free Play: a fight called up between waves is over with a retry, so the next wave still pays ----
{
  selectRealm("greenwood"); startSandbox(fromPreset("classic")); setWaveWindow(null); setLevelWeather(undefined);
  const g = fresh({ freeplay: true, lives: 1e6 }); A.startWave(g); g.enemies = []; g.spawnQueue = []; run(g, 1);
  sandboxSpawn(g, "goblin", 3); run(g, 1); A.restartWave(g);
  const wave = g.wave, paid = g.gold; A.startWave(g); g.enemies = []; g.spawnQueue = []; run(g, 1);
  check("a retry out of a summoned fight: the next wave pays its bonus", !g.summonFight && g.wave === wave + 1 && g.gold > paid, `summonFight ${g.summonFight}, gold ${paid} -> ${g.gold}`);
}
{ // the Rime Jarl calls his longship once a wave, a retried wave too
  level("jarlsfjord");
  const g = fresh({ wave: 7 }); A.startWave(g); g.shipWave = g.wave; run(g, 1); A.restartWave(g);
  check("a retried wave's longship has yet to sail", g.shipWave !== g.wave + 1, `shipWave ${g.shipWave}, next wave ${g.wave + 1}`);
}

// ---- a record kept by an older build ----
{
  const lv = level("ir3"), { g } = ironford(), was = json(see(g)), snap = json(A.takeSnapshot(g));
  // as it was until 2026-12-26: no men's orders, no rack, the weather beside the snapshot
  for (const t of snap.towers) for (const k of ["men", "solo", "charges", "chargeCd"]) delete t[k];
  delete snap.goldCarry; delete snap.weather;
  clearCheckpoint(); saveCheckpoint({ levelId: lv.id, snap, run: { kills: 3 }, weather: { clock: 95, wet: 0.5, pud: 0.6, moon: null } });
  const ck = loadCheckpoint(), k = resume(ck.snap); run(k, 1 / 30);
  const is = json(see(k)), old = Object.keys(was).filter((key) => !/orders|rack|plays for|carry/.test(key));
  same("an older build's record: all it held", Object.fromEntries(old.map((key) => [key, was[key]])), Object.fromEntries(old.map((key) => [key, is[key]])));
  check("  its weather handed on once, in the snapshot", !!ck.snap.weather && !ck.weather);
  check("  and laid", Math.abs(k.weather.clock - 95) < 0.01 && k.weather.wet > 0.49 && k.weather.pud === 0.6, JSON.stringify([k.weather.clock, k.weather.wet, k.weather.pud]));
  // the oldest: one hero, no works, no barricades, no ledger
  const first = { wave: 3, gold: 90, lives: 11, towers: [{ kind: "archer", x: 300, y: 200, level: 2, branch: null, rank4: null, invested: 250, aim: "strong", rally: null }], hero: { ...snap.heroes[0] } };
  const o = resume(first); run(o, 1); A.startWave(o); run(o, 2);
  check("the oldest records still load", o.wave === 4 && o.towers[0]?.aim === "strong" && A.heroBands(o)[0]?.hero === "aldric" && A.heroBands(o)[0].level >= 7);
}
console.log(fails ? `\n${fails} lost` : "\nnothing lost");
process.exit(fails ? 1 : 0);
