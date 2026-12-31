// ============ THE LESSONS ============
// The intro (owner, 2026-12-31): the first level is ten gentle waves that explain the game while it is played. Sir Aldric
// speaks on a small card, the thing he means glows, and the card goes once the player has DONE it; an idea (hearts, a new
// foe) has a "Got it" button instead. Wren stands alone on the road. This file is the script and the rules of when a card
// shows; ui/Lessons.jsx draws the card and the glow, and asks `lessonNow` ten times a second.
//
// A lesson points at things by NAME, never by place: "tile-archer" is whatever element on the screen wears
// data-teach="tile-archer". Move a button anywhere and the glow and the card follow; only keep its name on it. A name that
// is not on the screen just gives a card without a glow.
//
// A lesson:
//   id     kept in the save once it is over, so it never comes back by itself
//   on     may it show now? (the first one in the list that may, does)
//   gone   its moment has passed or it can't be done any more: forgotten without a word
//   done   the player has done it (`was`: what `start` noted as the card came up)
//   say    his words, a string or, for a lesson of several steps, what fits the step the player is at
//   at     what glows: names, or { x, y } spots on the board (world units)
//   ok     the button of a card that is only read (or a function: null while there is something to tap first)
//   block  the horn is held back until it is over (time stands still between waves anyway)
//   hold   the battle itself stands still meanwhile (a card in the middle of a wave)
//   hush   the ribbon across the top ("tap where the hero should stand") keeps quiet: tapping the hero arms his move too, and
//          then the card and the ribbon would ask for two things at once
//
// c (ui/Lessons.jsx): { g, lv: level id, won, room: the War Room is open, tab: which of its pages (castle, towers, heroes), stars: not yet spent, screen, cleared, works: castle works built,
//   treasury, learned: the halls this win has just taught, hallOpen(kind), menu: the hero's menu is open, taught(id), eng: { heroBand, heroAbilityState, buildableAt } of
//   engine/actions.js (handed over, not imported: Settings reads this file before the engine has loaded, an old import cycle) }
import { posAt, TOTAL_LEN } from "../engine/path.js";
import { heroAbilities } from "./bands.js";
import { RALLY_RANGE } from "./constants.js";
import { TOWERS } from "./towers.js";

const INTRO = "gw1";
// where the first halls stand well on The Vale Road, with room for a thumb to miss by: an Archer Tower inside the bend, a Garrison
// whose men muster in its reach, Wren's place behind them and the men's better one, right under the archers. A hall let go
// near its light lands on it (`snap`, CrownguardGame.jsx handleTap)
const ARCHER = { x: 515, y: 325, snap: true }, KNIGHT = { x: 455, y: 340, snap: true }, STAND = { x: 555, y: 400 }, CLOSER = { x: 505, y: 400 };

const intro = (c) => c.lv === INTRO && c.screen === "game" && !c.won && (!c.cleared[INTRO] || STORE.again) && !c.g.freeplay;
const build = (c) => intro(c) && c.g.phase === "build";
const fight = (c) => intro(c) && c.g.phase === "combat";
const hall = (c, kind) => c.g.towers.find((t) => t.kind === kind);
const sel = (c) => c.g.towers.find((t) => t.id === c.g.selectedId);
const free = (c, s, kind) => (c.eng.buildableAt(c.g, s.x, s.y, kind) ? [s] : []);
const nextUp = (t) => (t && !t.branch && t.level < 3 ? TOWERS[t.kind].levels[t.level] : null);
const raise = (c) => { const list = [hall(c, "archer"), ...c.g.towers].filter((t) => t && nextUp(t) && nextUp(t).cost <= c.g.gold); return list.find((t) => t.id === c.g.selectedId) || list[0]; };
// the foes on the road, the furthest along first
const column = (g) => g.enemies.filter((e) => e.hp > 0 && !e.flying).sort((a, b) => b.dist - a.dist);
const volley = (c) => { const b = c.eng.heroBand(c.g), a = b && heroAbilities(b.hero).find((x) => x.id === "volley"); return a ? c.eng.heroAbilityState(b, a).state : "none"; };
const steps = (c) => c.g.towers.reduce((n, t) => n + t.level, 0);
const rallyKey = (r) => (r ? `${Math.round(r.x)},${Math.round(r.y)}` : "");
// Thornbrook Ford (Greenwood 2), the second lessons: the Bladewheel's light, where two stretches of road run close on either side of it
const second = (c) => c.lv === "gw2" && c.screen === "game" && !c.won && !c.g.freeplay && c.taught("goal") && (!c.cleared.gw2 || STORE.again);
const BLADE = { x: 540, y: 205, snap: true };
const near = (a, b, d) => Math.hypot(a.x - b.x, a.y - b.y) <= d;

const LESSONS = [
  // ---- before the first horn ----
  { id: "goal", block: true, ok: "Got it", on: build, gone: (c) => c.g.wave > 0, at: () => ["lives"],
    say: "Sir Aldric, at your side. Foes walk this road to our gate. Each one that gets in costs us hearts. Lose them all and the castle falls." },
  { id: "archer", block: true, on: build, gone: (c) => c.g.wave > 0 || (!hall(c, "archer") && c.g.gold < TOWERS.archer.cost), done: (c) => !!hall(c, "archer"),
    at: (c) => ["tile-archer", ...free(c, ARCHER, "archer")],
    say: "Archers first. Drag an Archer Tower onto the light. The ring is how far they shoot, and a bend gives them more road." },
  { id: "knight", block: true, on: build, gone: (c) => c.g.wave > 0 || (!hall(c, "knight") && c.g.gold < TOWERS.knight.cost), done: (c) => !!hall(c, "knight"),
    at: (c) => ["tile-knight", ...free(c, KNIGHT, "knight")],
    say: "Now a Knight Garrison. Its soldiers stand on the road and hold foes in place while the archers shoot." },
  { id: "horn", on: build, gone: (c) => c.g.wave > 0, at: () => ["horn"],
    say: "No hurry. Nothing moves until you sound the horn. Ready?" },

  // ---- between the first waves ----
  { id: "upgrade", block: true, on: (c) => build(c) && c.g.wave >= 1 && !!raise(c), gone: (c) => c.g.wave > 3, done: (c) => c.g.towers.some((t) => t.level > 1),
    at: (c) => (raise(c) === sel(c) ? ["upgrade"] : [raise(c)]),
    say: (c) => (raise(c) === sel(c) ? "The first tap shows what you get. The second one buys it." : "Fallen foes pay gold, and gold makes halls stronger. Tap your tower.") },
  { id: "hero", block: true, on: (c) => build(c) && c.g.wave >= 2 && c.eng.heroBand(c.g)?.units[0].state !== "dead", gone: (c) => c.g.wave > 4,
    start: (c) => rallyKey(c.eng.heroBand(c.g)?.rally), done: (c, was) => rallyKey(c.eng.heroBand(c.g)?.rally) !== was,
    at: (c) => (c.g.rallyFor === "hero" ? [STAND] : ["hero"]),
    say: (c) => (c.g.rallyFor === "hero" ? "Now tap the road where she should stand. Beside your soldiers is a good place." : "That's Wren, the best bow in the Greenwood. Tap her.") },
  { id: "volley", hold: true, hush: true, on: (c) => fight(c) && c.g.wave >= 4 && volley(c) === "ready" && column(c.g).filter((e) => e.dist > 420).length >= 5,
    gone: (c) => c.g.wave > 7, done: (c) => volley(c) === "cooling",
    at: (c) => { const q = column(c.g), m = q[Math.min(q.length - 1, 2)]; return c.g.rallyFor === "ab:volley" ? [{ x: m.x, y: m.y, big: true }] : c.menu ? ["ability-volley"] : ["hero"]; },
    say: (c) => (c.g.rallyFor === "ab:volley" ? "There they are. Tap the thick of them." : c.menu ? "Take her Arrow Volley." : "They're bunched up. Wren has just the thing. Tap her.") },
  { id: "wolves", ok: "Got it", on: (c) => build(c) && c.g.wave === 4, gone: (c) => c.g.wave > 4, at: () => ["horn"],
    say: "See what's coming next to the horn? Wolves. They're quick, and they'll reach your soldiers fast." },
  { id: "militia", hold: true, on: (c) => fight(c) && c.g.wave >= 5 && !(c.g.militiaCd > 0) && column(c.g).filter((e) => e.dist > 300).length >= 4 && column(c.g)[0].dist < TOTAL_LEN - 300,
    gone: (c) => c.g.wave > 7, done: (c) => c.g.militiaCd > 0,
    at: (c) => { if (c.g.rallyFor !== "militia") return ["militia"]; const [x, y] = posAt(Math.min(TOTAL_LEN - 120, column(c.g)[0].dist + 190)); return [{ x, y }]; },
    say: (c) => (c.g.rallyFor === "militia" ? "Tap the road ahead of them." : "Fast ones! Call the militia. They cost nothing, but the horn needs a rest after.") },
  { id: "rally", block: true, on: (c) => build(c) && c.g.wave >= 6 && !!hall(c, "knight"), gone: (c) => c.g.wave > 8,
    start: (c) => rallyKey(hall(c, "knight")?.rally), done: (c, was) => c.g.rallyFor == null && rallyKey(hall(c, "knight")?.rally) !== was,
    at: (c) => { const k = hall(c, "knight"); return c.g.rallyFor === k.id ? (near(k, CLOSER, RALLY_RANGE) && !(k.rally && near(k.rally, CLOSER, 6)) ? [CLOSER] : []) : sel(c)?.id === k.id ? ["rally"] : [k]; },
    say: (c) => { const k = hall(c, "knight"); return c.g.rallyFor === k.id ? "Tap the road inside the ring. Keep them where your archers can reach."
      : sel(c)?.id === k.id ? "Take up their flag." : "Your soldiers go where you post them. Tap the Garrison."; } },
  { id: "orcs", block: true, on: (c) => build(c) && c.g.wave === 7, gone: (c) => c.g.wave > 7 || (build(c) && c.g.wave === 7 && !raise(c) && c.g.gold < TOWERS.knight.cost),
    start: (c) => steps(c), done: (c, was) => steps(c) > was, at: (c) => (sel(c) && raise(c) === sel(c) ? ["upgrade"] : ["tile-archer", "tile-knight", ...c.g.towers.filter((t) => nextUp(t) && nextUp(t).cost <= c.g.gold)]),
    say: "Orcs next. Slow, but one takes a lot of killing. You've gold to spare, so put some of it to work: build another hall, or upgrade one you have." },
  { id: "last", ok: "Got it", on: (c) => build(c) && c.g.wave === 9, gone: (c) => c.g.wave > 9, at: () => ["horn"],
    say: "The last wave, and it's all of them at once. Build whatever you still need. Then we finish this." },

  // ---- the level won ----
  { id: "stars", ok: "Got it", on: (c) => won(c) && !c.room, gone: after, at: () => ["stars"],
    say: "The road is held! The more hearts you keep, the more stars you win. Stars buy skills for your halls." },
  { id: "learn", ok: "Got it", on: (c) => won(c) && !c.room, gone: after, at: () => ["hallxp"],
    say: "Your halls learn from every foe they fell. Once one knows enough, new paths open for it." },
  { id: "gift", on: (c) => c.taught("goal") && !!c.cleared[INTRO] && !c.works && c.treasury >= 5000 && (won(c) || c.screen === "map"), gone: (c) => c.works > 0 || later(c),
    done: (c) => c.room, at: () => ["warroom"],
    say: "The crown sends 5,000 gold for a good start. Open the War Room and we'll spend it." },
  // the War Room, all three of its pages (owner, 2026-12-31: "it should do all three"), in whatever order the player opens them
  { id: "works", ok: (c) => (c.tab === "castle" ? "Got it" : null), on: (c) => page(c, "castle"), gone: (c) => c.works > 0 || later(c), done: (c) => c.works > 0, at: (c) => (c.tab === "castle" ? [] : ["tab-castle"]),
    say: (c) => (c.tab === "castle" ? "Gold is for the castle. What you build here makes it stronger in every battle to come. Pick one and tap it twice." : "Now the castle. That's what the crown's gold is for.") },
  { id: "skills", ok: (c) => (c.tab === "towers" ? "Got it" : null), on: (c) => page(c, "towers"), gone: later, start: (c) => c.stars, done: (c, was) => c.stars < was, at: (c) => (c.tab === "towers" ? ["skill"] : ["tab-towers"]),
    say: (c) => (c.tab === "towers" ? "Stars are for your towers. A skill makes every tower of that kind better, for good. Pick one and tap it twice." : "Good. The towers have a page of their own. Tap it.") },
  { id: "valor", ok: (c) => (c.tab === "heroes" ? "Got it" : null), on: (c) => page(c, "heroes"), gone: later, at: (c) => (c.tab === "heroes" ? ["valor"] : ["tab-heroes"]),
    say: (c) => (c.tab === "heroes" ? "Valor is for the heroes. Each one earns their own with every level they help to win. Save it up, then make them stronger here." : "One page left: the heroes. Tap it.") },
  { id: "march", ok: "Got it", on: (c) => c.screen === "map" && !c.room && c.taught("goal") && !!c.cleared[INTRO], gone: later, at: () => ["march"],
    say: "That land is ours again. Every win opens more of the road. March on when you're ready." },

  // ---- Thornbrook Ford (Greenwood 2) ----
  // (owner, 2026-12-31: "have aldric say something about the new tower and a suggested placement spot", then "that now all the heroes have
  // joined the fight, so you can pick between any of them". Who each hero is, the story's scenes will tell: not here)
  { id: "blade", block: true, on: (c) => second(c) && c.g.phase === "build" && c.g.wave === 0 && c.hallOpen("spiker"), gone: (c) => c.g.wave > 0 || (!hall(c, "spiker") && c.g.gold < TOWERS.spiker.cost), done: (c) => !!hall(c, "spiker"),
    at: (c) => ["tile-spiker", ...free(c, BLADE, "spiker")],
    say: "The Bladewheel you earned is ready. It throws spikes all around it, so it wants road on every side. Drag it onto the light." },
  { id: "heroes", ok: "Got it", block: true, hush: true, on: (c) => second(c) && c.g.phase === "build" && c.g.wave === 0 && !!c.eng.heroBand(c.g), gone: (c) => c.g.wave > 0,
    start: (c) => c.eng.heroBand(c.g).hero, done: (c, was) => c.eng.heroBand(c.g)?.hero !== was, at: (c) => (c.menu ? ["swap"] : ["hero"]),
    say: (c) => (c.menu ? "Tap Change hero and take your pick. You can do it on any level, until the first horn." : "All the heroes have joined the fight now, so any one of us can take the road. Tap here to choose.") },
  // (the first level has no clock between its waves; every other one has)
  { id: "clock", ok: "Got it", on: (c) => second(c) && c.g.phase === "build" && c.g.wave === 1 && c.g.buildUntil != null, gone: (c) => c.g.wave > 1, at: () => ["horn"],
    say: "From here on the next wave comes by itself when the count runs out. Sound the horn early and it pays you a little extra." },
  { id: "bats", ok: "Got it", on: (c) => second(c) && c.g.phase === "build" && c.g.wave === 2, gone: (c) => c.g.wave > 2, at: () => ["horn"],
    say: "Bats next. They fly right over our soldiers, and the Bladewheel can't reach them. Archers can, so build more if you're short." },
  // ...and won: where the gold left over goes (owner, same day: an explanation that it "goes to the bank for you to spend on castle upgrades")
  { id: "bank", ok: "Got it", on: (c) => c.lv === "gw2" && c.screen === "game" && c.won && !c.room && c.taught("goal"), gone: (c) => !!c.cleared.gullwick, at: () => ["treasury"],
    say: "Whatever gold you have left at the end of a level goes home to the treasury. It's there for the castle: spend it in the War Room whenever you like." },
  // The Barrowfields (Greenwood 8) won: its boss, the Troll Warlord, is the first foe in armor worth the name, and that is WHY the
  // mages come (owner, 2026-12-31). Only when the wizard is new to this save; Wolfrun Ford (9) then takes it up, with the first Ironclads
  { id: "mages", ok: "Got it", on: (c) => c.lv === "gw4" && c.screen === "game" && c.won && !c.room && c.learned.includes("wizard"), gone: (c) => !!c.cleared.wolfrun, at: () => ["new-wizard"],
    say: "Did you see that? The brute wore armor, and our arrows glanced right off him. If that's how they fight now, we need mages. I've sent for some." },
  { id: "plate", ok: "Got it", on: (c) => c.lv === "wolfrun" && c.screen === "game" && !c.won && !c.cleared.wolfrun && c.g.phase === "build" && c.g.wave === 0 && c.hallOpen("wizard"),
    gone: (c) => !!c.cleared.wolfrun, done: (c) => c.lv === "wolfrun" && c.screen === "game" && !!hall(c, "wizard"), at: () => ["tile-wizard"],
    say: "The mages are here, and just in time. That troll was only the first: Ironclads march this road in heavy plate. Magic goes straight through it. Build a Wizard Spire." },
];
function won(c) { return c.lv === INTRO && c.screen === "game" && c.won && c.taught("goal"); }
// a page of the War Room is spoken of while it is open, or pointed at once the open one has been explained
const PAGES = { castle: "works", towers: "skills", heroes: "valor" };
function page(c, tab) { return c.room && c.taught("gift") && (c.tab === tab || (!!c.tab && c.taught(PAGES[c.tab]))); }
function after(c) { return (c.screen === "map" && !!c.cleared[INTRO]) || later(c); }   // (the victory card left behind)
function later(c) { return !!c.cleared.gw2; }

// ---- what this save has been taught (per save file, data/saveSlots.js) ----
const KEY = "crownguard.lessons.v1";
const read = () => { try { const r = JSON.parse(localStorage.getItem(KEY) || "{}"); return { done: Array.isArray(r.done) ? r.done : [], off: !!r.off, again: !!r.again }; } catch { return { done: [], off: false, again: false }; } };
const STORE = read();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(STORE)); } catch { /* private mode: taught again next time */ } };
export const endLesson = (id) => { if (!STORE.done.includes(id)) { STORE.done.push(id); save(); } };
export const skipLessons = () => { STORE.off = true; STORE.again = false; save(); };
// Settings: they start over at the next first wave of The Vale Road, won already or not
export const replayLessons = () => { Object.assign(STORE, { done: [], off: false, again: true }); save(); };
export const lessonsOff = () => STORE.off;

// Is the intro being taught in this battle? (its waves then wait for the horn, however long it takes)
export const teaching = (c) => !STORE.off && intro(c) && !STORE.done.includes("last");

let up = null, was = null;   // the lesson on the screen, and what it noted as it came up
export function lessonNow(c) {
  if (STORE.off) { up = null; return null; }
  c.taught = (id) => STORE.done.includes(id);
  for (const l of LESSONS) {
    if (STORE.done.includes(l.id)) continue;
    if (relevant(l, c) && l.gone?.(c)) { endLesson(l.id); continue; }
    if (up === l && l.done?.(c, was)) { endLesson(l.id); up = null; continue; }
    if (!l.on(c)) continue;
    if (up !== l) { up = l; was = l.start ? l.start(c) : null; if (!l.start && l.done?.(c, null)) { endLesson(l.id); up = null; continue; } }
    return { id: l.id, say: typeof l.say === "function" ? l.say(c) : l.say, at: l.at(c).filter(Boolean), ok: (typeof l.ok === "function" ? l.ok(c) : l.ok) || null, block: !!l.block, hold: !!l.hold, hush: !!l.hush };
  }
  up = null;
  return null;
}
// a lesson of the battle is only judged gone in that battle (another level's sixth wave says nothing about it)
const BATTLE = new Set(["goal", "archer", "knight", "horn", "upgrade", "hero", "volley", "wolves", "militia", "rally", "orcs", "last"]);
const SECOND = new Set(["blade", "heroes", "clock", "bats"]);
const relevant = (l, c) => (BATTLE.has(l.id) ? intro(c) : SECOND.has(l.id) ? second(c) : true);
