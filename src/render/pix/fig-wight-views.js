// ============ FIGURES: the BARROW WIGHT, FRONT and BACK ============
// The wraith's drawer (fig-wraith-views.js) run a third bigger through its scaling surface: barrow-dark cloth,
// bronze weed, blue eyes, the tarnished circlet on the hood. WIGHT's own box and slower, heavier clips (the side's).
import { HUMAN } from "./rig.js";
import { WIGHT } from "./fig-wraith.js";
import { makeDraw, makeFx, WIGHT_BOX } from "./fig-wraith-views.js";

const walk = { ...WIGHT.CLIPS.walk }, idle = { ...WIGHT.CLIPS.idle };
export const FRONT = { NAME: "wight-front", BOX: WIGHT_BOX, BONES: HUMAN, draw: makeDraw(1, true), fx: makeFx(true), CLIPS: { walk, idle } };
export const BACK = { NAME: "wight-back", BOX: WIGHT_BOX, BONES: HUMAN, draw: makeDraw(-1, true), fx: makeFx(true), CLIPS: { walk, idle } };
