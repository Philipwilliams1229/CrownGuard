// The save file between battles: what a level banks and what a player buys with it, all through the game's own
// stores (profile.js, campaign.js), over a localStorage kept in memory. A save is a plain { key: string } object.
// Load this AFTER useSave() has put a store in place (import() it), since the stores read their keys at load.
import { ratingFor, loadProfile, bankLevel, bankHeroStars, bankTowerXp, buyRank, buyHeroTalent, heroRecord, starsFree } from "../../src/data/profile.js";
import { LEVELS, markCleared, loadProgress, bankTreasury, spendTreasury, loadCastle, saveCastle, firstWinGift } from "../../src/data/campaign.js";
import { nextWork } from "../../src/data/castle.js";
import { SKILLS, nextCost, nodeUnlocked } from "../../src/data/skills.js";
import { HERO_TALENTS, talentCost } from "../../src/data/bands.js";
import { CASTLE_HP } from "../../src/data/constants.js";

// a finished battle, banked as CrownguardGame.jsx does at the end card (a loss still teaches the halls)
export const bank = (r) => {
  const out = { stars: 0, carried: 0, gift: 0 };
  if (r.won) {
    const lv = LEVELS.find((l) => l.id === r.id), first = !loadProgress().cleared[r.id];
    out.stars = bankLevel(loadProfile(), lv, { livesLeft: r.lives, maxLives: CASTLE_HP, waves: lv.window.count, run: r.run, won: true }).stars;
    markCleared(r.id);
    for (const h of r.heroes) bankHeroStars(h.key, r.id, h.level);
    out.carried = r.gold; out.gift = firstWinGift(r.id, first);
    bankTreasury(out.carried + out.gift);
  }
  bankTowerXp(r.towerXp);
  return out;
};

// the order a player raises the castle's works in: first each at tier 1 in this order, then round again
export const WORKS = ["militia", "archers", "masons", "wizards", "guards", "ballista"];
export const spend = ({ works = WORKS, favourite = {}, hero = "aldric" } = {}) => {
  const bought = [];
  for (;;) {      // the treasury: the cheapest next step, ties by the order
    const c = loadCastle("greenwood"), gold = loadProgress().treasury;
    const next = works.map((k, i) => ({ k, i, n: nextWork(c, k, {}, false) })).filter((x) => x.n).sort((a, b) => a.n.cost - b.n.cost || a.i - b.i)[0];
    if (!next || gold < next.n.cost || !spendTreasury(next.n.cost)) break;
    c[next.k] = (c[next.k] || 0) + 1; saveCastle("greenwood", c); bought.push(`${next.k} ${c[next.k]}`);
  }
  for (;;) {      // tower stars: the halls that have dealt the most, damage and pace first
    const p = loadProfile(), free = starsFree(p); let best = null;
    const total = Object.values(favourite).reduce((a, b) => a + b, 0) || 1;
    for (const [kind, tree] of Object.entries(SKILLS)) for (const n of tree.nodes) {
      const own = p.perks[kind] || {}, cost = nextCost(own, n); if (cost == null || cost > free || !nodeUnlocked(n, own) || !favourite[kind]) continue;
      const v = Object.keys(n.per).reduce((s, k) => s + ({ dmg: 1, rate: 1, range: 0.6, splash: 0.5, trapDmg: 1, hp: 0.6 }[k] || 0.3), 0) * favourite[kind] / total / cost;
      if (!best || v > best.v) best = { v, kind, n };
    }
    if (!best) break;
    buyRank(p, best.kind, best.n);
  }
  for (;;) {      // the hero's valor: the cheapest rank, ties by the sheet's order
    const h = heroRecord(loadProfile(), hero);
    const t = (HERO_TALENTS[hero] || []).map((t, i) => ({ t, i, c: talentCost(h.talents[t.id] || 0) })).filter((x) => x.c != null).sort((a, b) => a.c - b.c || a.i - b.i)[0];
    if (!t || h.points < t.c || !buyHeroTalent(hero, t.t.id)) break;
  }
  return bought;
};
export const purse = () => ({ treasury: loadProgress().treasury, castle: loadCastle("greenwood"), towerXp: loadProfile().towerXp, starsFree: starsFree(loadProfile()) });
export { ratingFor };
