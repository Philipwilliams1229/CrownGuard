// ============ DOES A WAVE MARCH AS WRITTEN? ============
// Sends a hand-written wave (waves-greenwood.js) down its own road on the real engine, no halls, no heroes, and says
// where each group is when the wave's leaders reach 25 / 50 / 75% of the road, and how long the wood keeps sending.
//   node scripts/player/march.mjs gw4 10 20 25      (level, waves)
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
import { selectRealm } from "../../src/data/maps.js";
import { setWaveWindow, waveSpec } from "../../src/data/waves.js";
import * as Path from "../../src/engine/path.js";
import { updateGame } from "../../src/engine/update.js";
import * as A from "../../src/engine/actions.js";
import { selectFaction } from "../../src/data/factions.js";
import { LEVELS } from "../../src/data/campaign.js";
const [id, ...ws] = process.argv.slice(2), lv = LEVELS.find((l) => l.id === id);
selectRealm(lv.realm); selectFaction(lv.chapter.faction); setWaveWindow(lv.window);
for (const w of ws.length ? ws.map(Number) : [lv.window.count]) {
  const g = { run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, towerXp: {}, gold: 0, lives: 1e6, wave: w - 1, phase: "build", castle: {}, bands: [], militiaCd: 0, towers: [], enemies: [], projectiles: [], effects: [], spawnQueue: [], spawnTimer: 0, speed: 1, paused: false, time: 0, shake: 0, snapshot: null, cam: { zoom: 1, x: 0, y: 0 }, buildUntil: null, victory: false, freeplay: false };
  const spec = waveSpec(w), LEN = Path.TOTAL_LEN; A.startWave(g);
  const last = g.spawnQueue.at(-1).at, t0 = g.time, home = new Map(), secs = {};
  console.log(`${id} wave ${w}: ${g.spawnQueue.length} heads over ${Math.round(last / 1000)} s | ${spec.map((x) => `${x.how || ""} ${x[1]} ${x[0]} at ${(x.clock / 1000).toFixed(1)}`).join("  ")}`);
  let next = 0; const past = {}; let most = 0;
  for (let i = 0; i < 30 * 200 && g.phase === "combat"; i++) {
    updateGame(g, 1 / 30); g.effects.length = 0; most = Math.max(most, g.enemies.length);
    for (const e of g.enemies) { const s = (e._seen ??= {}); for (const k of [0.25, 0.5, 0.75]) if (!s[k] && e.dist >= k * LEN) { s[k] = 1; ((past[e.type] ??= {})[k] ??= []).push(g.time - t0); } }
  }
  for (const [t, p] of Object.entries(past)) console.log("  ", t.padEnd(10), Object.entries(p).map(([k, a]) => `passes ${k * 100}% from ${a[0].toFixed(0)} to ${a.at(-1).toFixed(0)} s`).join(" | "));
  console.log(`   ${most} on the road at once with nobody shooting`);
}
