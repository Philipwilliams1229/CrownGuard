// ============ WREN: Heartseeker's pose on the new-style figure (2026-12-14) ============
// The engine looses the big arrow the moment the button is pressed (u.heartAt, stamped by actions.js for the picture
// only), so her clip is taken up at the loose: the string hand flung back, the follow-through, the bow lowered.
// (Her Arrow Volley is the "sky" sheet, enemies.js volleyFrame.) The old sculpted figure has no such clip.
import { hasClip } from "../pix/pixrigs.js";
const HEART_MS = 420;
export default {
  pose(b, u, time) {
    const tms = time * 1000;
    if (u.heartAt == null || tms < u.heartAt || tms - u.heartAt >= HEART_MS || u.state === "moving" || u.state === "dead" || !hasClip("heroHunter", "heart")) return null;
    return { sheet: "fight", frame: 1, clip: "heart", p: (11 + Math.min(4, Math.floor(((tms - u.heartAt) / HEART_MS) * 5))) / 15 };
  },
};
