// A plan is a set of play.mjs GENES. `mutate` tries a neighbour of one; `score` judges a battle.
const HEROES = ["aldric", "wren", "osric", "hale", "ysolde"], KINDS = ["archer", "knight", "wizard", "catapult", "spiker", "support", "riverwatch", "trapsmith"];
const RANGE = { zone: [0.2, 0.88, 0.15], zoneW: [0, 3, 0.7], need: [1.2, 6, 1], reach: [150, 800, 150], ahead: [2, 7, 1.5], safe: [0.7, 2.2, 0.35], knightW: [0.4, 4, 0.8], supportW: [0.3, 12, 3], heroOff: [-70, 70, 30], breadth: [0.6, 1.8, 0.25], maxKnights: [1, 5, 1], maxHalls: [8, 34, 6] };
const START = { zone: 0.55, zoneW: 1.6, need: 3, reach: 420, ahead: 4, safe: 1.5, knightW: 1.2, supportW: 1, heroOff: 0, breadth: 1, maxKnights: 3, maxHalls: 26 };
const rngOf = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const mutate = (g, seed, k = 0.5) => {
  const r = rngOf(seed * 2654435 + 17), n = { ...START, ...g, like: { ...(g.like || {}) } };
  for (const [key, [lo, hi, sd]] of Object.entries(RANGE)) if (r() < k) { let v = n[key] + (r() + r() + r() - 1.5) * 2 * sd; v = Math.max(lo, Math.min(hi, v)); n[key] = /ahead|max/.test(key) ? Math.round(v) : +v.toFixed(3); }
  for (const kind of KINDS) if (r() < k * 0.6) n.like[kind] = +Math.max(0.2, Math.min(3, (n.like[kind] ?? 1) * Math.exp((r() + r() - 1) * 0.9))).toFixed(2);
  if (r() < k * 0.35) n.hero = HEROES[Math.floor(r() * 5)];
  return n;
};
export const score = (r) => (r.won ? 1 + r.lives / r.maxLives + Math.min(1, r.gold / 5000) * 0.12 : (r.wave - 1) / 40) - (r.stuck ? 0.5 : 0);
