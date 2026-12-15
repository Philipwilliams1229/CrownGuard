// ============ the engineer in the character style: what each hall's ask maps to (src/render/pix/newcrews.js) ============
// The siege engineer (concept/hero-rig-engineer.js, signed off 2026-12-15) on every machine that asks for the old
// fig-engineer.js man (crews.js `crew("engineer", ...)`):
//   halls/catapult.js  (Catapult + Trebuchet lines)  winch / winchIdle / winchLoose / winchRap / winchLoad, look "engineer";
//                      (Log Roller line) lever / leverUp / heave / reset, look "engineer"
//   halls/spiker.js    (Bladewheel)  bar / barIdle at level one, wheel / wheelIdle after; look "engineer", or "stoker"
//                      on the Brazier Wheel line (the hall's `fire`)
//   halls/archer.js    (the Ballista path's siege bow)  bow / bowIdle, variant "engineer" or "engineer@<deg>" (the
//                      machine's quantized aim, t.bowAim[0]) -> the drawn clip at that aim, bow@<deg> / bowIdle@<deg>
// Every clip keeps the old figure's name, frame count, ms and hit, and every frame's `grip` mark is the machine's handle
// as before (the halls draw the crank arm, bar and lever to it; in winchLoad it is the middle of his DRAWN hands, so the
// stone he carries and throws leaves what is drawn). `fist` (the rap's spark) and `far` are his drawn fists.
// The siege bow's bolt leaves the machine (muzzles.js planShot "siege", SIEGE_AIM: unchanged), not the man.
import { sheetFig, scaleF, aimOf } from "./kit.js";
import data from "../newheroes/engineer.js";

const LOOPS = ["winch", "winchIdle", "lever", "leverUp", "wheel", "wheelIdle", "bar", "barIdle"];
for (const k of Object.keys(data.clips)) if (/^bow(Idle)?@/.test(k)) LOOPS.push(k);
const ENGINEER = sheetFig("crew-engineer2", data, { loop: LOOPS });

export default {
  fig: ENGINEER,
  ask: (clip, f, variant, old) => {
    const [head, deg] = aimOf(variant);
    const look = head === "stoker" ? "stoker" : "engineer";
    // the old figure's plain idle is standing by at the winch; the siege bow's clips are drawn per 10-degree aim
    const name = clip === "idle" ? "winchIdle" : clip === "bow" || clip === "bowIdle" ? `${clip}@${deg}` : clip;
    const c = ENGINEER.CLIPS[name];
    return c ? { clip: name, f: scaleF(f, old, clip, c.n), look } : null;
  },
};
