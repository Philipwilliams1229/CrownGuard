// ============ the smith in the character style: what each hall's ask maps to (src/render/pix/newcrews.js) ============
// The Trapsmith's smith (halls/trapsmith.js; crews.js's header names him as its example too): idle (8 frames) and hammer
// (12 frames, one blow, hit 0.5 = frame 6, the face flat on the iron), the counts and timing the old figure's
// (pix/fig-smith.js), so the hall's frames pass straight through. The hall passes no variant: one look, base. The sparks
// start at the `strike` mark of the hit frame (the middle of the hammer's face).
import { sheetFig, scaleF } from "./kit.js";
import data from "../newheroes/smith.js";

const FIG = sheetFig("crew-smith2", data, { loop: ["idle", "hammer"] });
export default {
  fig: FIG,
  ask: (clip, f, variant, old) => {
    const c = FIG.CLIPS[clip];
    return c ? { clip, f: scaleF(f, old, clip, c.n), look: "base" } : null;
  },
};
