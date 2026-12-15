// ============ the musketeer in the character style: what each hall's ask maps to (src/render/pix/newcrews.js) ============
// The Powder Works' musketeer (halls/gunpowder.js, every form). The hall asks the OLD figure (pix/fig-musketeer.js) for:
//   idle (8 old frames)            -> idle / idleSharp / idleGrape (4 frames, scaled)
//   shot (16 old frames, hit 2)    -> shot@<deg> / shotSharp@<deg> / shotGrape@<deg> (16 frames, the kick on frame 2)
//   variant "<gun>[@<deg>]"        -> gun plain | sharp (the Sharpshooters', with the rest) | grape (the Grapeshot Crew's);
//                                     the aim snapped to the drawn 10 degrees, -70..70 (no @ = 0); one look, base
// Marks (concept/hero-rig-musketeer.js MARKS, the old figure's names): muzzle (the barrel's mouth: the flash rides it),
// bore (a step back down the barrel: the flash's heading, the idle glint), lock.
import { sheetFig, scaleF, aimOf } from "./kit.js";
import data from "../newheroes/musketeer.js";

const GEAR = { plain: "", sharp: "Sharp", grape: "Grape" };
const FIG = sheetFig("crew-musketeer2", data, { loop: ["idle", "idleSharp", "idleGrape"] });
// the kick: the frame the ball leaves (the old figure's HIT_F; the new shot's hit 0.13 of 16 frames)
export const MUSKET_KICK = 2;
// the drawn muzzle on the kick at a gun and a (quantized) aim, art px from the feet facing right (muzzles.js planShot
// reads it while the sheets are on)
export const musketeerMuzzle = (gun, deg) => {
  const m = data.marks[`shot${GEAR[gun] ?? ""}@${deg || 0}`];
  return m ? m[MUSKET_KICK].muzzle : null;
};

export default {
  fig: FIG,
  ask: (clip, f, variant, old) => {
    const [gun, deg] = aimOf(variant), G = GEAR[gun] ?? "";
    const shot = clip === "shot", name = shot ? `shot${G}@${deg}` : `idle${G}`, c = FIG.CLIPS[name];
    return c ? { clip: name, f: scaleF(f, old, shot ? "shot" : "idle", c.n), look: "base" } : null;
  },
};
