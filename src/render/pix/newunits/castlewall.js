// ============ THE CASTLE'S OWN PEOPLE UP ON THE WALL (sentry, archers, crossbowmen, Court Wizards) ============
// PixelLab's drawings (art/castle-people/) as crew figures (crews.js drawCrewPix): render/castle.js and the title screen's
// garrison (ui/titleCrowd.js) draw them while "New towers" is on; the sculpted folk stay as the fallback. They are ready-made
// frames: no variants, no turning by degrees. The shooters have three aims, clips "attack" / "attack_up" / "attack_down",
// all in the same beats, so a man who turns his aim mid-draw stays in step.
import guard from "./cp_guard.js";
import wallbow from "./cp_wallbow.js";
import wallcross from "./cp_wallcross.js";
import court from "./cp_court.js";
import archmage from "./cp_archmage.js";
import { sheetFig } from "../sheetfig.js";
import { packLost } from "../sheetpacks.js";
import { newUnits } from "../newhalls/on.js";
import { STAFF, aimPose } from "./castlemarks.js";
const man = (name, data, hit) => { const f = sheetFig("wall-" + name, data, {}); for (const k of Object.keys(f.CLIPS)) if (k.startsWith("attack")) f.CLIPS[k].hit = hit / (f.CLIPS[k].n - 1); return f; };
export const WALLMEN = { guard: man("guard", guard, 7), bow: man("bow", wallbow, 10), cross: man("cross", wallcross, 7), court: man("court", court, STAFF.court.hit), archmage: man("archmage", archmage, STAFF.archmage.hit) };
// are they drawn just now? (not while their picture file has failed to come: sheetpacks.js)
export const newWallmen = () => newUnits() && !packLost(WALLMEN.bow.pack);
export const shotClip = (deg) => { const p = aimPose(deg || 0); return p === "level" ? "attack" : "attack_" + p; };
// the head of a mage's staff in the frame drawn, board units from his feet, facing `dir`
export const staffTip = (who, clip, f, dir) => { const m = (STAFF[who][clip] || STAFF[who].idle)[f] || STAFF[who].idle[0]; return [(dir < 0 ? -1 : 1) * m[0] / 2, m[1] / 2]; };
