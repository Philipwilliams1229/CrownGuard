// Saves as they would stand if earlier chapters were as winnable as they are meant to be (used by the Iron pass while the
// chapters before it were still being rewritten): every level of --chapters not won with 3 stars or more is banked again as won
// with 15 hearts and at least 550 gold carried home, then the player spends. Hall XP stays what was really earned.
//   node scripts/player/fair.mjs in.json out.json rime,hollow
import { readFileSync, writeFileSync } from "node:fs";
let store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } };
const S = await import("./save.mjs"), { LEVELS } = await import("../../src/data/campaign.js"), { saveProfile, loadProfile } = await import("../../src/data/profile.js");
const [from, to, chs] = process.argv.slice(2), HEROES = ["aldric", "wren", "osric", "hale", "ysolde"];
const out = JSON.parse(readFileSync(from, "utf8")).map(({ save, fav }, p) => {
  store = new Map(Object.entries(save)); saveProfile(loadProfile()); const a = S.purse();
  const best = { ...loadProfile().stars };
  for (const l of LEVELS.filter((l) => chs.split(",").includes(l.chapter.id))) {
    if ((best[l.id] || 0) >= 3) continue;
    S.bank({ won: true, id: l.id, lives: 15, gold: 550, run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, heroes: [{ key: HEROES[p % 5], level: l.window.count >= 25 ? 13 : 10 }], towerXp: {} });
  }
  const got = S.purse(); S.spend({ favourite: fav, hero: HEROES[p % 5], works: ["archers", "militia", "guards", "wizards", "masons", "ballista"] });
  const b = S.purse(); console.log(p, "treasury", a.treasury, "->", got.treasury, "->", b.treasury, "stars free", a.starsFree, "->", got.starsFree, JSON.stringify(b.castle));
  return { save: Object.fromEntries(store), fav };
});
writeFileSync(to, JSON.stringify(out));
