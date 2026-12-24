// ============ NEW-STYLE UNITS: the Assassin's Covert's blades (assassinUnit, A, B, AA, AB, BA, BB) ============
// PixelLab's frames as generated (scripts/build-pixellab-hero.mjs <name> --manifest art/halls/game/units/<name>.json
// --out src/render/pix/newunits/<name>.js), laid over the old figures' PIX entries while "New towers" is on (pixrigs.js).
// The keys are the PIX keys; the helpers are pixrigs.js's own (sheetFoe, sheetStill, blow, sheetHero).
// The attack is a double cut in ten frames: a chop on frame 3, then the lunge at full reach on frame 6, where the
// engine's blow (and its spark) lands.
import base from "./blade_base.js";
import a from "./blade_a.js";
import aa from "./blade_aa.js";
import ab from "./blade_ab.js";
import b from "./blade_b.js";
import ba from "./blade_ba.js";
import bb from "./blade_bb.js";
const CUT = { hit: 6 / 9, legacy: [0, 3, 6, 8] };
export default ({ sheetHero }) => ({
  assassinUnit: sheetHero("blade-base", base, CUT),
  assassinUnitA: sheetHero("blade-a", a, CUT),     // the Silent Court
  assassinUnitAA: sheetHero("blade-aa", aa, CUT),  // the Kingslayer
  assassinUnitAB: sheetHero("blade-ab", ab, CUT),  // the Open Contract
  assassinUnitB: sheetHero("blade-b", b, CUT),     // the Nightshade Guild
  assassinUnitBA: sheetHero("blade-ba", ba, CUT),  // the Widow's Kiss
  assassinUnitBB: sheetHero("blade-bb", bb, CUT),  // the Plague Bearer
});
