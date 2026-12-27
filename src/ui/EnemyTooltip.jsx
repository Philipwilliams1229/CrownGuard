// ============ EnemyTooltip ============
// A small info popup shown when hovering/tapping an enemy in the next-wave
// preview. Lists the enemy's core stats and a short strengths/weaknesses note.
// The preview names a wave, so Health and Bounty are THAT wave's: `mult` is its
// toughness (waves.js waveHpMult) and `pay` the share of the purse each head of a
// swollen crowd carries (the 4th of a wave group). The Field Guide keeps the base numbers.
// Positioned by its parent (which should be position: relative): above it, or, where that would run off the top of
// the screen (a phone on its side cut the name and Health off most foes), beside the panel its parent stands in.

import { useLayoutEffect, useRef, useState } from "react";
import { ENEMIES } from "../data/enemies.js";
import { SANDBOX } from "../data/sandbox.js";
import { bountyFor } from "../engine/update.js";
import EnemyIcon from "./EnemyIcon.jsx";
import { Pips, shieldWords, shotWords } from "./foeWords.jsx";
import { FONT, DISPLAY } from "./theme.js";

const box = {
  position: "absolute",
  bottom: "calc(100% + 8px)",
  left: 0,
  width: 210,
  zIndex: 60,
  background: "#2e2633",
  border: "2px solid #241a26",
  boxShadow: "inset 2px 2px 0 #4a3e50, inset -2px -2px 0 #1b141e, 0 3px 0 rgba(20,12,22,0.45)",
  padding: 10,
  pointerEvents: "none",
  textAlign: "left",
  fontSize: 11,
  lineHeight: 1.5,
  color: "#f2e6c4",
  fontFamily: FONT,
};

const Row = ({ label, children }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
    <span style={{ color: "#b9ab93" }}>{label}</span>
    <span style={{ fontWeight: "bold" }}>{children}</span>
  </div>
);

export default function EnemyTooltip({ type, mult = 1, pay = 1 }) {
  const e = ENEMIES[type];
  const ref = useRef(null), [aside, setAside] = useState(null);
  useLayoutEffect(() => {   // (before the browser paints, so it never shows in the wrong place)
    const el = ref.current, r = el?.getBoundingClientRect();
    if (!r || r.top >= 4) return;
    const chip = el.parentElement.getBoundingClientRect(), panel = (el.closest(".cg-frame") || el.parentElement).getBoundingClientRect();
    const k = r.width / el.offsetWidth || 1;   // the HUD is drawn scaled: screen pixels back to its own
    const x = Math.min(panel.right + 6, window.innerWidth - r.width - 4), y = Math.max(4, panel.bottom - r.height);
    setAside({ left: (x - chip.left) / k, top: (y - chip.top) / k, bottom: "auto" });
  }, []);
  if (!e) return null;
  const worth = bountyFor(type, mult), bounty = pay !== 1 ? Math.max(1, Math.round(worth * pay)) : worth;   // (as spawnFoes pays it)

  return (
    <div ref={ref} style={aside ? { ...box, ...aside } : box}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <span style={{ width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: e.boss ? "#4a1e22" : "#231b27", border: "2px solid #241a26", boxShadow: "inset 2px 2px 0 #1b141e", boxSizing: "border-box" }}>
          <EnemyIcon type={type} box={28} />
        </span>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 13, lineHeight: 1.1, color: e.boss ? "#ff8a78" : "#f0d27a", textShadow: "1px 1px 0 #241a26", letterSpacing: 0.5 }}>
          {e.name}{e.boss ? " · BOSS" : ""}
        </div>
      </div>

      <Row label="Health">{Math.round(e.hp * mult)}</Row>
      <Row label="Speed">{+(e.speed * (SANDBOX ? SANDBOX.speedMul : 1)).toFixed(1)}</Row>
      <Row label="Armor">{e.armor > 0 ? `${Math.round(e.armor * 100)}% physical` : "none"}</Row>
      {e.mres > 0 ? <Row label="Magic resist">{Math.round(e.mres * 100)}%</Row> : e.mres < 0 ? <Row label="Weak to magic">+{Math.round(-e.mres * 100)}%</Row> : null}
      {e.fireBane > 1 ? <Row label="Weak to fire">+{Math.round((e.fireBane - 1) * 100)}%</Row> : null}
      {e.trapBane ? <Row label="Weak to traps">through armor, +{Math.round((e.trapBane - 1) * 100)}%</Row> : null}
      {e.guard ? <>
        <Row label="Shield"><Pips n={e.guard} /></Row>
        <div style={{ color: "#8ebcec", textAlign: "right" }}>{shieldWords(e)}</div>
      </> : null}
      {e.flying ? <Row label="Flying">{e.haunts ? "knights can hold it" : "can't be blocked"}</Row> : null}
      {e.regen ? <Row label="Regen">{e.regen}/s</Row> : null}
      {e.crush ? <Row label="Vs. knights">{e.crushDmg ? `tramples for ${e.crushDmg}` : "crushed"}</Row> : e.atk > 0 ? <Row label="Vs. knights">{e.atk} dmg</Row> : null}
      {e.rangedAtk ? <Row label="Shoots">{shotWords(e)}</Row> : null}
      <Row label="Castle dmg">{e.castleDmg}</Row>
      <Row label="Bounty">{bounty}g</Row>

      {e.note && (
        <div style={{ marginTop: 8, paddingTop: 8, borderTop: "2px solid #241a26", color: "#d8ccb0", fontStyle: "italic" }}>
          {e.note}
        </div>
      )}
    </div>
  );
}
