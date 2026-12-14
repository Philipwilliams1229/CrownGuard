// ============ BANDS ============
// Fighters who are not towers: the militia the crown can call for nothing,
// and the hero who rides with the campaign. They use the garrison's melee
// machinery — rally point, slots, blocking, respawn — with their own stats.

import { workTier } from "./castle.js";
import { abilityLine, ABIL2_AT, RETINUE_AT } from "./heroes/kit.js";
export { ABIL2_AT, RETINUE_AT };
// The newer heroes each keep their whole sheet (hero, abilities, talents,
// retinue) in a file of their own under data/heroes/, merged in below
import osric from "./heroes/osric.js";
import hale from "./heroes/hale.js";
import ysolde from "./heroes/ysolde.js";
const MORE_HEROES = [osric, hale, ysolde];
const more = (part) => Object.fromEntries(MORE_HEROES.filter((h) => h[part]).map((h) => [h.key, h[part]]));

// The militia: two farmers with pitchforks, summoned wherever you tap, who
// hold the road until the horn can sound again (owner, 2026-10-07): when the
// cooldown ends the call is recalled, at once if no one is fighting, else once
// the fight is over (update.js). Free, on a cooldown; sounding the horn again
// replaces whoever is left with fresh men.
export const MILITIA = {
  name: "Militia", icon: "",
  blurb: "Two farmers with pitchforks answer the horn wherever you point — free, they hold the road until the horn can answer again (and finish any fight first).",
  count: 2, hp: 95, dmg: 9, rate: 700, range: 60, unitSpeed: 90,
  life: Infinity, cooldown: 24000, respawnMs: Infinity,
};

// The Levy (castle works, data/castle.js): the militia as the crown's works
// have drilled it. With none built it is MILITIA above, exactly; a built tier
// names the whole band (count, health, blow, pace, reach, time on the road,
// recall) and the rig its men wear. Everything that calls the militia or draws
// its button reads it from here.
export const militiaStats = (works, ranks = null) => {
  const t = workTier(works, "militia", ranks);
  if (!t) return { ...MILITIA, noun: "farmers" };
  return { ...MILITIA, count: t.count, hp: t.men, dmg: t.dmg, rate: t.rate, range: t.range, cooldown: t.cooldown, noun: t.noun, rig: t.rig, bows: t.bows || 0, bow: t.bow, bowRig: t.bowRig };
};
const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
export const militiaBlurb = (st) =>
  `${WORDS[st.count] || st.count} ${st.noun}${st.bows ? ` (${WORDS[st.bows].toLowerCase()} with bows)` : ""} answer the horn wherever you point — free, they stand until the horn answers again ${Math.round(st.cooldown / 1000)} seconds on (finishing any fight first).`;
// where each man stands round the call: the garrison's three, then wider
// ranks for the Levy's four, five and six (update.js falls back to its own three)
export const MILITIA_STANDS = {
  4: [[-12, -6], [12, -6], [-12, 10], [12, 10]],
  5: [[0, -10], [-19, 0], [19, 0], [-9, 12], [9, 12]],
  // six: the Levy's top tier, four knights in front (the four's square), its two archers post back
  6: [[-12, -6], [12, -6], [-12, 10], [12, 10], [-9, 14], [9, 14]],
};

// Heroes keep a LASTING level, 1-30, from battle to battle (owner,
// 2026-12-14; art/briefs/hero-progression.md has the rules and the curve).
// Each wave cleared teaches every hero on the field WAVE_XP x his SHARE of
// that wave's fighting (killXp: full for his own kills, a share for foes
// that fall within a few strides, weighted by bounty), so a chapter of big
// crowds teaches no faster than one of few heavy foes. A level reached mid-
// battle takes effect at once. Heroes left at the castle learn BENCH_SHARE
// of the fielded heroes' mean. Every level gained pays VALOR_PER_LEVEL valor,
// each level's first win VALOR_FIRST_WIN (profile.js bankHeroXp), spent on
// talents and ability upgrades in the War Room only, never mid-battle.
// Free Play and the Endless March after a win teach nothing.
export const HEROES = {
  aldric: {
    name: "Sir Aldric", title: "the Steadfast", rig: "heroKnight", icon: "",
    blurb: "A knight of the old order: the hardest blocker on the field, and he only gets harder. Every third blow is a shield-bash that stuns.",
    base: { hp: 560, dmg: 26, rate: 720, range: 60, unitSpeed: 105, respawnMs: 12000, stun: 0.34, stunDur: 900 },
    perLevel: { hp: 84, dmg: 5 },
  },
  wren: {
    name: "Wren", title: "of the Greenwood", rig: "heroHunter", icon: "",
    blurb: "A huntress who holds nothing and kills from a distance. Her arrows pierce armor and hobble what they hit, and she is quick to be back on her feet.",
    base: { hp: 180, dmg: 21, rate: 470, range: 155, unitSpeed: 125, respawnMs: 9000, ranged: true, pierce: true, slow: 0.3, slowDur: 1100 },
    perLevel: { hp: 22, dmg: 4 },
  },
  ...more("hero"),
};
// LASTING LEVELS (owner, 2026-12-14; art/briefs/hero-progression.md): each hero
// keeps his level from battle to battle, up to HERO_MAX_LEVEL. He fights a whole
// battle at it, and a level reached mid-battle takes effect at once.
export const HERO_MAX_LEVEL = 30;
// Heroes mend on their own (owner, 2026-09-30): a share of their max health
// every second, more while they are not in a fight. A knight's own `heal`
// (flat hp/s) is separate; this one is every hero's and grows with his health.
export const HERO_REGEN = 0.012, HERO_REST_REGEN = 0.03;
// ...and so do the knights of a Knight Hall's garrison (owner, 2026-09-30),
// at a share of their max health a second, on the same footing
export const KNIGHT_REGEN = 0.01, KNIGHT_REST_REGEN = 0.025;
// The rest rate waits until a man has gone HURT_REST_MS without losing
// health (owner, 2026-11-08): before, any knight or hero not in a sword fight
// mended at the rest rate, so foe archers shooting him barely scratched him.
// Now any harm (bolts, ground, blows) keeps him on the fighting rate.
export const HURT_REST_MS = 5000;
// THE RETINUE: a hero whose lasting level has reached each of `at`
// (RETINUE_AT, levels 10 and 20) rides out with a follower from the first
// wave: Sir Aldric with squires who hold the road beside him as knights do,
// Wren with archers who shoot from behind her, and so on. They march wherever
// the hero is sent, fall and come back after respawnMs, and their kills near
// the hero still teach him (killXp's share).
export const HERO_RETINUE = {
  aldric: { name: "Squire", rig: "squire", at: RETINUE_AT, joins: "a squire rides to his side!",
    st: { hp: 380, dmg: 30, rate: 760, range: 60, unitSpeed: 105, respawnMs: 10000 } },
  wren: { name: "Archer", rig: "bowman", at: RETINUE_AT, joins: "an archer takes up the bow beside her!",
    st: { hp: 170, dmg: 24, rate: 760, range: 150, unitSpeed: 115, respawnMs: 9000, ranged: true } },
  ...more("retinue"),
};
// how many followers a hero at `level` has on the field
export const retinueAt = (key, level) => (HERO_RETINUE[key]?.at || []).filter((l) => level >= l).length;
// XP. A hero's kills (his own x KILL_OWN, a share of those within KILL_NEAR)
// are weighed by bounty (`killXp`), but what he LEARNS is his share of the
// fighting: at each wave's end he banks WAVE_XP x (his killXp that wave / the
// wave's whole pool, what a hero with every kill would have had). Kills per
// map swing 3-7x between chapters (Iron's few tough foes, the Hollow's floods);
// the share does not, so every wave is worth the same everywhere.
export const KILL_XP = 0.17, KILL_OWN = 2, KILL_NEAR = 90;
export const killXp = (e, own) => Math.max(1, Math.round((e.bounty || 1) * KILL_XP * (own ? KILL_OWN : 1)));
export const WAVE_XP = 10;
// the xp from level L to L + 1: 4% more each level (a hero at share 0.35 reaches
// 30 about the campaign's last level; ~4,800 xp in all)
export const HERO_XP_FIRST = 90, HERO_XP_GROWTH = 1.04;
export const heroXpFor = (level) => Math.round(HERO_XP_FIRST * HERO_XP_GROWTH ** (level - 1));
const XP_AT = [0, 0];   // XP_AT[L]: the total xp that reaches level L
for (let l = 2; l <= HERO_MAX_LEVEL; l++) XP_AT[l] = XP_AT[l - 1] + heroXpFor(l - 1);
export const heroXpAt = (level) => XP_AT[Math.max(1, Math.min(HERO_MAX_LEVEL, level))];
// a hero's level from his lasting xp, and where he stands toward the next
export const heroLevelOf = (xp = 0) => {
  let l = 1;
  while (l < HERO_MAX_LEVEL && xp >= XP_AT[l + 1]) l++;
  const max = l >= HERO_MAX_LEVEL;
  return { level: l, into: max ? 0 : xp - XP_AT[l], next: max ? 0 : heroXpFor(l), max };
};
// heroes left out of a battle learn this share of what the fielded ones did
export const BENCH_SHARE = 0.5;
// valor: VALOR_PER_LEVEL a lasting level gained, VALOR_FIRST_WIN to each hero on
// the field the first time a campaign level is won
export const VALOR_PER_LEVEL = 8, VALOR_FIRST_WIN = 3;
// STRENGTH: every hero's `perLevel` numbers are the old in-battle climb's
// (1-20). A lasting level fights as that climb's level heroPower(L): a fresh
// hero as the old level 3, a level-30 one as the old level 14 (fractional).
export const POWER_FROM = 3, POWER_TO = 14;
export const heroPower = (level) => POWER_FROM + (Math.max(1, level) - 1) * (POWER_TO - POWER_FROM) / (HERO_MAX_LEVEL - 1);

// ---- abilities ----
// Two per hero, fired by the player from the hero's menu. The first is ready
// from the start; the second wakes once his lasting level reaches `unlock`
// (ABIL2_AT, level 3). `aim`: "none" fires at once round the hero, "ground" asks
// for a spot on the map, "foe" for a foe near the tap. Numbers grow with the
// hero's level (`perLevel`) and with the ability's own upgrade line on the
// Home Screen (the talent of the same id).
export const HERO_ABILITIES = {
  aldric: [
    { id: "slam", name: "Shield Slam", aim: "none", unlock: 1, cd: 25000, icon: "slam",
      desc: "Slams the ground round him: damages and stuns every foe on foot nearby.",
      base: { dmg: 60, r: 62, stun: 1400 }, perLevel: { dmg: 12 } },
    { id: "charge", name: "Valiant Charge", aim: "ground", unlock: ABIL2_AT, cd: 40000, icon: "charge",
      desc: "Charges to the spot you tap, trampling and throwing back everything in his path, and holds there.",
      base: { dmg: 90, knock: 26, reach: 280, width: 22 }, perLevel: { dmg: 16 } },
  ],
  wren: [
    // four quick flights loosed skyward, `gap` ms apart after a `lead` to
    // raise the bow; each lands `flight` ms after it leaves the string and
    // strikes everything in `r` once (owner, 2026-10-02: quicker, fewer and
    // harder arrows, a faster recharge — was 10 beats of 14 over 3 s, 30 s)
    { id: "volley", name: "Arrow Volley", aim: "ground", unlock: 1, cd: 18000, icon: "volley",
      desc: "Wren looses four quick flights skyward; they fall on the spot you tap, hitting everything there — fliers too.",
      base: { dmg: 24, r: 56, beats: 4, gap: 280, lead: 220, flight: 460 }, perLevel: { dmg: 4 } },
    { id: "heart", name: "Heartseeker", aim: "foe", unlock: ABIL2_AT, cd: 45000, icon: "heart",
      desc: "One great armor-piercing shot at the BIGGEST foe near where you tap — made for bosses.",
      base: { dmg: 280, pick: 80 }, perLevel: { dmg: 48 } },
  ],
  ...more("abilities"),
};
export const heroAbilities = (key) => HERO_ABILITIES[key] || [];

// ---- talents: bought with hero stars on the Home Screen ----
// Five stat talents and one upgrade line per ability, five ranks each at
// TALENT_COSTS. `apply(st, r)` bends the hero's stats (and `st.abil`, the
// ability numbers) for rank r.
export const TALENT_COSTS = [5, 6, 8, 10, 13];
export const TALENT_RANKS = TALENT_COSTS.length;
export const HERO_TALENTS = {
  aldric: [
    { id: "bulwark", name: "Bulwark", desc: "+10% health a rank.", apply: (st, r) => { st.hp = Math.round(st.hp * (1 + 0.1 * r)); } },
    { id: "edge", name: "Keen Edge", desc: "+8% damage a rank.", apply: (st, r) => { st.dmg = st.dmg * (1 + 0.08 * r); } },
    { id: "swift", name: "Swift Blade", desc: "Swings 5% faster a rank.", apply: (st, r) => { st.rate = Math.round(st.rate * (1 - 0.05 * r)); } },
    { id: "bash", name: "Shield Bash", desc: "Stuns more often (+5% a rank) and for longer (+0.15s a rank).", apply: (st, r) => { st.stun = Math.min(0.9, st.stun + 0.05 * r); st.stunDur += 150 * r; } },
    { id: "wind", name: "Second Wind", desc: "Back on his feet 12% sooner a rank.", apply: (st, r) => { st.respawnMs = Math.round(st.respawnMs * (1 - 0.12 * r)); } },
    abilityLine("slam", "Shield Slam", "a wider ring and a longer stun", (a, r) => { a.r += 5 * r; a.stun += 150 * r; }),
    abilityLine("charge", "Valiant Charge", "throws foes further back", (a, r) => { a.knock += 5 * r; }),
  ],
  wren: [
    { id: "deadeye", name: "Deadeye", desc: "+8% damage a rank.", apply: (st, r) => { st.dmg = st.dmg * (1 + 0.08 * r); } },
    { id: "quick", name: "Quick Draw", desc: "Looses 5% faster a rank.", apply: (st, r) => { st.rate = Math.round(st.rate * (1 - 0.05 * r)); } },
    { id: "long", name: "Longbow", desc: "+7% range a rank.", apply: (st, r) => { st.range = Math.round(st.range * (1 + 0.07 * r)); } },
    { id: "hobble", name: "Hobbling Shot", desc: "Slows harder (+5% a rank) and longer (+0.2s a rank).", apply: (st, r) => { st.slow = Math.min(0.7, st.slow + 0.05 * r); st.slowDur += 200 * r; } },
    { id: "split", name: "Split Shot", desc: "A 10% chance a rank to loose a second arrow at another foe.", apply: (st, r) => { st.split = 0.1 * r; } },
    abilityLine("volley", "Arrow Volley", "a wider rain", (a, r) => { a.r += 5 * r; }),
    abilityLine("heart", "Heartseeker", null),
  ],
  ...more("talents"),
};
// what the next rank of a talent costs, or null when it is maxed
export const talentCost = (rank) => (rank < TALENT_RANKS ? TALENT_COSTS[rank] : null);
// stars already sunk into a hero's talents (a reset hands them all back)
export const talentsSpent = (talents) => Object.values(talents || {}).reduce((a, r) => a + TALENT_COSTS.slice(0, r || 0).reduce((x, y) => x + y, 0), 0);

export const heroStats = (key, level, talents = null) => {
  const h = HEROES[key];
  if (!h) return null;
  const l = Math.max(0, heroPower(level) - 1);
  const st = { ...h.base, hp: h.base.hp + h.perLevel.hp * l, dmg: h.base.dmg + h.perLevel.dmg * l, count: 1, regen: HERO_REGEN, restRegen: HERO_REST_REGEN };
  // the abilities, grown with the level; their upgrade lines bend them below
  st.abil = {};
  for (const a of heroAbilities(key)) {
    const n = { ...a.base, cd: a.cd };
    for (const [k, v] of Object.entries(a.perLevel || {})) n[k] = (n[k] || 0) + v * l;
    st.abil[a.id] = n;
  }
  if (talents) for (const t of HERO_TALENTS[key] || []) { const r = Math.min(TALENT_RANKS, talents[t.id] || 0); if (r > 0) t.apply(st, r); }
  return st;
};
