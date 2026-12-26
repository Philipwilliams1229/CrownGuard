// ============ SIR ALDRIC'S ENGINE HOOKS ============
// (see ./index.js for what each hook is and when it runs. His abilities still live in actions.js / update.js.)
// He leads from the front (owner, 2026-12-26: "have aldric give nearby soldiers damage boost"): while he stands, every
// soldier within `leadRange` of him strikes `lead` harder (atkBuff: the larger of it and any hall's, never the sum).
// Soldiers of every kind, his squires too; never a hero.
import { isBuilt } from "../build.js";

export default {
  buffs(g) {
    for (const b of g.bands || []) {
      const u = b.units[0];
      if (b.kind !== "hero" || b.hero !== "aldric" || b.leaving || u.state === "dead" || !b.st.lead) continue;
      for (const h of [...g.towers.filter((t) => t.units && isBuilt(t, g)), ...g.bands]) {
        if (h.kind === "hero") continue;
        for (const s of h.units) if (s.state !== "dead" && Math.hypot(s.x - u.x, s.y - u.y) <= b.st.leadRange) s.atkBuff = Math.max(s.atkBuff || 0, b.st.lead);
      }
    }
  },
};
