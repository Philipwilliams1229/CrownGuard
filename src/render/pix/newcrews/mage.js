// ============ the mage in the character style: what each hall's ask maps to (src/render/pix/newcrews.js) ============
// The Wizard Spire's mage (halls/wizard.js, every level, path and final) and the castle's Court Wizards (castle.js), from
// concept/hero-rig-mage.js (data ../newheroes/mage.js). The halls ask the OLD figure's (pix/fig-mage.js) clips with the
// variant "<level>|<livery>": level 1 apprentice, 2 staff-bearer, 3 long-beard (wizard.js passes 3 for every branched
// form); livery = base | a | b (the paths) | aa ab ba bb (the finals). The new figure's beard ladder:
//   "1|base" -> <clip>1      "2|base" -> <clip>2      "3|base" -> <clip>      (the levels)
//   "3|a" "3|b" -> <clip>P   (a one-letter livery: a path)     "3|aa" ... "3|bb" -> <clip>F   (two letters: a final)
// and the livery is the palette look. Clips keep the old names (idle walk cast hold, and level / breath on level 3's
// rows only: Dragonbreath is a final); the old idle's 8 frames scale onto the new 4, the others match frame for frame
// (cast 14, hit 7/13). The `tip` mark is the fork's cup (level 1: the orb over the palm), where the hall draws its live
// orb; on the strike frame it lands on today's mageTip(level, "strike") (levels 2-3 [26.4, -43], level 1 [25.6, -42.6]
// art px) and Dragonbreath's on mageTip(3, "brace"), so the engine's shot points (muzzles.js staffFrom,
// courtWizardTip, wizard.js breathMouth) need no change.
// The castle's Court Wizards ask "2|base" (tiers 1-2: the staff-bearer) and "3|base" (tiers 3-4, the bouncing orbs: the
// long-beard), castle.js as it was.
import { sheetFig, scaleF } from "./kit.js";
import data from "../newheroes/mage.js";

const LOOPS = [];
for (const s of ["", "1", "2", "P", "F"]) for (const c of ["idle", "walk", "hold", "breath"]) LOOPS.push(c + s);
const fig = sheetFig("crew-mage2", data, { loop: LOOPS });

// "<level>|<livery>" -> [clip suffix, look]
const rowOf = (variant) => {
  const [lv, key0] = (variant || "").split("|"), level = Math.max(1, Math.min(3, Number(lv) || 3)), key = key0 && data.looks[key0] ? key0 : "base";
  if (key === "base") return [level === 3 ? "" : String(level), "base"];
  return [key.length === 1 ? "P" : "F", key];
};

export default {
  fig,
  ask: (clip, f, variant, old) => {
    const [sfx, look] = rowOf(variant), name = clip + sfx, c = fig.CLIPS[name];
    return c ? { clip: name, f: scaleF(f, old, clip, c.n), look } : null;
  },
};
