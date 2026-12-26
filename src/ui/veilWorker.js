// The undiscovered land's sums (veilCore.js) on a thread of their own. In: { t: "init" | "warm" | "drop" | "tile" | "soak", ... };
// out: { n, out } for every message with a number `n`. A won patch's painting is worked in slices, so a tile never waits long for it.
import * as core from "./veilCore.js";

const buffers = (o) => (o ? (ArrayBuffer.isView(o) ? [o.buffer] : Object.values(o).filter(ArrayBuffer.isView).map((v) => v.buffer)) : []);
const answer = (n, out) => self.postMessage({ n, out }, buffers(out));
let making = 0;   // the painting in hand (its number); a "drop" or a newer one ends it
self.onmessage = ({ data: m }) => {
  if (m.t === "init") core.init(m.lands, m.stops);
  else if (m.t === "warm") core.warm();
  else if (m.t === "drop") { making = 0; core.drop(); }
  else if (m.t === "tile") answer(m.n, core.tile(m.spec, m.px, m.c, m.r));
  else if (m.t === "soak") {
    const it = core.soak(m.spec0, m.spec1, m.i, m.px); making = m.n;
    const slice = () => { if (making !== m.n) return; const s = it.next(); if (s.done) answer(m.n, s.value); else setTimeout(slice, 0); };
    slice();
  }
};
