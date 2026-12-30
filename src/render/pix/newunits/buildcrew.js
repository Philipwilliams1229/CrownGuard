// ============ THE BUILDING CREW AND THE CASTLE'S MASON, as PixelLab drew them ============
// (art/helpers/; scripts/build-helpers.sh writes the hp_ files.) render/builders.js asks for a man by the OLD poses' names and
// frame numbers (pix/fig-builder.js has them); this file says which drawing answers. On with "New towers", as the castle's other
// people; the sculpted crew stays as the fallback. The mason's `work` clip is his job on the castle's wall (render/castle.js).
import mason from "./hp_mason.js";
import hod from "./hp_hod.js";
import setter from "./hp_setter.js";
import { sheetFig } from "../sheetfig.js";
import { packHere, packLost } from "../sheetpacks.js";
import { newUnits } from "../newhalls/on.js";
const man = (name, data, loop) => sheetFig("crew-" + name, data, { loop });
export const CREW = { mason: man("mason", mason, ["run", "work"]), hod: man("hod", hod, ["run", "runload"]), setter: man("setter", setter, ["run", "runload"]) };
export const newCrew = () => newUnits() && !packLost(CREW.mason.pack);
// (his frames may still be on their way, behind the title: nothing may be kept of him before they are here)
export const crewHere = () => packHere(CREW.mason.pack);
// pose -> [clip, the drawing for each old frame]. A frame in FEET is drawn in the air: its lowest boot is set on the ground
// line, since builders.js moves him through the jump itself.
const POSES = {
  mason: { stand: ["hammer", [0]], hammer: ["hammer", [5, 2, 6]], jump: ["jump", [3, 5, 7]], land: ["jump", [8, 10]], cheer: ["jump", [4, 6]] },
  hod: { stand: ["hand", [0]], hand: ["hand", [3, 7, 11, 12]] },
  setter: { stand: ["pick", [0]], pick: ["pick", [4, 6, 9, 11]] },
};
const FEET = { "mason|jump|4": 7, "mason|jump|5": 10, "mason|jump|6": 12, "mason|jump|7": 12 };
const runClip = (look, load) => (look === "mason" || !load ? "run" : "runload");
export const runFrames = (look, load) => CREW[look].CLIPS[runClip(look, load)].n;
export const CLIMB_FRAMES = CREW.mason.CLIPS.climb.n;
// -> { cv, ox, oy }: the drawing and where the feet stand in it, art px
export const crewFrame = (look, pose, frame, load) => {
  let clip, f;
  if (pose === "run") { clip = runClip(look, load); f = frame % CREW[look].CLIPS[clip].n; }
  else if (pose === "climb") { clip = "climb"; f = frame % CLIMB_FRAMES; }
  else { const p = POSES[look][pose]; clip = p[0]; f = p[1][frame % p[1].length]; }
  const r = CREW[look].rec(clip, f);
  return { cv: r.cv, ox: r.ox, oy: r.oy - (FEET[`${look}|${clip}|${f}`] || 0) };
};
// the stone each of the two throws, and where it leaves his hands (board units from his feet, the way he faces)
export const crewStone = (look) => CREW[look].rec("stone", 0).cv;
export const THROW = { hod: [0.5, -32], setter: [12.5, -24.7] };
// how high over his feet the mason's mallet lands, board units
export const MALLET_Y = 7;
