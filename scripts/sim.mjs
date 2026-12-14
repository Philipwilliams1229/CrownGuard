// ============ HEADLESS SIM ============
// Runs whole campaign levels (or free-play runs) with no browser: a scripted
// commander places and upgrades towers each build phase, then the real engine
// fights the real waves at fixed timesteps. Reports leaks, lives and gold per
// wave so balance changes can be judged in seconds.
//
//   node scripts/sim.mjs --level gw3          one level
//   node scripts/sim.mjs --all                every campaign level
//   node scripts/sim.mjs --free ember iron    free play: realm + faction
//   node scripts/sim.mjs --all --quiet        one line per level
//   node scripts/sim.mjs --chapter iron       every level of one chapter
//   node scripts/sim.mjs --sandbox flood --realm muster --to 30
//                                             a Free Play sandbox preset
//   node scripts/sim.mjs --free rimewatch rime --window 1,18,15 --gold 500 --endure
//                                             a free board played as a campaign level
//                                             (--window from,to,count; --gold start purse)
//   ... --no-landings --no-weather --no-freeze   zone IV's mechanics off (data/zone-flags.js)
//   ... --weather fog:0.8 | none            any weather at a strength, over the plan (data/weather-plan.js)
//   ... --wx-trace                          print the weather's k as each wave opens
//
// The commander is deliberately a decent player, not a perfect one: it values
// road coverage, keeps a knight post near the front, mixes physical and magic,
// and spends its gold every build phase.

// profile.js expects a browser; give it an empty pantry to read from
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const after = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : null;
};

// Deterministic runs: the engine reaches for Math.random (lanes, scatter of
// grapeshot). Seed it so two sims of the same build agree.
const mulberry = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const SEED = Number(after("seed")) || 20260808;
let rng = mulberry(SEED);
Math.random = () => rng();

const { W, H, CASTLE_HP, RALLY_RANGE } = await import("../src/data/constants.js");
const { selectRealm, REALMS } = await import("../src/data/maps.js");
const { selectFaction, FACTIONS } = await import("../src/data/factions.js");
const { setWaveWindow, scriptedWaves, victoryWave } = await import("../src/data/waves.js");
const { startSandbox, endSandbox, fromPreset, PRESETS } = await import("../src/data/sandbox.js");
const { TOWERS } = await import("../src/data/towers.js");
const { TOTAL_LEN, posAt, nearestOnPath } = await import("../src/engine/path.js");
// zone IV's master switches: measure a board with and without each mechanic
const { MECH } = await import("../src/data/zone-flags.js");
// a campaign level's weather comes from the plan (data/weather-plan.js); a free run's from its realm
const { setLevelWeather } = await import("../src/engine/weather.js");
const { weatherFor } = await import("../src/data/weather-plan.js");
if (flag("no-landings")) MECH.landings = false;
if (flag("no-weather")) MECH.weather = false;
if (flag("no-freeze")) MECH.freeze = false;
const { updateGame } = await import("../src/engine/update.js");
const { startWave, placeTower, upgradeTower, branchTower, ascendTower, buildableAt, fieldHero, callMilitia, heroBand, heroBands, placeBarricade } = await import("../src/engine/actions.js");
const { PTS } = await import("../src/engine/path.js");
const { heroXpAt, heroLevelOf } = await import("../src/data/bands.js");
// --hero aldric|wren|osric|hale|ysolde|none : who rides with the commander (default: Sir Aldric,
// because a real player always has one). --no-militia skips the free farmers.
const HERO = after("hero") || "aldric";
let HERO_OFF = false;
// --hero-at F : post the hero at fraction F of the road (default 0.95, just
// before the gate); ~0.5-0.7 is where a player stands him in the thick of it
const HERO_AT = Number(after("hero-at")) || 0;
const MILITIA_ON = !flag("no-militia");
// --endure: the castle cannot fall. Every wave is fought to its end and the
// castle damage it caused is recorded instead — a stable difficulty curve,
// where "which wave did it die on" swings with every roll of the dice.
const ENDURE = flag("endure");
// --perf: time the engine tick per wave (mean / worst ms, most foes alive)
let PERF = flag("perf") ? { sum: 0, n: 0, max: 0, foes: 0 } : null;
const { CHAPTERS, LEVELS, towerUnlocked, expectedHeroXp } = await import("../src/data/campaign.js");
// --hero-level auto|N: the hero's LASTING level (art/briefs/hero-progression.md). auto (the default):
// what a decent player's hero has on arriving at the level (campaign.js expectedHeroXp); 1 in Free Play.
const HERO_LEVEL = after("hero-level") || "auto";
// which halls the commander may raise on this level: everything earned by
// clearing the levels before it (free play: everything)
let UNLOCKED = null;
let CUR_LEVEL = null;   // the campaign level being played (for --hero-level auto)
const setUnlocksFor = (levelId) => {
  CUR_LEVEL = levelId || null;
  if (!levelId) { UNLOCKED = null; return; }
  const cleared = {};
  for (const l of LEVELS) { if (l.id === levelId) break; cleared[l.id] = true; }
  UNLOCKED = new Set(Object.keys(TOWERS).filter((k) => towerUnlocked(k, { cleared })));
};
const { recomputePerks } = await import("../src/data/profile.js");
// the commander plays like a veteran: tower XP gates the paths and finals in
// the game, but the sims buy whatever they like unless --xp-gate is given
const { XP_RULES } = await import("../src/data/towerxp.js");
XP_RULES.gate = flag("xp-gate");
const { SKILLS } = await import("../src/data/skills.js");

// ---- veterancy --------------------------------------------------------
// A player who has marched this deep has stars in the trees. Model that:
// rank `t1` in both tier-1 nodes of every tower, `t2` in both tier-2s.
const applyVeterancy = (t1, t2 = 0) => {
  const perks = {};
  for (const [kind, tree] of Object.entries(SKILLS)) {
    perks[kind] = {};
    for (const n of tree.nodes) {
      if (n.tier === 1 && t1 > 0) perks[kind][n.id] = Math.min(3, t1);
      if (n.tier === 2 && t2 > 0) perks[kind][n.id] = Math.min(3, t2);
    }
  }
  recomputePerks({ perks });
};

// ---- the commander ----------------------------------------------------

// Sample the road once per realm: points every 6px, used to score coverage.
let roadPts = [];
const sampleRoad = () => {
  roadPts = [];
  for (let d = 0; d < TOTAL_LEN; d += 6) roadPts.push(posAt(d));
};

// How much road a tower at (x,y) with reach r would command.
const coverage = (x, y, r) => {
  let n = 0;
  for (const [px, py] of roadPts) {
    const dx = px - x, dy = py - y;
    if (dx * dx + dy * dy <= r * r) n++;
  }
  return n;
};

// The best legal build spot for reach r — densest road coverage wins, with a
// slight pull toward the middle of the road's length so defence layers.
const bestSpot = (g, r, frontBias = 0, kind = null) => {
  let best = null, bs = -1;
  for (let y = 28; y < H - 20; y += 12) {
    for (let x = 24; x < W - 24; x += 12) {
      if (!buildableAt(g, x, y, kind)) continue;
      let score = coverage(x, y, r);
      if (frontBias) {
        // early road is worth more to a knight post: leaks die at the gate
        const [sx, sy] = posAt(TOTAL_LEN * frontBias);
        score -= Math.hypot(x - sx, y - sy) * 0.05;
      }
      if (score > bs) { bs = score; best = [x, y]; }
    }
  }
  return best;
};

// Two army doctrines, the way a player adapts to what marches:
//   swarm — storms of small hits + poison; eats hordes, struggles vs wards
//   burst — few colossal blows; cracks shields, wards and champions
const PLANS = {
  swarm: {
    build: ["archer", "knight", "wizard", "archer", "catapult", "support", "wizard", "archer", "knight", "catapult", "spiker", "wizard", "archer", "wizard", "spiker", "catapult", "support", "archer", "wizard", "knight"],
    branch: { archer: "a", knight: "a", wizard: "a", catapult: "b", spiker: "a", support: "a" },
    ascend: { archer: "a", knight: "b", wizard: "b", catapult: "a", spiker: "a", support: "a" },
  },
  burst: {
    build: ["archer", "knight", "wizard", "catapult", "archer", "support", "wizard", "catapult", "knight", "archer", "wizard", "catapult", "archer", "wizard", "catapult", "support", "archer", "wizard", "knight", "catapult"],
    branch: { archer: "b", knight: "a", wizard: "b", catapult: "a", spiker: "b", support: "a" },
    ascend: { archer: "b", knight: "a", wizard: "b", catapult: "b", spiker: "a", support: "b" },
  },
};
let PLAN = PLANS.swarm;

// The cheapest step a tower could take right now: [cost, do-it]. Nothing
// affordable (or the tower is finished) comes back null.
const nextStep = (g, t) => {
  const def = TOWERS[t.kind];
  if (!t.branch && t.level < 3) {
    const cost = def.levels[t.level].cost;
    return [cost, () => upgradeTower(g, t)];
  }
  if (!t.branch && t.level >= 3) {
    const key = PLAN.branch[t.kind];
    return [def.branches[key].cost, () => branchTower(g, t, key)];
  }
  if (t.branch && !t.rank4 && def.branches[t.branch].rank4) {
    const key = PLAN.ascend[t.kind];
    const r4 = def.branches[t.branch].rank4[key];
    if (r4) return [r4.cost, () => ascendTower(g, t, key)];
  }
  return null;
};

// Place the plan's next tower with a player's touches: knights rally ON the
// road, splash towers watch for the thickest crowd.
const placeNext = (g) => {
  const wanted = PLAN.build.filter((k) => !UNLOCKED || UNLOCKED.has(k));
  const next = wanted[g.towers.length];
  if (!next || g.gold < TOWERS[next].cost) return false;
  const r = next === "knight" ? 120 : TOWERS[next].levels[0].range;
  const spot = bestSpot(g, r, next === "knight" ? 0.35 : 0, next);
  if (!spot) return false;
  placeTower(g, next, spot[0], spot[1]);
  const t = g.towers[g.towers.length - 1];
  if (t.kind === "knight") {
    const p = nearestOnPath(t.x, t.y);
    if (p.d <= RALLY_RANGE) t.rally = { x: p.x, y: p.y };
  }
  if (t.kind === "wizard" || t.kind === "catapult") t.aim = "most";
  return true;
};

const commander = (g) => {
  let acted = true;
  while (acted) {
    acted = false;
    // 1. a working core first: the first four towers go up before any polish
    if (g.towers.length < 4) {
      if (placeNext(g)) { acted = true; continue; }
      break;
    }
    // 2. then CONCENTRATE: take the cheapest upgrade step available anywhere
    let best = null;
    for (const t of g.towers) {
      const step = nextStep(g, t);
      if (step && g.gold >= step[0] && (!best || step[0] < best[0])) best = step;
    }
    if (best) { best[1](); acted = true; continue; }
    // 3. only fat surplus buys breadth — a new tower plus change for its levels
    const wantedNext = PLAN.build.filter((k) => !UNLOCKED || UNLOCKED.has(k))[g.towers.length];
    if (wantedNext && g.gold >= TOWERS[wantedNext].cost + 250) {
      if (placeNext(g)) acted = true;
    }
  }
};

// ---- one run ----------------------------------------------------------

const freshGame = (gold) => ({
  run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, towerXp: {},
  gold, lives: CASTLE_HP, wave: 0, phase: "build",
  towers: [], enemies: [], projectiles: [], effects: [],
  spawnQueue: [], spawnTimer: 0, speed: 4, paused: false,
  selectedId: null, buildMode: null, hover: null, time: 0, shake: 0, snapshot: null,
  cam: { zoom: 1, x: 0, y: 0 }, buildUntil: null, buildMenuOpen: false, victory: false, rush: false,
  bands: [], militiaCd: 0,
});

const DT = 1 / 30;

// --check-wall: a siege ram walls off the road. Every tick, note who stands
// behind each live ram; if any of them is ever found ahead of it, count a pass.
const WALLCHK = flag("check-wall");
const WALL = { behind: new Map(), passes: 0, rams: 0, jam: 0, maxRamsAtOnce: 0 };
function wallCheck(g) {
  const rams = g.enemies.filter((e) => !e.dead && e.roadBlock);
  WALL.maxRamsAtOnce = Math.max(WALL.maxRamsAtOnce, rams.length);
  for (const w of rams) {
    let jam = 0;
    for (const e of g.enemies) {
      if (e.dead || e === w || e.flying || e.mounted) continue;
      const was = WALL.behind.get(w.id + ":" + e.id);
      if (e.dist < w.dist) { WALL.behind.set(w.id + ":" + e.id, true); if (e.dist > w.dist - w.roadBlock - 8) jam++; }
      else if (was && !e.swimming) { WALL.passes++; WALL.behind.delete(w.id + ":" + e.id); }
    }
    WALL.jam = Math.max(WALL.jam, jam);
  }
}

function runOnce(opts, quiet, planName) {
  let { realm, faction, window: win, gold, waves, vet = 0 } = opts;
  rng = mulberry(SEED);              // same dice for every level
  PLAN = PLANS[planName];
  selectRealm(realm);
  selectFaction(faction);
  setWaveWindow(win || null);
  // --weather kind:strength | none  overrides the plan / the realm (engine/weather.js)
  const wxArg = after("weather");
  setLevelWeather(wxArg ? (wxArg === "none" ? null : { kind: wxArg.split(":")[0], strength: Number(wxArg.split(":")[1] ?? 1) }) : opts.lv ? weatherFor(opts.lv) : undefined);
  let SB = null;
  if (opts.sandbox) { SB = startSandbox(fromPreset(opts.sandbox, { realm })); gold = SB.gold; } else endSandbox(faction);
  applyVeterancy(Math.min(3, vet), Math.max(0, vet - 3));
  sampleRoad();
  const g = freshGame(gold);
  // --levy N: the Levy works at tier N (castle.js militia), so the horn raises that band
  if (after("levy")) g.castle = { archers: 0, ballista: 0, guards: 0, masons: 0, wizards: 0, militia: Number(after("levy")) };
  // --works wizards:3,guards:3 (castle.js work keys and tiers): those castle works stand
  if (after("works")) { g.castle = g.castle || { archers: 0, ballista: 0, guards: 0, masons: 0, wizards: 0, militia: 0 }; for (const kv of after("works").split(",")) { const [k, v] = kv.split(":"); g.castle[k] = Number(v); } }
  if (SB) { g.lives = SB.lives; g.wave = SB.startWave - 1; if (!SB.hero) HERO_OFF = true; }
  // the hero waits before the gate, like the game puts him; the commander
  // parks him a little up the road so he meets what the towers let through
  const [gx, gy] = PTS[PTS.length - 1];
  if (HERO !== "none" && !HERO_OFF) {
    // --hero a,b: several heroes (art/briefs/two-heroes.md), each posted 40 steps further up the road
    HERO.split(",").forEach((k, i) => {
      const bx = HERO_LEVEL === "auto" ? (CUR_LEVEL ? expectedHeroXp(CUR_LEVEL) : 0) : heroXpAt(Number(HERO_LEVEL) || 1);
      const b = fieldHero(g, k, heroLevelOf(bx).level, gx - 70 - 34 * i, gy + (gy > H / 2 ? -50 : 50), {}, bx);
      const [hx, hy] = HERO_AT ? posAt(TOTAL_LEN * HERO_AT - 40 * i) : posAt(TOTAL_LEN - 110 - 40 * i);
      if (b) b.rally = { x: hx, y: hy };
    });
  }
  const total = waves ?? (SB ? (Number.isFinite(victoryWave()) ? victoryWave() : Number(after("to")) || 30) : scriptedWaves());
  let ticks = 0;
  const MAX_TICKS = 30 * 60 * 60; // one simulated hour — a stuck run bails out

  while (g.phase !== "lost" && !g.victory && ticks < MAX_TICKS && !(SB && g.wave >= total && g.phase === "build")) {
    if (g.phase === "build") {
      commander(g);
      if (ENDURE) g.lives = 999;
      const livesBefore = g.lives;
      // --wx-trace: the weather's strength as each wave opens (the fog's fade)
      if (flag("wx-trace") && g.weather) (g.wxTrace ||= []).push(`${g.wave + 1}:${g.weather.k.toFixed(2)}`);
      startWave(g);
      const foes = g.spawnQueue.length, t0 = g.time, earned0 = g.run.goldEarned;
      // fight the whole wave
      while (g.phase === "combat" && ticks < MAX_TICKS) {
        if (PERF) {
          const t0p = performance.now();
          updateGame(g, DT);
          const dtp = performance.now() - t0p;
          PERF.sum += dtp; PERF.n++; if (dtp > PERF.max) PERF.max = dtp;
          if (g.enemies.length > PERF.foes) PERF.foes = g.enemies.length;
        } else updateGame(g, DT);
        ticks++;
        // CG_STUCK_DUMP=1: a wave still going after 400 game seconds prints every
        // foe, hall and band (who holds whom, shields, stuns) and stops the run
        if (process.env.CG_STUCK_DUMP && g.time - t0 > 400 && !g._dumped) {
          g._dumped = 1;
          console.log("STUCK DUMP wave", g.wave, "queue", g.spawnQueue.length, "phase", g.phase, "lives", g.lives);
          for (const e of g.enemies) console.log(JSON.stringify({ id: e.id, type: e.type, dead: e.dead, hp: Math.round(e.hp), dist: Math.round(e.dist), x: Math.round(e.x), y: Math.round(e.y), blockedBy: e.blockedBy, engaged: e.engaged, sw: e.swimming, fl: e.flying, air: !!e.airFight, stun: e.stunUntil > g.time * 1000, guard: e.guard, speed: e.speed }));
          for (const t of g.towers) console.log("tower", t.id, t.kind, t.level, t.branch || "", t.rank4 || "", Math.round(t.x), Math.round(t.y), t.units ? JSON.stringify(t.units.map((u) => [u.id, u.state, Math.round(u.hp), u.targetId])) : "");
          for (const bd of g.bands || []) console.log("band", bd.id, bd.kind, JSON.stringify(bd.units.map((u) => [u.id, u.state, Math.round(u.hp), u.targetId, Math.round(u.x), Math.round(u.y)])));
          process.exit(0);
        }
        if (WALLCHK) wallCheck(g);
        // the militia horn, blown at the road's last bend whenever it's ready
        // and something is on the road worth blowing it for
        // the Masons' barricade (castle.js masons), set near the gate whenever the masons are ready
        if ((g.masonCd || 0) <= 0 && g.castle?.masons && g.enemies.some((e) => !e.dead && e.dist > TOTAL_LEN * 0.5)) {
          for (const back of [100, 130, 160, 200, 240]) { const [bx, by] = posAt(TOTAL_LEN - back); if (placeBarricade(g, bx, by)) break; }
        }
        if (MILITIA_ON && (g.militiaCd || 0) <= 0 && g.enemies.some((e) => !e.dead && e.dist > TOTAL_LEN * 0.5)) {
          const [mx, my] = posAt(TOTAL_LEN - 150);
          callMilitia(g, mx, my);
        }
      }
      (g.bleed ||= []).push(livesBefore - g.lives);
      if (PERF) { console.log(`   perf w${g.wave}: ${(PERF.sum / Math.max(1, PERF.n)).toFixed(2)}ms mean, ${PERF.max.toFixed(1)}ms worst, ${PERF.foes} foes alive at most`); PERF = { sum: 0, n: 0, max: 0, foes: 0 }; }
      if (!quiet) {
        const leaked = livesBefore - g.lives;
        const mark = leaked === 0 ? "  " : leaked <= 2 ? "! " : "!!";
        const hb0 = heroBand(g);
        console.log(`  ${mark} wave ${String(g.wave).padStart(2)}/${total}  leaked ${String(leaked).padStart(2)}  lives ${String(g.lives).padStart(2)}  gold ${String(Math.round(g.gold)).padStart(5)}  foes ${String(foes).padStart(3)}  +${String(Math.round(g.run.goldEarned - earned0)).padStart(4)}g  ${Math.round(g.time - t0)}s${hb0 ? `  hero L${hb0.level} k${hb0.kills || 0} ${hb0.units[0].state}` : ""}`);
      }
    } else {
      updateGame(g, DT);
      ticks++;
    }
  }

  const result = g.victory ? "WON" : g.phase === "lost" ? "LOST" : "STUCK";
  const towers = g.towers.map((t) => `${t.kind}${t.level}${t.branch || ""}${t.rank4 || ""}`).join(" ") + heroBands(g).map((hb) => ` + ${hb.name} L${hb.level}`).join("");
  if (flag("ledger")) console.log("   ledger: " + g.towers.map((t) => ({ n: `${t.kind}${t.level}${t.branch || ""}${t.rank4 || ""}`, d: t.dmgOut || 0, k: t.kills || 0 }))
    .sort((a, b) => b.d - a.d).map((x) => `${x.n} ${Math.round(x.d / 1000)}k/${x.k}`).join("  "));
  // --xp: what each hall type learned over the level (data/towerxp.js)
  if (flag("xp")) console.log("   tower xp: " + Object.entries(g.towerXp || {}).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${Math.round(n)}`).join("  "));
  const zs = g.zoneStats;
  const zone = (zs ? ` | ships ${zs.ships} sunk ${zs.sunk} landed ${zs.landed} lost ${zs.lost} shrouds ${zs.shrouds}${Object.entries(zs).filter(([k]) => !["ships", "sunk", "landed", "lost", "shrouds"].includes(k)).map(([k, v]) => ` ${k} ${v}`).join("")}` : "")
    + (g.reformed ? ` | reformed ${g.reformed}` : "")
    // --hero-xp: each hero's level and the whole xp it earned this battle (art/briefs/hero-progression.md)
    + (flag("hero-xp") ? heroBands(g).map((hb) => ` | ${hb.hero} L${hb.level} learned ${Math.round(hb.gain || 0)}`).join("") + ` pool ${Math.round(g.xpPool || 0)}` : "")
    + (g.lieutSeen ? ` | lieutenant: seen ${g.lieutSeen} slams ${g.lieutSlams || 0} hurls ${g.lieutHurls || 0}` : "")
    + (g.wallCasts ? ` | wizard-casts ${g.wallCasts}` : "") + (g.sweeps ? ` | sweeps ${g.sweeps}` : "") + (g.netted ? ` | netted ${g.netted}` : "") + (g.rowsSet ? ` | barricades ${g.rowsSet}` : "")
    + (g.wxTrace ? ` | ${g.weather?.kind} k at each horn ${g.wxTrace.join(" ")}` : "")
    + (g.squalls ? ` | ${g.weather?.kind || "weather"} x${g.squalls}${g.bolts ? ` bolts ${g.bolts}` : ""}${g.boltArcs ? ` arcs ${g.boltArcs}` : ""}${g.duds ? ` duds ${g.duds}` : ""}${g.hallsStruck ? ` halls-struck ${g.hallsStruck}` : ""}${g.spooked ? ` spooked ${g.spooked}` : ""}${g.poolStrikes ? ` pool-strikes ${g.poolStrikes} (${g.poolHits || 0} hit)` : ""}${g.rocks ? ` rocks ${g.rocks} halls-burned ${g.hallsBurned || 0}` : ""}` : "");
  return { zone, bleed: g.bleed || [], result, wave: g.wave, total, lives: g.lives, leaked: CASTLE_HP - g.lives, towers, plan: planName, gold: Math.round(g.gold), earned: Math.round(g.run?.goldEarned || 0) };
}

// A level gets a real player's persistence: the faction's natural doctrine
// first, and if the castle falls, the other doctrine. Best attempt counts.
function runLevel(opts, quiet) {
  if (ENDURE) {
    const out = ["swarm", "burst"].map((pl) => runOnce(opts, true, pl));
    // a run that never finished (a wave that could not end) is flagged, so it
    // can't pass for a run that bled little
    const line = (r) => `${r.plan.padEnd(5)} bled ${String(r.bleed.reduce((a, b) => a + b, 0)).padStart(3)}${r.result === "STUCK" ? `  STUCK at wave ${r.wave}/${r.total}` : ""}  [${r.bleed.join(" ")}]${r.zone}`;
    console.log(`${opts.name.padEnd(28)} ${line(out[0])}\n${"".padEnd(28)} ${line(out[1])}`);
    return { name: opts.name, ...out[0] };
  }
  const first = opts.faction === "iron" ? "burst" : "swarm";
  const second = first === "burst" ? "swarm" : "burst";
  let r = runOnce(opts, quiet, first);
  if (r.result !== "WON") {
    const r2 = runOnce(opts, quiet, second);
    if (r2.result === "WON" || r2.lives > r.lives || (r2.lives === r.lives && r2.wave > r.wave)) r = r2;
  }
  const { name } = opts;
  console.log(`${r.result === "WON" ? "✔" : "✘"} ${name} [${r.plan}]: ${r.result} — wave ${r.wave}/${r.total}, lives ${r.lives}/${CASTLE_HP} (leaked ${r.leaked}), gold left ${r.gold} of ${r.earned} earned, army: ${quiet ? r.towers.split(" + ")[0].split(" ").length + " towers" + (r.towers.includes(" + ") ? " + " + r.towers.split(" + ")[1] : "") : r.towers}`);
  return { name, ...r };
}

// ---- CLI --------------------------------------------------------------

const quiet = flag("quiet");
const results = [];

if (flag("all") || after("chapter")) {
  for (const lv of LEVELS) {
    if (after("chapter") && lv.chapter.id !== after("chapter")) continue;
    const idx = LEVELS.findIndex((l) => l.id === lv.id);
    setUnlocksFor(lv.id);
    results.push(runLevel({
      realm: lv.realm, faction: lv.chapter.faction, window: lv.window, lv,
      gold: lv.gold, name: `${lv.id} ${lv.name}`, vet: Math.floor(idx / 2),
    }, quiet));
  }
  const won = results.filter((r) => r.result === "WON").length;
  console.log(`\n==== ${won}/${results.length} levels held ====`);
  for (const r of results) {
    if (r.result !== "WON") console.log(`  FELL: ${r.name} at wave ${r.wave}/${r.total}`);
    else if (r.leaked > 6) console.log(`  BLED: ${r.name} leaked ${r.leaked}`);
  }
} else if (after("sandbox")) {
  const ids = after("sandbox") === "all" ? PRESETS.map((p) => p.id) : [after("sandbox")];
  for (const id of ids) {
    const realm = after("realm") || "greenwood";
    const r = runOnce({ realm, faction: "greenwood", window: null, gold: 250, name: `sandbox ${id}`, sandbox: id }, true, "swarm");
    console.log(`sandbox ${id.padEnd(12)} ${realm}: ${r.result === "STUCK" ? "HELD" : r.result} — wave ${r.wave}/${r.total}, lives ${r.lives}, gold ${r.gold}, army ${r.towers}`);
  }
} else if (flag("free")) {
  const realm = after("free") || "greenwood";
  const factionArg = args[args.indexOf("--free") + 2];
  const faction = factionArg && !factionArg.startsWith("--") ? factionArg : (REALMS[realm]?.id === realm ? "greenwood" : "greenwood");
  const win = after("window") ? (([from, to, count]) => ({ from, to, count }))(after("window").split(",").map(Number)) : null;
  runLevel({ realm, faction, window: win, gold: Number(after("gold")) || 400, name: `free ${realm} vs ${faction}${win ? ` w${win.from}-${win.to}x${win.count}` : ""}` }, quiet);
} else if (after("level")) {
  const lv = LEVELS.find((l) => l.id === after("level"));
  if (!lv) { console.error(`no such level: ${after("level")} — ids are ${LEVELS.map((l) => l.id).join(", ")}`); process.exit(1); }
  const idx = LEVELS.findIndex((l) => l.id === lv.id);
  setUnlocksFor(lv.id);
  runLevel({
    realm: lv.realm, faction: lv.chapter.faction, window: lv.window, lv,
    gold: lv.gold, name: `${lv.id} ${lv.name}`, vet: Math.floor(idx / 2),
  }, quiet);
} else {
  console.log("usage: node scripts/sim.mjs --level <id> | --all [--quiet] | --free <realm> [faction]");
  console.log(`levels: ${LEVELS.map((l) => l.id).join(", ")}`);
}

if (WALLCHK) console.log(`wall check: ${WALL.passes} passes of a live ram, ${WALL.maxRamsAtOnce} ram(s) at most on the road, up to ${WALL.jam} foes jammed in its lee`);
