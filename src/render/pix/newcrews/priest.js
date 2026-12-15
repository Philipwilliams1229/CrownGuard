// ============ the priest in the character style: what each hall's ask maps to (src/render/pix/newcrews.js) ============
// The Warden Mage's priest (halls/warden.js, every level, path and final), from concept/hero-rig-priest.js (data
// ../newheroes/priest.js). The hall asks the OLD figure's (pix/fig-priest.js) clips with the variant = the form's livery
// (base | a | aa | ab | b | ba | bb), which is the palette look here. Clips keep the old names: idle (the old 8 frames
// scale onto the new 4), bless (10: 0-6 the rise, which the hall also runs backward, 7-9 the crest) and held (8), frame
// for frame. Marks palm / charm / head carry the old names and meanings (the hall pools the aura's light at the palm and
// the charm and hangs the halo over the head).
// The old frame record also carried `light.k` (the pose's glow, 0 folded .. 1 raised), which the hall reads for how
// strongly it lights palm and charm; a sheet frame has no light, so the concept carries it in each frame's marks as
// `glow: [k]` and the record is handed it here.
import { sheetFig, scaleF } from "./kit.js";
import data from "../newheroes/priest.js";

const sheet = sheetFig("crew-priest2", data, { loop: ["idle", "held"] });
const fig = {
  ...sheet,
  rec: (clip, f, look) => {
    const r = sheet.rec(clip, f, look);
    if (!r.light) { const g = r.marks && r.marks.glow; r.light = { k: g ? g[0] : 0 }; }
    return r;
  },
};

export default {
  fig,
  ask: (clip, f, variant, old) => {
    const c = fig.CLIPS[clip];
    return c ? { clip, f: scaleF(f, old, clip, c.n), look: data.looks[variant] ? variant : "base" } : null;
  },
};
