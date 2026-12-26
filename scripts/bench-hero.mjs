// ============ LONE-HERO BENCH ============
// One hero alone on the road, held at one level, a steady stream of foes walking at him, the real engine: what he deals,
// how many foes he keeps standing, how often he is down and what gets past. For judging the heroes against each other
// (bench-hall.mjs is the same idea for halls). Followers join at 10 and 15 as in the game (--alone leaves them out).
//   node scripts/bench-hero.mjs [--levels 1,5,10,15] [--mix boss,crowd,armor,iron,undead,air] [--heroes aldric,hale]
//   --quiet-hands   abilities never fired       --talents max   every talent at full rank      --secs 90  --seeds 3  --json
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const args = process.argv.slice(2), after = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
let s0 = 1; Math.random = () => { s0 = (s0 + 0x6d2b79f5) | 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const { selectRealm } = await import("../src/data/maps.js");
const { selectFaction } = await import("../src/data/factions.js");
const { TOTAL_LEN, posAt } = await import("../src/engine/path.js");
const { updateGame, spawnAt } = await import("../src/engine/update.js");
const A = await import("../src/engine/actions.js");
const { HEROES, HERO_TALENTS, HERO_RETINUE, heroAbilities } = await import("../src/data/bands.js");

const LV = after("levels", "1,5,10,15").split(",").map(Number), SECS = +after("secs", 90), SEEDS = +after("seeds", 3), HANDS = !args.includes("--quiet-hands"), ALONE = args.includes("--alone");
if (ALONE) for (const r of Object.values(HERO_RETINUE)) r.at = [];
const WHO = after("heroes", Object.keys(HEROES).join(",")).split(",");
// foes' health and pace of arrival grow with the hero's level, about as a campaign level's waves do
const MULT = (l) => 1 + (l - 1) * 0.16;
const MIXES = {
  boss: { gap: 1e9, cycle: ["troll"], hp: 40 },                                            // one great body, never felled: his blows on one foe
  crowd: { gap: 700, cycle: ["goblin", "goblin", "orc", "goblin", "wolf", "goblin", "skeleton"] },
  armor: { gap: 1800, cycle: ["armored", "orc", "sergeant", "armored"] },
  iron: { gap: 1100, cycle: ["levy", "levy", "crossbow", "levy", "sergeant", "levy", "chaplain"] },
  undead: { gap: 900, cycle: ["skeleton", "ghoul", "skeleton", "skeleton", "wraith", "ghoul"] },
  air: { gap: 700, cycle: ["bat"] },
};
const MIX = after("mix", Object.keys(MIXES).join(",")).split(",");

// (a wave of the engine's own, should one ever start, is not part of the stream)
const own = (g) => { g.enemies = g.enemies.filter((e) => e.dist >= 0.5 * TOTAL_LEN - 200 || e.dead); };
const run = (key, level, mixId, seed) => {
  s0 = seed * 7919 + level;
  selectRealm("greenwood"); selectFaction("greenwood");
  const mix = MIXES[mixId], mult = MULT(level) * (mix.hp || 1), at = 0.5 * TOTAL_LEN;
  const g = { run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, gold: 0, lives: 1e6, wave: 10, phase: "combat", towers: [], enemies: [], projectiles: [], effects: [], spawnQueue: [], spawnTimer: 0, speed: 1, paused: false, time: 0, shake: 0, cam: { zoom: 1, x: 0, y: 0 }, bands: [], militiaCd: 0, freeplay: true };
  const tal = after("talents") === "max" ? Object.fromEntries(HERO_TALENTS[key].map((t) => [t.id, 5])) : {};
  const [x, y] = posAt(at), b = A.fieldHero(g, key, level, x, y, tal), u = b.units[0];
  let next = 0, k = 0, dealt = 0, held = 0, still = 0, down = 0, n = 0, deaths = 0, was = u.state, first = null, sent = 0, past = 0;
  const gone = new Set();
  while (g.time < SECS) {
    while (g.time * 1000 >= next) { const type = mix.cycle[k++ % mix.cycle.length]; const c0 = g.enemies.length; spawnAt(g, type, mult, 0, g.time * 1000); for (const e of g.enemies.slice(c0)) { e.dist = at - 170; sent += e.maxHp; if (mixId === "boss") e.regen = 0; } next += mix.gap; }
    g.phase = "combat"; g.wave = 10; g.spawnQueue = []; g.buildUntil = null;   // (an empty road is not the end of a wave)
    b.level = level; b.xp = 0;
    if (HANDS && u.state !== "dead") for (const a of heroAbilities(key)) {
      if (A.heroAbilityState(b, a).state !== "ready") continue;
      const st = b.st.abil[a.id], L = g.enemies.filter((e) => !e.dead && Math.hypot(e.x - u.x, e.y - u.y) < (a.aim === "none" ? Math.min(60, st.r || 60) : 130));
      if (L.length < (mixId === "boss" ? 1 : 3)) continue;
      const big = L.reduce((m, e) => (e.hp > m.hp ? e : m)), mid = L.reduce((m, e) => { const c = L.filter((o) => Math.hypot(o.x - e.x, o.y - e.y) < 50).length; return c > m.c ? { e, c } : m; }, { c: 0 }).e;
      const T = a.id === "heart" ? big : mid; A.fireHeroAbility(g, a.id, T.x, T.y, b.id);
      if (a.id === "charge") b.back = g.time + 4;
    }
    if (b.back && g.time > b.back) { b.back = 0; b.rally = { x, y }; }
    if (mixId === "boss") for (const e of g.enemies) e.dist = Math.min(e.dist, at - 10);   // (he stays in reach whoever is down: this row is damage on one foe)
    const pre = g.enemies.map((e) => [e, Math.max(0, e.hp), e.dist]);
    updateGame(g, 1 / 30); own(g); g.effects.length = 0; g.lives = 1e6; n++;
    for (const [e, hp, d] of pre) { const h = Math.max(0, e.hp); if (h < hp && !gone.has(e)) dealt += hp - h; if (!e.dead && e.dist > at + 170 && !gone.has(e)) { gone.add(e); past += e.hp; e.dead = true; } }
    g.enemies = g.enemies.filter((e) => !gone.has(e));
    const mine = new Set(g.bands.flatMap((o) => o.units.map((m) => m.id)));
    held += g.enemies.filter((e) => e.blockedBy != null && mine.has(e.blockedBy)).length;
    still += g.enemies.filter((e) => !e.dead && (e.blockedBy != null || e.stunUntil > g.time * 1000)).length;
    if (u.state === "dead") { down++; if (was !== "dead") { deaths++; first ??= g.time; } } was = u.state;
  }
  return { dps: dealt / g.time, held: held / n, still: still / n, down: down / n * 100, deaths, first: first ?? SECS, past: past / Math.max(1, sent) * 100 };
};
const out = {};
for (const m of MIX) {
  console.log(`\n${m}`.padEnd(12) + LV.map((l) => `level ${l}`.padEnd(40)).join(""));
  console.log("".padEnd(11) + LV.map(() => "dps  held stopped down% falls past%".padEnd(40)).join(""));
  for (const h of WHO) {
    const row = LV.map((l) => { const R = Array.from({ length: SEEDS }, (_, i) => run(h, l, m, i + 1)), av = (k) => R.reduce((n, r) => n + r[k], 0) / SEEDS; const c = Object.fromEntries(Object.keys(R[0]).map((k) => [k, +av(k).toFixed(2)])); ((out[m] ||= {})[h] ||= {})[l] = c; return c; });
    console.log(h.padEnd(11) + row.map((c) => `${String(Math.round(c.dps)).padEnd(5)}${c.held.toFixed(1).padEnd(5)}${c.still.toFixed(1).padEnd(8)}${String(Math.round(c.down)).padEnd(6)}${c.deaths.toFixed(1).padEnd(6)}${Math.round(c.past)}`.padEnd(40)).join(""));
  }
}
if (args.includes("--json")) console.log(JSON.stringify(out));
