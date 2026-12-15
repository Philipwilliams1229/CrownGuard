// ============ the bomber in the character style: what each hall's ask maps to (src/render/pix/newcrews.js) ============
// The Powder Works' bombardier (halls/gunpowder.js, every form; the Flak Crew's man on the ground behind the sky mortar
// asks the same throw: he heaves the shell up into its mouth) and his twin, the Gold Works' alchemist (halls/goldworks.js,
// the Transmuter line, variant "alch"). The halls ask the OLD figure (pix/fig-bomber.js) for:
//   idle  (8 old frames)  -> idle / idleAlch (4 frames, scaled)
//   throw (14 old frames, hit 7) -> throw / throwAlch (14 frames, the release on frame 7: the same index)
//   variant "" -> look base; "alch" -> the Alch clips, look alch
// Marks (concept/hero-rig-bomber.js MARKS, the old figure's names and meanings): charge (the throwing hand; at the
// release its fingertips), bomb (the charge's / flask's centre while held: the alchemist's glow), fuse (the lit fuse's
// tip: the bombardier's sputter; never on the flask).
import { sheetFig, scaleF } from "./kit.js";
import data from "../newheroes/bomber.js";

const FIG = sheetFig("crew-bomber2", data, { loop: ["idle", "idleAlch"] });
// the frame the charge leaves his fingers (the old figure's HIT_F, and the new throw's: hit 7/13)
export const BOMBER_HIT = 7;
// where the charge / flask leaves his hand at the release, art px from the feet facing right (muzzles.js shellFrom /
// flaskFrom read it while the sheets are on)
export const bomberRelease = (alch) => data.marks[alch ? "throwAlch" : "throw"][BOMBER_HIT].charge;

export default {
  fig: FIG,
  ask: (clip, f, variant, old) => {
    const alch = (variant || "").split("@")[0] === "alch", A = alch ? "Alch" : "";
    const name = (clip === "throw" ? "throw" : "idle") + A, c = FIG.CLIPS[name];
    return c ? { clip: name, f: scaleF(f, old, clip === "throw" ? "throw" : "idle", c.n), look: alch ? "alch" : "base" } : null;
  },
};
