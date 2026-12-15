// ============ the drummer in the character style: what each hall's ask maps to (src/render/pix/newcrews.js) ============
// The King's Band (render/halls/band.js) asks the old figure (pix/fig-drummer.js) for `play` (12 f, a bar: struck on 0
// and 6) or `idle` (4 f), all on one clock, with the variant "<role>[:b][:gold]" from pix/hall-band.js layout():
//   role drum   -> play / idle              (a side drum, a shako)
//   role bass   -> playBass / idleBass      (a bass drum, a busby)
//   role kettle -> playKettle / idleKettle  (only the player; the hall draws the kettledrums at his feet + [10,-23], [17,-23])
//   role major  -> playMajor / idleMajor    (the drum major's mace, a bearskin)
//   flags: gold -> look gold (the drum finals' richer dress), b -> look b (crimson; no drum form uses it), none -> base
// The new clips have the old frame counts (12 / 4), so a frame is the same frame.
import { sheetFig, scaleF } from "./kit.js";
import data from "../newheroes/drummer.js";

const FIG = sheetFig("crew-drummer2", data, { loop: ["play", "idle", "playBass", "idleBass", "playKettle", "idleKettle", "playMajor", "idleMajor"] });
const GEAR = { drum: "", bass: "Bass", kettle: "Kettle", major: "Major" };
export default {
  fig: FIG,
  ask: (clip, f, variant, old) => {
    const [role = "drum", ...fl] = (variant || "drum").split(":");
    const name = (clip === "idle" ? "idle" : "play") + (GEAR[role] ?? "");
    const c = FIG.CLIPS[name];
    const look = fl.includes("gold") ? "gold" : fl.includes("b") ? "b" : "base";
    return c ? { clip: name, f: scaleF(f, old, clip === "idle" ? "idle" : "play", c.n), look } : null;
  },
};
