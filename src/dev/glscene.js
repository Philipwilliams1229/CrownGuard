// A frozen battle for the renderer labs (gl-census.html, gl-compare.html, gl-perf.html): the REAL engine on a
// level's board, run into a wave and held there, so draw() can be called on the same game state again and
// again (by the Canvas 2D renderer and by the WebGL one, render/gl/). Dev only: nothing in the game imports it.
//
//   makeScene({ realm, faction, weather: "bloodmoon:1:whole" | "storm:1" | "fog:1" | null, sun: "noon" | "golden" | ...,
//               wave, towers: "archer@0.3:3,knight@0.45:3", fight: seconds of combat to run, light: true|false,
//               wx: true|false })   -> { g }
import { selectRealm } from "../data/maps.js";
import { selectFaction } from "../data/factions.js";
import { setWaveWindow } from "../data/waves.js";
import { TOTAL_LEN, posAt, angleAt } from "../engine/path.js";
import { updateGame } from "../engine/update.js";
import { placeTower, upgradeTower, branchTower, buildableAt, startWave } from "../engine/actions.js";
import { setLevelWeather } from "../engine/weather.js";
import { setDay } from "../data/sun.js";
import { prefs } from "../data/prefs.js";

export const SCENES = {
  // the owner's heat case: the Hollow under a full Blood Moon, a packed road
  moon: { realm: "bellmarsh", faction: "hollow", weather: "bloodmoon:1:whole", sun: "noon", wave: 16, fight: 50,
    towers: "wizard@0.2:3,archer@0.3:3,knight@0.4:3,catapult@0.5:3,wizard@0.6:3,archer@0.7:3" },
  noon: { realm: "thornbrook", faction: "greenwood", weather: null, sun: "noon", wave: 8, fight: 14 },
  golden: { realm: "thornbrook", faction: "greenwood", weather: null, sun: "golden", wave: 8, fight: 14 },
  east: { realm: "millrace", faction: "greenwood", weather: null, sun: "morning", wave: 8, fight: 14 },
  storm: { realm: "ironford", faction: "iron", weather: "storm:1", sun: "afternoon", wave: 10, fight: 14, rise: 90 },
  fog: { realm: "gw3", faction: "greenwood", weather: "fog:1", sun: "early", wave: 3, fight: 10 },
  ember: { realm: "ember", faction: "greenwood", weather: null, sun: "noon", wave: 8, fight: 12 },
  snow: { realm: "frostwake", faction: "rime", weather: "blizzard:1", sun: "noon", wave: 10, fight: 14, rise: 90 },
};

export function makeScene(o) {
  const p = { ...o };
  prefs.spellLight = p.light !== false;
  prefs.weatherFx = p.wx !== false;
  prefs.floats = false;   // floating numbers jitter between draws; keep the frame still
  prefs.shake = false;
  setDay(p.sun || "noon");
  selectRealm(p.realm || "thornbrook");
  selectFaction(p.faction || "greenwood");
  setWaveWindow(null);
  if (p.weather) {
    const [kind, str, whole] = p.weather.split(":");
    setLevelWeather({ kind, strength: Number(str ?? 1), ...(whole ? { whole: true } : {}) });
  } else setLevelWeather(null);
  const g = {
    run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, gold: 1e7, lives: 9999, wave: (Number(p.wave) || 6) - 1, phase: "build",
    towers: [], enemies: [], projectiles: [], effects: [], spawnQueue: [], spawnTimer: 0, speed: 1, paused: false,
    selectedId: null, buildMode: null, hover: null, time: 0, shake: 0, snapshot: null,
    cam: { zoom: 1, x: 0, y: 0 }, buildUntil: null, buildMenuOpen: false, victory: false, rush: false, bands: [], militiaCd: 0,
  };
  const spec = p.towers ?? "archer@0.3:3,knight@0.45:3,wizard@0.6:2";
  for (const s of spec.split(",").reduce((acc, x) => (x.includes("@") ? acc.push([x]) : acc[acc.length - 1].push(x), acc), [])) {
    const [head, br] = s, [kd, rest] = head.split("@"), [at, lv] = rest.split(":").map(Number);
    const d0 = at * TOTAL_LEN, [rx, ry] = posAt(d0), a = angleAt(d0);
    let spot = null;
    for (let r = 50; r < 130 && !spot; r += 3) for (const sg of [1, -1]) {
      const x = rx + Math.cos(a + Math.PI / 2) * r * sg, y = ry + Math.sin(a + Math.PI / 2) * r * sg;
      if (buildableAt(g, x, y, kd)) { spot = [x, y]; break; }
    }
    if (!spot) continue;
    placeTower(g, kd, spot[0], spot[1]);
    const t = g.towers[g.towers.length - 1];
    for (let l = 1; l < (lv || 1); l++) upgradeTower(g, t);
    if (br) branchTower(g, t, br);
    t.readyAt = 0; t.raised = null;
  }
  const DT = 1 / 60;
  for (let i = 0; i < 30; i++) updateGame(g, DT);
  if (p.rise != null && g.weather) g.weather.clock = Number(p.rise);
  startWave(g);
  let el = 0;
  const T = Number(p.fight ?? 10);
  while (el < T) {
    updateGame(g, DT); el += DT;
    g.lives = 9999;
    if (g.phase === "build") { g.buildUntil = null; startWave(g); }
  }
  return { g };
}
