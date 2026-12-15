// ============ THE NEW-STYLE TOWER CREWS (art/briefs/crews-handoff.md, 2026-12-14) ============
// Each crew figure redrawn in the character style (art/CHARACTER-DESIGN.md) is a SHEET figure (sheetfig.js: finished
// frames carried from its approved concept rig, concept/hero-rig-<name>.js, by scripts/build-hero-sheets.mjs into
// ./newheroes/<name>.js). crews.js asks here first while "New heroes" is on (pixrigs.js newHeroesOn); with it off, or
// for a crew not yet redrawn, the old sculpted figure draws exactly as before.
//
// A crew entry maps what a hall asks for (its OLD clip name, a frame of the OLD clip, its variant string) onto the new
// figure: which clip, which frame and which palette look. The hall code is not touched: the frame counts the halls
// read stay the old figure's, and a new clip with fewer frames is scaled onto them.
//   SHEET_CREWS[<crew name>] = { fig, ask(clip, f, variant, oldFig) -> { clip, f, look } }
//   sheetCrewRec(name, clip, f, variant, oldFig) -> the frame's record (bake.js shape, marks included) or null
//   Each crew but the bowman keeps its entry in ./newcrews/<name>.js (default export, null = not wired), one file a crew
//   so several sessions can wire crews side by side; the shared helpers are ./newcrews/kit.js.
import { sheetFig, scaleF } from "./newcrews/kit.js";
import bowman from "./newheroes/bowman.js";
import mage from "./newcrews/mage.js";
import priest from "./newcrews/priest.js";
import smith from "./newcrews/smith.js";
import bomber from "./newcrews/bomber.js";
import musketeer from "./newcrews/musketeer.js";
import mistress from "./newcrews/mistress.js";
import stander from "./newcrews/stander.js";
import drummer from "./newcrews/drummer.js";
import herald from "./newcrews/herald.js";
import builder from "./newcrews/builder.js";
import engineer from "./newcrews/engineer.js";
// "<livery>[|long][@<deg>]" -> { look, long, deg }
const bowVariant = (v) => {
  const [head, a] = (v || "").split("@"), [look, bow] = head.split("|");
  return { look: look || "base", long: bow === "long", deg: a == null ? 0 : Math.max(-70, Math.min(70, Math.round(Number(a) / 10) * 10)) || 0 };
};

const BOWMAN = sheetFig("crew-bowman2", bowman, { loop: ["idle", "idleLong"] });
export const SHEET_CREWS = {
  // The Archer hall's bowman (all forms) and the castle wall's: idle / stow / shoot / shootLong as the old figure, the
  // shot at every 10-degree aim (the engine's smooth tracking is kept), the form's colours a palette look.
  bowman: {
    fig: BOWMAN,
    ask: (clip, f, variant, old) => {
      const V = bowVariant(variant), L = V.long ? "Long" : "";
      const name = clip === "shoot" || clip === "shootLong" ? `shoot${clip === "shootLong" || V.long ? "Long" : ""}@${V.deg}` : clip === "stow" ? "stow" + L : "idle" + L;
      const c = BOWMAN.CLIPS[name];
      return c ? { clip: name, f: scaleF(f, old, clip, c.n), look: V.look } : null;
    },
  },
};
for (const [k, v] of Object.entries({ mage, priest, smith, bomber, musketeer, mistress, stander, drummer, herald, builder, engineer })) if (v) SHEET_CREWS[k] = v;
export const sheetCrewRec = (name, clip, f, variant, old) => {
  const S = SHEET_CREWS[name];
  const q = S && S.ask(clip, f, variant, old);
  return q ? S.fig.rec(q.clip, q.f, q.look) : null;
};
// the bowman's bow hand (where his arrow leaves) at the loose, art px from the feet facing right, at a quantized aim
export const bowmanHand = (deg, long) => {
  const m = bowman.marks && bowman.marks[`shoot${long ? "Long" : ""}@${deg || 0}`];
  return m ? m[Math.round(0.4 * (m.length - 1))].hand : null;
};
