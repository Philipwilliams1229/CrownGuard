// One hand at the table: gets { save, id, genes, seed, opts } and answers with the battle, or { save, bank, spend }
// and answers with the save after it. Each job starts from its own copy of the save.
import { parentPort } from "node:worker_threads";
let store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } };
const { playLevel } = await import("./play.mjs");
const S = await import("./save.mjs");
const { saveProfile, loadProfile } = await import("../../src/data/profile.js");
const { TOWERS } = await import("../../src/data/towers.js");
const { LEVELS } = await import("../../src/data/campaign.js");
const { ENEMIES } = await import("../../src/data/enemies.js"), FOES = JSON.stringify(ENEMIES);
let patched = "";
// opts.prices { l2, l3, path, final } (shares of today's price) and opts.levels { id: { window, gold } }: numbers tried without editing the game
const BASE = JSON.stringify(TOWERS), WIN = Object.fromEntries(LEVELS.map((l) => [l.id, { window: l.window, gold: l.gold }]));
const patch = (o) => {
  const key = JSON.stringify([o.prices || 0, o.levels || 0, o.foes || 0]); if (key === patched) return; patched = key;
  const b = JSON.parse(BASE), p = o.prices || {};
  for (const k of Object.keys(o.foes || {})) { const was = JSON.parse(FOES)[k], n = o.foes[k]; Object.assign(ENEMIES[k], was, n); for (const s of ["horn", "spear", "kick", "axe"]) if (n[s]) ENEMIES[k][s] = { ...was[s], ...n[s] }; }   // opts.foes { type: { hp, ... } }: a foe's numbers tried the same way
  for (const [k, d] of Object.entries(TOWERS)) {
    const c = (v, base) => (typeof v === "function" ? v(base) : v);
    const f = (was, m) => (m == null ? was : Math.round(was * m / 5) * 5);
    d.cost = d.cost0 = f(b[k].cost, p.base);
    d.levels[1].cost = p.l2base ? Math.round(b[k].cost * p.l2base / 5) * 5 : f(b[k].levels[1].cost, p.l2);
    d.levels[2].cost = p.l3base ? Math.round(b[k].cost * p.l3base / 5) * 5 : f(b[k].levels[2].cost, p.l3);
    for (const [x, br] of Object.entries(d.branches || {})) { br.cost = f(b[k].branches[x].cost, p.path); for (const [y, r] of Object.entries(br.rank4 || {})) r.cost = f(b[k].branches[x].rank4[y].cost, p.final); }
  }
  for (const l of LEVELS) { const n = o.levels?.[l.id]; l.window = n?.window || WIN[l.id].window; l.gold = n?.gold ?? WIN[l.id].gold; }
};
parentPort.on("message", (m) => {
  store = new Map(Object.entries(m.save || {}));
  saveProfile(loadProfile());        // primes the live skill-tree and tower-XP bindings from this save
  patch(m.opts || {});
  try {
    if (m.bank !== undefined || m.spend) { const got = m.bank ? S.bank(m.bank) : null, bought = m.spend ? S.spend(m.spend) : []; parentPort.postMessage({ got, bought, purse: S.purse(), save: Object.fromEntries(store) }); }
    else parentPort.postMessage(playLevel(m.id, m.genes, m.seed, m.opts));
  } catch (e) { parentPort.postMessage({ error: e.stack }); }
});
