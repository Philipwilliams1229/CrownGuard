// ============ THE MUSTER: a battle waits for its pictures ============
// The armies', the crown's and the towers' pictures come in behind the title (boot.jsx; render/pix/sheetpacks.js,
// newhalls/). A battle opens only when the ones it wears are in, so nobody ever sees a wrong or a missing figure. They are
// nearly always in long before a level is tapped, and then this does nothing at all.
//   mustered(army, go, realm)   true: ride out now. False: not yet, and `go` is called (it asks again) once they are
//   <Muster />           the cover, over whatever screen the player was on (boot.jsx mounts it). It takes the taps at once
//                        and shows after SHOW ms, in the campaign map's own words and colours, so a short wait has no flash
// A picture that would not come, six times asked: its figures or towers wear their old look for that battle, as they
// always could. But a foe who has no old look must never walk unseen: then the cover stays, with a way to ask again.
// (On a line gone dead six askings are three minutes, so a wait of more than LONG offers the way back.)
import { useState, useEffect } from "react";
import { packsFor, packHere, loadPack, packLost, goWithout, packGone } from "../render/pix/sheetpacks.js";
import { MUST_PACKS } from "../render/pix/pixrigs.js";
import { loadHalls, hallsHere, HALL_KINDS } from "../render/pix/newhalls/index.js";
import { askCity, cityHere, waiveCity } from "../render/city/index.js";   // (and the walled town at the road's end, on a board that has one)
import { loadProgress, towerUnlocked } from "../data/campaign.js";
import { useViewport } from "./fit.jsx";
import "./hud/hud.css";

const SHOW = 300, LONG = 8000;
let held = null;      // { need, halls, go, stuck }: the battle at the door
let show = () => {};
const waived = new Set();   // the towers whose sheets were asked for and would not come: their old look will do
const ready = (need, halls, realm) => cityHere(realm) && need.every((p) => packHere(p) || packLost(p)) && hallsHere(halls.filter((k) => !waived.has(k)));
// the towers a battle can raise: the ones learned so far (a new game's first battle waits for three sheets of the fourteen)
export const hallsFor = (army) => { const p = army !== "all" && loadProgress(); return HALL_KINDS.filter((k) => !p || towerUnlocked(k, p)); };

const ask = async (h) => {
  h.stuck = false; show(h);
  for (let i = 0; i < 2 && held === h; i++) {   // (the first asking may have been half way through its tries)
    await Promise.all([loadHalls(h.halls), askCity(h.realm), ...h.need.map(loadPack)]);
    if (cityHere(h.realm) && hallsHere(h.halls) && h.need.every(packHere)) break;
  }
  if (held !== h) return;
  const lost = h.need.filter((p) => !packHere(p));
  if (lost.some((p) => MUST_PACKS.has(p))) { h.stuck = true; show({ ...h }); return; }
  goWithout(lost);
  for (const k of h.halls) if (!hallsHere([k])) waived.add(k);
  waiveCity(h.realm);   // (the old castle stands there for now)
  held = null; show(null);
  h.go();
};
export const mustered = (army, go, realm) => {
  const need = packsFor(army), halls = hallsFor(army);
  if (ready(need, halls, realm)) { loadHalls(halls); need.forEach(loadPack); return true; }   // (whatever an earlier battle went without is asked for again behind this one)
  if (held && held.realm === realm) held.go = go; else ask((held = { need, halls, go, realm, stuck: false }));
  return false;
};
// (a push took this build's files away: only a new page can bring them)
const again = () => {
  if (!packGone()) return void ask(held);
  const u = new URL(location.href); u.searchParams.set("v", String(Date.now())); location.replace(u.toString());
};

export default function Muster() {
  const [h, set] = useState(held), [late, setLate] = useState(0);   // 1: past SHOW, 2: past LONG
  const { scale } = useViewport();
  useEffect(() => { show = set; set(held); return () => { show = () => {}; }; }, []);
  const on = !!h;
  useEffect(() => { if (!on) return; const t = [SHOW, LONG].map((ms, i) => setTimeout(() => setLate(i + 1), ms)); return () => { t.forEach(clearTimeout); setLate(0); }; }, [on]);
  if (!on) return null;
  const words = { fontSize: 11, letterSpacing: 2, color: "#9fb8cc" };
  return (
    <div className="cg-hud" data-muster style={{ position: "fixed", inset: 0, zIndex: 900, background: late ? "#14304c" : "transparent" }}>
      {late > 0 && (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${scale})` }}>
          <div role="status" style={words}>{h.stuck ? "THE ARMIES HAVE NOT COME IN" : "MUSTERING THE ARMIES…"}</div>
          {(h.stuck || late > 1) && (
            <div style={{ display: "flex", gap: 10 }}>
              {h.stuck && <button className="cg-btn cg-btn--gold" style={{ padding: "10px 18px" }} onClick={again}>Try again</button>}
              <button className="cg-btn" style={{ padding: "10px 18px" }} onClick={() => { held = null; set(null); }}>Back</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
