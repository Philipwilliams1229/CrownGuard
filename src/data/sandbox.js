// ============ FREE PLAY: THE SANDBOX ============
// Free Play is a sandbox: pick a battlefield, then shape the war on it.
// Everything a run can be bent by lives in ONE settings object; presets are
// just named bundles of it, and the setup screen (ui/SandboxSetup.jsx) edits
// any field granularly on top of a preset. startSandbox() hands the settings
// to the engine through the live binding SANDBOX (null in the campaign), the
// same trick FACTION and REALM use, so the engine never has to be re-wired.
//
// The engine reads (only when SANDBOX is set):
//   waves.js    — the army (a synthetic faction built here), count/gap/HP
//                 multipliers, boss rhythm, the wave cap, wave-bonus scale
//   update.js   — foe speed, bounty scale, infinite gold, an unbreakable
//                 castle, the build timer
//   actions.js  — sell refund, the tier cap, militia on/off
//   the game    — start gold and wave, lives, which halls the tray offers,
//                 the hero, auto-horn
// A run with any "cheat" on (see isHonest) banks no stars or profile XP.

import { SUN_ORDER } from "./sun.js";
import { FACTIONS, setCustomFaction, selectFaction } from "./factions.js";
import { ENEMIES } from "./enemies.js";
import { TOWERS } from "./towers.js";

// ---- the settings ----------------------------------------------------------
export const DEFAULTS = {
  preset: "classic",
  realm: "greenwood",

  // THE ENEMY
  army: "greenwood",      // "greenwood" | "iron" | "hollow" | "all" (every army at once)
  script: true,           // march the army's scripted waves before the generated ones
  types: null,            // null = the army's whole roster; else [enemy type, ...] allowed
  guests: [],             // foes only the campaign sends, picked by hand (guestsOf): they march with the army, never unasked
  bosses: true,           // champions lead every `bossEvery`th generated wave
  bossEvery: 5,
  hpMul: 1,               // foe health x
  speedMul: 1,            // foe pace x
  countMul: 1,            // heads per group x
  gapMul: 1,              // spacing between spawns x (lower = packed tighter)
  crowd: true,            // the war's crowd swell (see waves.js)
  startWave: 1,           // the first wave the horn sounds
  waves: 0,               // 0 = won at the script's end, then endless (no script: never); N = won at wave N

  // THE PURSE
  gold: 250,
  infiniteGold: false,
  bountyMul: 1,           // gold per kill x
  waveBonusMul: 1,        // wave-clear bonus x
  sellRefund: 0.7,        // share of what a hall cost that selling returns

  // THE CASTLE
  lives: 20,
  invincible: false,      // leaks are counted but the castle never falls

  // THE HALLS
  towers: null,           // null = every hall; else [kind, ...] the tray offers
  maxTier: 5,             // 1-3 = up to that level, 4 = branches, 5 = final forms

  // HEROES AND HELP
  hero: true,
  heroKey: null,          // which hero (HEROES key); null = the one picked in the game
  heroLevel: 1,           // 1-20
  heroMore: [],           // more heroes riding alongside (HEROES keys); any makes the run easier than Classic
  militia: true,

  // THE PACE
  autoWaves: false,       // the horn sounds itself (Rush) from the start
  buildTime: 30,          // seconds between waves before the horn sounds anyway

  // THE WEATHER (engine/weather.js; never makes a run easier, so not in isHonest)
  weather: "realm",       // "realm" (the board's own) | "none" | a WEATHER_KINDS kind
  weatherPower: 0.7,      // its strength, 0.2-1 (a kind's `grade`)
  // THE TIME OF DAY (data/sun.js; look only): "noon" or any SUN_ORDER id
  sun: "noon",
  // THE MUSIC (audio/score.js runArea; sound only): "army" (Every Army has none of its own: the board's) | "board" | an area
  music: "army",
};
// the weather choices the setup screen offers (keys of engine/weather.js WEATHER_KINDS)
export const WEATHER_CHOICES = ["realm", "none", "fog", "storm", "bloodmoon", "gravemist", "blizzard", "eruption"];
// ...and whose music (audio/score.js AREAS, in the campaign's order)
export const MUSIC_CHOICES = ["army", "board", "greenwood", "rime", "hollow", "iron"];

// Bounds for every number, for the setup screen's sliders and steppers
// (and for sanitising anything loaded from storage).
export const LIMITS = {
  bossEvery: { min: 1, max: 20, step: 1 },
  hpMul: { min: 0.1, max: 10, step: 0.1 },
  speedMul: { min: 0.3, max: 3, step: 0.1 },
  countMul: { min: 0.2, max: 10, step: 0.1 },
  gapMul: { min: 0.2, max: 3, step: 0.1 },
  startWave: { min: 1, max: 200, step: 1 },
  waves: { min: 0, max: 500, step: 1 },
  gold: { min: 0, max: 100000, step: 50 },
  bountyMul: { min: 0, max: 10, step: 0.1 },
  waveBonusMul: { min: 0, max: 10, step: 0.1 },
  sellRefund: { min: 0, max: 1, step: 0.05 },
  lives: { min: 1, max: 999, step: 1 },
  maxTier: { min: 1, max: 5, step: 1 },
  heroLevel: { min: 1, max: 20, step: 1 },
  buildTime: { min: 3, max: 120, step: 1 },
  weatherPower: { min: 0.2, max: 1, step: 0.1 },
};

// ---- presets -----------------------------------------------------------------
// Each is a patch over DEFAULTS. `honest` presets still bank stars.
export const PRESETS = [
  { id: "classic", name: "Classic", tag: "THE WAR", blurb: "Free Play as it always was: the army's scripted waves, then the Endless March. Stars and XP are banked.", patch: {} },
  { id: "builder", name: "Builder's Yard", tag: "SANDBOX", blurb: "Bottomless coffers, a castle that cannot fall, every hall and every form. Build anything and watch it work.", patch: { infiniteGold: true, invincible: true } },
  { id: "flood", name: "The Flood", tag: "SWARM", blurb: "Three times the bodies at half the health, packed tight. Splash and area damage rule here.", patch: { countMul: 3, hpMul: 0.5, gapMul: 0.5 } },
  { id: "juggernauts", name: "Juggernauts", tag: "TANKS", blurb: "A third as many foes, each three times as hard, walking a touch slower. Single-target killers only need apply.", patch: { countMul: 0.35, hpMul: 3, speedMul: 0.85 } },
  { id: "bossrush", name: "Boss Rush", tag: "CHAMPIONS", blurb: "Every army's champion, every wave, from the first horn. A fat purse to answer them.", patch: { army: "all", script: false, bossEvery: 1, gold: 1500 } },
  { id: "blitz", name: "Blitz", tag: "FAST", blurb: "Foes half again as quick, ten seconds between waves, and the horn blows itself.", patch: { speedMul: 1.5, autoWaves: true, buildTime: 10 } },
  { id: "threecrowns", name: "War of Three Crowns", tag: "ALL ARMIES", blurb: "The Horde, the Iron Kingdom and the Hollow Court on one road, taking turns to lead.", patch: { army: "all", script: false, gold: 400 } },
  { id: "laststand", name: "Last Stand", tag: "HARDCORE", blurb: "One life. Leaner bounties. No militia. Every leak ends it.", patch: { lives: 1, bountyMul: 0.75, militia: false } },
  // previews of what is coming (owner, 2026-10-04): zone IV's Rime Clans on
  // their test strand (landings, blizzards, frost shrouds, the sea monsters
  // on the fjord boards), and zone V's eruptions over the Ember Wastes
  { id: "rimewater", name: "The Rimewater", tag: "ZONE IV PREVIEW", blurb: "The Rime Clans off the frozen sea: longships beaching behind your lines, blizzards, seers who ice your halls, a serpent and a kraken in the water. Not tuned yet: 50 lives to see it all.", patch: { army: "rime", realm: "rimewatch", gold: 1000, lives: 50 } },
  // the Hollowfen's blood moon (owner, 2026-11-21): in Free Play it rises at wave 2's horn
  { id: "bloodmoon", name: "Blood Moon", tag: "HOLLOWFEN", blurb: "The Hollow Court at Bellmarsh. The moon rises red at the second horn: under it the dead get back up and mend.", patch: { army: "hollow", realm: "bellmarsh", weather: "bloodmoon", weatherPower: 0.8, gold: 1500 } },
  { id: "eruptions", name: "Ashen Eruptions", tag: "ZONE V PREVIEW", blurb: "The Ember Wastes with the earth awake: burning rocks rain on the road and set halls near it alight.", patch: { realm: "ember", weather: "eruption", weatherPower: 1 } },
  { id: "chaos", name: "Chaos", tag: "STRESS TEST", blurb: "Every army, five times the crowd, infinite gold and an unbreakable castle. How much can the road hold?", patch: { army: "all", script: false, countMul: 5, gapMul: 0.4, infiniteGold: true, invincible: true } },
];
export const presetById = (id) => PRESETS.find((p) => p.id === id) || PRESETS[0];

// Settings from a preset, keeping the chosen battlefield.
// (a preview preset brings its own battlefield)
export const fromPreset = (id, keep = {}) => ({ ...DEFAULTS, ...presetById(id).patch, preset: id, realm: presetById(id).patch.realm ?? keep.realm ?? DEFAULTS.realm });

// ---- what the choices mean -----------------------------------------------------
// The armies a setting draws from.
export const armiesOf = (s) => (s.army === "all" ? Object.keys(FACTIONS).filter((id) => !FACTIONS[id].preview) : [s.army in FACTIONS ? s.army : "greenwood"]);
// Every foe that belongs to the chosen armies, for the in-battle panel, which can
// call up any of them. Mothballed foes (the raft goblin) are included —
// the sandbox is where they get to walk again.
export const typesOf = (s) => {
  const out = [];
  for (const id of armiesOf(s)) for (const t of FACTIONS[id].types) if (!out.includes(t)) out.push(t);
  // (never a piece that only something else brings: the longship a landing
  // sails in, the kraken's arms)
  for (const [t, d] of Object.entries(ENEMIES)) if (armiesOf(s).includes(d.faction) && !d.ship && d.sea !== "arm" && !out.includes(t)) out.push(t);
  return out;
};
export const isBoss = (t) => !!ENEMIES[t]?.boss;
// Foes who never march in a Free Play army unasked: those only the campaign's hand-written waves send (`written`), the
// chapters' lieutenants, and the pieces a rider comes apart into. (Turning one foe off used to bring them all in, by the dozen.)
const PIECES = new Set(["unhorsed", "unseated", "loosehorse"]);
export const isGuest = (t) => !!ENEMIES[t]?.written || !!ENEMIES[t]?.lieutenant || PIECES.has(t);
// the foes the setup screen has a tile for: `types` is a pick of these
export const marchersOf = (s) => typesOf(s).filter((t) => !isGuest(t));
// ...and the guests it offers beside them (owner, 2026-12-27: the player may pick them, they never come by themselves), its
// own army's, lieutenants last; Every Army offers the lot. (`guests` is a pick of these. A lieutenant fallen from his mount is
// no guest: he comes with it)
const AFOOT = new Set(Object.values(ENEMIES).map((d) => d.lieutenant && d.splitInto?.[0]));
const GUESTS = Object.keys(ENEMIES).filter((t) => isGuest(t) && !PIECES.has(t) && !AFOOT.has(t)).sort((a, b) => isBoss(a) - isBoss(b));
export const guestsOf = (s) => GUESTS.filter((t) => s.army === "all" || ENEMIES[t].faction === s.army);
export const allTowers = () => Object.keys(TOWERS);

// A run is "honest" when nothing in it is easier than Classic, so what it
// earns (hero stars, profile XP) can be banked. Harder is fine.
export const isHonest = (s) => !!s && !s.infiniteGold && !s.invincible
  && s.gold <= DEFAULTS.gold && s.lives <= DEFAULTS.lives
  && s.bountyMul <= 1 && s.waveBonusMul <= 1 && s.sellRefund <= DEFAULTS.sellRefund
  && s.hpMul >= 1 && s.speedMul >= 1 && s.heroLevel <= 1 && s.startWave <= 1 && !(s.hero && s.heroMore?.length);

// Clamp every number into its limits and drop unknown types and halls, so a
// stale save can never break a run.
export const sanitize = (raw) => {
  const s = { ...DEFAULTS, ...(raw || {}) };
  for (const [k, { min, max }] of Object.entries(LIMITS)) {
    const v = Number(s[k]);
    s[k] = Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : DEFAULTS[k];
  }
  if (!(s.army in FACTIONS) && s.army !== "all") s.army = DEFAULTS.army;
  s.guests = Array.isArray(s.guests) ? guestsOf(s).filter((t) => s.guests.includes(t)) : [];
  // (nobody but guests is an army too)
  if (Array.isArray(s.types)) { s.types = s.types.filter((t) => ENEMIES[t] && !isGuest(t)); if ((!s.types.length && !s.guests.length) || marchersOf(s).every((t) => s.types.includes(t))) s.types = null; } else s.types = null;
  if (Array.isArray(s.towers)) { s.towers = s.towers.filter((k) => TOWERS[k]); if (!s.towers.length) s.towers = null; } else s.towers = null;
  for (const k of ["script", "bosses", "crowd", "infiniteGold", "invincible", "hero", "militia", "autoWaves"]) s[k] = !!s[k];
  if (typeof s.heroKey !== "string" || !s.heroKey) s.heroKey = null;
  s.heroMore = Array.isArray(s.heroMore) ? s.heroMore.filter((k, i, a) => typeof k === "string" && a.indexOf(k) === i).slice(0, 8) : [];
  if (!WEATHER_CHOICES.includes(s.weather)) s.weather = DEFAULTS.weather;
  if (!SUN_ORDER.includes(s.sun)) s.sun = DEFAULTS.sun;
  if (!MUSIC_CHOICES.includes(s.music)) s.music = DEFAULTS.music;
  return s;
};

// ---- remembered between visits -------------------------------------------------
const KEY = "crownguard.sandbox.v1";
export const loadSandbox = () => { try { return sanitize(JSON.parse(localStorage.getItem(KEY) || "null")); } catch { return { ...DEFAULTS }; } };
export const saveSandbox = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } };

// What "infinite" gold holds at: more than anything costs, less than
// anything that overflows a label. The HUD shows ∞ instead.
export const INFINITE_GOLD = 999999;

// ---- the live binding ------------------------------------------------------------
// null outside a sandbox run (the campaign), so the engine's reads cost nothing.
export let SANDBOX = null;
// Once a run has been made easier than Classic — at the start or by a
// mid-battle tweak — it stays that way: no stars, no XP, for the whole run.
let TAINTED = false;
export const runHonest = () => !SANDBOX || !TAINTED;
// a helping hand from the in-battle panel (gold, lives, a swept road, a
// skipped wave) taints the run the same way
export const taintSandbox = () => { TAINTED = true; };

// `heads`: how many of a guest walk in a wave, about as the campaign sends them: on the 3rd, by the 18th; `gap`: ms between
// two; `cost`, `cap`: his price in the roster, for an army of nobody but guests
const GUEST = {
  slinger: { heads: [6, 18], gap: 500, cost: 1 },
  harpooner: { heads: [2, 6], gap: 1200, cost: 3, cap: 10 },
  tusker: { heads: [1, 3], gap: 3000, cost: 13, cap: 6 },
  bonesetter: { heads: [1, 2], gap: 4000, cost: 5, cap: 5 },
  widow: { heads: [1, 2], gap: 4000, cost: 10, cap: 4 },
  bombardier: { heads: [1, 2], gap: 4000, cost: 5, cap: 3 },
};
const guestCard = (t) => GUEST[t] || { heads: [1, 2], gap: 3000, cost: 10, cap: 4 };
// Puts the picked guests into wave `w`, scripted (buildArmy) or generated (waves.js genWave): one kind every second wave, turn
// about; and half way between two champions' waves one lieutenant, never two at once. `alone`: guests are all the army there
// is, so its foes were hired into the roster and a wave of nobody has a lieutenant.
const withGuests = (s, alone) => (spec, w) => {
  const foes = alone ? [] : s.guests.filter((t) => !isBoss(t)), chiefs = s.bosses ? s.guests.filter(isBoss) : [];
  const out = [...spec], every = s.bossEvery;
  if (foes.length && w >= 3 && w % 2) {
    const t = foes[((w - 3) / 2) % foes.length], { heads: [a, b], gap } = guestCard(t);
    const grp = [t, Math.round((a + (b - a) * Math.min(1, (w - 3) / 15)) * (1 + Math.max(0, w - 18) / 40)), gap];
    if (ENEMIES[t].trample) out.unshift(grp); else out.push(grp);   // (the tusker breaks the way for the others)
  }
  if (chiefs.length && (!spec.length || every === 1 || (w >= 3 && w % every === Math.floor(every / 2)))) out.push([chiefs[(spec.length ? Math.floor(w / every) : w) % chiefs.length], 1, 0]);
  return out;
};

// The army the settings describe, as a faction the wave code can march:
// the chosen armies' scripts (filtered to the allowed types) one after
// another, their rosters merged and filtered, and their champions taking
// turns at the head of the generated waves.
export const buildArmy = (s) => {
  const ids = armiesOf(s);
  const allow = s.types ? new Set(s.types) : null;
  const ok = (t) => !allow || allow.has(t);
  const bosses = [];
  for (const id of ids) { const b = FACTIONS[id].endlessBoss; if (b && ok(b) && s.bosses) bosses.push(b); }
  // champions the player allowed that no army leads with still take a turn
  if (s.bosses && allow) for (const t of allow) if (isBoss(t) && !isGuest(t) && !bosses.includes(t)) bosses.push(t);
  // the scripts, with disallowed groups struck out and champions held back
  // for the boss rhythm (a script's own final wave keeps its champion)
  let waves = [];
  if (s.script) {
    for (const id of ids) for (const wv of FACTIONS[id].waves) {
      const kept = wv.filter(([t]) => ok(t) && (s.bosses || !isBoss(t)));
      if (kept.length) waves.push(kept);
    }
  }
  // the roster the Endless March buys from: the armies' own, filtered, minus
  // champions, plus any allowed foe the armies have no way of their own to bring
  // (the raft goblin), priced from its bounty. (A magister is not hired: he
  // comes as the escort, two at most; the sea's monsters only by the script)
  const roster = [];
  for (const id of ids) for (const r of FACTIONS[id].roster) if (ok(r.type) && !roster.some((q) => q.type === r.type)) roster.push(r);
  const hire = (t) => { const d = ENEMIES[t]; roster.push({ type: t, cost: Math.max(0.8, d.bounty / 6), gap: Math.max(320, Math.round(3000 / Math.max(1, d.speed / 30))) }); };
  const brought = new Set(ids.flatMap((id) => [...FACTIONS[id].roster.map((r) => r.type), ...FACTIONS[id].waves.flat().map(([t]) => t), FACTIONS[id].escort?.type]));
  if (allow) for (const t of allow) if (!isBoss(t) && !isGuest(t) && !brought.has(t)) hire(t);
  // (picked down to foes no roster lists, magisters alone say: they march after all)
  if (allow && !roster.length) for (const t of allow) if (!isBoss(t)) hire(t);
  const alone = !roster.length && !waves.length, bring = s.guests.length ? withGuests(s, alone) : null;
  if (alone) for (const t of s.guests) if (!isBoss(t)) { const { cost, cap, gap } = guestCard(t); roster.push({ type: t, cost, cap, gap }); }
  if (bring) waves = waves.map((wv, i) => bring(wv, i + 1));
  // never an empty army: fall back to the cheapest foe of the first army
  if (!roster.length && !waves.length && !bosses.length && !(s.bosses && s.guests.length)) roster.push(FACTIONS[ids[0]].roster[0]);
  const lead = FACTIONS[ids[0]];
  // the one of them that comes by sea too (the Rime Clans' longships), its parties without the foes struck out
  const sea = ids.map((id) => FACTIONS[id]).find((f) => f.landings || f.landingGen), aboard = (party) => party.filter(([t]) => ok(t));
  return {
    id: "sandbox", name: ids.length > 1 ? "Every Army" : lead.name, tag: "SANDBOX", tagColor: lead.tagColor, blurb: lead.blurb,
    types: typesOf(s).filter(ok),
    waves, roster,
    endlessBoss: bosses[0] || null,
    bosses, bossEvery: s.bossEvery,
    // an army that escorts its big columns (the Iron Kingdom's magisters)
    // keeps doing so, unless the escort's type was struck out
    escort: ids.map((id) => FACTIONS[id].escort).find((e) => e && ok(e.type)) || null,
    // and those who walk amid its columns (chaplains, skalds) still do, and its landings still come where there is a beach
    // (and so do the guests who need a crowd about them; those who shoot find their own place in it, waves.js archersAmid)
    gather: [...new Set(ids.flatMap((id) => FACTIONS[id].gather || []))].filter(ok).concat(alone ? [] : s.guests.filter((t) => ["bombardier", "bonesetter", "widow"].includes(t))),
    guests: bring,   // (waves.js genWave asks it for each generated wave)
    landings: sea?.landings && Object.fromEntries(Object.entries(sea.landings).map(([w, party]) => [w, aboard(party)])),
    landingGen: sea?.landingGen && { ...sea.landingGen, party: aboard(sea.landingGen.party) },
    landingShip: sea?.landingShip,
    // one army swells as it always does; many swell like the gentlest of them
    crowdScale: s.crowd ? Math.min(...ids.map((id) => FACTIONS[id].crowdScale ?? 1)) : 0,
  };
};

// May a hall be raised to this tier? (1-3 levels, 4 a branch, 5 a final
// form.) Always yes outside the sandbox. The tower card asks this too.
export const tierOpen = (tier) => !SANDBOX || tier <= SANDBOX.maxTier;
// May the tray offer this hall?
export const hallOpen = (kind) => !SANDBOX || !SANDBOX.towers || SANDBOX.towers.includes(kind);

// Arm the sandbox for a run: remember the settings and march the army.
export const startSandbox = (raw) => {
  SANDBOX = sanitize(raw);
  TAINTED = !isHonest(SANDBOX);
  setCustomFaction(buildArmy(SANDBOX));
  return SANDBOX;
};
// Leave the sandbox (the campaign calls this before a level).
export const endSandbox = (factionId = "greenwood") => {
  SANDBOX = null;
  selectFaction(factionId);
};
// Change a setting mid-run (the in-battle panel). Army-shaping fields rebuild
// the army; the rest are read live by the engine.
export const tweakSandbox = (patch) => {
  if (!SANDBOX) return null;
  SANDBOX = sanitize({ ...SANDBOX, ...patch });
  if (!isHonest(SANDBOX)) TAINTED = true;
  if (["army", "types", "guests", "script", "bosses", "bossEvery", "crowd"].some((k) => k in patch)) setCustomFaction(buildArmy(SANDBOX));
  return SANDBOX;
};
