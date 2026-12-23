// ============ ONE BATTLE, PLAYED ============
// Plays one campaign level on the real engine the way a person would, from a real save (the profile, the
// castle's works, tower XP and hero talents are read through the game's own stores). Runs inside a worker
// (campaign.mjs); `playLevel` returns how it went and what it banks.
//
// How it thinks (every buying decision):
//  - the price book (table.json, bench-table.mjs) says what a form of a hall really deals to each class of foe;
//  - the next waves' health, by class, says what is needed; a spot is worth the road it watches, more round the
//    KILL ZONE (`g.zone`, a fraction of the road) where the knights and the hero hold the foes;
//  - it buys the step, or the run of steps on one hall, that covers most of the need per gold, saves up for it
//    if the next wave is already safe, and stops buying once the rest of the level is covered (gold left at the
//    end goes to the crown's treasury).
// Taste, which a person has and the arithmetic has not: `variety` (tires of building the same hall), `polish`
// (likes the paths and finals more than their numbers say), `maxHalls`.
// `skill` "strong": looks several waves ahead, buys during waves, uses abilities well.
// `skill` "average": sees only the next wave, errs in spots and purchases, slow hands, buys mostly between waves.
import { readFileSync } from "node:fs";
// (the engine's modules import each other in a ring: the data first, then update.js, then actions.js, as sim.mjs does)
import { selectRealm } from "../../src/data/maps.js";
import { setWaveWindow, waveSpec, waveHpMult } from "../../src/data/waves.js";
import * as Path from "../../src/engine/path.js";
import { setLevelWeather } from "../../src/engine/weather.js";
import { updateGame } from "../../src/engine/update.js";
import * as A from "../../src/engine/actions.js";
import { selectFaction } from "../../src/data/factions.js";
import { endSandbox } from "../../src/data/sandbox.js";
import { ENEMIES } from "../../src/data/enemies.js";
import { TOWERS } from "../../src/data/towers.js";
import { HEROES, heroAbilities } from "../../src/data/bands.js";
import { CASTLE_HP } from "../../src/data/constants.js";
import { worksBonusHp } from "../../src/data/castle.js";
import { LEVELS, loadCastle, loadProgress, towerUnlocked } from "../../src/data/campaign.js";
import { weatherFor } from "../../src/data/weather-plan.js";
import { loadProfile, heroRecord } from "../../src/data/profile.js";
import { tierGate } from "../../src/data/towerxp.js";
import { RALLY_RANGE } from "../../src/data/constants.js";
import { footsClash } from "../../src/engine/footing.js";
import { survey, road, spotsOf, watched, rollAim, STEP } from "./board.mjs";

const TABLE = JSON.parse(readFileSync(new URL("./table.json", import.meta.url), "utf8"));
const CLASSES = ["light", "fast", "orc", "armor", "heavy", "air", "pips", "wall", "captain", "wing"];
// (the Iron Marches: a ram is a class of its own, so are healers and warders behind their shields)
const classOf = (t) => { const d = ENEMIES[t]; if (!d) return "orc"; if (d.roadBlock) return "wall"; if (d.guard && (d.healPct || d.wardEvery)) return "captain"; if (d.flying) return d.armor >= 0.3 ? "wing" : "air"; if (d.armor >= 0.3) return "armor"; if (d.speed >= 105) return "fast"; if (d.hp >= 280) return "heavy"; return d.hp <= 70 ? "light" : "orc"; };

export const GENES = {
  strong: { skill: "strong", zone: 0.55, zoneW: 1.6, ahead: 4, knightW: 1.2, supportW: 1, safe: 1.5, hero: "aldric", heroOff: 0, err: 0, react: 0.5, breadth: 1, need: 3, reach: 420, maxKnights: 3, maxHalls: 26, variety: 0, polish: 1, like: { trapsmith: 0.6 } },
  average: { skill: "average", zone: 0.6, zoneW: 0.6, ahead: 1, knightW: 1, supportW: 1, safe: 1.0, hero: "aldric", heroOff: 0, err: 0.35, react: 2.5, breadth: 1, need: 2.6, reach: 420, maxKnights: 2, maxHalls: 13, variety: 0.3, polish: 1.8, like: {} },
};

const rngOf = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const formKey = (t) => `${t.level}${t.branch || ""}${t.rank4 || ""}`;
const statsOf = (kind, f) => { const d = TOWERS[kind]; return f[2] ? d.branches[f[1]].rank4[f[2]].stats : f[1] ? d.branches[f[1]].stats : d.levels[+f[0] - 1]; };
const costOf = (kind, f) => { const d = TOWERS[kind]; return f[2] ? d.branches[f[1]].rank4[f[2]].cost : f[1] ? d.branches[f[1]].cost : f[0] === "1" ? d.cost : d.levels[+f[0] - 1].cost; };
// the forms a hall can become from `f`, with the steps to get there
const roads = (kind, f, g) => {
  const out = []; let steps = [];
  if (!f[1]) for (let l = f ? +f[0] + 1 : 1; l <= 3; l++) { steps = [...steps, String(l)]; out.push(steps); }
  if (f[2]) return out;
  const four = tierGate(kind, 4, g).open, five = tierGate(kind, 5, g).open;
  for (const b of f[1] ? [f[1]] : ["a", "b"]) {
    if (!f[1] && !four) continue;
    const s4 = f[1] ? steps : [...steps, "3" + b];
    if (!f[1]) out.push(s4);
    if (five) for (const r of ["a", "b"]) out.push([...s4, "3" + b + r]);
  }
  return out;
};

export function playLevel(id, genes, seed = 1, opts = {}) {
  const G = { ...GENES[genes.skill || "strong"], ...genes };
  const lv = opts.level || LEVELS.find((l) => l.id === id);
  Math.random = rngOf(seed * 104729 + 7);               // the engine's dice
  const dice = rngOf(seed * 7907 + 3);                  // the player's own
  const noise = () => (G.err ? 1 + (dice() + dice() - 1) * 2 * G.err : 1);
  selectRealm(lv.realm); selectFaction(lv.chapter.faction); endSandbox(lv.chapter.faction);
  setWaveWindow(lv.window); setLevelWeather(weatherFor(lv));
  survey();
  const castle = loadCastle(lv.chapter.id), prof = loadProfile(), prog = loadProgress();
  const kinds = Object.keys(TOWERS).filter((k) => TABLE[k] && towerUnlocked(k, prog));
  const maxLives = CASTLE_HP + worksBonusHp(castle);
  const g = {
    run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, towerXp: {}, gold: lv.gold, lives: maxLives, wave: 0, phase: "build",
    castle: { ...castle }, bands: [], militiaCd: 0, towers: [], enemies: [], projectiles: [], effects: [], spawnQueue: [], spawnTimer: 0,
    speed: 1, paused: false, selectedId: null, buildMode: null, hover: null, time: 0, shake: 0, snapshot: null, cam: { zoom: 1, x: 0, y: 0 },
    buildUntil: null, buildMenuOpen: false, victory: false, rush: false, freeplay: false,
  };
  const TOTAL = lv.window.count, LEN = Path.TOTAL_LEN, ROAD = road();
  const zoneAt = G.zone * LEN;
  // opts.surcharge { from, by }: every hall of a kind past the `from`-th costs `by` of its price more than the last (tried here only)
  const BASE = Object.fromEntries(kinds.map((k) => [k, (TOWERS[k].cost0 ??= TOWERS[k].cost)]));
  const reprice = () => { for (const k of kinds) TOWERS[k].cost = !opts.surcharge ? BASE[k] : Math.round(BASE[k] * (1 + opts.surcharge.by * Math.max(0, g.towers.filter((t) => t.kind === k).length + 1 - opts.surcharge.from)) / 5) * 5; };
  reprice();
  // ---- the heroes the level fields (CrownguardGame.jsx heroesFor / heroesWith) ----
  const want = lv.window.heroes, all = Object.keys(HEROES), uniq = (a, n) => a.filter((k, i) => a.indexOf(k) === i).slice(0, n);
  const heroes = !want ? [G.hero] : want.with ? uniq([G.hero, want.with, ...all], want.n || 2) : uniq([G.hero, ...(G.band || []), ...all], want);
  const [gx, gy] = Path.PTS.at(-1);
  heroes.forEach((k, i) => {
    const b = A.fieldHero(g, k, 1, gx - 70 - 34 * i, gy + (gy > 280 ? -50 : 50), heroRecord(prof, k).talents);
    const [x, y] = Path.posAt(Math.max(60, Math.min(LEN - 90, zoneAt + (G.heroOff + (HEROES[k].base.ranged ? 26 : 0) + 34 * i))));
    b.rally = { x, y }; b.post = { x, y };
  });
  // ---- what is coming: health by class, and the seconds each class takes to walk out ----
  const needs = [];
  for (let w = 1; w <= TOTAL; w++) {
    const m = waveHpMult(w), c = {};
    for (const [type, n, gap] of waveSpec(w)) { const k = classOf(type), d = ENEMIES[type]; const e = (c[k] ||= { hp: 0, secs: 0, speed: 0, n: 0 }); e.hp += n * d.hp * m * (d.raiseEvery ? 3 : 1) * (type === "hobgoblin" ? 4 : 1); e.secs += n * (gap || 300) / 1000; e.speed += d.speed * n; e.n += n; }
    for (const e of Object.values(c)) e.speed /= e.n;
    // blue shields are a need of their own (bench-table.mjs PIP 30 a shield): nothing but steel meets it, and a warder lays more
    let pips = 0, n = 0, wards = 0, secs = 0, speed = 0;
    for (const [type, k, gap] of waveSpec(w)) { const d = ENEMIES[type]; if (d.wardEvery) wards += k; if (!d.guard && !wards) continue; pips += k * (d.guard || 0); n += k; secs += k * (gap || 300) / 1000; speed += d.speed * k; }
    if (pips) c.pips = { hp: 30 * (pips + wards * 45), secs, speed: speed / n, n };
    if (c.wing) c.wing.hp *= 2;          // (no knight holds them, and each costs two lives)
    if (c.captain) c.captain.hp *= 3;      // (each is worth more than his body)
    needs.push(c);
  }
  // he has met this army before: some answer to its gryphons stands before the flight is on the road, not after his ground is full
  for (let w = 0; w < TOTAL; w++) { let m = null; for (let v = w; v < Math.min(TOTAL, w + 8); v++) if (needs[v].wing && (!m || needs[v].wing.hp > m.hp)) m = needs[v].wing; if (m && w > 1 && (needs[w].wing?.hp || 0) < m.hp * 0.7) needs[w].wing = { ...m, hp: m.hp * 0.7 }; }
  const zoneOf = (i) => 1 + G.zoneW * Math.exp(-(((i * STEP - zoneAt) / 90) ** 2));
  const worthCache = new Map();
  // the road (zone-weighted, units) a hall of `kind` at a spot watches in form f
  const seen = (kind, sp, f) => {
    const st = statsOf(kind, f), r = Math.min(900, st.range || st.auraRange || 60);
    const key = `${kind}:${sp.i}:${f}`; let v = worthCache.get(key);
    if (v == null) {
      if (kind === "knight") { const [zx, zy] = Path.posAt(zoneAt); v = 150 * Math.exp(-Math.max(0, Math.hypot(sp.x - zx, sp.y - zy) - RALLY_RANGE) / 60); }
      else if (kind === "riverwatch") v = 200;
      else if (st.roller) v = 260;
      else { v = 0; for (const i of watched(kind, sp, r, st.minRange || 0)) v += STEP * zoneOf(i); }
      worthCache.set(key, v);
    }
    return v;
  };
  const kw = (kind) => (kind === "knight" ? G.knightW : kind === "support" ? G.supportW : 1) * ((G.like && G.like[kind]) || 1);
  // damage a hall deals to one wave's class: its rate for as long as the class streams past and crosses its reach
  const deals = (kind, f, len, c, e) => (TABLE[kind][f]?.[c] || 0) * kw(kind) * Math.min(1, len / G.reach) * (e.secs * 0.8 + Math.min(len, 400) / e.speed);
  const supply = () => {
    const out = [];
    for (let w = g.wave; w < Math.min(TOTAL, g.wave + G.ahead); w++) {
      const c = needs[w], s = {}; for (const k in c) s[k] = 0;
      for (const t of g.towers) { const f = formKey(t), len = seen(t.kind, t.sp, f); for (const k in c) s[k] += deals(t.kind, f, len, k, c[k]); }
      out.push(s);
    }
    return out;
  };
  const NEED = G.need;     // how many times a class's health the halls should be able to deal: nothing hits all the time
  const sat = (s, hp) => 1 - Math.exp(-1.6 * s / (NEED * hp));
  const have = (kind) => g.towers.reduce((n, t) => n + (t.kind === kind), 0);
  const plan = () => {
    const sup = supply(), W0 = g.wave, held = Math.min(TOTAL, W0 + G.ahead);
    const cover = (w) => { let m = 9; for (const k in needs[w]) if (needs[w][k].hp > 60) m = Math.min(m, sup[w - W0][k] / (NEED * needs[w][k].hp)); return m; };
    let best = null;
    const gain = (kind, from, lenF, to, lenT) => {
      let v = 0;
      for (let w = W0; w < held; w++) {
        const c = needs[w], s = sup[w - W0], disc = 0.85 ** (w - W0); let tot = 0; for (const k in c) tot += c[k].hp;
        for (const k in c) { const e = c[k], add = deals(kind, to, lenT, k, e) - (from ? deals(kind, from, lenF, k, e) : 0); v += disc * (e.hp / tot + 0.12) * (sat(s[k] + add, e.hp) - sat(s[k], e.hp)); }
      }
      return v * noise();
    };
    const consider = (v, cost, first, go) => { const r = v / cost ** 0.92; if (v > 0.0015 && (!best || r > best.r)) best = { r, v, cost, first, go }; };
    for (const t of g.towers) {
      const f = formKey(t), len = seen(t.kind, t.sp, f);
      for (const steps of roads(t.kind, f, g)) {
        const to = steps.at(-1); if (!TABLE[t.kind][to]) continue;
        const cost = steps.reduce((n, s) => n + costOf(t.kind, s), 0);
        consider(gain(t.kind, f, len, to, seen(t.kind, t.sp, to)) * (to[1] ? G.polish : 1), cost, costOf(t.kind, steps[0]), () => step(t, steps[0]));
      }
    }
    if (g.towers.length < G.maxHalls) for (const kind of kinds) {
      if (kind === "support" && g.towers.filter((t) => t.kind === kind).length >= 2) continue;
      if (kind === "knight" && g.towers.filter((t) => t.kind === kind).length >= G.maxKnights) continue;
      const sp = bestSpot(kind); if (!sp) continue;
      const len = seen(kind, sp, "1");
      for (const to of ["1", "2", "3"]) {
        const cost = ["1", "2", "3"].slice(0, +to).reduce((n, s) => n + costOf(kind, s), 0);
        consider(gain(kind, null, 0, to, seen(kind, sp, to)) * G.breadth / (1 + G.variety * have(kind)), cost, costOf(kind, "1"), () => put(kind, sp));
      }
    }
    return { best, cover: W0 < TOTAL ? cover(W0) : 9, last: Math.min(...Array.from({ length: held - W0 }, (_, i) => cover(W0 + i)), 9) };
  };
  const bestSpot = (kind) => {
    let best = null, bs = 0; const f = kind === "archer" || kind === "wizard" ? "3" : "2";
    for (const sp of spotsOf(kind)) {
      if (kind !== "knight" && kind !== "riverwatch" && sp.d > 140) continue;
      const v = seen(kind, sp, f) * noise(); if (v <= bs) continue;
      if (g.towers.some((t) => footsClash(kind, sp.x, sp.y, t.kind, t.x, t.y))) continue;
      bs = v; best = sp;
    }
    return best;
  };
  const post = (t) => {            // a hall's standing orders
    if (t.kind === "knight") { const [zx, zy] = Path.posAt(zoneAt); const p = Path.onRoadNear(zx, zy, t.x, t.y, RALLY_RANGE); if (p) t.rally = { x: p.x, y: p.y }; }
    if (t.kind === "wizard" || (t.kind === "catapult" && t.branch !== "b")) t.aim = "most";
    if (t.kind === "archer" && t.branch === "b") t.aim = "strong";
    if (t.kind === "catapult" && t.branch === "b") t.logAim = rollAim(t);
  };
  const contracts = () => {        // a Covert's blades are told what to hunt in the wave to come
    const has = new Set(waveSpec(g.wave + 1).map(([t]) => { const d = ENEMIES[t]; return d.healPct || d.heal ? "healer" : d.raiseEvery || d.summonEvery ? "raiser" : d.wardEvery || d.bannerRange ? "prey" : d.rangedAtk ? "ranged" : null; }).filter(Boolean));
    const list = ["healer", "prey", "raiser", "ranged"].filter((k) => has.has(k)); if (!list.length) return;
    for (const t of g.towers) if (t.kind === "assassin" && !statsOf("assassin", formKey(t)).openContract) { t.aim = list[0]; (t.units || []).forEach((u, i) => { u.aim = list[i % list.length]; }); }
  };
  const log = [], waves = [];
  const note = (s) => log.push(`w${g.wave + (g.phase === "build" ? 1 : 0)} ${s}`);
  const put = (kind, sp) => { const n = g.towers.length; A.placeTower(g, kind, sp.x, sp.y); if (g.towers.length === n) return false; const t = g.towers.at(-1); t.sp = sp; post(t); reprice(); note(`+${kind}@${sp.x},${sp.y}`); return true; };
  const step = (t, f) => { const was = formKey(t); if (f[2]) A.ascendTower(g, t, f[2]); else if (f[1]) A.branchTower(g, t, f[1]); else A.upgradeTower(g, t); post(t); if (formKey(t) !== was) { note(`${t.kind}>${formKey(t)}`); return true; } return false; };
  const shop = () => {
    for (let i = 0; i < 12; i++) {
      const { best, cover, last } = plan();
      if (!best) return;
      const left = TOTAL - g.wave;
      // enough stands for all it can see: the rest is the treasury's (only once the level's end is in sight)
      if (left <= G.ahead && last >= G.safe * 1.3 && !waves.slice(-3).some((w) => w.lost)) return;
      if (g.gold >= best.first) { if (G.skill === "average" && dice() < 0.15) return; if (!best.go()) return; continue; }
      if (cover >= G.safe || g.towers.length >= 3 && best.first - g.gold < 90) return;     // save up for it
      // can't afford the best and the wave is not safe: the best that can be afforded
      const purse = g.gold; let alt = null;
      if (g.towers.length < G.maxHalls) for (const kind of kinds) if (costOf(kind, "1") <= purse && kind !== "support" && (kind !== "knight" || have(kind) < G.maxKnights)) { const sp = bestSpot(kind); if (sp) { const v = seen(kind, sp, "1") * CLASSES.reduce((n, c) => n + (needs[g.wave]?.[c] ? TABLE[kind]["1"][c] : 0), 0) / costOf(kind, "1"); if (!alt || v > alt.v) alt = { v, go: () => put(kind, sp) }; } }
      for (const t of g.towers) { const f = formKey(t); if (f.length === 1 && +f < 3) { const to = String(+f + 1), c0 = costOf(t.kind, to); if (c0 <= purse) { const v = seen(t.kind, t.sp, to) * CLASSES.reduce((n, c) => n + (needs[g.wave]?.[c] ? TABLE[t.kind][to][c] - TABLE[t.kind][f][c] : 0), 0) / c0; if (!alt || v > alt.v) alt = { v, go: () => step(t, to) }; } } }
      if (!alt || !alt.go()) return;
    }
  };
  // ---- hands during a wave ----
  const tapNear = (x, y) => (G.skill === "average" ? [x + (dice() - 0.5) * 50, y + (dice() - 0.5) * 50] : [x, y]);
  const foes = () => g.enemies.filter((e) => !e.dead && !(e.riseAt != null && g.time * 1000 - e.riseAt < e.riseMs) && e.dist > 20);
  const thick = (list, r, ok) => { let b = null, bn = 0; const s = Math.max(1, Math.floor(list.length / 24)); for (let i = 0; i < list.length; i += s) { const e = list[i]; if (!ok(e)) continue; let n = 0; for (const o of list) if (Math.hypot(o.x - e.x, o.y - e.y) <= r) n += Math.min(3, o.maxHp / 90); if (n > bn) { bn = n; b = e; } } return { e: b, n: bn }; };
  const hands = () => {
    const list = foes(); if (!list.length) return;
    const few = G.skill === "average" ? 7 : 5;
    for (const b of A.heroBands(g)) {
      const u = b.units[0]; if (u.state === "dead") continue;
      for (const a of heroAbilities(b.hero)) {
        if (A.heroAbilityState(b, a).state !== "ready") continue;
        const st = b.st.abil[a.id], r = st.r || st.reach || 60;
        const by = list.filter((e) => !e.flying && Math.hypot(e.x - u.x, e.y - u.y) <= Math.min(80, r));
        if (a.aim === "none") { const n = by.reduce((s, e) => s + Math.min(3, e.maxHp / 90), 0); if (a.id === "levy" ? list.length >= 6 : a.id === "sanctuary" ? n >= 3 && u.hp < u.maxHp * 0.65 || n >= few * 2 : n >= few) A.fireHeroAbility(g, a.id, u.x, u.y, b.id); }
        else if (a.aim === "foe") { let big = null; for (const e of list) if (Math.hypot(e.x - u.x, e.y - u.y) < 260 && (!big || e.hp > big.hp)) big = e; if (big && (big.maxHp > 250 || list.length > 12)) A.fireHeroAbility(g, a.id, ...tapNear(big.x, big.y), b.id); }
        else { const reach = a.id === "charge" ? 170 : 330, t = thick(list, Math.min(st.r || 45, 70), (e) => (!e.flying || a.id === "volley" || a.id === "thunder") && Math.hypot(e.x - u.x, e.y - u.y) < reach); if (t.e && t.n >= few) { A.fireHeroAbility(g, a.id, ...tapNear(t.e.x, t.e.y), b.id); if (a.id === "charge") b.back = g.time + 5; } }
      }
      if (b.back && g.time > b.back) { b.back = 0; b.rally = { ...b.post }; }
    }
    const front = list.filter((e) => !e.flying).reduce((m, e) => (!m || e.dist > m.dist ? e : m), null);
    if ((g.militiaCd || 0) <= 0 && front) {
      if (front.dist > zoneAt + 90) A.callMilitia(g, ...tapNear(...Path.posAt(Math.min(LEN - 70, front.dist + 50))));
      else if (front.dist > zoneAt - 60 && list.length >= 8) A.callMilitia(g, ...tapNear(...Path.posAt(zoneAt + 20)));
    }
    if (g.castle?.masons && (g.masonCd || 0) <= 0 && front) for (const o of [30, 60, 90, 0, -30, 130, 180]) if (A.placeBarricade(g, ...Path.posAt(Math.min(LEN - 90, zoneAt + o)))) break;
  };
  // ---- the battle ----
  const DT = 1 / 30;
  let nextLook = 0, nextShop = 0, guard = 0;
  while (g.phase !== "lost" && !g.victory && guard < 30 * 60 * 90) {
    if (g.phase === "build") {
      shop();
      // halls just raised need ~2 s to man: a person waits for them
      while (g.towers.some((t) => t.readyAt > g.time)) { updateGame(g, DT); g.effects.length = 0; guard++; if (g.phase !== "build") break; }
      const lives = g.lives, t0 = g.time, gold = Math.round(g.gold);
      contracts();
      if (g.phase === "build") A.startWave(g);
      const heads = g.spawnQueue.length; let deep = 0, most = 0;
      while (g.phase === "combat" && guard < 30 * 60 * 90) {
        updateGame(g, DT); g.effects.length = 0; guard++;
        if (g.time >= nextLook) { nextLook = g.time + G.react; hands(); most = Math.max(most, g.enemies.length); for (const e of g.enemies) if (!e.dead && e.dist > deep) deep = e.dist; }
        if (g.time >= nextShop) { nextShop = g.time + (G.skill === "average" ? 9 : 2); if (g.gold >= 80 && (G.skill !== "average" || dice() < 0.4)) shop(); }
        if (g.time - t0 > 600) { guard = 1e9; break; }
      }
      const mend = Math.max(0, lives - g.lives);
      waves.push({ w: g.wave, heads, most, lost: mend, deep: +(deep / LEN).toFixed(2), secs: Math.round(g.time - t0), gold, lives: g.lives });
      if (opts.stopAt && waves.reduce((n, w) => n + w.lost, 0) > opts.stopAt) break;
    } else { updateGame(g, DT); guard++; }
  }
  const dmg = {}; for (const t of g.towers) dmg[t.kind] = Math.round((dmg[t.kind] || 0) + (t.dmgOut || 0));
  return {
    id: lv.id, seed, genes: G, won: !!g.victory, stuck: guard >= 1e9 || guard >= 30 * 60 * 90, wave: g.wave, lives: g.lives, maxLives, lost: waves.reduce((n, w) => n + w.lost, 0),
    gold: Math.floor(g.gold), earned: Math.round(g.run.goldEarned), spent: g.towers.reduce((n, t) => n + t.invested, 0), secs: Math.round(g.time),
    towers: g.towers.map((t) => `${t.kind}${formKey(t)}@${t.x},${t.y}`), dmg, heroes: A.heroBands(g).map((b) => ({ key: b.hero, level: b.level, kills: b.kills || 0 })), towerXp: g.towerXp, run: g.run, waves, log,
  };
}
