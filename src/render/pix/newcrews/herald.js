// ============ the herald in the character style: what each hall's ask maps to (src/render/pix/newcrews.js) ============
// The King's Band (render/halls/band.js) asks the old figure (pix/fig-herald.js) for `play` (8 f, beats on 0 and 4) or
// `idle` (6 f), all on one clock, with the variant "<role>[:b][:gold]" from pix/hall-band.js layout():
//   role fife    -> play / idle                (levels 1-3)
//   role trumpet -> playTrumpet / idleTrumpet  (the Heralds "trumpet:b", Royal Fanfare "trumpet:b:gold")
//   role horn    -> playHorn / idleHorn        (the War Horn "horn:b:gold"; the horn rests on the stand the hall draws)
//   flags -> look: b + gold = bgold, b = b, gold = gold, none = base
// The hall's War Horn rings leave the `bell` mark of the very frame (the new MARKS carry `bell` and `mouth`).
// The new clips have the old frame counts (8 / 6), so a frame is the same frame.
import { sheetFig, scaleF } from "./kit.js";
import data from "../newheroes/herald.js";

const FIG = sheetFig("crew-herald2", data, { loop: ["play", "idle", "playTrumpet", "idleTrumpet", "playHorn", "idleHorn"] });
const GEAR = { fife: "", trumpet: "Trumpet", horn: "Horn" };
export default {
  fig: FIG,
  ask: (clip, f, variant, old) => {
    const [role = "fife", ...fl] = (variant || "fife").split(":");
    const name = (clip === "idle" ? "idle" : "play") + (GEAR[role] ?? "");
    const c = FIG.CLIPS[name];
    const b = fl.includes("b"), gold = fl.includes("gold");
    const look = b && gold ? "bgold" : b ? "b" : gold ? "gold" : "base";
    return c ? { clip: name, f: scaleF(f, old, clip === "idle" ? "idle" : "play", c.n), look } : null;
  },
};
