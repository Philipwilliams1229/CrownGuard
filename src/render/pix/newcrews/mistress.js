// ============ the mistress in the character style: what each hall's ask maps to (src/render/pix/newcrews.js) ============
// The Falconry (render/halls/falconry.js) asks the old figure (pix/fig-mistress.js) for:
//   idle (8 f)  at ease, the glove at her chest            -> idle (8 f)
//   cast (14 f, hit 8/13: the bird away on frame 8)       -> cast (14 f, the same keys: away on frame 8)
//   call (8 f)  the Skyknight's falconer whistling, glove up -> call (8 f)
//   variant "mews" | "court" | "royal" (the form's livery; "" = mews) -> the look of the same name
// The hall sets the perched bird on the `glove` mark of the very frame (the new figure's MARKS carry it under that name).
// mistressCastGlove(): the glove at the cast's hit frame, board units from the feet facing +x, for muzzles.js
// gloveBirdAt (where bird 0's stoop leaves her hand while "New heroes" is on).
import { sheetFig, scaleF } from "./kit.js";
import data from "../newheroes/mistress.js";

const FIG = sheetFig("crew-mistress2", data, { loop: ["idle", "call"] });
const LOOK = { mews: "mews", court: "court", royal: "royal" };
const HIT_F = 8;   // the cast's hit frame (the old clip's hit 8/13 on 14 frames; the new clip is drawn to the same keys)
export const mistressCastGlove = () => { const g = data.marks.cast[HIT_F].glove; return [g[0] / 2, g[1] / 2]; };
export default {
  fig: FIG,
  ask: (clip, f, variant, old) => {
    const c = FIG.CLIPS[clip];
    return c ? { clip, f: scaleF(f, old, clip, c.n), look: LOOK[variant] || "mews" } : null;
  },
};
