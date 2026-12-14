// ============ SIR ALDRIC: his abilities' poses on the new-style figure (2026-12-14) ============
// Only the body: the engine and rings.js already draw the slam's wave and the charge's dust. The old sculpted figure
// has no clips for these, so `pose` answers only when the figure worn has them (pixrigs.js hasClip).
//   Valiant Charge: while the engine carries him (u.dash) the charge clip's run (frames 1-8) loops; when he lands,
//                   its thrust and recover (9-15) play out.
//   Shield Slam:    u.slamAt (stamped by actions.js for the picture only): the slam clip from its wind-up.
import { hasClip } from "../pix/pixrigs.js";
const NF = 15, LAND_MS = 420, SLAM_MS = 800;
const seen = new WeakMap();   // u -> { landed: tms the dash ended }
export default {
  pose(b, u, time) {
    const tms = time * 1000;
    if (u.state === "dead") return null;
    if (hasClip("heroKnight", "charge")) {
      let s = seen.get(u);
      if (u.dash) {
        if (!s) seen.set(u, (s = {}));
        s.dashing = true; s.landed = null;
        return { sheet: "walk", frame: 0, clip: "charge", p: (1 + (Math.floor(tms / 75) % 8)) / NF };
      }
      if (s && s.dashing) { s.dashing = false; s.landed = tms; }
      if (s && s.landed != null) {
        const q = (tms - s.landed) / LAND_MS;
        if (q >= 0 && q < 1 && u.state !== "moving") return { sheet: "fight", frame: 2, clip: "charge", p: (9 + Math.min(6, Math.floor(q * 7))) / NF };
        if (q >= 1 || q < 0) s.landed = null;
      }
    }
    if (u.slamAt != null && tms >= u.slamAt && tms - u.slamAt < SLAM_MS && u.state !== "moving" && hasClip("heroKnight", "slam")) return { sheet: "fight", frame: 2, clip: "slam", p: 0.23 + 0.77 * ((tms - u.slamAt) / SLAM_MS) };
    return null;
  },
};
