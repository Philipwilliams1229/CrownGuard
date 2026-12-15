// ============ the stander in the character style: what each hall's ask maps to (src/render/pix/newcrews.js) ============
// One man, two trades, the clip names the old figure's (pix/fig-stander.js), the look the hall's variant string:
//   the Gold Works clerk (halls/goldworks.js, variant "clerk"): idle (old 8 frames -> the new 4), flip, write, pay (same
//     counts, pay's hit 0.42 = the catch); the hall flies its coins from the `coin` mark (flip, pay).
//   the River Watch watchman (halls/riverwatch.js, variant "watch" | "watch|a" | "watch|b"): watch (old 8 -> the new 4),
//     glance, glass (same counts); the hall's lens glint rides the `lens` mark while the glass is up. At rest the shut glass
//     is tucked under his arm (the `lens` mark follows it there, but the hall reads it only with the glass at his eye).
import { sheetFig, scaleF } from "./kit.js";
import data from "../newheroes/stander.js";

const FIG = sheetFig("crew-stander2", data, { loop: ["idle", "watch"] });
const WATCH = new Set(["watch", "glance", "glass"]);
export default {
  fig: FIG,
  ask: (clip, f, variant, old) => {
    const c = FIG.CLIPS[clip];
    if (!c) return null;
    const look = data.looks[variant] ? variant : WATCH.has(clip) ? "watch" : "clerk";
    return { clip, f: scaleF(f, old, clip, c.n), look };
  },
};
