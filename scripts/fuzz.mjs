// Random legal play, checked every tick: random levels and Free Play presets, one to five heroes, random castle works, every hall and form built,
// raised, sold, turned and given orders, abilities, militia, barricades, speed changes, retries, a battle kept through JSON and picked up again,
// at 30 / 60 / 120 frames a second and 0.5x to 4x in the main loop's own even steps.
//   node scripts/fuzz.mjs [seed from=1] [seed to=10] [secs=150] [sheets=1] [src=<another copy's src>]     ~10 s a seed; exit 1 on a fault
// What must hold: every number finite, gold never below 0 and always what was earned less what was spent, hearts lost only by a leak, no two things
// with one id, nobody alive with no health or over his full health, no foe past the gate or held by a dead man, no wave where nothing happens for
// 240 s, a retry or a resume that gives back all it was given, and nobody writing into the hall numbers everyone shares (getStats, frozen here).
// Each fault prints once, with the seed and the moment to repeat it. `sheets=1`: half the battles with the new figures' shot points (as in a browser).
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const ARGS = process.argv.slice(2), O = Object.fromEntries(ARGS.filter((a) => a.includes("=")).map((a) => a.split("="))), [from = 1, to = 10] = ARGS.filter((a) => !a.includes("="));
const SRC = O.src ? resolve(O.src) : new URL("../src", import.meta.url).pathname, I = (f) => import(`${pathToFileURL(SRC).href}/${f}`);
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k), get length() { return store.size; }, key: (i) => [...store.keys()][i] ?? null };
const { W, H, BASE_SPEED, CASTLE_HP, RALLY_RANGE } = await I("data/constants.js"), M = await I("data/maps.js"), F = await I("data/factions.js"), WV = await I("data/waves.js"), SB = await I("data/sandbox.js");
const { LEVELS } = await I("data/campaign.js"), { weatherFor } = await I("data/weather-plan.js"), { XP_RULES } = await I("data/towerxp.js"), { TOWERS } = await I("data/towers.js"), { ENEMIES } = await I("data/enemies.js");
const P = await I("engine/path.js"), X = await I("engine/weather.js"), U = await I("engine/update.js"), A = await I("engine/actions.js"), T = await I("engine/towers.js"), B = await I("engine/band.js"), ST = await I("engine/sandboxTools.js");
const { emptyWorks, CASTLE_WORKS } = await I("data/castle.js"), BN = await I("data/bands.js"), { prefs } = await I("data/prefs.js");
XP_RULES.gate = false;
const dice = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SECS = +(O.secs || 150);
const kinds = Object.keys(TOWERS), hero = Object.keys(BN.HEROES);
const faults = new Map();
let ctx = "";
const bad = (what, detail) => { const f = faults.get(what); if (f) f.n++; else { faults.set(what, { n: 1, ctx, detail }); console.log(`! ${what}\n     ${ctx}  ${detail || ""}`); } };
const OKINF = new Set(["noHealUntil", "life", "respawnMs", "stay", "respawn", "capDist", "respawnMax", "_front"]);
const finite = (o, name) => { for (const k in o) { const v = o[k]; if (typeof v === "number" && !Number.isFinite(v) && !(v !== v ? false : OKINF.has(k))) bad(`${name}.${k} is ${v}`, JSON.stringify({ type: o.type, kind: o.kind, id: o.id })); } };
const json = (o) => JSON.parse(JSON.stringify(o));
const fresh = (o = {}) => ({ run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, towerXp: {}, gold: 300, lives: 20, wave: 0, phase: "build", castle: emptyWorks(), towers: [], enemies: [], projectiles: [], effects: [], bands: [],
  spawnQueue: [], spawnTimer: 0, speed: 1, paused: false, selectedId: null, buildMode: null, hover: null, time: 0, shake: 0, snapshot: null, cam: { zoom: 1, x: 0, y: 0 }, buildUntil: null, militiaCd: 0, victory: false, rush: false, freeplay: false, ...o });
const deepFreeze = (o) => { if (o && typeof o === "object" && !Object.isFrozen(o)) { Object.freeze(o); for (const k in o) deepFreeze(o[k]); } return o; };
const tot = { ticks: 0, waves: 0, kills: 0, acts: {}, retries: 0, resumes: 0, battles: 0 };

for (let seed = +from; seed <= +to; seed++) {
  const r = dice(seed * 7919 + 13); Math.random = r;
  const pick = (a) => a[Math.floor(r() * a.length)], chance = (p) => r() < p;
  const free = chance(0.35), lv = pick(LEVELS);
  let g, name;
  const sheets = O.sheets && chance(0.5);
  if (sheets) { globalThis.document = globalThis.document || { hidden: false }; prefs.newHeroes = true; } else delete globalThis.document;
  if (free) {
    const pr = pick(SB.PRESETS), set = SB.fromPreset(pr.id, { realm: pick(Object.keys(M.REALMS)) });
    if (chance(0.4)) { set.army = pick([...Object.keys(F.FACTIONS), "all"]); set.script = chance(0.5); }
    if (chance(0.3)) set.weather = pick(SB.WEATHER_CHOICES);
    if (chance(0.2)) { set.speedMul = pick([0.3, 1, 3]); set.countMul = pick([0.2, 1, 3]); }
    const sb = SB.startSandbox(set); M.selectRealm(sb.realm); WV.setWaveWindow(null); X.setLevelWeather(undefined);
    g = fresh({ gold: Math.max(sb.gold, chance(0.6) ? 20000 : 0), lives: sb.lives, wave: chance(0.5) ? Math.floor(r() * 30) : sb.startWave - 1, freeplay: true, rush: sb.autoWaves });
    name = `free ${pr.id} ${sb.realm} ${sb.army}`;
  } else {
    M.selectRealm(lv.realm); SB.endSandbox(lv.chapter.faction); WV.setWaveWindow(lv.window); X.setLevelWeather(weatherFor(lv));
    g = fresh({ gold: chance(0.6) ? 20000 : lv.window.gold || 500, lives: chance(0.5) ? 99999 : 20, wave: chance(0.7) ? Math.floor(r() * lv.window.count) : 0 });
    name = lv.id;
  }
  if (chance(0.6)) for (const k of Object.keys(CASTLE_WORKS)) g.castle[k] = Math.floor(r() * 5);
  const team = [...hero].sort(() => r() - 0.5).slice(0, 1 + (chance(0.5) ? Math.floor(r() * 5) : 0));
  const [gx, gy] = P.PTS[P.PTS.length - 1], talents = () => { const t = {}; for (const h of hero) for (const x of BN.HERO_TALENTS[h] || []) if (chance(0.4)) t[x.id] = Math.floor(r() * 6); return t; };
  team.forEach((k, i) => A.fieldHero(g, k, 1 + Math.floor(r() * 20), gx - 70 - 34 * i, gy, talents()));
  const fps = pick([30, 60, 120]);
  g.speed = pick([1, 1, 2, 4]);
  tot.battles++;
  const spot = () => { const [x, y] = P.posAt(P.TOTAL_LEN * (0.05 + 0.9 * r())); return [x, y]; };
  const act = (n) => { tot.acts[n] = (tot.acts[n] || 0) + 1; };
  const acts = {
    build() { const k = pick(kinds); for (let i = 0; i < 40; i++) { const [x0, y0] = spot(), x = x0 + (r() - 0.5) * 160, y = y0 + (r() - 0.5) * 160; if (A.buildableAt(g, x, y, k)) { if (chance(0.15)) { const pl = A.masterPlans?.(k); A.placeMasterTower(g, k, x, y, pl && chance(0.7) ? pick(pl) : null); } else A.placeTower(g, k, x, y); return; } } },
    up() { const t = pick(g.towers); if (!t) return; if (t.level < 3) A.upgradeTower(g, t); else if (!t.branch) A.branchTower(g, t, pick(["a", "b"])); else if (!t.rank4) A.ascendTower(g, t, pick(["a", "b"])); },
    sell() { const t = pick(g.towers); if (t && g.towers.length > 4) A.sellTower(g, t); },
    rally() { const t = pick(g.towers.filter((x) => x.rally)); if (!t) return; const st = T.getStats(t); if (st.roller) { const [x, y] = spot(); t.rally = { x, y }; } else if (t.kind === "knight") { const [x, y] = spot(), p = P.onRoadNear(x, y, t.x, t.y, RALLY_RANGE); if (p) t.rally = p; } },
    aim() { const t = pick(g.towers); if (!t) return; const st = T.getStats(t); const modes = T.aimModes(t, st).map((m) => m.id ?? m); if (modes.length) t.aim = pick(modes);
      const men = t.kind === "falconry" ? t.birds : t.kind === "gunpowder" ? T.powderCrew(t) : t.kind === "riverwatch" || t.kind === "assassin" ? t.units : null; if (men?.length && modes.length) pick(men).aim = chance(0.3) ? null : pick(modes); },
    solo() { const b = pick(g.towers.filter((t) => t.kind === "band" && T.getStats(t).picks)); if (!b) return; const st = T.getStats(b), o = pick(g.towers); if (o !== b && Math.hypot(o.x - b.x, o.y - b.y) <= st.range) B.pickSolo(b, st, o, g.towers); },
    ability() { const b = pick(A.heroBands(g)); if (!b) return; const a = pick(BN.heroAbilities(b.hero)); const e = pick(g.enemies.filter((x) => !x.dead)); const [x, y] = e && chance(0.8) ? [e.x, e.y] : spot(); A.fireHeroAbility(g, a.id, x, y, b.id); if (chance(0.4) && b.abCd) b.abCd = {}; },
    move() { const b = pick(A.heroBands(g)); if (!b || b.leaving) return; const [x, y] = spot(); b.rally = P.onRoad(x + (r() - 0.5) * 60, y + (r() - 0.5) * 60); },
    militia() { if (chance(0.4)) g.militiaCd = 0; A.callMilitia(g, ...spot()); },
    barricade() { if (chance(0.4)) g.masonCd = 0; A.placeBarricade(g, ...spot()); },
    speed() { g.speed = pick([0.5, 1, 2, 4]); },
    works() { if (!g.freeplay && !g.victory) return; if (chance(0.15)) { A.lowerAllWorks(g); for (let i = 0; i < 5; i++) A.buyCastleWork(g, pick(Object.keys(CASTLE_WORKS))); return; }   // (refunded whole and some bought back in one go, as with the clock stopped)
      if (chance(0.7)) A.buyCastleWork(g, pick(Object.keys(CASTLE_WORKS))); else A.lowerCastleWork(g, pick(Object.keys(CASTLE_WORKS))); },
    swap() { A.swapHero(g, pick(hero), {}, pick(A.heroBands(g))?.id); },
    horn() { if (g.phase === "build") A.startWave(g); },
    summon() { if (free) ST.sandboxSpawn(g, pick(SB.typesOf(SB.SANDBOX)), 1 + Math.floor(r() * 12), chance(0.7) ? 0 : r() * 0.8); },
    sweep() { if (free && chance(0.3)) ST.sandboxClear(g); },
    gold() { if (free) ST.sandboxGold(g, 500); },
    retry() { if (!g.snapshot) return; const was = json(g.snapshot); A.restartWave(g); tot.retries++; const is = json(A.takeSnapshot(g)); cmp(was, is, "retry"); },
    resume() { if (g.phase !== "build" || g.wave < 1 || free) return; const s = json(A.takeSnapshot(g)), lives = g.lives; const n = fresh({ gold: 1, lives, freeplay: g.freeplay }); U.updateGame(n, 1 / 60); n.snapshot = json(s); A.restartWave(n); n.speed = g.speed; g = n; tot.resumes++; cmp(s, json(A.takeSnapshot(g)), "resume"); last = null; },
  };
  let last = null;
  U.updateGame(g, 1 / 60);
  const cmp = (a, b, how) => { for (const q of [a, b]) for (const w of q.barricades || []) { delete w.at; for (const sg of w.segs) delete sg.hitAt; } const w = [], walk = (p, q, at) => { if (w.length > 3) return; if ((p == null && q && typeof q === "object" && !Object.keys(q).length) || (q == null && p && typeof p === "object" && !Object.keys(p).length)) return; if (p && q && typeof p === "object" && typeof q === "object") { for (const k of new Set([...Object.keys(p), ...Object.keys(q)])) walk(p[k], q[k], `${at}.${k}`); return; } if ((p ?? null) !== (q ?? null) && !(typeof p === "number" && typeof q === "number" && Math.abs(p - q) < 1e-6)) w.push(`${at.replace(/\d+/g, "#")}: ${JSON.stringify(p)} -> ${JSON.stringify(q)}`); }; walk(a, b, "snap"); for (const x of w) bad(`${how} loses ${x.split(":")[0]}`, x); };
  const weights = { build: 10, up: 14, sell: 1.2, rally: 2, aim: 3, solo: 1, ability: 6, move: 2, militia: 2, barricade: 2, speed: 0.6, works: 1, swap: 0.3, horn: 1, summon: 1, sweep: 0.3, gold: 0.5, retry: 0.35, resume: 0.5 };
  const names = Object.keys(acts), sum = names.reduce((s, k) => s + weights[k], 0);
  const doOne = () => { let x = r() * sum; for (const k of names) { x -= weights[k]; if (x <= 0) { act(k); ctx = `seed ${seed} ${name} w${g.wave} t${g.time.toFixed(1)} act ${k} ${g.speed}x ${fps}fps${sheets ? " sheets" : ""}`; try { acts[k](); } catch (err) { bad(`throws in ${k}: ${err.message}`, (err.stack || "").split("\n").slice(1, 4).join(" | ")); } return; } } };
  for (let i = 0; i < 60; i++) doOne();
  let holdBad = new Map(), alone = 0, since = 0, waveT = 0, lastWave = -1;
  const end = SECS * fps; let nextAct = 0;
  let battleT = 0;
  for (let f = 0; f < end; f++) {
    if (battleT >= nextAct) { doOne(); nextAct = battleT + 0.2 + r() * 1.6; }
    if (g.phase === "won") { if (chance(0.5)) { g.phase = "build"; g.victory = true; } else break; }
    if (g.phase === "lost") { if (g.snapshot && chance(0.7)) { acts.retry(); g.lives = 99999; } else break; }
    const dt = Math.min(1 / fps * (chance(0.01) ? 4 : 1), 0.07); battleT += dt;
    const steps = Math.min(4, Math.max(1, Math.ceil((dt * g.speed * BASE_SPEED) / 0.034))), was = g.phase;
    for (let i = 0; i < steps && g.phase === was; i++) {
      const b4 = { gold: g.gold + (g.goldCarry || 0), lives: g.lives, leaks: g.run.leaks, kills: g.run.kills, earned: g.run.goldEarned, foes: g.enemies.map((e) => e) };
      ctx = `seed ${seed} ${name} w${g.wave} t${g.time.toFixed(1)} ${g.phase} ${g.speed}x ${fps}fps${sheets ? " sheets" : ""}`;
      for (const t of g.towers) if (t._st) deepFreeze(t._st.st);
      try { U.updateGame(g, dt / steps); } catch (err) { bad(`updateGame throws: ${err.message}`, (err.stack || "").split("\n").slice(1, 4).join(" | ")); g.enemies = []; g.projectiles = []; }
      tot.ticks++;
      const tms = g.time * 1000;
      if (!Number.isFinite(g.gold) || g.gold < 0) bad("gold below 0 or not a number", String(g.gold));
      if (!Number.isFinite(g.lives)) bad("lives not a number", String(g.lives));
      if (!(free && SB.SANDBOX.infiniteGold)) { const d = g.gold + (g.goldCarry || 0) - b4.gold - (g.run.goldEarned - b4.earned); if (Math.abs(d) > 1.01) bad("gold and gold earned disagree", `tick gold ${b4.gold} -> ${g.gold}, earned ${b4.earned} -> ${g.run.goldEarned}`); }
      if (g.lives > b4.lives && !(was === "combat" && g.phase !== "combat")) bad("lives rose by themselves", `${b4.lives} -> ${g.lives}`);
      if (g.lives < b4.lives && g.run.leaks === b4.leaks) bad("lives fell with no leak", `${b4.lives} -> ${g.lives}`);
      const ids = new Set(), men = new Map(), eagles = new Map();
      for (const t of g.towers) { finite(t, "hall"); if (ids.has(t.id)) bad("two things share an id", `hall ${t.id}`); ids.add(t.id); for (const u of t.units || []) { finite(u, "man"); men.set(u.id, [u, t]); if (u.hp > u.maxHp + 0.01 && u.state !== "dead") bad("a man over his full health", `${t.kind} ${u.hp}/${u.maxHp}`); if (u.x < -80 || u.x > W + 80 || u.y < -80 || u.y > H + 80) bad("a man off the board", `${t.kind} ${u.x},${u.y}`); } if (t.eagle) { finite(t.eagle, "eagle"); eagles.set(t.eagle.id, t.eagle); } for (const b of t.birds || []) finite(b, "bird"); if (t.tune) finite(t.tune, "tune"); finite(T.getStats(t), "stats"); }
      for (const b of g.bands || []) for (const u of b.units) { finite(u, "man"); men.set(u.id, [u, b]); if (u.hp > u.maxHp + 0.01 && u.state !== "dead") bad("a man over his full health", `${b.kind} ${b.hero || ""} ${u.hp}/${u.maxHp}`); if (u.x < -80 || u.x > W + 80 || u.y < -80 || u.y > H + 80) bad("a man off the board", `${b.kind} ${u.x},${u.y}`); if (u.hp <= 0 && u.state !== "dead") bad("a man on his feet with no health", `${b.kind} ${b.hero || ""} ${u.hp} ${u.state}`); }
      for (const e of g.enemies) {
        finite(e, "foe");
        if (e.dead) { if (e._fzDead) bad("a dead foe left on the field for two ticks", e.type); e._fzDead = true; continue; }
        if (!(e.hp > 0) && !e.dead) bad("a foe alive with no health", `${e.type} ${e.hp}`);
        if (e.hp > e.maxHp + 0.01) bad("a foe over its full health", `${e.type} ${e.hp}/${e.maxHp}`);
        if (e.dist > P.TOTAL_LEN + 0.5) bad("a foe past the gate", `${e.type} ${e.dist}/${P.TOTAL_LEN}`);
        if (e.bounty < 0) bad("a bounty below 0", e.type);
        if (e.guard < 0) bad("pips below 0", e.type);
        if (e.blockedBy != null) {
          const h = men.get(e.blockedBy), ea = eagles.get(e.blockedBy);
          const why = h ? (h[0].state === "dead" ? "a dead man" : null) : ea ? (ea.hp <= 0 || ea.state === "dead" ? "a dead eagle" : null) : "nobody on the field";
          if (why) { const n = (holdBad.get(e.id) || 0) + 1; holdBad.set(e.id, n); if (n > 4 && g.phase === "combat") bad(`held by ${why} for ticks on end`, `${e.type} blockedBy ${e.blockedBy}`); } else holdBad.delete(e.id);
        }
      }
      for (const p of g.projectiles) finite(p, "shot");
      for (const l of g.logs || []) finite(l, "log");
      for (const t of g.traps || []) finite(t, "trap");
      for (const q of g.grounds || []) finite(q, "ground");
      if (g.castleCd) finite(g.castleCd, "castleCd");
      finite(g, "game"); finite(g.run, "run");
      if (g.effects.length > 6000) bad("effects piling up", String(g.effects.length));
      for (const k of ["projectiles", "grounds", "traps", "strikes", "blastHits", "ghastHits", "logs", "corpses"]) if ((g[k] || []).length > 3000) bad(`${k} piling up`, String(g[k].length));
      if (g.phase === "combat") {
        if (lastWave !== g.wave) { lastWave = g.wave; waveT = g.time; since = g.time; }
        const sig = g.enemies.reduce((s, e) => s + (e.neutral ? 0 : 1), 0) + g.spawnQueue.length * 1000;
        if (sig !== last) { last = sig; since = g.time; }
        if (g.time - since > 240) { bad("a wave where nothing has fallen or come for 240 s", g.enemies.slice(0, 5).map((e) => `${e.type} d${e.dist.toFixed(0)} hp${e.hp.toFixed(0)}/${e.maxHp.toFixed(0)} by${e.blockedBy} g${e.guard}`).join("; ")); since = g.time; g.enemies = []; g.spawnQueue = []; }
      } else lastWave = -1;
      if (was === "combat" && g.phase === "build") tot.waves++;
    }
  }
  tot.kills += g.run.kills;
}
console.log(`${tot.battles} battles, ${tot.ticks} ticks, ${tot.waves} waves cleared, ${tot.kills} kills, ${tot.retries} retries, ${tot.resumes} resumes; ${faults.size} kinds of fault`);
console.log("acts", JSON.stringify(tot.acts));
for (const [k, f] of faults) console.log(`  ${f.n}x ${k}  | first: ${f.ctx} ${String(f.detail).slice(0, 260)}`);
process.exit(faults.size ? 1 : 0);
