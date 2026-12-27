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
// ---- the owner's answers of 2026-12-27 (art/briefs/speed-pass-2026-12-27.md) ----
board();
{ // ---- fires from different halls add up: whole, half, a quarter ----
  const burn = (...branches) => { seed(1); const g = game(), e = foe(g, "goblin", D()); for (const [i, b] of branches.entries()) hall(g, "wizard", D() + i * 34 - 34, i % 2 ? 55 : -55, ...b); run(g, 4);
    g.towers = []; g.projectiles = []; g.grounds = []; run(g, 0.7); const a = e.hp; run(g, 0.5); return (a - e.hp) * 2; };
  const P1 = ["a"], one = burn(P1), two = burn(P1, P1), three = burn(P1, P1, P1), four = burn(P1, P1, P1, P1), mix = burn(P1, ["a", "a"]);
  const near = (v, w) => Math.abs(v - w) < 0.25; ok("fires of two, three and four Pyromancers burn at 1.5, 1.75 and 1.75 of one", near(one, 8) && near(two, 12) && near(three, 14) && near(four, 14), [one, two, three, four].map((v) => v.toFixed(1)).join(", ") + " a second");
  ok("   the hottest fire burns whole, whichever landed last", near(mix, 9 + 4), `${mix.toFixed(1)} a second under an Inferno Throne and a Pyromancer`);
}
{ // ---- a weaker mark never stretches a stronger one ----
  const g = game({ castle: { ...emptyWorks(), ballista: 3 } }), e = foe(g, "goblin", P.TOTAL_LEN - 80, { guard: 1 }); e.markAmp = 0.3; let hit = null, after = null, both = null;
  run(g, 14, (q, at) => { if (hit == null) e.markUntil = q.time * 1000 + 700; if (hit == null && e.guard === 0) { hit = at; both = e.markAmp; } if (hit != null && after == null && at > hit + 1.2) after = e.markUntil > q.time * 1000 ? e.markAmp : 0; });
  ok("a strong mark runs its own time, then the weaker one takes over", both === 0.3 && after === 0.25, `a 30% mark with 0.7 s to go, struck by a 25% one: ${both}, then ${after} a second later`);
}
{ // ---- a foe still climbing out of the ground harms nobody ----
  for (const type of ["bonearcher", "wraith"]) { const g = game(), t = hall(g, "knight", D(), 45, null, null, 1); run(g, 4); const u = t.units[0], full = u.hp;
    const e = foe(g, type, D(), { x: u.x, y: u.y, speed: 60 }); climbing(g, e, 3000); e.riseX = u.x; e.riseY = u.y; let low = full; run(g, 2.9, () => { for (const m of t.units) low = Math.min(low, m.hp); }); run(g, 6, () => { for (const m of t.units) low = Math.min(low, m.hp); }); const later = low;
    const g2 = game(), t2 = hall(g2, "knight", D(), 45, null, null, 1); run(g2, 4); const v = t2.units[0], e2 = foe(g2, type, D(), { x: v.x, y: v.y }); climbing(g2, e2, 3000); e2.riseX = v.x; e2.riseY = v.y; let l2 = 1e9; run(g2, 2.9, () => { for (const m of t2.units) l2 = Math.min(l2, m.hp); });
    ok(`a ${type} still climbing out strikes no one, and does once it is up`, l2 >= full && later < full, `${(full - l2).toFixed(0)} taken in its 3 s in the ground, ${(full - later).toFixed(0)} after`); }
}
{ // ---- what gets through the gate costs what its card says ----
  const cost = (type) => { const g = game({ lives: 100 }); foe(g, type, P.TOTAL_LEN - 60, { speed: 60, flying: false }); run(g, 8); return 100 - g.lives; };
  const seen = ["amalgam", "gryphonmarshal", "shieldmaiden", "cavalier"].map((t) => [t, cost(t)]); const { ENEMIES } = await I("data/enemies.js");
  ok("a foe that gets through costs its own hearts once", seen.every(([t, c]) => c === (ENEMIES[t].castleDmg || 1)), seen.map(([t, c]) => `${t} ${c} of ${ENEMIES[t].castleDmg || 1}`).join(", "));
}
{ // ---- the early horn ----
  const pay = (left) => { const g = game({ phase: "build", gold: 0, buildUntil: 100 + left, spawnQueue: [] }); A.startWave(g); return g.gold; };
  ok("the early horn pays two gold a second, 50 at most", pay(30) === 50 && pay(10) === 20 && pay(0) === 0, `30 s early ${pay(30)}, 10 s ${pay(10)}, on time ${pay(0)}`);
}
{ // ---- a smith's new traps take the place of his old form's ----
  const g = game(), t = hall(g, "trapsmith", D(), 45); run(g, 60); const before = g.traps.length; t.branch = "a"; t._st = null; run(g, 25); const now = g.traps.filter((x) => x.branch === "a").length, most = T.getStats(t).maxCharges;
  ok("a smith who takes a path lays his new traps over his old ones", before >= 10 && now >= 3 && g.traps.length <= Math.max(before, most), `${before} old ones down, 25 s later ${now} new and ${g.traps.length - now} old (his most: ${most})`);
}
{ // ---- the skill trees reach the Skyknight and the Log Roller ----
  const PF = await I("data/profile.js"), { SKILLS } = await I("data/skills.js"), form = (kind, b, r) => ({ ...T.getStats(Object.assign(T.makeTower(kind, 0, 0), { level: 3, branch: b, rank4: r })) });
  const forms = () => [form("falconry", "a", "a"), form("catapult", "b"), form("catapult", "b", "b")], bare = forms();
  const m = PF.recomputePerks({ perks: Object.fromEntries(["falconry", "catapult"].map((k) => [k, Object.fromEntries(SKILLS[k].nodes.map((n) => [n.id, 3]))])) }), full = forms(); PF.recomputePerks({ perks: {} });
  const k = (i, f) => +(full[i][f] / bare[i][f]).toFixed(3), is = (i, f, w) => Math.abs(k(i, f) - w) < 0.002;
  ok("the skill trees reach the Skyknight's eagle and the Log Roller's logs", is(0, "eagleDmg", m.falconry.dmg) && is(0, "groundDmg", m.falconry.dmg) && is(0, "eagleRate", m.falconry.rate) && is(1, "logDmg", m.catapult.dmg) && is(1, "logDrag", 1 / m.catapult.range) && is(1, "logWidth", m.catapult.splash) && is(2, "logBlast", m.catapult.splash),
    `with both trees full: eagle x${k(0, "eagleDmg")}, its clock x${k(0, "eagleRate")}; log x${k(1, "logDmg")}, momentum lost x${k(1, "logDrag")}, width x${k(1, "logWidth")}, keg's blast x${k(2, "logBlast")}`);
}
{ // ---- the Head Necromancer does not stand before Brother Osric for ever ----
  board("bellmarsh", "hollow", { kind: "bloodmoon", whole: true }); seed(2); const g = game({ spawnQueue: [{ type: "goblin", at: 1e9, mult: 1 }] }); run(g, 60); A.fieldHero(g, "osric", 10, ...P.posAt(D())); run(g, 0.2);
  const e = U.spawnAt(g, "headnecro", 6, D() - 40, g.time * 1000); e.summonEvery = 0; e.raiseEvery = 0; let at = 0, held = 0; for (; at < 240 && !e.dead && e.dist < D() + 140; at += 1 / 60) { U.updateGame(g, 1 / 60); if (e.blockedBy != null) held = at; }
  ok("Brother Osric alone does not hold the Head Necromancer for ever under a full moon", g.moonUp && (e.dead || e.dist >= D() + 140), `${g.moonUp ? "full moon" : "NO MOON"}; ${at >= 240 ? "still held after 240 s" : `${e.dead ? "dead" : "past him"} after ${at.toFixed(0)} s, ${Math.round(100 * e.hp / e.maxHp)}% of his health left`}`);
}
{ // ---- the sea's monsters, in Free Play ----
  board("rimeriver", "rime"); seed(1); const fire = game({ spawnQueue: [{ type: "goblin", at: 1e9, mult: 1 }] }); for (let x = 60; x < W - 120 && fire.towers.length < 3; x += 12) for (let y = 60; y < H - 60 && fire.towers.length < 3; y += 12) if (A.buildableAt(fire, x, y, "riverwatch")) fire.towers.push(T.makeTower("riverwatch", x, y, 3, "b", 1000, null));
  run(fire, 1); const s = U.spawnAt(fire, "seaserpent", 1, 0, fire.time * 1000); s.hp = s.maxHp = 1e6; let lit = 0, struck = 0; run(fire, 60, (q) => { if (s.burnUntil > q.time * 1000) lit++; struck = s.maxHp - s.hp; });
  ok("a sea serpent struck by a Fireship never catches fire", fire.towers.length > 0 && struck > 0 && lit === 0, `${struck.toFixed(0)} harm taken, ${lit} frames alight`);
  const k = game({ phase: "build", spawnQueue: [], wave: 3 }); const SB = await I("engine/sandboxTools.js"); SB.sandboxSpawn(k, "kraken", 1); run(k, 200); const live = k.enemies.find((e) => e.type === "kraken" && !e.dead);
  ok("a Kraken called up in Free Play stays till it is killed", !!live && k.phase === "combat", live ? "still there after 200 s" : "gone within 200 s"); if (live) live.hp = 0, live.dead = true; for (const e of k.enemies) e.dead = true; run(k, 3); ok("   and the fight ends when it is", k.phase !== "combat", `phase ${k.phase}`);
}
console.log(fails ? `${fails} BROKEN` : "every rule holds"); process.exit(fails ? 1 : 0);
