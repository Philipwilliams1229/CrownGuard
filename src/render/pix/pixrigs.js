// ============ PIX RIGS: the new sprites on the board ============
// The pixel sculptor's figures (pix.js, rig.js, fig-*.js) standing in for the
// old rigs, a figure at a time. A type listed in PIX is drawn from its new
// figure wherever the game draws a rig (rigs.js asks hasPix first); every
// other type keeps its old rig, and so does everything when the player turns
// "New sprites" off (Settings > Display).
//
// What the new figures bring, and how the game drives them:
//   - more frames. The old rigs had four walk and four fight frames picked by
//     number. These have 8-frame walks and 11-16 frame attacks, so the board
//     hands over a PHASE instead:
//       "walk"  frame 0..4 (may be fractional: the old four-frame count, kept
//               so every caller can pass what it always passed)
//       "idle"  frame = seconds (a soldier standing; the old rigs stood on walk 0)
//       "atk"   frame 0..1 through the attack clip, from the attack CLOCK
//               (atkFrac below), so the blow lands on the clip's own strike
//       "fight" / "sky"  the old frame numbers 0-3, mapped to the matching
//               moments of the new clip (for callers not yet moved to "atk")
//   - one sun. A figure facing left is drawn from frames baked for that side
//     (the light flipped, then the sprite mirrored), never mirrored light and all.
//   - light. A caster's own glow is a second sprite stamped over him; a fire
//     nearby (LIGHTS, filled by draw.js each frame) stamps a rim overlay on
//     whoever stands in it. "Spell light" in Settings turns both off.
import { prefs, onPrefs } from "../../data/prefs.js";
import { DAY, atNoon } from "../../data/sun.js";
import { bakeFrame, rimOf } from "./bake.js";
import { LOD } from "../lod.js";
import { vertWalk, marchesOnFoot } from "./march.js";
import { sheetFig } from "./sheetfig.js";
import { packLost, onPackLost } from "./sheetpacks.js";
import aldric2 from "./newheroes/aldric.js";
import wren2 from "./newheroes/wren.js";
import osric2 from "./newheroes/osric.js";
import hale2 from "./newheroes/hale.js";
import ysolde2 from "./newheroes/ysolde.js";
import * as knight from "./fig-knight.js";
import * as archer from "./fig-archer.js";
import * as goblin from "./fig-goblin.js";
import * as orc from "./fig-orc.js";
import * as necro from "./fig-necro.js";
import * as ironclad from "./fig-ironclad.js";
import * as troll from "./fig-troll.js";
import * as shaman from "./fig-shaman.js";
import * as warchief from "./fig-warchief.js";
import * as wolf from "./fig-wolf.js";
import * as boar from "./fig-boar.js";
import * as bat from "./fig-bat.js";
import * as dragon from "./fig-dragon.js";
import * as thrall from "./fig-thrall.js";
import * as berserker from "./fig-berserker.js";
import * as huscarl from "./fig-huscarl.js";
import * as rimeseer from "./fig-rimeseer.js";
import * as skald from "./fig-skald.js";
import * as rimejarl from "./fig-rimejarl.js";
import * as rimerider from "./fig-rimerider.js";
import * as frostgiant from "./fig-frostgiant.js";
import * as mammoth from "./fig-mammoth.js";
import * as seaserpent from "./fig-seaserpent.js";
import * as risen from "./fig-risen.js";
import * as friar from "./fig-friar.js";
import * as captain from "./fig-captain.js";
import * as storm from "./fig-storm.js";
import * as mage from "./fig-mage.js";
import * as levy from "./fig-levy.js";
import * as magister from "./fig-magister.js";
import * as crossbow from "./fig-crossbow.js";
import * as sergeant from "./fig-sergeant.js";
import * as chaplain from "./fig-chaplain.js";
import * as marshal from "./fig-marshal.js";
import * as cavalier from "./fig-cavalier.js";
import * as unhorsed from "./fig-unhorsed.js";
import * as gryphon from "./fig-gryphon.js";
import * as ram from "./fig-ram.js";
import * as wolfrider from "./fig-wolfrider.js";
import * as rafter from "./fig-rafter.js";
import * as garrison from "./fig-garrison.js";
import * as paladin from "./fig-paladin.js";
import * as squire from "./fig-squire.js";
import * as farmer from "./fig-farmer.js";
import * as errant from "./fig-errant.js";
import * as errantbow from "./fig-errantbow.js";
import * as champion from "./fig-champion.js";
import * as fieldbow from "./fig-fieldbow.js";
import * as wraith from "./fig-wraith.js";
import * as bonearcher from "./fig-bonearcher.js";
import * as ghoul from "./fig-ghoul.js";
import * as ghast from "./fig-ghast.js";
import * as gravecaller from "./fig-gravecaller.js";
import * as hollowking from "./fig-hollowking.js";
import * as amalgam from "./fig-amalgam.js";
import * as crypt from "./fig-crypt.js";
import * as halberdier from "./fig-halberdier.js";
import * as blade from "./fig-blade.js";
import * as skiff from "./fig-skiff.js";
// the chiefs' seconds in command (art/briefs/mini-bosses.md): the concept drawings, placeholders until the redesign
import * as trollwarlord from "./fig-trollwarlord.js";
import * as gryphonmarshal from "./fig-gryphonmarshal.js";
import * as headnecro from "./fig-headnecro.js";
import * as shieldmaiden from "./fig-shieldmaiden.js";
import gw_goblin from "./newfoes/goblin.js";
import gw_goblinBare from "./newfoes/goblinBare.js";
import gw_slinger from "./newfoes/slinger.js";
import gw_orc from "./newfoes/orc.js";
import gw_armored from "./newfoes/armored.js";
import gw_troll from "./newfoes/troll.js";
import gw_shaman from "./newfoes/shaman.js";
import gw_hobgoblin from "./newfoes/hobgoblin.js";
import gw_trollwarlord from "./newfoes/trollwarlord.js";
import gw_goblinking from "./newfoes/goblinking.js";
import gw_goblinkingLeft from "./newfoes/goblinkingLeft.js";
import gw_necro from "./newfoes/necro.js";
import gw_wolf from "./newfoes/wolf.js";
import gw_boarrider from "./newfoes/boarrider.js";
import gw_bat from "./newfoes/bat.js";
import gw_boarMount from "./newfoes/boarMount.js";
import ir_levy from "./newfoes/ir_levy.js";
import ir_crossbow from "./newfoes/ir_crossbow.js";
import ir_bombardier from "./newfoes/ir_bombardier.js";
import ir_sergeant from "./newfoes/ir_sergeant.js";
import ir_chaplain from "./newfoes/ir_chaplain.js";
import ir_magister from "./newfoes/ir_magister.js";
import ir_unhorsed from "./newfoes/ir_unhorsed.js";
import ir_unseated from "./newfoes/ir_unseated.js";
import ir_cavalier from "./newfoes/ir_cavalier.js";
import ir_cavalierMount from "./newfoes/ir_cavalierMount.js";
import ir_loosehorse from "./newfoes/ir_loosehorse.js";
import ir_gryphon from "./newfoes/ir_gryphon.js";
import ir_gryphonMount from "./newfoes/ir_gryphonMount.js";
import ir_ram from "./newfoes/ir_ram.js";

const mk = (NAME, mod) => ({ ...mod, NAME });
// fig     the figure
// atk     the clip a blow plays;  hit: where in it (0..1) the blow lands
// per     gait units (14 px of road each, engine update.js e.gait) to one walk cycle:
//         the foe's speed x the walk clip's seconds / 14, so it steps at the pace it was drawn at
// legacy  the clip frames that stand for the old four fight frames (melee: guard,
//         wind-up, strike, follow-through; a bowman: full draw, loose, reach, nock)
// sky     the same for the old "sky" sheet (Wren's Arrow Volley, Ysolde's Thunderclap)
// sweep   the same for Hale's six-frame "sweep" sheet
// fx      draw the clip's own effect layer (a blade's smear). Off where the
//         engine already flies the real thing (Wren's arrow).
// variant a look of the same figure (handed to its draw as o.variant): the bare-headed
//         goblin, the boar without its rider
// views   { front, back }: the same figure seen from the front (walking DOWN the screen) and from
//         behind (walking UP it), each a figure module with a `walk` clip in step with the side
//         walk (same n and ms). Drawn unmirrored. Owner, 2026-11-17: side, front and back only,
//         a plain switch between them (no in-between poses). fig-<name>-views.js.
// casts   things it does ON THE MARCH, each a walk-shaped clip in step with "walk" (same
//         legs, other arms and light) worn while an engine clock says so:
//         { clip, clock, every, lead, hold }: from `lead` ms before e[clock] runs out
//         until `hold` ms after it is reset to e[every]
export const PIX = {
  heroKnight: { fig: mk("knight", knight), atk: "attack", hit: 0.5, legacy: [0, 4, 6, 7], fx: true },
  heroHunter: { fig: mk("archer", archer), atk: "attack", hit: 0.62, legacy: [7, 9, 10, 12], sky: [0, 1, 2, 3], fx: false },
  // the newer heroes (owner's picks, 2026-11-14: Osric A, Hale C without the banner, Ysolde A)
  heroFriar: { fig: mk("friar", friar), atk: "attack", hit: 0.56, legacy: [0, 4, 7, 9], fx: true },
  heroCaptain: { fig: mk("captain", captain), atk: "attack", hit: 0.52, legacy: [0, 4, 6, 8], sweep: [0, 1, 2, 3, 4, 5], fx: true },
  heroStorm: { fig: mk("storm", storm), atk: "attack", hit: 0.6, legacy: [0, 7, 8, 11], sky: [0, 1, 2, 3], fx: true },
  // Ysolde's retinue (owner, 2026-12-12): the Wizard Spire's level-1 apprentice, the orb over his palm
  // (render/enemies.js draws the orb at his "tip" mark; the engine's orb leaves on the cast's hit frame)
  apprentice: { fig: mk("apprentice", mage), variant: "1|ysolde", atk: "cast", hit: 7 / 13, legacy: [6, 7, 9, 12], fx: false },
  // the crown's soldiers (walk by time, so no per)
  knight: { fig: mk("garrison", garrison), atk: "attack", hit: 0.5, legacy: [0, 4, 6, 7], fx: true },
  paladin: { fig: mk("paladin", paladin), atk: "attack", hit: 0.5, legacy: [0, 4, 6, 7], fx: true },
  squire: { fig: mk("squire", squire), atk: "attack", hit: 0.5, legacy: [0, 4, 6, 7], fx: true },
  farmer: { fig: mk("farmer", farmer), atk: "attack", hit: 0.52, legacy: [0, 3, 5, 7], fx: true },
  yeoman: { fig: mk("farmer", farmer), variant: "yeoman", atk: "attack", hit: 0.52, legacy: [0, 3, 5, 7], fx: true },
  errant: { fig: mk("errant", errant), atk: "attack", hit: 0.5, legacy: [0, 4, 6, 7], fx: true },
  errantBow: { fig: mk("errantbow", errantbow), atk: "shoot", hit: 0.44, legacy: [6, 7, 9, 13], fx: true },
  errantRider: { fig: mk("cavalier", cavalier), variant: "errant", atk: "attack", hit: 0.5, per: 3.4, legacy: [0, 3, 6, 7], fx: true },
  champion: { fig: mk("champion", champion), atk: "attack", hit: 0.52, legacy: [0, 4, 7, 8], fx: true },
  // the Gate Guard's halberdiers on the road before the gate (the castle works; the wall sentry is drawn by castle.js)
  halberdier: { fig: mk("halberdier", halberdier), variant: "guard", atk: "thrust", hit: 0.5, legacy: [0, 3, 6, 9], fx: true },
  bowman: { fig: mk("fieldbow", fieldbow), atk: "shoot", hit: 0.62, legacy: [7, 9, 10, 12], fx: false },
  // the Assassin's Covert blades, one figure and a look per form (fig-blade.js)
  assassinUnit: { fig: mk("blade", blade), variant: "base", atk: "attack", hit: 0.5, legacy: [0, 4, 6, 8], fx: true },
  assassinUnitA: { fig: mk("blade", blade), variant: "a", atk: "attack", hit: 0.5, legacy: [0, 4, 6, 8], fx: true },
  assassinUnitB: { fig: mk("blade", blade), variant: "b", atk: "attack", hit: 0.5, legacy: [0, 4, 6, 8], fx: true },
  assassinUnitAA: { fig: mk("blade", blade), variant: "aa", atk: "attack", hit: 0.5, legacy: [0, 4, 6, 8], fx: true },
  assassinUnitAB: { fig: mk("blade", blade), variant: "ab", atk: "attack", hit: 0.5, legacy: [0, 4, 6, 8], fx: true },
  assassinUnitBA: { fig: mk("blade", blade), variant: "ba", atk: "attack", hit: 0.5, legacy: [0, 4, 6, 8], fx: true },
  assassinUnitBB: { fig: mk("blade", blade), variant: "bb", atk: "attack", hit: 0.5, legacy: [0, 4, 6, 8], fx: true },
  // the River Watch's skiff, a look per hall branch; the frame is "<gun pose>.<row 0-4>" (fig-skiff.js)
  skiff: { fig: mk("skiff", skiff), variant: "base", atk: "kick", aimClips: ["aim", "raise", "recoil"], hit: 0.5, legacy: [0, 0, 0, 0], fx: false },
  skiffA: { fig: mk("skiff", skiff), variant: "a", atk: "kick", aimClips: ["aim", "raise", "recoil"], hit: 0.5, legacy: [0, 0, 0, 0], fx: false },
  skiffB: { fig: mk("skiff", skiff), variant: "b", atk: "kick", aimClips: ["aim", "raise", "recoil"], hit: 0.5, legacy: [0, 0, 0, 0], fx: false },
  // ---- the Greenwood horde ----
  goblin: { fig: mk("goblin", goblin), atk: "attack", hit: 0.47, per: 3.5, legacy: [0, 4, 5, 6], fx: true },
  goblinBare: { fig: mk("goblin", goblin), variant: "bare", atk: "attack", hit: 0.47, per: 3.05, legacy: [0, 4, 5, 6], fx: true },
  orc: { fig: mk("orc", orc), atk: "attack", hit: 0.55, per: 4, legacy: [0, 6, 7, 9], fx: true },
  armored: { fig: mk("ironclad", ironclad), atk: "attack", hit: 0.583, per: 3.5, legacy: [0, 5, 7, 8], fx: true },
  troll: { fig: mk("troll", troll), atk: "attack", hit: 0.6, per: 3.6, legacy: [0, 7, 9, 10], fx: true },
  // (the shaman's chant: healCd runs down to each heal and is reset to healEvery)
  shaman: { fig: mk("shaman", shaman), atk: "attack", hit: 0.52, per: 2.4, legacy: [0, 4, 6, 7], fx: true, casts: [{ clip: "chant", clock: "healCd", every: "healEvery", lead: 500, hold: 700 }] },
  // (the warchief's horn: summonCd, the same way)
  slinger: { fig: mk("goblin", goblin), variant: "bare", atk: "attack", hit: 0.47, per: 3.05, legacy: [0, 4, 5, 6], fx: true },   // (no old figure of his own: the bare goblin)
  hobgoblin: { fig: mk("warchief", warchief), atk: "attack", hit: 0.54, per: 3.5, legacy: [0, 5, 7, 8], fx: true, casts: [{ clip: "horn", clock: "summonCd", every: "summonEvery", lead: 900, hold: 900 }] },
  wolf: { fig: mk("wolf", wolf), atk: "attack", hit: 0.52, per: 3.4, legacy: [0, 3, 4, 6], fx: true },
  boarrider: { fig: mk("boar", boar), atk: "attack", hit: 0.48, per: 2.9, legacy: [0, 3, 5, 6], fx: true },
  boarMount: { fig: mk("boar", boar), variant: "loose", atk: "attack", hit: 0.48, per: 2.9, legacy: [0, 3, 5, 6], fx: true },
  bat: { fig: mk("bat", bat), atk: "attack", hit: 0.56, legacy: [0, 2, 4, 5], fx: false },
  dragon: { fig: mk("dragon", dragon), atk: "attack", hit: 0.4, legacy: [0, 4, 6, 9], fx: true },
  // (his raise: the engine resets raiseCd to raiseEvery when the dead get up, and holds it at 0 while there are none)
  // ---- the Iron Kingdom (owner's picks, 2026-11-14: levy B, the magister A with C's staff) ----
  levy: { fig: mk("levy", levy), atk: "attack", hit: 0.5, per: 3.9, legacy: [0, 3, 5, 8], fx: true },
  // (his aegis: wardCd runs down to each ward and is reset to wardEvery)
  magister: { fig: mk("magister", magister), atk: "cast", hit: 0.54, per: 3.15, legacy: [0, 4, 7, 10], fx: true, casts: [{ clip: "ward", clock: "wardCd", every: "wardEvery", lead: 500, hold: 700 }] },
  crossbow: { fig: mk("crossbow", crossbow), atk: "shoot", hit: 0.44, per: 4.0, legacy: [6, 7, 9, 13], fx: true },
  sergeant: { fig: mk("sergeant", sergeant), atk: "attack", hit: 0.5, per: 3.7, legacy: [0, 4, 6, 8], fx: true },
  // (his heal: healCd runs down to each heal and is reset to healEvery)
  chaplain: { fig: mk("chaplain", chaplain), atk: "attack", hit: 0.54, per: 3.5, legacy: [0, 4, 7, 9], fx: true, casts: [{ clip: "heal", clock: "healCd", every: "healEvery", lead: 500, hold: 700 }] },
  marshal: { fig: mk("marshal", marshal), atk: "attack", hit: 0.5, per: 3.3, legacy: [0, 5, 6, 8], fx: true },
  cavalier: { fig: mk("cavalier", cavalier), atk: "attack", hit: 0.5, per: 3.4, legacy: [0, 3, 6, 7], fx: true },
  cavalierMount: { fig: mk("cavalier", cavalier), variant: "loose", atk: "attack", hit: 0.5, per: 3.4, legacy: [0, 3, 6, 7], fx: true },
  loosehorse: { fig: mk("cavalier", cavalier), variant: "bolt", atk: "attack", hit: 0.5, per: 5.0, legacy: [0, 3, 6, 7], fx: true },
  unhorsed: { fig: mk("unhorsed", unhorsed), atk: "attack", hit: 0.5, per: 3.4, legacy: [0, 3, 6, 9], fx: true },
  unseated: { fig: mk("unhorsed", unhorsed), variant: "gryphon", atk: "attack", hit: 0.5, per: 3.6, legacy: [0, 3, 6, 9], fx: true },
  gryphon: { fig: mk("gryphon", gryphon), atk: "attack", hit: 0.5, legacy: [0, 2, 8, 11], fx: true },
  gryphonMount: { fig: mk("gryphon", gryphon), variant: "loose", atk: "attack", hit: 0.5, legacy: [0, 2, 8, 11], fx: true },
  ram: { fig: mk("ram", ram), atk: "attack", hit: 0.5, per: 3.5, legacy: [0, 1, 6, 8], fx: true },
  // ---- the Hollow Court (owner's pick, 2026-11-14: Risen A, wraith B) ----
  skeleton: { fig: mk("risen", risen), atk: "attack", hit: 0.52, per: 3.5, legacy: [0, 3, 5, 7], fx: false },
  wraith: { fig: mk("wraith", wraith), atk: "attack", hit: 0.56, legacy: [0, 3, 5, 7], fx: true },
  bonearcher: { fig: mk("bonearcher", bonearcher), atk: "shoot", hit: 0.64, per: 3.7, legacy: [8, 9, 11, 2], fx: false },
  ghoul: { fig: mk("ghoul", ghoul), atk: "attack", hit: 0.54, per: 3.35, legacy: [0, 3, 5, 7], fx: false },
  ghast: { fig: mk("ghast", ghast), atk: "attack", hit: 0.54, per: 4.7, legacy: [0, 3, 5, 8], fx: true },
  // (his bell: summonCd runs down to each toll and is reset to summonEvery)
  bonesetter: { fig: mk("gravecaller", gravecaller), atk: "strike", hit: 0.54, per: 3.8, legacy: [0, 4, 5, 7], fx: true },   // (placeholders: see OLD_HEROES)
  widow: { fig: mk("gravecaller", gravecaller), atk: "strike", hit: 0.54, per: 3.8, legacy: [0, 4, 5, 7], fx: true },
  gravecaller: { fig: mk("gravecaller", gravecaller), atk: "strike", hit: 0.54, per: 3.8, legacy: [0, 4, 5, 7], fx: true, casts: [{ clip: "toll", clock: "summonCd", every: "summonEvery", lead: 900, hold: 900 }] },
  // (the Barrow Wight: a figure of its own inside fig-wraith.js, a third bigger with slower clips)
  wight: { fig: mk("wight", wraith.WIGHT), atk: "attack", hit: 0.56, legacy: [0, 3, 5, 7], fx: true },
  hollowking: { fig: mk("hollowking", hollowking), atk: "attack", hit: 0.54, per: 3.6, legacy: [0, 4, 8, 10], fx: true, casts: [{ clip: "toll", clock: "summonCd", every: "summonEvery", lead: 900, hold: 900 }] },
  amalgam: { fig: mk("amalgam", amalgam), atk: "attack", hit: 0.56, per: 2.8, legacy: [0, 4, 8, 10], fx: false },
  crypt: { fig: mk("crypt", crypt), atk: "attack", hit: 0.54, per: 3.2, legacy: [0, 4, 8, 10], fx: false },
  // the rest of the horde's rigs
  wolfrider: { fig: mk("wolfrider", wolfrider), atk: "attack", hit: 0.52, per: 3.4, legacy: [0, 3, 4, 6], fx: true },
  rafter: { fig: mk("rafter", rafter), atk: "attack", hit: 0.5, per: 3.5, legacy: [0, 3, 6, 8], fx: true },
  // ---- the Rime Clans (owner's pick, 2026-11-14: look C) ----
  thrall: { fig: mk("thrall", thrall), atk: "attack", hit: 0.55, per: 4.2, legacy: [0, 3, 6, 8], fx: true },
  berserker: { fig: mk("berserker", berserker), atk: "attack", hit: 0.52, per: 4.4, legacy: [0, 3, 6, 8], fx: true },
  // (raging he walks at 0.8 of his pace: per follows)
  berserkerRage: { fig: mk("berserker", berserker), variant: "rage", atk: "attack", hit: 0.52, per: 3.5, legacy: [0, 3, 6, 8], fx: true },
  huscarl: { fig: mk("huscarl", huscarl), atk: "attack", hit: 0.56, per: 3.2, legacy: [0, 5, 7, 9], fx: true },
  // (the shroud: freezeCd runs down to each freeze and is reset to freezeEvery)
  rimeseer: { fig: mk("rimeseer", rimeseer), atk: "attack", hit: 0.56, per: 2.7, legacy: [0, 5, 7, 9], fx: true, casts: [{ clip: "freeze", clock: "freezeCd", every: "freezeEvery", lead: 700, hold: 800 }] },
  // (his "chant" clip is drawn, unused: the engine keeps no clock for the war-chant)
  skald: { fig: mk("skald", skald), atk: "attack", hit: 0.54, per: 3.2, legacy: [0, 4, 6, 8], fx: true },
  rimejarlfoot: { fig: mk("rimejarl", rimejarl), atk: "attack", hit: 0.56, per: 2.6, legacy: [0, 6, 7, 9], fx: true, casts: [{ clip: "song", clock: "freezeCd", every: "freezeEvery", lead: 800, hold: 900 }] },
  rimerider: { fig: mk("rimerider", rimerider), atk: "attack", hit: 0.5, per: 2.65, legacy: [0, 4, 6, 7], fx: true },
  rimewolf: { fig: mk("rimerider", rimerider), variant: "loose", atk: "attack", hit: 0.5, per: 2.65, legacy: [0, 4, 6, 7], fx: true },
  frostgiant: { fig: mk("frostgiant", frostgiant), atk: "attack", hit: 0.5625, per: 3.8, legacy: [0, 5, 8, 10], fx: true },
  // (its frost breath is drawn, unused: the drake has no blow the engine plays)
  // the Jarl on his war-mammoth (the boss), his frost song on the march
  rimejarl: { fig: mk("mammoth", mammoth), atk: "attack", hit: 0.5, per: 2.3, legacy: [0, 4, 7, 10], fx: true, casts: [{ clip: "song", clock: "freezeCd", every: "freezeEvery", lead: 800, hold: 900 }] },
  // the sea monsters (drawn at the waterline by rigs-rimebeasts.js drawSeaRig; seized victims
  // are still painted by its old drawSeaHold)
  seaserpent: { fig: mk("seaserpent", seaserpent), atk: "attack", hit: 0.55, legacy: [0, 4, 5, 7], fx: false },
  // (kraken: fig-kraken.js is drawn but held back: the seized-victim coil (drawSeaHold) is still the old painter, and the body needs another pass)
  // (krakenarm: fig-krakenarm.js is drawn but held back: the seized-victim coil (drawSeaHold) is still the old painter, and the body needs another pass)
  necro: { fig: mk("necro", necro), atk: "strike", hit: 0.54, per: 3, legacy: [0, 5, 6, 8], fx: true, casts: [{ clip: "raise", clock: "raiseCd", every: "raiseEvery", lead: -1, hold: 900 }] },
  // the lieutenants (placeholders: side view only; the afoot forms wear the unhorsed knight and the huscarl)
  trollwarlord: { fig: mk("trollwarlord", trollwarlord), atk: "attack", hit: 0.53, per: 3.4, legacy: [0, 5, 8, 12], fx: true },
  gryphonmarshal: { fig: mk("gryphonmarshal", gryphonmarshal), atk: "attack", hit: 0.5, legacy: [0, 4, 7, 10], fx: true },
  gryphonmarshalMount: { fig: mk("gryphonmarshal", gryphonmarshal), variant: "loose", atk: "attack", hit: 0.5, legacy: [0, 4, 7, 10], fx: true },
  marshalknight: { fig: mk("unhorsed", unhorsed), variant: "gryphon", atk: "attack", hit: 0.5, per: 2.9, legacy: [0, 3, 6, 9], fx: true },
  headnecro: { fig: mk("headnecro", headnecro), atk: "attack", hit: 0.5, per: 3, legacy: [0, 4, 6, 9], fx: true },
  shieldmaiden: { fig: mk("shieldmaiden", shieldmaiden), atk: "attack", hit: 0.5, per: 2.6, legacy: [0, 4, 6, 9], fx: true },
  shieldmaidenBear: { fig: mk("shieldmaiden", shieldmaiden), variant: "loose", atk: "attack", hit: 0.5, per: 2.6, legacy: [0, 4, 6, 9], fx: true },
  maidenfoot: { fig: mk("huscarl", huscarl), atk: "attack", hit: 0.56, per: 3.6, legacy: [0, 5, 7, 9], fx: true },
};
// Front and back views (owner, 2026-11-17): every fig-<name>-views.js beside its figure, once the
// lead has checked it and added <name> to VIEWS_ON, gives each PIX entry drawn from that figure
// its `views` (the board then shows its back walking up the screen, its face walking down).
const VIEW_FILES = import.meta.glob("./fig-*-views.js", { eager: true });
export const VIEWS_ON = new Set(["goblin", "shaman", "orc", "ironclad", "troll", "warchief", "necro", "halberdier", "blade", "knight", "archer", "captain", "storm", "friar", "thrall", "huscarl", "berserker", "rafter", "garrison", "squire", "paladin", "champion", "risen", "bonearcher", "ghoul", "ghast", "levy", "crossbow", "sergeant", "unhorsed", "boar", "wolfrider", "rimerider", "gravecaller", "hollowking", "amalgam", "crypt", "farmer", "errant", "errantbow", "fieldbow", "cavalier", "wolf", "rimeseer", "skald", "rimejarl", "frostgiant", "magister", "marshal", "chaplain", "mammoth", "dragon", "ram", "bat", "wraith", "wight", "gryphon"]);
for (const d of Object.values(PIX)) {
  const name = d.fig.NAME, m = VIEWS_ON.has(name) && VIEW_FILES[`./fig-${name}-views.js`];
  if (m && m.FRONT && m.BACK) d.views = { front: m.FRONT, back: m.BACK };
}
// Up and down the screen every two-legged walker steps under himself instead of
// striding sideways (march.js): four more walks per figure, baked as they are asked for.
for (const d of Object.values(PIX)) {
  if (!marchesOnFoot(d.fig)) continue;
  const W = d.fig.CLIPS.walk;
  d.fig = { ...d.fig, CLIPS: { ...d.fig.CLIPS, walkU: vertWalk(W, 1, -1), walkUh: vertWalk(W, 0.5, -1), walkD: vertWalk(W, 1, 1), walkDh: vertWalk(W, 0.5, 1) } };
  d.vert = true;
}
// the walk sheet for a figure heading `v` up (-1) or down (+1) the screen (render/march.js
// keeps v): the side walk, half-way, or fully foreshortened
export const vertSheet = (type, sheet, v) => {
  if (sheet !== "walk" || !v || !hasPix(type)) return sheet;
  const a = Math.abs(v);
  // a figure drawn from the front and behind shows its back walking up, its face walking down
  if (PIX[type].views && a > 0.6) return v < 0 ? "walkBack" : "walkFront";
  if (!PIX[type].vert) return sheet;
  return a > 0.8 ? (v < 0 ? "walkU" : "walkD") : a > 0.45 ? (v < 0 ? "walkUh" : "walkDh") : sheet;
};
export const hasPix = (type) => Object.prototype.hasOwnProperty.call(PIX, type);

// ---- the new-style heroes (owner, 2026-12-14: "i want these in the game. I want to see them") ----
// Sheet figures (sheetfig.js: hand-pixelled frames from the approved concept rigs, carried in by
// scripts/build-hero-sheets.mjs). `prefs.newHeroes` (Settings > Display, default on; `?oldheroes=1` in a lab URL
// forces the old ones) swaps each hero's PIX entry in place between the sculpted figure above and its sheet figure.
//   clips  game name -> the hero's own clip;  loop: which loop;  nofx: clips whose effect pixels the engine already
//   draws for real (Wren's arrows, Ysolde's Chain Storm bolt, Osric's rings and blessed ground)
//   hit / legacy: where each new attack's blow lands (read off the frames), and the four old fight frames
//   sky: Wren's Arrow Volley frames for the old sky sheet (full draw, loose, reach, nock)
// An ability that takes the body over is asked for by name: sheet "clip:<name>", frame = 0..1 through it
// (render/heroes/*.js `pose` gives `clip` / `p` beside the old sheet / frame; enemies.js picks by hasClip).
const viewClips = (data, v) => Object.fromEntries([["walk", v], ...Object.keys(data.clips).filter((k) => k.endsWith("_" + v)).map((k) => [k.slice(0, -v.length - 1), k])]);
const sheetHero = (name, data, o) => {
  // a clip named "<name>_front" / "<name>_back" (e.g. a cast seen from the front or behind) goes to that view as "<name>"
  const viewOnly = (k) => k === "front" || k === "back" || /_(front|back)$/.test(k);
  const side = Object.fromEntries(Object.keys(data.clips).filter((k) => !viewOnly(k)).map((k) => [k, k]));
  if (o.sky) side.sky = o.skyClip;
  const d = { fig: sheetFig(name, data, { clips: side, nofx: o.nofx }), atk: o.atk || "attack", hit: o.hit, legacy: o.legacy, fx: true, sheet: true };
  if (o.sky) d.sky = o.sky;
  d.views = { front: sheetFig(name + "-front", data, { clips: viewClips(data, "front"), loop: ["walk"] }), back: sheetFig(name + "-back", data, { clips: viewClips(data, "back"), loop: ["walk"] }) };
  return d;
};
const NEW_HEROES = {
  heroKnight: sheetHero("aldric2", aldric2, { hit: 6 / 11, legacy: [0, 3, 6, 8] }),   // PixelLab frames since 2026-12-15 (scripts/build-pixellab-hero.mjs)
  heroHunter: sheetHero("wren2", wren2, { hit: 9 / 13, legacy: [8, 9, 11, 2], sky: [4, 5, 6, 1], skyClip: "volley", nofx: ["*"] }),   // PixelLab frames since 2026-12-15
  heroFriar: sheetHero("osric2", osric2, { hit: 6 / 11, legacy: [0, 3, 6, 8], nofx: ["sanctuary", "consecrate"] }),
  heroCaptain: sheetHero("hale2", hale2, { hit: 6 / 11, legacy: [0, 4, 6, 9] }),   // PixelLab frames since 2026-12-15: blow = the lunge's full reach
  heroStorm: sheetHero("ysolde2", ysolde2, { hit: 7 / 11, legacy: [0, 4, 7, 9], nofx: ["storm"] }),   // PixelLab frames since 2026-12-15 (scripts/build-pixellab-hero.mjs)
};
// The heroes' followers (owner, 2026-12-14: signed off, "Yes, wire them in"): the retinue draws its own keys, so the
// Paladin Order, the Levy, the Gate Guard and Hale's levy, which share the old figures, keep them. The old figure is
// each key's fallback ("New heroes" off). The new ones are set below, after the units.
export const RETINUE_KEY = { squire: "retSquire", bowman: "retArcher", paladin: "retTemplar", halberdier: "retWatchman", apprentice: "retApprentice" };
for (const [old, key] of Object.entries(RETINUE_KEY)) PIX[key] = { ...PIX[old] };
// The Greenwood horde redone with PixelLab (owner, 2026-12-21: "put the horde in the game"; art/hordes/greenwood/PICKS.md,
// art/briefs/pixellab-hordes.md): PixelLab's frames AS GENERATED (scripts/build-greenwood-horde.sh -> ./newfoes/<foe>.js),
// side = south-east (mirrored facing left), front walking down, back walking up. They ride the same "New heroes" switch;
// the old sculpted figure is each key's fallback. Each keeps its old stride (`per`), so feet and road agree as before.
// `hit` is the blow's frame in the clip as played (scripts/build-pixellab-hero.mjs `order`); a cast with `once` plays its
// clip ONCE across its window (enemies.js castFrame), its peak frame on the moment the engine acts. Left old: the raft
// goblin and the dragon. The riderless boar (boarMount, its death crumble) is the boar rider's boar with the rider painted out.
const sheetFoe = (name, data, o) => {
  const d = sheetHero(name, data, { hit: o.hit, legacy: o.legacy, atk: "attack" });
  // `shoots`: a foe archer who STANDS to shoot plays his shot, timed so the clip's loose is the engine's (enemies.js), and has
  // it drawn from the front and behind too (the data's "shootFront" / "shootBack"), beside his other view clips ("shootWalk_front" ...)
  if (o.shoots) { d.shoots = true; d.shootOut = o.shootOut; const v = (w, s) => sheetFig(`${name}-${w}`, data, { clips: { ...viewClips(data, w), shoot: s }, loop: ["walk"] }); d.views = { front: v("front", "shootFront"), back: v("back", "shootBack") }; }
  d.per = o.per; if (o.casts) d.casts = o.casts; if (o.fx === false) d.fx = false; if (o.eyes) d.eyes = o.eyes;
  for (const c of o.casts || []) d.fig.CLIPS[c.clip].loop = true;   // (marchSheet's casts are "loops" to the old clipFrame; enemies.js plays a `once` cast by its window)
  return d;
};
// a one-view figure (riderless deaths, the loose horse): its side clip for all three views, no attack clip
const sheetStill = (name, data, per) => { const d = sheetHero(name, data, { hit: 0.5, legacy: [0, 0, 0, 0], atk: "walk" }); if (per) d.per = per; return d; };
const blow = (h, n) => ({ hit: h / (n - 1), legacy: [0, Math.max(1, h - 2), h, Math.min(n - 1, h + 2)] });
Object.assign(NEW_HEROES, {
  goblin: sheetFoe("gw-goblin", gw_goblin, { ...blow(5, 10), per: 3.5 }),
  goblinBare: sheetFoe("gw-goblinBare", gw_goblinBare, { ...blow(5, 10), per: 3.05 }),
  // the slinger throws where he stands, or as he walks (`shoots`): the stone away at 0.6 of the clip (frame 6 of 11, 12 of 21) on the
  // shot; his 1600 ms clip fills the time between shots. The new throws: art/hordes/greenwood/scripts/walkcast-slinger.py
  slinger: sheetFoe("gw-slinger", gw_slinger, { ...blow(6, 11), per: 4.6, shoots: true }),
  orc: sheetFoe("gw-orc", gw_orc, { ...blow(5, 10), per: 4.8, eyes: { amber: true } }),   // redrawn big (~70 art px, 2026-12-23): stride scaled with him
  armored: sheetFoe("gw-armored", gw_armored, { ...blow(4, 10), per: 3.4, eyes: { amber: true } }),   // redrawn in scavenged scrap iron (~75 art px, 2026-12-30)
  troll: sheetFoe("gw-troll", gw_troll, { ...blow(5, 10), per: 5.5, eyes: { amber: true } }),   // redrawn big (92 art px, 2026-12-23): his stride scaled with him
  // the chant's peak (frame 5 of 10, a 1100 ms clip) lands on the heal
  shaman: sheetFoe("gw-shaman", gw_shaman, { ...blow(3, 7), per: 2.4, casts: [{ clip: "chant", clock: "healCd", every: "healEvery", lead: 611, hold: 489, once: true }] }),
  // the horn: plant the banner, blow (frame 9 of 17 on the summons), pick it up again
  hobgoblin: sheetFoe("gw-hobgoblin", gw_hobgoblin, { ...blow(4, 10), per: 5, casts: [{ clip: "horn", clock: "summonCd", every: "summonEvery", lead: 956, hold: 744, once: true }] }),
  // the Troll Warlord (art/briefs/troll-warlord-r1.md): his slam, throw and war-cry each stand still, from the side in every heading.
  // slam: down on frame 7 of 15; throw: the rock leaves his hand on 13 of 19; cry: the roar breaks out on 4 of 13 (engine/lieutenants.js)
  trollwarlord: sheetFoe("gw-trollwarlord", gw_trollwarlord, { ...blow(6, 14), per: 3, casts: [
    { clip: "slam", clock: "slamLeft", every: "slamEvery", when: "slamming", lead: 600, hold: 600, once: true },
    { clip: "throw", clock: "hurlLeft", every: "hurlEvery", when: "hurling", lead: 1250, hold: 480, once: true },
    { clip: "cry", clock: "summonCd", every: "summonEvery", lead: 500, hold: 1000, once: true }] }),
  necro: sheetFoe("gw-necro", gw_necro, { ...blow(5, 9), per: 3, casts: [{ clip: "raise", clock: "raiseCd", every: "raiseEvery", lead: -1, hold: 1100, once: true }] }),
  wolf: sheetFoe("gw-wolf", gw_wolf, { ...blow(4, 10), per: 3.4, eyes: { amber: true, cols: ["#936c51"] } }),
  boarrider: sheetFoe("gw-boarrider", gw_boarrider, { ...blow(3, 8), per: 2.9 }),
  bat: sheetFoe("gw-bat", gw_bat, { ...blow(4, 8), fx: false }),
  boarMount: sheetStill("gw-boarMount", gw_boarMount, 2.9),
});
// The Iron Marches army redone with PixelLab (owner, 2026-12-21: "approved iron marches"; art/hordes/iron/PICKS.md):
// the same road (scripts/build-iron-horde.sh -> ./newfoes/ir_<foe>.js). The mounts and the ram are side-on pictures
// ("east"); the riderless horse and gryphon (their death crumble) and the loose horse are one view only (side), shown
// walking up and down too. The chaplain's chant and the magister's ward play once over their window like the shaman's.
Object.assign(NEW_HEROES, {
  levy: sheetFoe("ir-levy", ir_levy, { ...blow(4, 6), per: 3.9 }),
  crossbow: sheetFoe("ir-crossbow", ir_crossbow, { ...blow(5, 12), per: 4.0, shoots: true }),
  // the lob: the bomb is away at frame 8 of 13, on the engine's thump (engine/bombard.js; he never lobs while held)
  bombardier: sheetFoe("ir-bombardier", ir_bombardier, { ...blow(4, 8), per: 3.5, casts: [{ clip: "lob", clock: "lobLeft", every: "lobEvery", when: "lobbing", lead: 900, hold: 500, once: true }] }),
  sergeant: sheetFoe("ir-sergeant", ir_sergeant, { ...blow(4, 8), per: 3.7 }),
  // the chant's peak (frame 5 of 12, a 1400 ms clip) lands on the heal
  chaplain: sheetFoe("ir-chaplain", ir_chaplain, { ...blow(4, 9), per: 3.5, casts: [{ clip: "chant", clock: "healCd", every: "healEvery", lead: 636, hold: 764, once: true, walkOut: { side: 6, front: 4, back: 4 } }] }),
  // the ward: staff raised high at frame 4 of 11 (1300 ms) on the shield
  magister: sheetFoe("ir-magister", ir_magister, { ...blow(4, 10), per: 3.15, casts: [{ clip: "ward", clock: "wardCd", every: "wardEvery", lead: 520, hold: 780, once: true, walkOut: { side: 4, front: 4, back: 4 } }] }),
  unhorsed: sheetFoe("ir-unhorsed", ir_unhorsed, { ...blow(5, 10), per: 3.4 }),
  unseated: sheetFoe("ir-unseated", ir_unseated, { ...blow(5, 10), per: 3.6 }),
  cavalier: sheetFoe("ir-cavalier", ir_cavalier, { ...blow(5, 12), per: 4.25 }),
  cavalierMount: sheetStill("ir-cavalierMount", ir_cavalierMount, 4.25),
  loosehorse: sheetStill("ir-loosehorse", ir_loosehorse, 6.25),
  gryphon: sheetFoe("ir-gryphon", ir_gryphon, { ...blow(4, 10) }),
  gryphonMount: sheetStill("ir-gryphonMount", ir_gryphonMount),
  ram: sheetFoe("ir-ram", ir_ram, { ...blow(8, 12), per: 3.5 }),
});
// The Hollowfen horde redone with PixelLab (owner, 2026-12-21: "approved iron marches and hallowfen"; art/hordes/hollow/PICKS.md):
// the same road as the Greenwood's above (scripts/build-hollow-horde.sh -> ./newfoes/hl_<foe>.js, art/hordes/hollow/game/*.json;
// an attack's anchor is the walk's, moved to where its frame 0 overlays the walk: art/hordes/hollow/scripts/anchor.py).
// The Barrow Archer's attack clip is its shoot (loose at frame 7 of 12; its arrow leaves the drawn bow: muzzles.js
// "bonesheet"). The Gravecaller's toll swings the bell out at frame 6 of 10, on the summons. Left old: the Hollow King.
import hl_skeleton from "./newfoes/hl_skeleton.js";
import hl_ghoul from "./newfoes/hl_ghoul.js";
import hl_bonearcher from "./newfoes/hl_bonearcher.js";
import hl_wraith from "./newfoes/hl_wraith.js";
import hl_wight from "./newfoes/hl_wight.js";
import hl_ghast from "./newfoes/hl_ghast.js";
import hl_crypt from "./newfoes/hl_crypt.js";
import hl_gravecaller from "./newfoes/hl_gravecaller.js";
import hl_amalgam from "./newfoes/hl_amalgam.js";
import hl_bonesetter from "./newfoes/hl_bonesetter.js";
import hl_widow from "./newfoes/hl_widow.js";
Object.assign(NEW_HEROES, {
  skeleton: sheetFoe("hl-skeleton", hl_skeleton, { ...blow(5, 10), per: 3.5 }),
  ghoul: sheetFoe("hl-ghoul", hl_ghoul, { ...blow(5, 8), per: 3.35 }),
  bonearcher: sheetFoe("hl-bonearcher", hl_bonearcher, { ...blow(7, 12), per: 3.7, shoots: true, shootOut: { side: 4, front: 4, back: 4 } }),
  wraith: sheetFoe("hl-wraith", hl_wraith, { ...blow(6, 12) }),
  wight: sheetFoe("hl-wight", hl_wight, { ...blow(5, 12) }),
  ghast: sheetFoe("hl-ghast", hl_ghast, { ...blow(7, 11), per: 5.6 }),
  crypt: sheetFoe("hl-crypt", hl_crypt, { ...blow(5, 12), per: 4.2 }),
  gravecaller: sheetFoe("hl-gravecaller", hl_gravecaller, { ...blow(6, 10), per: 3.8, casts: [{ clip: "toll", clock: "summonCd", every: "summonEvery", lead: 667, hold: 333, once: true }] }),
  amalgam: sheetFoe("hl-amalgam", hl_amalgam, { ...blow(7, 11), per: 3.4 }),
  // (their casts run on court.js's own clocks: the thread comes taut at frame 9 of 13, the scream lands at 8 of 13)
  bonesetter: sheetFoe("hl-bonesetter", hl_bonesetter, { ...blow(5, 12), per: 4.4, casts: [{ clip: "mend", clock: "mendLeft", every: "mendEvery", when: "mending", lead: 850, hold: 350, once: true }] }),
  widow: sheetFoe("hl-widow", hl_widow, { ...blow(7, 12), per: 4.4, casts: [{ clip: "wail", clock: "wailLeft", every: "wailEvery", when: "wailing", lead: 900, hold: 500, once: true }] }),
});
// the Blood Moon's eye glow (bloodmoon.js eyeSprite): eyes only in the head, as small spots, never the yellow test
// (else the Gravecaller's teal hood rim, the Crypt Warden's runes and the Ghast's sores glowed red)
for (const k of ["skeleton", "ghoul", "bonearcher", "wraith", "wight", "ghast", "crypt", "gravecaller", "amalgam", "bonesetter", "widow"]) NEW_HEROES[k].eyes = { top: 0.3, spot: 3, loose: false };
// The Rime Clans redone with PixelLab (art/hordes/rime/PICKS.md): the same road (scripts/build-rime-horde.sh ->
// ./newfoes/rm_<foe>.js, art/hordes/rime/game/*.json). The seer's shroud is up at frame 5 of 10 as the hall freezes. The
// skald's chant has no engine clock, so it keeps one of the picture's own (`pace`: every so many ms, each man at his own
// moment; no rule reads it). Left old: the Jarl until his design is picked.
import rm_thrall from "./newfoes/rm_thrall.js";
import rm_rimeseer from "./newfoes/rm_rimeseer.js";
import rm_skald from "./newfoes/rm_skald.js";
import rm_rimerider from "./newfoes/rm_rimerider.js";
import rm_huscarl from "./newfoes/rm_huscarl.js";
import rm_berserker from "./newfoes/rm_berserker.js";
import rm_berserkerRage from "./newfoes/rm_berserkerRage.js";
import rm_frostgiant from "./newfoes/rm_frostgiant.js";
import rm_rimewolf from "./newfoes/rm_rimewolf.js";
Object.assign(NEW_HEROES, {
  thrall: sheetFoe("rm-thrall", rm_thrall, { ...blow(8, 17), per: 4.2 }),   // (a slow chop, owner 2026-12-24: the raise and the hit are held by `order`)
  rimeseer: sheetFoe("rm-rimeseer", rm_rimeseer, { ...blow(8, 18), per: 2.7, casts: [{ clip: "freeze", clock: "freezeCd", every: "freezeEvery", lead: 667, hold: 533, once: true }] }),
  skald: sheetFoe("rm-skald", rm_skald, { ...blow(5, 10), per: 3.2, casts: [{ clip: "chant", pace: 5200, lead: 0, hold: 1300, once: true }] }),
  rimerider: sheetFoe("rm-rimerider", rm_rimerider, { ...blow(4, 11), per: 2.65 }),
  huscarl: sheetFoe("rm-huscarl", rm_huscarl, { ...blow(7, 11), per: 3.2 }),
  berserker: sheetFoe("rm-berserker", rm_berserker, { ...blow(5, 10), per: 4.4 }),
  berserkerRage: sheetFoe("rm-berserkerRage", rm_berserkerRage, { ...blow(5, 10), per: 3.5 }),
  frostgiant: sheetFoe("rm-frostgiant", rm_frostgiant, { ...blow(6, 12), per: 3.8 }),
  rimewolf: sheetStill("rm-rimewolf", rm_rimewolf, 2.65),
});
// The Rime Clans' three new foes (owner, 2026-12-23; art/briefs/rime-new-foes.md; scripts/build-rime-horde.sh ->
// ./newfoes/rm_<foe>.js). They have no old sculpt, so each is its own fallback. The harpooner's `cast` is throw and pull
// in one clip: the iron leaves his hand at frame 4 of 11, on the engine's throw (update.js HAUL_WIND / HAUL_HOLD).
import rm_harpooner from "./newfoes/rm_harpooner.js";
import rm_tusker from "./newfoes/rm_tusker.js";
import rm_frostowl from "./newfoes/rm_frostowl.js";
Object.assign(NEW_HEROES, {
  harpooner: sheetFoe("rm-harpooner", rm_harpooner, { ...blow(4, 8), per: 3.6, casts: [{ clip: "cast", clock: "rangedCd", every: "rangedRate", when: "aiming", lead: 700, hold: 1050, once: true }] }),
  tusker: sheetFoe("rm-tusker", rm_tusker, { ...blow(5, 11), per: 3.4 }),
  frostowl: sheetFoe("rm-frostowl", rm_frostowl, { ...blow(4, 8), fx: false }),
});
// The Goblin King (owner, 2026-12-31; art/briefs/iron-hobgoblin-r1.md; engine/goblinking.js). He is NEVER mirrored (axe right hand, spear left): facing
// left he wears `goblinkingLeft`, his own left-facing drawings, stored turned round so the game's mirror turns them back (enemies.js `TWIN`).
// The axe lands on frame 3 of 20 and the spear on 11 (`comboing` carries the clip on past the axe, whether or not a man still holds him);
// horn: blown on 5 of 20; kick: the boot on 4 of 11; throw: the axe away on 3 of 14; death plays in render/kingfall.js. No old figure.
const KING = { ...blow(3, 20), per: 4.2, casts: [
  { clip: "attack", clock: "comboLeft", every: "comboEvery", when: "comboing", lead: 316, hold: 1684, once: true },
  { clip: "kick", clock: "kickLeft", every: "kickEvery", when: "kicking", lead: 400, hold: 600, once: true },
  { clip: "throw", clock: "throwLeft", every: "throwEvery", when: "throwing", lead: 346, hold: 1154, once: true },
  { clip: "horn", clock: "summonCd", every: "summonEvery", lead: 580, hold: 1620, once: true }] };
Object.assign(NEW_HEROES, {
  goblinking: sheetFoe("gw-goblinking", gw_goblinking, KING),
  goblinkingLeft: sheetFoe("gw-goblinkingLeft", gw_goblinkingLeft, KING),
});
NEW_HEROES.goblinkingLeft.views = NEW_HEROES.goblinking.views;
for (const k of ["harpooner", "tusker", "frostowl", "bombardier", "goblinking", "goblinkingLeft"]) PIX[k] = { ...NEW_HEROES[k] };
const OLD_HEROES = Object.fromEntries(Object.keys(NEW_HEROES).map((k) => [k, { ...PIX[k] }]));
// (foes with no old figure keep their own drawing with "New heroes" off: the gravecaller's would say the wrong thing)
for (const k of ["bonesetter", "widow"]) OLD_HEROES[k] = { ...NEW_HEROES[k] };
// the towers' people on the road, as PixelLab drew them (owner, 2026-12-24): on with "New towers" (prefs.newHalls)
import garrisonUnits from "./newunits/garrison.js";
import covertUnits from "./newunits/covert.js";
import waterUnits from "./newunits/water.js";
import castleUnits from "./newunits/castle.js";   // (the Gate Guard and the militia, 2026-12-30)
import hp_squire from "./newunits/hp_squire.js";
import hp_ranger from "./newunits/hp_ranger.js";
import hp_templar from "./newunits/hp_templar.js";
import hp_apprentice from "./newunits/hp_apprentice.js";
import { newUnits } from "./newhalls/on.js";
const HELP = { sheetFoe, sheetStill, blow, sheetHero };
const NEW_UNITS = { ...garrisonUnits(HELP), ...covertUnits(HELP), ...waterUnits(HELP), ...castleUnits(HELP) };
// Captain Hale's follower is one of his own gate guards (owner, 2026-12-30: "in the style of the gate guards (base level)"; he had a figure
// of his own before, concept/hero-rig-watchman.js). On "New heroes", as every follower
NEW_HEROES.retWatchman = NEW_UNITS.halberdier;
OLD_HEROES.retWatchman = { ...PIX.retWatchman };
// The other four heroes' followers as PixelLab drew them (owner's picks, 2026-12-30; art/helpers/, scripts/build-helpers.sh), in place of
// the drawings of 2026-12-14. The ranger's arrow is away on 9 (muzzles.js SHEET_BOW.ret), the apprentice's orb on 8 (bandOrbFrom)
Object.assign(NEW_HEROES, {
  retSquire: sheetFoe("hp-squire", hp_squire, { ...blow(6, 12), per: 3.6 }),
  retArcher: sheetFoe("hp-ranger", hp_ranger, { ...blow(9, 13), per: 3.6 }),
  retTemplar: sheetFoe("hp-templar", hp_templar, { ...blow(5, 13), per: 3.6 }),
  retApprentice: sheetFoe("hp-apprentice", hp_apprentice, { ...blow(8, 13), per: 3.6 }),
});
for (const k of ["retSquire", "retArcher", "retTemplar", "retApprentice"]) OLD_HEROES[k] = { ...PIX[k] };
PIX.gatePlate = { ...PIX.halberdier };   // (the plate guard has no old figure of his own)
const OLD_UNITS = Object.fromEntries(Object.keys(NEW_UNITS).map((k) => [k, { ...PIX[k] }]));
// the packs (sheetpacks.js) that carry a foe with no old figure to stand in for him: no battle opens without one (ui/Muster.jsx)
export const MUST_PACKS = new Set(Object.keys(NEW_HEROES).filter((k) => OLD_HEROES[k].fig === NEW_HEROES[k].fig).map((k) => NEW_HEROES[k].fig.pack));
const forcedOld = typeof location !== "undefined" && /[?&]oldheroes=1/.test(location.search);
let heroStyle = null;
const worn = {};   // key -> the entry it wears
const styleListeners = new Set();
export const onHeroStyle = (fn) => { styleListeners.add(fn); return () => styleListeners.delete(fn); };
export const newHeroesOn = () => heroStyle === true;
const applyHeroStyle = () => {
  const on = prefs.newHeroes !== false && !forcedOld, units = newUnits();
  let moved = false;
  // (a figure whose frames would not come wears the old look until they do: sheetpacks.js goWithout)
  const wear = (now, k, d1, d2) => {
    const to = now && !packLost(d1.fig.pack) ? d1 : d2;
    if (worn[k] === to) return;
    const d = PIX[k]; for (const f of Object.keys(d)) delete d[f]; Object.assign(d, to);
    worn[k] = to; moved = true;
  };
  for (const k of Object.keys(NEW_HEROES)) wear(on, k, NEW_HEROES[k], OLD_HEROES[k]);
  for (const k of Object.keys(NEW_UNITS)) wear(units, k, NEW_UNITS[k], OLD_UNITS[k]);
  heroStyle = on;
  if (!moved) return;
  ICONS.clear(); warmed.clear();
  for (const fn of styleListeners) fn(on);
};
// does this figure have a clip of its own by this name (an ability's: "slam", "thunder")?
export const hasClip = (type, clip) => hasPix(type) && !!PIX[type].fig.CLIPS[clip];

// the rig's box for a pix type (world units, as RIGS' boxes are): symmetric about the feet
export const pixBox = (type) => { const { w, h, ox, oy } = PIX[type].fig.BOX; return { hw: Math.max(ox, w - ox) / 2, up: oy / 2, down: (h - oy) / 2 }; };

const frac = (v) => v - Math.floor(v);
// the walk sheet a marching foe wears just now: "walk", or a cast it is in the middle of
// a cast's clock: the engine's (runs down to the moment, then is set back to `every`), or the picture's own (`pace`)
const castClock = (c, e, tms) => (c.pace ? [c.pace - ((tms + (e.id || 0) * 977) % c.pace), c.pace] : [e[c.clock], e[c.every]]);
// how far through a `once` cast's window a marcher is (0..1), or -1 when it is not casting one
export const castFrame = (type, e, tms = 0) => {
  for (const c of PIX[type].casts || []) {
    if (!c.once || (c.when && !e[c.when])) continue;
    const [cd, every] = castClock(c, e, tms);
    if (cd == null || !every || (e.silencedUntil || 0) > tms) continue;
    const L = Math.max(0, c.lead), T = L + c.hold;
    if (cd <= c.lead) return Math.min(1, (L - cd) / T);
    if (every - cd < c.hold) return Math.min(1, (L + every - cd) / T);
  }
  return -1;
};
export const marchSheet = (type, e, tms = 0) => {
  for (const c of PIX[type].casts || []) {
    if (c.when && !e[c.when]) continue;
    const [cd, every] = castClock(c, e, tms);
    if (cd == null || !every || (e.silencedUntil || 0) > tms) continue;
    if (cd <= c.lead || every - cd < c.hold) return c.clip;
  }
  return "walk";
};
// (sheet, frame) as the game gives them -> [clip, frame index]
const clipFrame = (d, sheet, frame) => {
  const C = d.fig.CLIPS, f = typeof frame === "number" ? frame : 0;
  // the sea monsters ask for named frames ("sub.2", "rise.0": rigs-rimebeasts.js seaFrame)
  if (typeof frame === "string") { const [nm, i] = frame.split("."); if (C[nm]) return [nm, (+i || 0) % C[nm].n]; }
  if (typeof sheet === "string" && sheet.startsWith("clip:")) { const nm = sheet.slice(5), c = C[nm]; if (c) return [nm, Math.max(0, Math.min(c.n - 1, Math.round(f * (c.n - 1))))]; return C.idle ? ["idle", 0] : ["walk", 0]; }
  if (sheet === "idle" && C.idle) { const c = C.idle; return ["idle", Math.floor(frac((f * 1000) / c.ms) * c.n) % c.n]; }
  if (sheet === "atk" && C[d.atk]) { const c = C[d.atk]; return [d.atk, Math.max(0, Math.min(c.n - 1, Math.round(f * (c.n - 1))))]; }
  if (sheet === "sky" && d.sky) return ["sky", d.sky[(f | 0) % d.sky.length]];
  // Hale's Halberd Sweep: its own six frames
  if (sheet === "sweep" && d.sweep) return ["sweep", d.sweep[(f | 0) % d.sweep.length]];
  // ...and its whirlwind, seen from the side ("spin" frame i; render/heroes/hale.js picks it), the
  // sweep's strike pose until the figure has a spin clip of its own
  if (sheet === "spin" && d.sweep) return C.spin ? ["spin", (f | 0) % C.spin.n] : ["sweep", d.sweep[3]];
  if (sheet === "fight" || sheet === "sky" || sheet === "sweep") return [d.atk, d.legacy[(f | 0) % 4] ?? 0];
  // "walk", a flier's "fly" (its walk clip is its wingbeat), or a marching cast: all loops in step
  const name = C[sheet] && C[sheet].loop ? sheet : "walk", c = C[name]; return [name, Math.floor(frac(f / 4) * c.n) % c.n];
};
// the baked frame record (bake.js) for what the game asked; left: the figure faces left
// `aim` (degrees in the figure's own frame, engine/aim.js) turns a shooter's bow or gun to its mark: the
// figure reads it as "<variant>@<deg>" (art/briefs/aim-contract.md); only the shooting clip takes it
export const isViewSheet = (sheet) => sheet === "walkFront" || sheet === "walkBack" || sheet === "spinFront" || sheet === "spinBack" || sheet === "shootFront" || sheet === "shootBack" || (typeof sheet === "string" && (sheet.startsWith("clipFront:") || sheet.startsWith("clipBack:")));
// `warm`: false for a picture in a menu (no walk is baked behind it). Nor behind one made aside (sun.js atNoon): the
// quiet moments come after it, and would bake that walk in the level's own light, which the title never shows
export const pixRec = (type, sheet, frame, left = false, aim = 0, warm = true) => {
  const d = PIX[type];
  if (warm && !DAY.aside) warmType(type);
  // a cast seen from the front or behind ("clipFront:<name>" / "clipBack:<name>", frame 0..1 through it; enemies.js
  // asks for it when the view has that clip): the view's own frames, never mirrored
  if (typeof sheet === "string" && (sheet.startsWith("clipFront:") || sheet.startsWith("clipBack:")) && d.views) {
    const vf = sheet.startsWith("clipFront:") ? d.views.front : d.views.back, nm = sheet.slice(sheet.indexOf(":") + 1), c = vf.CLIPS[nm];
    if (c) return bakeFrame(vf, nm, Math.max(0, Math.min(c.n - 1, Math.round((typeof frame === "number" ? frame : 0) * (c.n - 1)))), { flip: false, variant: d.variant });
  }
  // the front / back views: their own figure, the walk in step with the side one, never mirrored
  if (isViewSheet(sheet) && d.views) {
    const vf = sheet === "walkFront" || sheet === "spinFront" || sheet === "shootFront" || String(sheet).startsWith("clipFront:") ? d.views.front : d.views.back;
    // Hale's whirlwind from the front / behind: the view's own "spin" frames (frame i), else its stance
    if (sheet === "spinFront" || sheet === "spinBack") {
      const sc = vf.CLIPS.spin;
      return sc ? bakeFrame(vf, "spin", ((typeof frame === "number" ? frame : 0) | 0) % sc.n, { flip: false, variant: d.variant }) : bakeFrame(vf, "walk", 0, { flip: false, variant: d.variant });
    }
    // an archer standing to shoot up or down the screen (`shoots`): the view's own shot, by phase
    if ((sheet === "shootFront" || sheet === "shootBack") && vf.CLIPS.shoot) { const sc = vf.CLIPS.shoot; return bakeFrame(vf, "shoot", Math.max(0, Math.min(sc.n - 1, Math.round((+frame || 0) * (sc.n - 1)))), { flip: false, variant: d.variant }); }
    const c = vf.CLIPS.walk;
    const f = Math.floor((((typeof frame === "number" ? frame : 0) / 4) % 1 + 1) % 1 * c.n) % c.n;
    return bakeFrame(vf, "walk", f, { flip: false, variant: d.variant });
  }
  const [clip, f] = clipFrame(d, sheet, frame);
  const v = aim && (clip === d.atk || d.aimClips?.includes(clip)) ? `${d.variant || ""}@${aim}` : d.variant;
  return bakeFrame(d.fig, clip, f, { flip: left, variant: v });
};

// Baking ahead. A frame is baked the first time the board asks for it: under a
// millisecond for most figures, 5-15 ms for the dragon (measured on the dev Mac).
// So a figure doesn't hitch through its first steps, the FIRST time a type is asked
// for, the rest of its walk (both facings) is baked in the quiet moments after, a
// few milliseconds at a time. Only the figures this battle actually shows: warming
// every figure's walk up front held ~460 MB on a phone (2026-11-18 crash).
// A sculpted figure's walk from the front and behind goes with it (the road's first turn asks for it), and a boss's blow.
import { onBoard } from "../../data/sun.js";
const warmed = new Set(), jobs = [];
let warmRunning = false;
export const coldFigures = () => { warmed.clear(); jobs.length = 0; };   // the bakes are gone: warm each type again as it comes on
onBoard(coldFigures);   // (another board under the same sun too: the effects' own shelves are emptied for it, and an old key would keep them from being warmed again)
const later = (fn) => (typeof requestIdleCallback === "function" ? requestIdleCallback(fn, { timeout: 400 }) : setTimeout(fn, 60));
const warmStep = () => {
  const t0 = performance.now();
  while (jobs.length && performance.now() - t0 < 4) {
    const j = jobs.shift();
    try { if (j() === true) jobs.unshift(j); } catch (e) { console.error("warm", e); }   // (what fails is baked on demand instead; the rest goes on)
  }
  if (jobs.length) later(warmStep); else warmRunning = false;
};
// `list()` gives what to bake, [figure, clip, facing left, variant] or a function (one that answers `true` has more to do:
// it is called again), once a `key` until the bakes are next cleared.
// `first`: ahead of all that waits (a foe is on the road already; the castle's crews are some 280 pictures, 10 s or more on an iPhone)
export const warmOnce = (key, list, first = false) => {
  if (warmed.has(key) || typeof document === "undefined") return;
  warmed.add(key);
  const out = [];
  for (const q of list()) if (typeof q === "function") out.push(q); else { const [fig, clip, flip, variant] = q; for (let f = 0; f < fig.CLIPS[clip].n; f++) out.push(() => bakeFrame(fig, clip, f, { flip, variant })); }
  if (first) jobs.unshift(...out); else jobs.push(...out);
  if (!warmRunning) { warmRunning = true; later(warmStep); }
};
// who marches with whom: the horn that calls one calls the other (the Levy's bowmen, castle.js bowRig; Captain Hale's watchmen and crossbows)
const COMPANY = { yeoman: ["bowman"], squire: ["bowman"], heroCaptain: ["halberdier", "crossbow"] };
const warmType = (type) => warmOnce(type, () => {
  const d = PIX[type], v = d.variant, L = [[d.fig, "walk", false, v], [d.fig, "walk", true, v]];
  for (const o of COMPANY[type] || []) L.push(() => warmType(o));
  if (d.fig.sheet) return L;
  if (d.views) L.push([d.views.front, "walk", false, v], [d.views.back, "walk", false, v]);
  // (a boss's blow, 2 to 17 ms a frame in headless Chromium, while he marches: facing the castle. The dragon strikes no one)
  if (d.fig.BOX.w * d.fig.BOX.h > 9000 && d.fig.CLIPS[d.atk] && type !== "dragon") L.push([d.fig, d.atk, false, v]);
  return L;
}, true);
// kept for draw.js: nothing to do up front now (pixRec warms each type on first sight)
export const warmPix = () => {};

// Where an attack clip stands, from the attack clock: `until` ms to the next
// blow, `rate` ms between blows. The wind-up is timed so the clip's strike
// lands exactly on the blow, the follow-through plays out after it, and in
// between the figure holds its guard (frame 0). A clip longer than the wait
// between blows is hurried to fit.
export const atkFrac = (type, until, rate) => {
  const d = PIX[type], clip = d.fig.CLIPS[d.atk], r = rate > 0 ? rate : clip.ms;
  const D = Math.min(clip.ms, r * 0.96), pre = d.hit * D, post = (1 - d.hit) * D, since = r - until;
  if (until <= pre) return d.hit * (1 - Math.max(0, until) / pre);
  if (since >= 0 && since < post) return d.hit + (1 - d.hit) * (since / post);
  return 0;
};
// a walk as the old four-frame count (0..4), for a foe from the ground it has covered...
export const walkByGait = (type, gait, id) => frac((gait || 0) / (PIX[type].per || 2.5) + (id || 0) * 0.37) * 4;
// ...and for a soldier from the clock (they march at one pace)
export const walkByTime = (type, time, id) => frac((time * 1000) / PIX[type].fig.CLIPS.walk.ms + (id || 0) * 0.37) * 4;

// ---- light on the board ---------------------------------------------------------
// Whatever burns this frame: draw.js clears the list, adds a light for each
// fire (a Dragonbreath jet is a few along its length), then draws the crowd.
// A light: { x, y, r, col, k } in board units; k its strength 0..1.
export const LIGHTS = [];
const FAR_LIGHT = 1000;   // a key light off the board reaches further than any fire on it
export const beginLights = () => { LIGHTS.length = 0; };
export const addLight = (x, y, r, col, k) => { if (k > 0.02) LIGHTS.push({ x, y, r, col, k }); };
// the strongest light reaching a point: { k (in fifths), col, dx } or null
export const lightAt = (x, y) => {
  let best = null, bk = 0;
  for (const L of LIGHTS) {
    const d = Math.hypot(L.x - x, (L.y - y) * 1.3);
    if (d >= L.r) continue;
    // full strength over the inner 40%, falling away to the rim
    let k = L.k * Math.min(1, (1 - d / L.r) / 0.6);
    // a far key light (the sun's, the moon's) eases off the rank and file of a packed road (render/lod.js)
    if (LOD.small && L.r >= FAR_LIGHT) k *= 1 - LOD.k;
    if (k > bk) { bk = k; best = L; }
  }
  if (!best) return null;
  const k = Math.round(bk * 5) / 5;
  return k > 0 ? { k, col: best.col, dx: best.x - x } : null;
};
// the rim overlay for a frame lit from one side: `toward` +1 the light is ahead of the
// figure (the way it faces), -1 behind it
export const pixRim = (rec, toward, col, line) => rimOf(rec, [toward, -0.35], col, line);

// ---- icons ------------------------------------------------------------------------
// A figure standing, cropped to its own pixels (menus frame icons by the rig's
// box, and a pix box has room for a swung sword in it). Kept for good, so always in the noon light, never in the
// light of the level it happened to be first seen in. `warm`: this foe is about to march (a wave's chips), so its
// walk is baked in the quiet moments too; a menu asks for forty foes that will never walk, and goes without.
const ICONS = new Map();
export const pixIcon = (type, warm = false) => {
  if (warm) warmType(type);
  let ic = ICONS.get(type);
  if (ic) return ic;
  const rec = atNoon(() => pixRec(type, "idle", 0, false, 0, false)), src = rec.cv;
  const d = src.getContext("2d").getImageData(0, 0, src.width, src.height).data;
  let x0 = src.width, x1 = 0, y0 = src.height, y1 = 0;
  for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) if (d[(y * src.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const cv = document.createElement("canvas");
  cv.width = x1 - x0 + 3; cv.height = y1 - y0 + 3;
  cv.getContext("2d").drawImage(src, x0 - 1, y0 - 1, cv.width, cv.height, 0, 0, cv.width, cv.height);
  ic = { cv, w: cv.width / 2, h: cv.height / 2 };
  ICONS.set(type, ic);
  return ic;
};

onPrefs(applyHeroStyle);
onPackLost(applyHeroStyle);
applyHeroStyle();
