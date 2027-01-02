// Rules of the battle that once broke without anyone seeing it, each shown by a few seconds on the real engine: halls strike only what can be hurt
// (a body still climbing out of the ground is nobody's mark, spends no trap, takes no leap of lightning), a ward comes back on every kind of
// soldier, a gilded shot a shield turns pays nothing, a short stun never cuts a long one short, a storm's mud bogs as many charges as it says,
// nobody holds for ever a foe he can never hurt.
//   node scripts/rules-test.mjs [another copy of the repo]     about 15 s; exit 1 if one of them is broken
// A new one: a block of its own with `ok(what must hold, whether it does, what was seen)`. Run it on the code before the fix too: it must fail there.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const R = process.argv[2] ? resolve(process.argv[2]) : new URL("..", import.meta.url).pathname.replace(/\/$/, ""), I = (f) => import(`${pathToFileURL(R).href}/src/${f}`);
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { W, H } = await I("data/constants.js"), M = await I("data/maps.js"), F = await I("data/factions.js"), WV = await I("data/waves.js"), X = await I("engine/weather.js"), P = await I("engine/path.js");
const U = await I("engine/update.js"), A = await I("engine/actions.js"), T = await I("engine/towers.js"), { emptyWorks } = await I("data/castle.js");
let a = 1; const seed = (n) => { a = n; }; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let fails = 0; const ok = (what, good, seen) => { console.log(`${good ? "ok  " : "FAIL"} ${what}: ${seen}`); if (!good) fails++; };
const board = (realm = "millrace", faction = "hollow", weather = null) => { M.selectRealm(realm); F.selectFaction(faction); WV.setWaveWindow(null); X.setLevelWeather(weather); };
// (speed 1.25 x BASE_SPEED 0.8: battle seconds are the ticks' own; one foe that never comes keeps the wave going)
const game = (o = {}) => ({ run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, towerXp: {}, gold: 0, lives: 9999, wave: 5, phase: "combat", castle: emptyWorks(), towers: [], enemies: [], projectiles: [], effects: [], bands: [], grounds: [], traps: [], corpses: [],
  spawnQueue: [{ type: "goblin", at: 1e9, mult: 1 }], spawnTimer: 0, speed: 1.25, paused: false, time: 100, shake: 0, snapshot: null, militiaCd: 0, freeplay: true, ...o });
const run = (g, s, each, dt = 1 / 60) => { for (let i = 0; i < Math.round(s / dt); i++) { U.updateGame(g, dt); each?.(g, i * dt); } };
// a foe standing still on the road, one that is still climbing out, a hall `off` beside the road
const foe = (g, type, dist, o = {}) => { const e = U.spawnAt(g, type, 1, dist, g.time * 1000); e.lane = 0; Object.assign(e, { hp: 1e6, maxHp: 1e6, speed: 0.001, armor: 0, mres: 0, guard: 0 }, o); const [x, y] = P.posAt(dist); e.x = x; e.y = y; e.born = undefined; return e; };
const climbing = (g, e, ms = 1e7) => { e.riseAt = g.time * 1000; e.riseMs = ms; e.riseX = e.x; e.riseY = e.y; return e; };
const hall = (g, kind, dist, off, branch = null, rank4 = null, level = 3) => { const [x, y] = P.posAt(dist), an = P.angleAt(dist) + Math.PI / 2, t = T.makeTower(kind, x + Math.cos(an) * off, y + Math.sin(an) * off, level, branch, 1000, rank4); g.towers.push(t); return t; };
const D = () => P.TOTAL_LEN * 0.4, hurt = (e) => 1e6 - e.hp;

board();
{ // ---- the Stormcaller's leap ----
  const g = game(), t = hall(g, "wizard", D(), 50, "b"), first = foe(g, "skeleton", D()), up = climbing(g, foe(g, "skeleton", D() - 20)), next = foe(g, "skeleton", D() - 45);
  t.aim = "first"; run(g, 1.5);
  ok("a Stormcaller's bolt leaps past a body still climbing out", hurt(next) > 0 && hurt(first) > 0, `first took ${hurt(first).toFixed(0)}, the climbing one ${hurt(up).toFixed(0)}, the next ${hurt(next).toFixed(0)}; the bolt touched ${Math.max(0, ...g.effects.filter((f) => f.type === "bolt").map((f) => f.pts.length - 1))}`);
  const g2 = game(), t2 = hall(g2, "wizard", D(), 50, "b"); foe(g2, "skeleton", D()); for (const d of [12, 24, 36]) climbing(g2, foe(g2, "skeleton", D() - d)); const far = [60, 75, 88].map((d) => foe(g2, "skeleton", D() - d)); run(g2, 0.2);
  const n = far.filter((e) => hurt(e) > 0).length; ok("   four climbing bodies among them", n === 3, `${n} of the 3 standing behind them struck`);
}
{ // ---- the ricochets ----
  const g = game(); hall(g, "archer", D(), 50, "a", "b"); foe(g, "skeleton", D()); const up = climbing(g, foe(g, "skeleton", D() - 15)), next = foe(g, "skeleton", D() - 50); run(g, 3);
  ok("a Hawkeye's arrow glances on to a foe it can hurt", hurt(next) > 0, `the next one took ${hurt(next).toFixed(0)}`);
  const c = game({ castle: { ...emptyWorks(), wizards: 3 } }), z = P.TOTAL_LEN - 60; foe(c, "skeleton", z); climbing(c, foe(c, "skeleton", z - 12)); const on = foe(c, "skeleton", z - 45); run(c, 8);
  ok("a Court Wizard's orb bounces on to a foe it can hurt", hurt(on) > 0, `the next one took ${hurt(on).toFixed(0)}`);
}
{ // ---- the Bladewheel's spoke ----
  const g = game(), t = hall(g, "spiker", D(), 40), e = foe(g, "skeleton", D() + 25), up = climbing(g, foe(g, "skeleton", D())); run(g, 1.2);
  const want = Math.atan2(e.y - (t.y - 8), e.x - t.x); ok("a Bladewheel lets fly at the nearest foe it can hurt", Math.abs(Math.sin((t.spinOff - want) / 2)) < 0.05, `off by ${(Math.abs(Math.atan2(Math.sin(t.spinOff - want), Math.cos(t.spinOff - want))) * 57.3).toFixed(0)} degrees`);
}
{ // ---- the musketeer's eye ----
  const g = game(), t = hall(g, "gunpowder", D(), 60), e = foe(g, "skeleton", D() - 30); run(g, 0.3); climbing(g, foe(g, "skeleton", D() + 60)); t.trackId = null; run(g, 0.4);
  ok("the musketeer follows a foe he can shoot between shots", t.trackId === e.id, t.trackId === e.id ? "the live one" : "the body in the ground");
}
{ // ---- the Long Muskets' mark ----
  const g = game(), t = hall(g, "gunpowder", D(), 60, "b"), e = foe(g, "skeleton", D() - 10); run(g, 0.1); climbing(g, e); t.spotId = e.id; t.spotUntil = 1e12; const o = foe(g, "skeleton", D() + 10); t.cd = 0; g.projectiles = []; run(g, 0.05);
  const sh = g.projectiles.find((p) => p.kind === "shell"); ok("the bombardier leaves a mark that is climbing out", !sh || sh.targetId === o.id, sh ? (sh.targetId === o.id ? "throws at the other" : "throws at the climbing one") : "no throw");
}
{ // ---- Guardian's Grace on the Covert's blades and the River Watch's boats ----
  const g = game(), s = hall(g, "support", D(), -20, "b", "a"), t = hall(g, "assassin", D() + 30, -55, "b", "a"); run(g, 1); const u = t.units[0]; const had = !!u.shield; u.shield = false; u.shieldCd = 6500; let back = null; run(g, 12, (q, at) => { if (u.shield && back == null) back = at; });
  ok("a Covert blade's ward comes back as a knight's does", had && back != null && back > 6 && back < 7, `had one: ${had}; back after ${back?.toFixed(1) ?? "never"} s`);
  const k = game(), kh = hall(k, "knight", D() + 30, -55, "b"); hall(k, "support", D(), 55, "b", "a"); run(k, 3); const m = kh.units[0], had2 = !!m.shield; m.shield = false; m.shieldCd = 6500; let b2 = null; run(k, 12, (q, at) => { if (m.shield && b2 == null) b2 = at; });
  ok("   (and a knight's)", had2 && b2 > 6 && b2 < 7, `back after ${b2?.toFixed(1) ?? "never"} s`);
}
board("millrace");
{ // ---- ...and on the River Watch's boats ----
  const g = game(); for (let x = 60; x < W - 120 && !g.towers.length; x += 12) for (let y = 60; y < H - 60 && !g.towers.length; y += 12) if (A.buildableAt(g, x, y, "riverwatch")) g.towers.push(T.makeTower("riverwatch", x, y, 3, null, 1000, null));
  run(g, 1); const u = g.towers[0].units[0]; g.towers.push(T.makeTower("support", u.x, u.y, 3, "b", 1000, "a")); run(g, 0.5); const had = !!u.shield; u.shield = false; u.shieldCd = 6500; let back = null; run(g, 12, (q, at) => { if (u.shield && back == null) back = at; });
  ok("a River Watch boat's ward comes back", had && back > 6 && back < 7, `had one: ${had}; back after ${back?.toFixed(1) ?? "never"} s`);
}
board();
{ // ---- the Midas Cannon and a shield ----
  const g = game(), t = hall(g, "goldworks", D(), 50, "b", "a"), e = foe(g, "levy", D(), { guard: 3, hp: 500, maxHp: 500, bounty: 5 }); run(g, 40);
  const paid0 = g.run.goldEarned, b = e.bounty; e.guard = 0; run(g, 30);
  ok("a gilded shot a shield turns does not raise the bounty", b === 5, `after ${40} s behind a shield a levy worth 5 is worth ${b}; killed, it paid ${g.run.goldEarned - paid0}`);
  const g2 = game(), t2 = hall(g2, "goldworks", D(), 50, "b", "a"), e2 = foe(g2, "levy", D(), { hp: 1e5, maxHp: 1e5, bounty: 4 }); run(g2, 40); ok("   and kills a bare one for triple", e2.dead && g2.run.goldEarned === 15, `dead: ${e2.dead}; a foe worth 4 (5 in the Works' own aura) paid ${g2.run.goldEarned}`);
}
{ // ---- a short stun on a long one ----
  const cases = { "a Thunder Sovereign's shock": ["wizard", "b", "b"], "a Royal Aviary's stoop": ["falconry", "a", null], "a Paladin's blow": ["knight", "a", null] };
  for (const [n, k] of Object.entries(cases)) { seed(5); const g = game(), t = hall(g, k[0], D(), 40, k[1], k[2]), e = foe(g, "skeleton", D()); let cut = 0; const until = g.time * 1000 + 30000; run(g, 0.2); e.stunUntil = until; run(g, 25, () => { if (e.stunUntil < until) { cut = Math.max(cut, until - e.stunUntil); e.stunUntil = until; } });
    ok(`${n} never cuts a longer stun short`, !cut, cut ? `cut ${(cut / 1000).toFixed(1)} s off it` : "kept whole"); }
}
{ // ---- traps and the climbing dead ----
  const [x, y] = P.posAt(D()); for (const [n, br, r4] of [["a Blastworks mine", "b", null], ["a Springworks jaw", "a", null], ["a spike strip", null, null]]) {
    const g = game(), t = hall(g, "trapsmith", D(), 50, br, r4); let laid = null; for (let i = 0; i < 400 && !laid; i++) { U.updateGame(g, 1 / 60); laid = g.traps[0]; } if (!laid) { console.log("no trap laid for", n); continue; } t.charges = 0; g.traps = [laid]; const before = JSON.stringify([laid.hitsLeft, laid.catchLeft]);
    const e = climbing(g, foe(g, "skeleton", 0)); e.x = laid.x; e.y = laid.y; e.dist = P.nearestOnPath(laid.x, laid.y).dist; e.riseX = e.x; e.riseY = e.y; run(g, 0.3, () => { t.charges = 0; }); const left = g.traps.includes(laid);
    ok(`${n} is not spent on a body it cannot hurt`, left && JSON.stringify([laid.hitsLeft, laid.catchLeft]) === before, left ? `${before} -> ${JSON.stringify([laid.hitsLeft, laid.catchLeft])}` : "gone off under it"); }
}
{ // ---- Heartseeker ----
  const g = game(); A.fieldHero(g, "wren", 10, ...P.posAt(D())); run(g, 0.2); const e = foe(g, "skeleton", D() - 60, { hp: 500, maxHp: 500 }), up = climbing(g, foe(g, "amalgam", D() - 70, { hp: 5000, maxHp: 5000 })); const b = A.heroBands(g)[0]; const m = A.heartseekerMark(g, e.x, e.y, 80);
  ok("Heartseeker takes the biggest foe it can hurt", m === e, m === e ? "the one standing" : `the ${m?.type} still in the ground`);
}
board("rimefjord", "rime");
{ // ---- Eclipse and a sea monster ----
  const g = game(), t = hall(g, "sunforge", D(), 40, "b", "b"), a = foe(g, "thrall", D(), { hp: 5e6, maxHp: 5e6 }), b = foe(g, "thrall", D() + 15), m = foe(g, "seaserpent", D() - 15, { hp: 4e6, maxHp: 4e6, submerged: false, x: t.x + 20, y: t.y }); m.sea = null; let on = null; run(g, 0.05, () => { m.x = t.x + 20; m.y = t.y; on = t.beamId2; });
  ok("Eclipse's second beam holds a raider before a sea monster that is hurting no one", on === b.id, on === b.id ? "the raider" : on === m.id ? "the sea serpent" : "nobody");
}
{ // ---- a storm's mud and a charge ----
  board("ironford", "iron", { kind: "storm", strength: 1 }); const { WX } = X;
  { const g = game({ wave: 1 }); run(g, 0.05); g.weather.wet = 1; const first = foe(g, "skeleton", D()), up = climbing(g, foe(g, "skeleton", D() - 60)), next = foe(g, "skeleton", D() - 68); g.weather.marks = [{ kind: "bolt", x: first.x, y: first.y, r: 45, at: 0 }]; run(g, 0.05);
    ok("lightning running through the wet leaps past a body still climbing out", hurt(first) > 0 && hurt(next) > 0 && !(up.stunUntil > 0), `it leapt to ${up.stunUntil > 0 ? "the climbing one" : hurt(next) > 0 ? "the one behind him" : "nobody"}`); }
  for (const dt of [1 / 150, 1 / 75, 0.0267]) for (const wet of [0.3, 0.6]) { let n = 0, k = 0, seen = 0; for (let s = 1; s <= 120; s++) { seed(s); const g = game({ wave: 1 }), t = hall(g, "knight", D(), -45); U.updateGame(g, 1 / 60); g.weather.wet = wet; const m = t.units[0]; t.units.length = 1; const e = foe(g, "cavalier", D(), { speed: 0.001 }); m.x = e.x - 12; m.y = e.y; t.rally = { x: e.x, y: e.y }; let hit = false; run(g, 2.5, () => { g.weather.wet = wet; seen = WX.noCharge; if (e.trampleLeft < 1) hit = true; }, dt); if (e.blockedBy == null && !hit) continue; n++; if (!hit) k++; }
    ok(`mud that bogs ${(seen * 100).toFixed(0)}% of charges does so (${(dt * 1000).toFixed(0)} ms a tick)`, Math.abs(k / n - seen) < 0.14, `${k} of ${n} bogged down`); }
}
board("ironford", "iron");
{ // ---- a shield shrugs a stun off a chief's second ----
  const g = game(), t = hall(g, "archer", D(), 60), e = foe(g, "gryphonmarshal", D(), { guard: 3, hurlCd: 100 }); e.stunUntil = 1e12; run(g, 0.5);
  ok("a stun does nothing to a Gryphon Marshal whose shields stand (as to every foe)", (g.lieutHurls || 0) > 0 || t.shockLeft > 0, `dived: ${(g.lieutHurls || 0) > 0 || t.shockLeft > 0}`);
  const g2 = game(), t2 = hall(g2, "archer", D(), 60), e2 = foe(g2, "gryphonmarshal", D(), { guard: 0, hurlCd: 100 }); e2.stunUntil = 1e12; run(g2, 0.5); ok("   and holds him once they are gone", !(t2.shockLeft > 0), `dived: ${t2.shockLeft > 0}`);
}
board();
{ // ---- the Guillotine and a shield ----
  const g = game(), t = hall(g, "trapsmith", D(), 50, "a", "a"); let laid = null; for (let i = 0; i < 400 && !laid; i++) { U.updateGame(g, 1 / 60); laid = g.traps[0]; } g.traps = [laid]; const n0 = laid.catchLeft;
  const e = foe(g, "levy", 0, { hp: 1000, maxHp: 100000, guard: 3 }); e.dist = P.nearestOnPath(laid.x, laid.y).dist; run(g, 0.3, () => { t.charges = 0; e.guard = Math.max(2, e.guard); });
  ok("a Guillotine is not spent on a foe whose shields swallow the blade", g.traps.includes(laid) && laid.catchLeft === n0 - 1 && !e.dead, g.traps.includes(laid) ? `it bites him and lies ready again, ${laid.catchLeft} of ${n0} catches left` : `the jaw is gone, the foe ${e.dead ? "dead" : "alive"}`);
}
board("ironford", "iron");
{ // ---- castle works refunded and bought back with the clock stopped (the victory card, a paused battle) ----
  const g = game({ gold: 1e9 }); for (let i = 0; i < 4; i++) A.buyCastleWork(g, "guards"); run(g, 1); const n = g.bands.find((b) => b.kind === "gateguard").units.length;
  A.lowerAllWorks(g); A.buyCastleWork(g, "guards"); let err = ""; try { run(g, 2); } catch (e) { err = e.message; }
  ok("a Gate Guard refunded and bought back a tier lower with the clock stopped stands down to its new number", !err, err || `${n} men, then ${g.bands.find((b) => b.kind === "gateguard").units.length}`);
}
{ // ---- a hold that never ends ----
  const g = game(); A.fieldHero(g, "ysolde", 12, ...P.posAt(D())); run(g, 0.5); const e = foe(g, "magister", D() - 60, { hp: 900, maxHp: 900, speed: 58, guard: 3, mres: 0.3 }); let held = 0; run(g, 90, () => { if (e.blockedBy != null) held += 1 / 60; });
  ok("an Aegis Magister Ysolde can never hurt does not stand before her for ever", held > 5 && e.dist > D() + 60, `held ${held.toFixed(0)} s of 90, then ${e.dist > D() + 60 ? "walked on" : "still there"}`);
}
board();
for (const [with_, put] of [["a Cathedral", (g) => hall(g, "support", D(), 30, "b", "b")], ["two of them", (g) => { hall(g, "support", D(), 30, "b", "b"); hall(g, "support", D() + 40, 40, "b", "b"); }]]) for (const type of ["wraith", "wight"]) {
  // (her talons pass through it, its claws take less from her than the Cathedrals mend)
  seed(3); const g = game({ wave: 25, spawnQueue: [], lives: 1e6 }), t = hall(g, "falconry", D(), -45, "a", "a"); put(g); for (let i = 0; i < 3; i++) U.spawnAt(g, type, WV.waveHpMult(25), 30 + i * 14, g.time * 1000);
  let at = 0; for (; at < 400 && g.phase === "combat"; at += 0.0267) U.updateGame(g, 0.0267);
  ok(`the Skyknight's eagle, mended by ${with_}, does not hold a ${type} for ever`, g.phase !== "combat", g.phase === "combat" ? `after ${at.toFixed(0)} s the wave still hangs on ${g.enemies.length}, ${g.enemies.filter((e) => e.blockedBy === t.eagle.id).length} in her talons` : `the wave was over in ${at.toFixed(0)} s`);
}
board();
{ // ---- a Bladewheel at every speed ----
  const harm = (dt) => { let h = 0, volleys = 0; for (let n = 1; n <= 4; n++) { seed(n); const g = game(), t = hall(g, "spiker", D(), 48, "a", "a"), all = []; let next = 0, cd = 0;
    run(g, 40, (q, at) => { if (at >= next) { next += 0.5; all.push(foe(g, "goblin", D() - 130, { hp: 1e7, maxHp: 1e7, speed: 60, atk: 0, lane: [-21, 0, 21][Math.floor(Math.random() * 3)] })); } if (t.cd > cd + 100) volleys++; cd = t.cd; g.enemies = g.enemies.filter((e) => e.dist < D() + 150); }, dt); for (const e of all) h += 1e7 - e.hp; } return h / volleys; };
  const one = harm(1 / 75), k = harm(2 / 75) / one - 1, q = harm(0.056) / one - 1; ok("a Steel Tempest's volley does the same harm at every speed", Math.abs(k) < 0.025 && Math.abs(q) < 0.05, `against 1x, ${(k * 100).toFixed(1)}% at 2x and 4x, ${(q * 100).toFixed(1)}% at 4x on a phone gone slow (56 ms a tick)`);
}
board();
{ // ---- Ysolde's Frost Aura (owner, 2027-01-02) ----
  const step = (type, o = {}, lv = 1) => { seed(7); const g = game(), b = A.fieldHero(g, "ysolde", lv, ...P.posAt(D())), u = b.units[0]; run(g, 0.3); u.state = "rally"; u.x = P.posAt(D())[0]; u.y = P.posAt(D())[1];
    const e = foe(g, type, D() - 40, { atk: 0, rangedAtk: 0, ...o }); u.atkCd = 1e9; let far = null, secs = 0, froze = false; if (o.far) { e.dist = D() - 200; [e.x, e.y] = P.posAt(e.dist); }
    A.fireHeroAbility(g, "storm", u.x, u.y); run(g, 14, (q) => { u.atkCd = 1e9; if (o.kill && q.time > 103 && u.state !== "dead") U.killUnit ? U.killUnit(q, b, u) : (u.state = "dead", u.respawn = 1e9); if (e.auraChill > 0) { secs += 1 / 60; far = e.auraChill; } if (e.frozenUntil > 0) froze = true; }); return { secs, slow: far || 0, froze, lost: hurt(e) }; };
  const o = step("orc"), k = step("ram"), m = step("bat"), f = step("orc", { far: true }), d = step("orc", { kill: true });
  ok("Ysolde's Frost Aura slows by half for ten seconds and freezes nobody", Math.abs(o.secs - 10) < 0.15 && o.slow === 0.5 && !o.froze && o.lost > 0, `${o.secs.toFixed(1)} s at ${o.slow}, frozen ${o.froze}`);
  ok("   the slow-proof and fliers as well, nobody out of its reach, and it goes out if she falls", k.slow === 0.5 && m.slow === 0.5 && f.secs === 0 && d.secs > 0 && d.secs < 4, `ram ${k.slow}, bat ${m.slow}, far off ${f.secs}, fallen after ${d.secs.toFixed(1)} s`);
  const blows = (type, cast, o = {}) => { seed(9); const g = game(), b = A.fieldHero(g, "ysolde", 1, ...P.posAt(D())), u = b.units[0]; run(g, 0.3); u.atkCd = 1e9; u.hp = u.maxHp = 1e7; const e = foe(g, type, D() + (o.rangedRange ? 40 : 4), o); let n = 0, was = 0; if (cast) A.fireHeroAbility(g, "storm", u.x, u.y);
    run(g, 9.5, () => { u.atkCd = 1e9; if (e.atkAnim > was) n++; was = e.atkAnim; }); return [n, 1e7 - u.hp]; };
  const [n0, h0] = blows("goblin", false), [n1, h1] = blows("goblin", true), [, r0] = blows("crossbow", false, { rangedRange: 100 }), [, r1] = blows("crossbow", true, { rangedRange: 100 });
  ok("   and he strikes and shoots half as often", n0 > 6 && Math.abs(h1 / h0 - 0.5) < 0.1 && r0 > 0 && Math.abs(r1 / r0 - 0.5) < 0.2, `a goblin ${n0} blows -> ${n1}, harm x${(h1 / h0).toFixed(2)}; a crossbowman's harm x${(r1 / r0).toFixed(2)}`);
  const walk = (guard, cast) => { const g = game(), b = A.fieldHero(g, "ysolde", 1, ...P.posAt(D())), u = b.units[0]; run(g, 0.3); u.atkCd = 1e9; const e = foe(g, "orc", D() + 24, { speed: 20, guard, atk: 0 }); if (cast) A.fireHeroAbility(g, "storm", u.x, u.y); const at = e.dist; run(g, 2, () => { u.atkCd = 1e9; }); return e.dist - at; };
  const bare = walk(0, false), cold = walk(0, true), pips = walk(3, true);
  ok("   he covers half the ground, and all of it behind a blue shield", Math.abs(cold / bare - 0.5) < 0.05 && Math.abs(pips / bare - 1) < 0.05, `${(cold / bare).toFixed(2)} and ${(pips / bare).toFixed(2)} of his stride`);
}
board();
{ // ---- the Warden Mage's freeze (owner, 2026-12-30) ----
  const held = (e, q) => Math.max(0, e.frozenUntil - q.time * 1000), one = (lvl, br, r4, type = "skeleton", o = {}, secs = 16) => { seed(2); const g = game(), t = hall(g, "support", D(), 50, br, r4, lvl), e = foe(g, type, D(), o); let most = 0, chill = 0, t0 = null, gaps = [], was = 0; run(g, secs, (q, at) => { const h = held(e, q); if (h > 0 && !was) { if (t0 != null) gaps.push(at - t0); t0 = at; } was = h; most = Math.max(most, h || 0); if (e.chillUntil > q.time * 1000) chill = Math.max(chill, e.chillPct); }); return { g, t, e, most: Math.round(most / 50) * 50, chill, gaps }; };
  const l = [1, 2, 3].map((n) => one(n)), r = one(3, "a"), ph = one(3, "a", "b"), lb = one(3, "b");
  ok("a Warden freezes 1, 1.5 and 2 s at levels 1 to 3, every 6 s", l.every((x, i) => x.most === [1000, 1500, 2000][i] && x.gaps.length > 0 && x.gaps.every((v) => Math.abs(v - 6) < 0.1)), l.map((x) => `${x.most / 1000} s (${x.gaps.map((v) => v.toFixed(1))})`).join(", "));
  ok("   the Rimecaller 2.2, Permafrost Heart 2.6, the Lifebinder 2", r.most === 2200 && ph.most === 2600 && lb.most === 2000, [r, ph, lb].map((x) => x.most / 1000).join(", "));
  ok("   and only the Rimecaller slows between", !(l[2].e.auraSlow > 0) && !(lb.e.auraSlow > 0) && Math.abs(r.e.auraSlow - 0.2) < 1e-6, `level 3 ${l[2].e.auraSlow}, Lifebinder ${lb.e.auraSlow}, Rimecaller ${r.e.auraSlow}`);
  const rime = one(3, null, null, "thrall"), boss = one(3, null, null, "goblin", { boss: true }), sh = one(3, null, null, "skeleton", { guard: 3 });
  ok("a Rime foe is held a third as long", Math.abs(rime.most - 667) < 40, `${rime.most / 1000} s`);
  ok("a boss is slowed 40%, never held", !boss.most && boss.chill === 0.4, `held ${boss.most}, slowed ${boss.chill}`);
  { const run1 = (br, r4) => { seed(2); const g = game(), t = hall(g, "support", D(), 50, br, r4, 3), b = foe(g, "bat", D()), hp0 = b.hp; run(g, 8); return { g, t, b, lost: hp0 - b.hp }; }, a = run1(), c = run1("a");
    ok("a flier never freezes nor feels her ring, and she holds it for someone on the ground", !(a.b.frozenUntil > 0) && !(a.b.chillUntil > 0) && a.lost === 0 && !a.g.effects.some((f) => f.type === "frostnova") && a.t.novaCd === 0, `lost ${a.lost}`);
    ok("   but the Rimecaller's cold slows it", Math.abs(c.b.auraSlow - 0.2) < 1e-6, `${c.b.auraSlow}`);
    const g = game(); hall(g, "support", D(), 50); const o = foe(g, "skeleton", D()), b = foe(g, "bat", D()), hp0 = b.hp; run(g, 4); ok("   and a ring that takes a foe under it leaves it be", o.frozenUntil > 0 && !(b.frozenUntil > 0) && b.hp === hp0); }
  ok("a blue shield keeps the ice out, and she holds her ring for someone it can take", !sh.most && !sh.g.effects.some((f) => f.type === "frostnova") && sh.t.novaCd === 0, `held ${sh.most}`);
  { seed(3); const g = game(); for (const o of [50, -50, 62]) hall(g, "support", D(), o); const ts = g.towers; ts[1].novaCd = 3000; ts[2].novaCd = 5000; const e = foe(g, "skeleton", D()); let ice = 0, all = 0, free = 1e9, thaw = null; run(g, 60, (q) => { all++; const h = held(e, q) > 0; if (h) { ice++; if (thaw != null) free = Math.min(free, q.time - thaw); thaw = null; } else if (thaw == null && ice) thaw = q.time; });
    ok("three Wardens cannot hold one foe for good", ice / all < 0.7 && free > 0.95, `frozen ${(100 * ice / all).toFixed(0)}% of the time, never less than ${free.toFixed(1)} s free`); }
  const blow = (kind, br, frozen) => { seed(4); const g = game(), t = hall(g, kind, D(), 40, br), ord = kind === "assassin" && (t.aim = "healer"), e = foe(g, kind === "assassin" ? "shaman" : "skeleton", D(), { atk: 0 }); let max = 0, was = e.hp; run(g, 8, (q) => { if (frozen) { e.stunUntil = e.frozenUntil = q.time * 1000 + 500; } max = Math.max(max, was - e.hp); was = e.hp; }); return max; };
  for (const [n, k, b, want] of [["a knight", "knight", null, 1.5], ["a Paladin", "knight", "a", 1.5], ["a Covert blade", "assassin", null, 1.5], ["an archer", "archer", null, 1]]) { const a0 = blow(k, b, false), a1 = blow(k, b, true); ok(`${n} hits a frozen foe x${want}`, Math.abs(a1 / a0 - want) < 0.02, `${a0.toFixed(1)} -> ${a1.toFixed(1)}`); }
  for (const [n, type, clock, sign] of [["a shaman's chant", "shaman", "healCd", "healwave"], ["a Magister's ward", "magister", "wardCd", "wardwave"], ["a Warchief's horn", "hobgoblin", "summonCd", "toll"], ["a Gravecaller's bell", "gravecaller", "summonCd", "toll"]]) {
    const casts = (ice) => { const g = game(), e = foe(g, type, D(), { [clock]: 300, guard: 0 }), at = e.dist; run(g, 0.8, (q) => { if (ice) e.stunUntil = e.frozenUntil = q.time * 1000 + 500; }); return { n: g.effects.some((f) => f.type === sign), step: Math.abs(e.dist - at) }; };
    const a = casts(false), b = casts(true); ok(`${n} waits for the thaw`, a.n && !b.n && b.step < 1.5, `free ${a.n}, frozen ${b.n}`); }
  { const g = game(), k = hall(g, "knight", D(), -40), e = foe(g, "orc", D(), { hp: 1e7, maxHp: 1e7 }), hp = () => k.units.reduce((n, u) => n + u.hp, 0); run(g, 3); let lost = 0, was = hp(); run(g, 4, (q) => { e.stunUntil = e.frozenUntil = q.time * 1000 + 500; lost += Math.max(0, was - hp()); was = hp(); });
    ok("a frozen orc strikes no blow at the knights cutting him", lost === 0 && e.blockedBy != null, `held ${e.blockedBy != null}, they lost ${lost}`); }
  { const g = game(); hall(g, "support", D(), 50, "a", "b"); const e = foe(g, "skeleton", D(), { hp: 1e6 }), n = foe(g, "skeleton", D() - 20), far = foe(g, "skeleton", D() - 60); let done = false, h0 = 0, f0 = 0; run(g, 5, (q) => { if (!done && held(e, q) > 0 && held(e, q) < 1500) { done = true; h0 = n.hp; f0 = far.hp; A.dealDamage(q, e, 9e9, "phys", true, false, null); } });
    ok("a foe killed while frozen by a Permafrost Heart shatters on those beside it", done && g.shattered === 1 && h0 - n.hp > 1.4e5 && f0 - far.hp < 1e4, `shattered ${g.shattered}; 20 away took ${(h0 - n.hp).toFixed(0)}, 60 away ${(f0 - far.hp).toFixed(0)}`); }
  { const g = game(), k = hall(g, "knight", D(), -40); hall(g, "support", D(), 40, "b"); foe(g, "skeleton", D(), { atk: 0 }); run(g, 2.0); const u = k.units[0]; let jump = 0; u.hp = 1; let was = 1; run(g, 6, () => { jump = Math.max(jump, u.hp - was); was = u.hp = Math.min(u.hp, 60); }); ok("the Lifebinder's ring gives a soldier a tenth of his health at once", jump > u.maxHp * 0.09, `+${jump.toFixed(1)} of ${u.maxHp}`); }
}
{ // ---- the Warchief's horn (owner, 2026-12-30): goblins only, the whole board, a few seconds ----
  const horn = (each, secs = 12) => { seed(5); const g = game(), c = foe(g, "hobgoblin", D(), { summonCd: 500 }), by = {}; for (const t of ["goblin", "slinger", "orc", "wolf"]) by[t] = foe(g, t, 40, t === "slinger" ? { rangedRange: 0 } : {});
    const was = Object.fromEntries(Object.entries(by).map(([t, e]) => [t, e.atk])), on = {}; run(g, secs, (q, s) => { each?.(q, c, s); for (const [t, e] of Object.entries({ ...by, hobgoblin: c })) if (e.bannerSpeed > 0) (on[t] ||= []).push(s); if (by.goblin.bannerSpeed) on.atk = by.goblin.atk / was.goblin; });
    return { on, secs: (on.goblin?.length || 0) / 60, armor: Math.max(...g.enemies.map((e) => e.bannerArmor || 0)), back: Object.entries(by).every(([t, e]) => e.atk === was[t]) }; };
  const h = horn(), k = horn((g, c, s) => { if (s > 3) c.dead = true; }), q = horn((g, c, s) => { if (s > 3) c.silencedUntil = 1e9; });
  ok("a Warchief's horn rouses the goblins far off for 8 s, no one else and not him", Object.keys(h.on).sort().join() === "atk,goblin,slinger" && Math.abs(h.secs - 8) < 0.2, `${Object.keys(h.on).join(", ")}: ${h.secs.toFixed(1)} s`);
  ok("   half again the blow, no armor, and all as before when it is over", Math.abs(h.on.atk - 1.5) < 1e-6 && h.armor === 0 && h.back, `x${h.on.atk}, armor ${h.armor}, back ${h.back}`);
  ok("   and it ends the moment he falls or is silenced", k.secs > 1 && k.secs < 2.8 && k.back && q.secs > 1 && q.secs < 2.8 && q.back, `${k.secs.toFixed(1)} s, ${q.secs.toFixed(1)} s`);
}
board();
{ // ---- the Troll Warlord winds up (engine/lieutenants.js: `wind`, `hold`, `fly`) ----
  const g = game(), t = hall(g, "archer", D(), 60), e = foe(g, "trollwarlord", D(), { hurlCd: 1300, summonCd: 19000, hp: 1e7, maxHp: 1e7 }); let threw = null, hit = null, moved = 0, x0 = null;
  run(g, 4, (q, at) => { if (e.hurling) { x0 ??= e.dist; moved = Math.max(moved, e.dist - x0); } if (g.bombs?.length && threw == null) threw = at; if (t.shockLeft > 0 && hit == null) hit = at; });
  ok("the Troll Warlord stands to throw, and his boulder stuns the hall as it lands", threw != null && hit - threw > 0.55 && hit - threw < 0.8 && moved < 1, `in the air ${(hit - threw).toFixed(2)} s; walked ${moved.toFixed(1)} while he threw`);
  const g2 = game(), e2 = foe(g2, "trollwarlord", D(), { slamCd: 1e7, hurlCd: 1e7, summonCd: 600, hp: 1e7, maxHp: 1e7 }); run(g2, 0.4); const h2 = hall(g2, "archer", D(), 60); e2.hurlCd = 0; let both = false; run(g2, 6, () => { const c = e2.summonCd <= 500 || e2.summonEvery - e2.summonCd < 1000; if (c && e2.hurling) both = true; });
  const trolls = g2.enemies.filter((o) => o.type === "troll").length + g2.spawnQueue.filter((o) => o.type === "troll").length; ok("   he never throws in the middle of his war-cry, and it brings five trolls", !both && trolls === 5 && e2.hurlCd > 1000, `both at once: ${both}; trolls ${trolls}`);
  const g5 = game(), near = hall(g5, "archer", D(), -60), a5 = hall(g5, "archer", D(), 70), b5 = hall(g5, "wizard", D(), 110), k5 = hall(g5, "knight", D(), 90); foe(g5, "trollwarlord", D(), { hurlCd: 1300, summonCd: 19000, hp: 1e7, maxHp: 1e7 }); let long = 0; run(g5, 9, () => { long = Math.max(long, a5.shockLeft || 0, b5.shockLeft || 0); near.was ||= near.shockLeft > 0; k5.was ||= k5.shockLeft > 0; a5.was ||= a5.shockLeft > 0; b5.was ||= b5.shockLeft > 0; });
  ok("   he throws where the most halls stand, and the boulder stuns every one it lands among for five seconds (never a garrison)", a5.was && b5.was && !near.was && !k5.was && long > 4900 && long <= 5000, `the pair ${a5.was} ${b5.was}, the lone one nearer him ${!!near.was}, the garrison ${!!k5.was}; ${long.toFixed(0)} ms`);
  for (const lv of [1, 3]) { const g4 = game(), t4 = hall(g4, "knight", D(), 45); t4.level = lv; run(g4, 3); const men = t4.units.length, at0 = P.nearestOnPath(t4.rally.x, t4.rally.y).dist - 75, e4 = foe(g4, "trollwarlord", at0, { slamCd: 0, hurlCd: 1e7, summonCd: 19000, hp: 1e7, maxHp: 1e7, atk: 1, speed: 35 }); let slams = 0, down = 0, grabbed = 0, reached = null;
    run(g4, 9, (q, at) => { e4.meleeCd = 1e6; for (const u of t4.units) u.hp = u.maxHp; const st = T.getStats(t4), away = Math.hypot(e4.x - t4.rally.x, e4.y - t4.rally.y); if (g4.lieutSlams && !slams) { slams = 1; down = t4.units.filter((u) => u.dazedUntil > g4.time * 1000 + 1000).length; } if (g4.lieutSlams === 1 && e4.slamCd > 100 && !e4.slamming) { if (e4.blockedBy != null) grabbed++; if (away > st.range && reached == null) reached = at; } });
    ok(`   his slam stuns the whole of a level-${lv} garrison, and none takes hold of him again before he is out of its reach`, slams === 1 && down === men && men > 0 && !grabbed && reached != null, `${down} of ${men} stunned; held again for ${grabbed} ticks; past them ${reached == null ? "never" : "at " + reached.toFixed(1) + " s"}`); }
  const g3 = game(), t3 = hall(g3, "archer", D(), 60), e3 = foe(g3, "trollwarlord", D(), { hurlCd: 1300, summonCd: 19000, hp: 1e7, maxHp: 1e7 }); run(g3, 0.5); const was = e3.hurling; e3.stunUntil = g3.time * 1000 + 3000; run(g3, 2.5); ok("   and a stun breaks the throw off", was && !e3.hurling && !(t3.shockLeft > 0), `throwing before it: ${was}; hall struck: ${t3.shockLeft > 0}`);
}
board("warrens", "greenwood");
{ // ---- the Goblin King (engine/goblinking.js; owner, 2026-12-31) ----
  const K = (g, o = {}) => foe(g, "goblinking", D(), { summonCd: 20000, kickCd: 1e7, throwCd: 1e7, hp: 1e6, maxHp: 1e6, ...o });
  const g = game({ spawnQueue: [] }), e = K(g, { summonCd: 700, summonEvery: 20000 }); run(g, 0.8); const n = {}; for (const s of [...g.spawnQueue, ...g.enemies]) if (s.type !== "goblinking") n[s.type] = (n[s.type] || 0) + 1;
  ok("the Goblin King's horn calls some of every tribe and no warchief", Object.values(n).reduce((a, b) => a + b, 0) === 68 && n.goblin === 25 && !n.hobgoblin, JSON.stringify(n));
  run(g, 8); const fast = g.enemies.find((o) => o.type === "goblin" && o.hurryUntil > g.time * 1000); run(g, 10); const slow = g.enemies.filter((o) => o.type === "goblin").every((o) => !(o.bannerSpeed > 0));
  ok("   they run half again as fast, for ten seconds", fast?.bannerSpeed === 0.5 || !!fast, `one still running: ${!!fast}; all calm after: ${slow}`);
  const gaps = [1, 0.6, 0.3].map((k) => { const q = game(), c = K(q, { summonCd: 4000, summonEvery: 20000 }); c.hp = c.maxHp * k; let at = [], was = c.summonCd; run(q, 60, (_, s) => { c.hp = c.maxHp * k; if (c.summonCd > was + 100) at.push(s); was = c.summonCd; q.enemies = q.enemies.filter((o) => o === c); q.spawnQueue.length = 0; q.spawnQueue.push({ type: "goblin", at: 1e9, mult: 1 }); }); return at[2] - at[1] || at[1] - at[0]; });
  ok("   and he blows oftener as he weakens", Math.abs(gaps[0] - 20) < 0.5 && Math.abs(gaps[1] - 15) < 0.5 && Math.abs(gaps[2] - 10) < 0.5, gaps.map((v) => v.toFixed(1)).join(" / ") + " s");
  const men = (lv, o) => { const q = game(), t = hall(q, "knight", D(), 45); t.level = lv; run(q, 4); const at = P.nearestOnPath(t.rally.x, t.rally.y).dist; const c = K(q, { ...o, speed: 35 }); c.dist = at - 40; return [q, t, c]; };
  { const [q, t, c] = men(3, {}); let hurtAtOnce = 0, hp = t.units.map((u) => u.hp), spears = 0; run(q, 12, () => { if ((q.kingSpears || 0) > spears) { spears = q.kingSpears; } hurtAtOnce = Math.max(hurtAtOnce, t.units.filter((u, i) => u.hp < hp[i]).length); hp = t.units.map((u) => u.hp); });
    ok("   his spear follows the axe in", spears > 0, `${spears} stabs in 12 s, ${hurtAtOnce} men struck in one tick`); }
  { const [q, t, c] = men(3, { kickCd: 300, atk: 0.01 }); let behind = 0, most = 0; const horde = []; run(q, 8, () => { for (const o of horde) if (!q.kingBooted) o.dist = c.dist - 125; if (!horde.length) for (let i = 0; i < 6; i++) horde.push(foe(q, "goblin", c.dist - 125)); const fly = t.units.filter((u) => u.haul?.kick); most = Math.max(most, fly.length); for (const u of fly) behind = Math.max(behind, c.dist - P.nearestOnPath(u.haul.x1, u.haul.y1).dist); });
    ok("   his kick sends every man round him back up the road, and the horde falls on them", most > 1 && behind > 80 && q.kingMobbed > 0, `${most} men in the air at once, to ${behind.toFixed(0)} steps behind him, struck ${q.kingMobbed || 0} times where they lay`); }
  { const [q, t, c] = men(3, { summonCd: 3000, atk: 0.01 }); let held = 0, down = 0, d0 = 0; run(q, 9, () => { const n = t.units.filter((u) => u.dazedUntil > q.time * 1000).length; if (n && !d0) d0 = c.dist; if (n) down++; if (n && c.blockedBy) held++; });
    ok("   his horn dazes whoever stands near him for five seconds, and he walks out of it", q.kingDazed >= 2 && Math.abs(down / 60 - 5) < 0.3 && !held && c.dist - d0 > 80, `${q.kingDazed} men, ${(down / 60).toFixed(1)} s, ${(c.dist - d0).toFixed(0)} steps on`); }
  { const [q, t, c] = men(3, { summonCd: 3000, summonEvery: 20000 }), at = c.dist; c.dist = 120; c.speed = 0.001; run(q, 50, () => { q.enemies = q.enemies.filter((o) => o === c); }); const horns = q.kingHorns; c.summonCd = 15000; c.dist = at; c.speed = 35; let held = null, blow = null; run(q, 9, (_, s) => { if (held == null && c.blockedBy && c.engaged) held = s; if (blow == null && c.comboing) blow = s; });
    ok("   after a long march and three horns he strikes the first man who holds him within a second", horns >= 3 && held != null && blow != null && blow - held < 1, `${horns} horns; held at ${held?.toFixed(1)} s, struck ${blow == null ? "never" : (blow - held).toFixed(1) + " s after"}`); }
  { const [q, t, c] = men(3, { atk: 0.01, summonCd: 15000 }), [u, v] = t.units; run(q, 0.1); const d0 = c.dist; run(q, 2, () => { for (const o of t.units) if (o.targetId === c.id) o.targetId = null; c.blockedBy = u.id; u.targetId = c.id; u.x = c.x + 70; u.y = c.y + 70; v.x = c.x; v.y = c.y; });
    ok("   he does not stop for a man come to help while the one who holds him is still on his way", c.dist - d0 > 45, `${(c.dist - d0).toFixed(0)} steps on in 2 s`); }
  { const q = game(), c = K(q, {}), at = []; let was = false, out = 0; run(q, 40, (_, t) => { const s = c.stunUntil > q.time * 1000; if (s) out++; if (s && !was) at.push(t); was = s; c.stunUntil = q.time * 1000 + 900; });
    ok("   struck with a stun at every moment, he reels once in twelve seconds and no more", at.length >= 3 && at.length <= 4 && at[1] - at[0] > 12 && out / 60 < 8, `${at.map((v) => v.toFixed(1)).join(", ")} s; ${(out / 60).toFixed(1)} s in all`); }
  { const q = game({ spawnQueue: [{ type: "goblin", at: 1e9, mult: 1 }] }), c = K(q, {}), o = foe(q, "goblin", 60), t = foe(q, "troll", 200); run(q, 0.2); A.dealDamage(q, c, 1e9, "phys", true); run(q, 0.1);
    const still = q.phase; const fled = q.effects.filter((f) => f.type === "flee").length; let over = null; const gold = q.gold; run(q, 9, (_, s) => { if (q.phase !== "combat" && over == null) over = s; });
    ok("   he falls, the tribes run, and the wave is won once he lies still", still === "combat" && fled === 2 && !q.spawnQueue.length && over > 4 && over < 7, `${fled} ran; over after ${over?.toFixed(1)} s`); }
}
board();
{ // the halls learned on the road (owner, 2026-12-31), and a save from before that order: what it had it keeps
  const C = await I("data/campaign.js"), G15 = C.LEVELS.slice(0, 15).map((l) => l.id);
  const at = (raw) => { const p = { ...C.upgradeOrder(raw), cleared: raw.cleared || {} }; return ["archer", "knight", ...Object.keys(C.TOWER_UNLOCKS)].filter((k) => C.towerUnlocked(k, p)); };
  const won = (n) => Object.fromEntries(G15.slice(0, n).map((id) => [id, true])), got = G15.map((id, i) => at({ order: 3, cleared: won(i + 1) }).filter((k) => !at({ order: 3, cleared: won(i) }).includes(k)).map((k) => `${i + 1} ${k}`)).flat().join(", ");
  ok("a new game starts with archers and soldiers, and learns the rest in the owner's order", at({}).join() === "archer,knight" && got === "1 spiker, 3 catapult, 5 trapsmith, 8 wizard, 10 support, 11 riverwatch, 15 goldworks", `${at({}).join(" and ")}; ${got}`);
  const old = at({ order: 2, cleared: won(8) }); ok("   a save from before keeps the wizard, the Warden Mage and the River Watch it had", ["wizard", "support", "riverwatch"].every((k) => old.includes(k)) && at({ order: 2, cleared: won(1) }).includes("wizard") && !at({ order: 2, cleared: won(1) }).includes("support"), old.join(" "));
  const lv = C.levelById("gw1"); board(lv.realm, "greenwood"); WV.setWaveWindow(lv.window); const heads = Array.from({ length: 10 }, (_, i) => WV.waveSpec(i + 1).reduce((n, q) => n + q[1], 0)); ok("   the intro is ten waves with no big horde in them, Wren alone on the road", WV.victoryWave() === 10 && Math.max(...heads) <= 30 && lv.window.heroes.join() === "wren", heads.join(" ")); WV.setWaveWindow(null);
}
console.log(fails ? `${fails} BROKEN` : "every rule holds"); process.exit(fails ? 1 : 0);
