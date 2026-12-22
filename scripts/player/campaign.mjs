// ============ THE CAMPAIGN, PLAYED ============
// A fresh save, played level by level in order: every win's gold, stars, hall XP and valor banked and spent
// before the next. Two kinds of player (play.mjs GENES):
//   node scripts/player/campaign.mjs strong [--tries 40] [--to gw5] [--out file.json]
//        on each level first plays blind (the plan that served so far, 3 dice), then tries plans until it knows the
//        board, and marches on with the best one, played on fresh dice
//   node scripts/player/campaign.mjs average [--players 8] [--tries 6]
//        several ordinary players side by side, each retrying a lost level up to --tries times
//   --prices '{"l2base":1.1}' --levels file.json   try prices / waves without editing the game (worker.mjs)
import { writeFileSync, readFileSync } from "node:fs";
import { pool } from "./pool.mjs";
import { mutate, score } from "./plans.mjs";

const args = process.argv.slice(2), after = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const who = args[0] === "average" ? "average" : "strong";
// --chapter greenwood | rime | hollow | iron (the order they are played in; default greenwood)
// --start f.json: the players' saves to begin from ([{ save, fav }], one a player; strong takes the first), as --end wrote
// them after the chapter before; scripts/player/saves/ keeps some. Without it a save is empty.
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { LEVELS } = await import("../../src/data/campaign.js");
const CH = after("chapter", "greenwood"), IDS = LEVELS.filter((l) => l.chapter.id === CH).map((l) => l.id);
const START = after("start") ? JSON.parse(readFileSync(after("start"), "utf8")) : [];
const ids = IDS.slice(after("from") ? IDS.indexOf(after("from")) : 0, after("to") ? IDS.indexOf(after("to")) + 1 : IDS.length);
const opts = {}; if (after("prices")) opts.prices = JSON.parse(after("prices")); if (after("levels")) opts.levels = JSON.parse(readFileSync(after("levels"), "utf8"));
// --genes '{"maxHalls":14}': taste every plan of this run must keep
const fixed = JSON.parse(after("genes", "{}"));
if (after("surcharge")) opts.surcharge = JSON.parse(after("surcharge"));
const FAST = args.includes("--fast");   // strong: the blind plays only, the middle one kept
const P = pool(), out = { who, opts, levels: [] };
const add = (fav, r) => { for (const [k, v] of Object.entries(r.dmg)) fav[k] = (fav[k] || 0) + v; };
const starOf = (r) => { const f = r.lives / 20; return !r.won ? 0 : f >= 0.99 ? 5 : f >= 0.8 ? 4 : f >= 0.6 ? 3 : f >= 0.35 ? 2 : 1; };
const works = (c) => Object.entries(c).filter(([k, v]) => v && k !== "_v").map(([k, v]) => k + v).join(" ") || "none";
const t0 = Date.now();

if (who === "strong") {
  const TRIES = +after("tries", 40); let save = START[0]?.save || {}, know = [{ skill: "strong", ...fixed }]; const fav = { ...START[0]?.fav };
  if (after("know")) know = JSON.parse(readFileSync(after("know"), "utf8"));
  for (const id of ids) {
    const play = (genes, seed, stopAt) => P.run({ save, id, genes: { ...genes, ...fixed }, seed, opts: stopAt ? { ...opts, stopAt } : opts });
    const blind = await Promise.all([1, 2, 3].map((s) => play(know[0], s)));
    let kept, best = [{ genes: know[0] }], runs = blind.slice().sort((a, b) => score(b) - score(a)), field = [];
    if (FAST) kept = runs[1].won ? runs[1] : runs[0];
    else {
    field = await Promise.all(know.slice(0, 4).map((g) => play(g, 11)));
    // (a board the blind plan holds without a scratch needs no study)
    let seedN = 0; const clean = blind.every((r) => r.won && r.lives >= r.maxLives);
    for (let left = clean ? 0 : TRIES; left > 0; left -= 10) {
      field.sort((a, b) => score(b) - score(a));
      if (field[0].won && field[0].lives >= field[0].maxLives && left <= TRIES - 10) break;
      const kids = Array.from({ length: Math.min(10, left) }, (_, i) => mutate(field[Math.min(field.length - 1, i % 4)].genes, ++seedN * 31 + ids.indexOf(id), i > 6 ? 1 : 0.45));
      field.push(...await Promise.all(kids.map((g) => play(g, 11, field[0].won ? field[0].lost + 3 : 0))));
    }
    field.sort((a, b) => score(b) - score(a));
    // the plan must hold on other dice too
    best = await Promise.all(field.slice(0, 4).map(async (r) => { const more = await Promise.all([21, 22, 23].map((s) => play(r.genes, s))); return { genes: r.genes, more, v: more.reduce((n, x) => n + score(x), 0) }; }));
    best.sort((a, b) => b.v - a.v);
    runs = best[0].more.slice().sort((a, b) => score(b) - score(a)); kept = runs.find((r) => r.won) ? runs[1].won ? runs[1] : runs[0] : runs[0];
    know = [best[0].genes, ...best.slice(1).map((b) => b.genes), ...know].slice(0, 6);
    }
    add(fav, kept);
    // a level nobody could hold still opens the next, so the rest can be measured
    const b = await P.run({ save, bank: { ...kept, won: true }, spend: { favourite: fav, hero: best[0].genes.hero || "aldric" }, opts });
    save = b.save;
    const row = { id, blind: blind.map((r) => ({ won: r.won, wave: r.wave, lives: r.lives, stars: starOf(r) })), best: runs.map((r) => ({ won: r.won, wave: r.wave, lives: r.lives, stars: starOf(r) })), kept, tried: field.length, bought: b.bought, purse: b.purse };
    out.levels.push(row);
    console.log(id.padEnd(12), "blind", row.blind.map((r) => (r.won ? `${r.lives}♥` : `lost w${r.wave}`)).join(" ").padEnd(24), "| known", row.best.map((r) => (r.won ? `${r.lives}♥` : `lost w${r.wave}`)).join(" ").padEnd(24), `| ${kept.towers.length} halls, ${best[0].genes.hero || "aldric"} L${kept.heroes[0].level}, gold home ${kept.gold}, treasury ${b.purse.treasury}, works ${works(b.purse.castle)} | ${Math.round((Date.now() - t0) / 1000)}s`);
    if (after("out")) writeFileSync(after("out"), JSON.stringify(out));
  }
  if (after("end")) writeFileSync(after("end"), JSON.stringify([{ save, fav }]));
  if (after("learn")) writeFileSync(after("learn"), JSON.stringify(know, null, 1));
} else {
  const N = +after("players", 8), TRIES = +after("tries", 6);
  const base = after("know") ? JSON.parse(readFileSync(after("know"), "utf8"))[0] : {};
  const ends = [], careers = await Promise.all(Array.from({ length: N }, async (_, p) => {
    let save = START[p]?.save || {}; const fav = { ...START[p]?.fav }, rows = [], hero = ["aldric", "wren", "osric", "hale", "ysolde"][p % 5];
    for (const id of ids) {
      const tries = []; let r;
      for (let k = 0; k < TRIES; k++) {
        // each try teaches the board a little: fewer slips, a longer look ahead
        const genes = { ...base, ...fixed, skill: "average", ahead: Math.min(4, 1 + k), react: 2.5, err: 0.35 * 0.88 ** k, hero, zone: 0.4 + ((p * 37 + k * 13) % 40) / 100, fear: r?.scare };      // (and what beat him last time)
        r = await P.run({ save, id, genes, seed: 1000 * (p + 1) + k * 17 + ids.indexOf(id), opts }); tries.push(r);
        const b = await P.run({ save, bank: r, opts }, true); save = b.save;
        if (r.won) break;
      }
      add(fav, r);
      const b = await P.run({ save, bank: r.won ? undefined : { ...r, won: true, towerXp: {} }, spend: { favourite: fav, hero, works: ["archers", "militia", "guards", "wizards", "masons", "ballista"] }, opts }, true); save = b.save;
      rows.push({ id, tries: tries.map((t) => ({ won: t.won, wave: t.wave, lives: t.lives, stars: starOf(t), waves: t.waves, gold: t.gold, towers: t.towers.length })), last: { ...r, log: undefined }, castle: b.purse.castle, treasury: b.purse.treasury });
      if (!args.includes("--quiet")) console.log(`player ${p} ${id.padEnd(12)} ${tries.map((t) => (t.won ? `won ${t.lives}♥ ${starOf(t)}★` : `lost w${t.wave}`)).join(", ")} | ${Math.round((Date.now() - t0) / 1000)}s`);
    }
    ends[p] = { save, fav }; return rows;
  }));
  out.players = careers; if (after("end")) writeFileSync(after("end"), JSON.stringify(ends));
  console.log("\nlevel         first-try wins | tries to win | stars at the win | gave up | halls | gold home | treasury and works after");
  ids.forEach((id, i) => {
    const L = careers.map((c) => c[i]), won = L.filter((l) => l.tries.at(-1).won), avg = (a) => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : "-");
    console.log(id.padEnd(13), `${L.filter((l) => l.tries[0].won).length}/${N}`.padEnd(14), "|", avg(won.map((l) => l.tries.length)).padEnd(12), "|", avg(won.map((l) => l.tries.at(-1).stars)).padEnd(16), "|", String(N - won.length).padEnd(7), "|", avg(L.map((l) => l.last.towers.length)), "|", avg(L.map((l) => l.last.won ? l.last.gold : 0)), "|", avg(L.map((l) => l.treasury)), works(L[0].castle));
  });
  if (after("out")) writeFileSync(after("out"), JSON.stringify(out));
}
P.close();
