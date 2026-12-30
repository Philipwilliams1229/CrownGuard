// What still hangs between waves? All 126 forms of the halls fight, the battle is cut off mid-shot, and after 13 quiet seconds no shot, log, cast,
// flame or reload may be left standing (owner, 2026-12-27: "That hanging thing happened for like every tower").
//   node scripts/quiet-test.mjs [another copy of the repo]     about 20 s of work; exit 1 if anything is stuck
const R = process.argv[2] || new URL("..", import.meta.url).pathname.replace(/\/$/, ""), I = (f) => import(`${R}/src/${f}`);
const M = await I("data/maps.js"), F = await I("data/factions.js"), W = await I("data/waves.js"), P = await I("engine/path.js"), U = await I("engine/update.js"), A = await I("engine/actions.js"), X = await I("engine/weather.js"), { emptyWorks } = await I("data/castle.js");
const FORMS = [[1], [2], [3], [3, "a"], [3, "a", "a"], [3, "a", "b"], [3, "b"], [3, "b", "a"], [3, "b", "b"]], KINDS = ["riverwatch", "archer", "wizard", "catapult", "spiker", "support", "gunpowder", "goldworks", "trapsmith", "sunforge", "band", "falconry", "assassin", "knight"];
const stuck = {}, seen = new Set(); let cuts = 0, inAir = 0, mid = 0, gold = 0;
for (let set = 0; set < 9; set++) {
  let a = 0xC0FFEE + set * 77; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  M.selectRealm("millrace"); F.selectFaction("greenwood"); W.setWaveWindow(null); X.setLevelWeather(null);
  const works = { ...emptyWorks() }; for (const k of Object.keys(works)) if (typeof works[k] === "number") works[k] = 4;
  const g = { run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, gold: 1e7, lives: 9999, wave: 24, phase: "build", freeplay: true, castle: works, castleRanks: {}, towers: [], enemies: [], projectiles: [], effects: [], spawnQueue: [], spawnTimer: 0, speed: 1, paused: false, selectedId: null, time: 0, shake: 0, snapshot: null, grounds: [], cam: { zoom: 1, x: 0, y: 0 }, buildUntil: null, victory: false, rush: false, bands: [], militiaCd: 0 };
  const kind = new Map(), H = 0.0166;
  KINDS.forEach((k, i) => { for (let n = 0; n < 6000; n++) { const [rx, ry] = P.posAt((0.1 + Math.random() * 0.75) * P.TOTAL_LEN), x = rx + (Math.random() - 0.5) * 130, y = ry + (Math.random() - 0.5) * 130, was = g.towers.length;
    if (!A.buildableAt(g, x, y, k)) continue; A.placeTower(g, k, x, y); if (g.towers.length === was) continue; const t = g.towers[was], [lv, br, r4] = FORMS[(i + set) % 9]; t.level = lv; t.branch = br || null; t.rank4 = r4 || null; t.readyAt = 0; t.raised = null; const nm = k + lv + (br || "") + (r4 || ""); kind.set(t.id, nm); seen.add(nm); break; } });
  const note = (k, w) => { ((stuck[w] ||= {})[k] = (stuck[w][k] || 0) + 1); }, step = () => U.updateGame(g, H);
  for (let c = 0; c < 4; c++) {
    A.startWave(g); const n = 60 * (8 + Math.random() * 5) | 0; for (let i = 0; i < n; i++) { step(); for (const e of g.enemies) e.hp = Math.max(e.hp, 200); if (g.phase !== "combat") A.startWave(g); }
    g.spawnQueue = []; for (const e of g.enemies) e.dead = true; g.enemies = []; cuts++; inAir += g.projectiles.length; for (const t of g.towers) if (t.cd > 0 || t.mCd > 0) mid++;
    step(); g.buildUntil = g.time + 1e6; const g0 = g.gold; for (let i = 0; i < 780; i++) step(); gold += g.gold - g0;
    for (const p of g.projectiles) note(kind.get(p.src) || "castle", "shots in the air"); for (const l of g.logs || []) note("roller", "logs on the road");
    for (const t of g.towers) { const k = kind.get(t.id); if (t.anim > 0 || t.mAnim > 0) note(k, "cast frozen"); if (t.breath?.on > 0) note(k, "flame pouring"); if (t.cd > 0 || t.mCd > 0 || t.birds?.some((b) => b.cd > 0)) note(k, "reload stopped half way"); }
    if (g.castleCd?.ballista > 0) note("castle ballista", "reload stopped half way");
  }
}
console.log(R.split("/").pop(), "|", seen.size, "forms,", cuts, "battles cut off,", inAir, "shots in the air then,", mid, "crews mid-reload; gold made in the quiet", gold);
for (const [w, v] of Object.entries(stuck)) console.log("  ", w.toUpperCase(), Object.keys(v).length, "forms:", Object.entries(v).map(([k, n]) => `${k}:${n}`).join(" "));
if (!Object.keys(stuck).length) console.log("   NOTHING STUCK");
process.exit(Object.keys(stuck).length ? 1 : 0);
