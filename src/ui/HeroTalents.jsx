// ============ HERO TALENTS (the War Room's HEROES tab) ============
// The ONLY place a hero's valor is spent. Each hero keeps a LASTING level
// (1-30, art/briefs/hero-progression.md): he learns his share of every wave
// he helps clear, a hero left at the castle half the fielded heroes' mean,
// and every level gained pays valor (data/profile.js bankHeroXp), as does
// each level's first win. The sheet shows his level, how far to the next,
// his next milestone (second ability, followers) and his numbers now. Each hero has two
// abilities (fired in battle from the hero's menu) with an upgrade line each,
// and five stat talents — five ranks apiece at TALENT_COSTS (data/bands.js).
// A reset is free and hands every star back (the War Room's header Refund).
//
// Also home to the War Council's two-tap confirm (`useArm` + `ArmBand`):
// the first tap arms a button — it turns gold and says what the next tap
// will spend — and the second tap on the same button does it. A tap anywhere
// else, or three seconds, disarms it. Works by touch; nothing needs hover.
//
// Layouts (chosen by the War Room, which passes `layout`):
//  - "wide": iPads and desktops. The heroes are a row across the top, the
//    chosen hero's sheet below it, sizes times `z`.
//  - "rail": a phone on its side. The heroes are a rail down the left;
//    the chosen hero's talents read three across.
//  - "stack": a phone held upright. The heroes are a toggle across the
//    top; the talents read two across.
// Every layout shows ONE hero at a time: tap a hero, then read their sheet
// (the way the towers' tab works).

import { useState, useEffect } from "react";
import {
  HEROES, HERO_TALENTS, TALENT_RANKS, talentCost, heroStats, heroAbilities, heroLevelOf, HERO_RETINUE,
} from "../data/bands.js";
import { heroRecord, buyHeroTalent } from "../data/profile.js";

// his next milestone past `level`: the second ability or a follower (data/heroes/kit.js)
const nextMilestone = (hkey, level) => {
  const out = [];
  const a2 = heroAbilities(hkey)[1];
  if (a2 && a2.unlock > level) out.push({ at: a2.unlock, what: `${a2.name} wakes` });
  const r = HERO_RETINUE[hkey];
  for (const at of r?.at || []) if (at > level) out.push({ at, what: `${/^[aeiou]/i.test(r.name || "") ? "an" : "a"} ${(r.name || "follower").toLowerCase()} joins` });
  out.sort((a, b) => a.at - b.at);
  return out[0] || null;
};
import EnemyIcon from "./EnemyIcon.jsx";
import { ValorIcon } from "./hud/icons.jsx";
import { btn, panel, DISPLAY, FONT, GOLD, INK, NUM as NUM_FACE } from "./theme.js";

const HERO_KEYS = Object.keys(HEROES);
const ON = { background: "#5a4f2c", boxShadow: "inset 0 0 0 2px #7a6a3c" };
// numbers in the digit face (fonts.js "num", with its size correction)
export const NUM = NUM_FACE;
const LABEL = { fontFamily: DISPLAY, letterSpacing: 0.5 };

// ---- the two-tap confirm ----
export function useArm(ms = 3000) {
  const [armed, setArmed] = useState(null);
  useEffect(() => {
    if (!armed) return undefined;
    const t = setTimeout(() => setArmed(null), ms);
    // a press anywhere but the armed button disarms it
    const off = (e) => { if (!e.target?.closest?.(`[data-arm="${armed}"]`)) setArmed(null); };
    document.addEventListener("pointerdown", off, true);
    return () => { clearTimeout(t); document.removeEventListener("pointerdown", off, true); };
  }, [armed, ms]);
  return {
    armed,
    is: (id) => armed === id,
    // first tap arms; a second tap on the same id acts
    tap: (id, act) => { if (armed === id) { setArmed(null); act(); } else setArmed(id); },
    clear: () => setArmed(null),
  };
}

// The gold armed look for a button, and the band laid over its foot that
// says what the second tap will do, with a bar draining over the 3 seconds.
export const ARMED = {
  background: "#6a5a26",
  boxShadow: `inset 0 0 0 2px ${GOLD.face}, inset 0 0 0 4px ${GOLD.dk}`,
  opacity: 1,
};
export function ArmBand({ children, z = 1 }) {
  return (
    <span style={{
      position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 1, pointerEvents: "none",
      background: GOLD.face, color: INK, borderTop: `2px solid ${INK}`,
      padding: `${4 * z}px 4px ${5 * z}px`, textAlign: "center",
      ...LABEL, fontWeight: "bold", fontSize: 10 * z, lineHeight: 1.2,
      display: "flex", alignItems: "center", justifyContent: "center", gap: 4, flexWrap: "wrap",
    }}>
      <style>{"@keyframes cgArmDrain{from{transform:scaleX(1)}to{transform:scaleX(0)}}"}</style>
      {children}
      <span style={{
        position: "absolute", left: 0, right: 0, bottom: 0, height: 2, background: GOLD.dk,
        transformOrigin: "0 50%", animation: "cgArmDrain 3s linear forwards",
      }} />
    </span>
  );
}

// ---- one hero's sheet ----
const RED = "#e07a72";

function StatChip({ label, value, up, z }) {
  return (
    <div style={{ background: "#262b35", border: `2px solid ${INK}`, padding: `${4 * z}px 5px`, minWidth: 0, textAlign: "center" }}>
      <div style={{ ...LABEL, fontSize: 8.5 * z, opacity: 0.6, whiteSpace: "nowrap" }}>{label}</div>
      <div style={{ ...NUM, fontSize: 10 * z, marginTop: 3 * z, color: up ? "#a8d88c" : "#e8e0c8", whiteSpace: "nowrap" }}>{value}</div>
    </div>
  );
}

function TalentNode({ t, rank, cost, buyable, armed, onTap, z, armId, meta, desc }) {
  const maxed = cost == null;
  return (
    <button data-arm={armId} disabled={!buyable} onClick={onTap}
      style={{
        ...btn, position: "relative", overflow: "hidden", textAlign: "left", padding: 7 * z,
        display: "flex", flexDirection: "column", gap: 4 * z, width: "100%", height: "100%",
        boxSizing: "border-box", justifyContent: "flex-start", minHeight: 44,
        cursor: buyable ? "pointer" : "default",
        ...(maxed
          ? { background: "#3c4a32", boxShadow: "inset -2px -2px 0 #26301f, inset 2px 2px 0 #5a6e4a" }
          : rank > 0 ? { boxShadow: "inset 0 0 0 2px #7a6a3c" }
          : !buyable ? { opacity: 0.7 } : {}),
        ...(armed ? ARMED : {}),
      }}>
      <b style={{ ...LABEL, fontSize: 11 * z, color: maxed ? "#c8e0a8" : "#e8e0c8", whiteSpace: "nowrap" }}>{t.name}</b>
      {/* five rank pips, then the next rank's price — red when the bank can't meet it */}
      <span style={{ display: "flex", gap: 3, alignItems: "center", width: "100%" }}>
        {Array.from({ length: TALENT_RANKS }, (_, i) => (
          <span key={i} style={{
            width: 14 * z, height: 7 * z, border: "2px solid #10131a", boxSizing: "border-box", flexShrink: 0,
            background: i < rank ? GOLD.face : i === rank && buyable ? "#4a5162" : "#272c36",
          }} />
        ))}
        <span style={{ marginLeft: "auto", paddingLeft: 4, whiteSpace: "nowrap", display: "flex", alignItems: "baseline", gap: 3 }}>
          {maxed ? (
            <span style={{ ...NUM, fontSize: 8.5 * z, color: "#a8d88c" }}>MAX</span>
          ) : (
            <>
              <span style={{ ...LABEL, fontSize: 8.5 * z, opacity: 0.6 }}>next</span>
              <span style={{ ...NUM, fontSize: 9 * z, color: buyable ? "#e8d47a" : RED }}>{cost}</span>
              <span style={{ alignSelf: "center", opacity: buyable ? 1 : 0.55 }}><ValorIcon size={Math.round(9 * z)} /></span>
            </>
          )}
        </span>
      </span>
      {meta && <span style={{ ...LABEL, fontSize: 8.5 * z, color: GOLD.lt, opacity: 0.85 }}>{meta}</span>}
      <span style={{ fontFamily: FONT, fontSize: 10 * z, opacity: 0.8, lineHeight: 1.4 }}>{desc || t.desc}</span>
      {armed && <ArmBand z={z}>TAP AGAIN · {cost} <ValorIcon size={Math.round(10 * z)} /></ArmBand>}
    </button>
  );
}

function HeroSheet({ hkey, profile, onBuy, arm, cols, z, portrait, note }) {
  const h = HEROES[hkey];
  const { points, talents, xp } = heroRecord(profile, hkey);
  const lv = heroLevelOf(xp || 0);
  const ms = nextMilestone(hkey, lv.level);
  const st = heroStats(hkey, lv.level, talents);
  const base = heroStats(hkey, lv.level, null);

  return (
    <div style={{ ...panel, boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: 8 * z }}>
      {/* who: portrait, name, best level; and the bank of points, big */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 * z }}>
        {portrait && (
          <div style={{ width: 52 * z, height: 52 * z, display: "flex", alignItems: "center", justifyContent: "center", background: "#262b35", border: `2px solid ${INK}`, flexShrink: 0 }}>
            <EnemyIcon type={h.rig} box={Math.round(44 * z)} />
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
            <b style={{ ...LABEL, fontSize: 14 * z, color: GOLD.lt }}>{h.name}</b>
            <span style={{ ...LABEL, fontSize: 10 * z, opacity: 0.7 }}>{h.title}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 5 * z }}>
            <span style={{ ...LABEL, fontSize: 9 * z, opacity: 0.8 }}>LEVEL <span style={{ ...NUM, color: GOLD.lt }}>{lv.level}</span></span>
            <span style={{ flex: 1, maxWidth: 120 * z, height: 5 * z, background: "#1a1d24", border: `1px solid ${INK}`, position: "relative" }}
              title={lv.max ? "Highest level" : `${Math.floor(lv.into)} / ${lv.next} XP`}>
              <i style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: lv.max ? "100%" : `${Math.round(100 * Math.min(1, lv.into / Math.max(1, lv.next)))}%`, background: GOLD.lt }} />
            </span>
            <span style={{ ...NUM, fontSize: 8 * z, opacity: 0.65 }}>{lv.max ? "MAX" : `${Math.floor(lv.into)}/${lv.next}`}</span>
          </div>
          {ms && <div style={{ ...LABEL, fontSize: 8.5 * z, opacity: 0.6, marginTop: 3 * z }}>Level {ms.at}: {ms.what}</div>}
        </div>
        <div style={{
          flexShrink: 0, textAlign: "center", padding: `${5 * z}px ${10 * z}px`, border: `2px solid ${INK}`, minWidth: 64 * z,
          background: points ? "#5a4f2c" : "#262b35", boxShadow: points ? "inset 0 0 0 2px #7a6a3c" : "none",
        }}>
          <div style={{ ...NUM, fontSize: 17 * z, color: points ? GOLD.lt : "#8a8f9a" }}>{points}</div>
          <div style={{ ...LABEL, fontSize: 8.5 * z, opacity: 0.8, marginTop: 3, display: "flex", alignItems: "center", justifyContent: "center", gap: 3 }}><ValorIcon size={Math.round(10 * z)} /> VALOR</div>
        </div>
      </div>

      {/* his numbers at his level now, green where talents have raised them */}
      <div>
        <div style={{ ...LABEL, fontSize: 8.5 * z, opacity: 0.55, marginBottom: 3 * z }}>AT LEVEL {lv.level}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 5 * z }}>
          <StatChip z={z} label="HEALTH" value={Math.round(st.hp)} up={st.hp > base.hp} />
          <StatChip z={z} label="DAMAGE" value={Math.round(st.dmg)} up={st.dmg > base.dmg + 0.01} />
          <StatChip z={z} label="HITS/S" value={(1000 / st.rate).toFixed(2)} up={st.rate < base.rate} />
          <StatChip z={z} label="RANGE" value={Math.round(st.range)} up={st.range > base.range} />
        </div>
      </div>

      {/* the two abilities, each with its upgrade line */}
      <div>
        <div style={{ ...LABEL, fontSize: 8.5 * z, opacity: 0.55, marginBottom: 3 * z }}>ABILITIES · FIRED FROM THE HERO'S MENU IN BATTLE</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gridAutoRows: "1fr", gap: 6 * z }}>
          {heroAbilities(hkey).map((a) => {
            const t = HERO_TALENTS[hkey].find((x) => x.id === a.id);
            const id = `tal:${hkey}:${a.id}`;
            const rank = Math.min(TALENT_RANKS, talents[a.id] || 0);
            const cost = talentCost(rank);
            const ok = cost != null && points >= cost;
            const cd = Math.round(st.abil[a.id].cd / 1000);
            return (
              <TalentNode key={a.id} t={t} z={z} armId={id} rank={rank} cost={cost}
                buyable={ok} armed={arm.is(id)} desc={a.desc}
                meta={`${a.unlock > 1 ? `Wakes at level ${a.unlock}` : "Ready from the start"} · ${cd}s recharge · +12% dmg a rank`}
                onTap={() => ok && arm.tap(id, () => onBuy(hkey, a.id))} />
            );
          })}
        </div>
      </div>

      {/* five talents (the refund is in the War Room's header, as every tab's is) */}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, gridAutoRows: "1fr", gap: 6 * z }}>
        {HERO_TALENTS[hkey].filter((t) => !t.ability).map((t) => {
          const id = `tal:${hkey}:${t.id}`;
          const rank = Math.min(TALENT_RANKS, talents[t.id] || 0);
          const cost = talentCost(rank);
          const ok = cost != null && points >= cost;
          return (
            <TalentNode key={t.id} t={t} z={z} armId={id} rank={rank} cost={cost}
              buyable={ok} armed={arm.is(id)}
              onTap={() => ok && arm.tap(id, () => onBuy(hkey, t.id))} />
          );
        })}
      </div>
      {note}
    </div>
  );
}

// ---- the tab ----
export default function HeroTalents({ profile, setProfile, layout, z = 1, arm, fitted, pick: pickIn, onPick }) {
  // the War Room holds the pick (its header refunds the hero shown); alone, the tab keeps its own
  const [own, setOwn] = useState(HERO_KEYS[0]);
  const pick = pickIn ?? own, setPick = onPick ?? setOwn;

  // both write to storage themselves and hand back the new profile
  const buy = (key, id) => { const p = buyHeroTalent(key, id); if (p) setProfile({ ...p }); };
  const deps = HERO_KEYS.map((k) => JSON.stringify(heroRecord(profile, k))).join("|");

  const line = "Heroes keep their level from battle to battle. Each learns his share of every wave he helps clear (heroes left at the castle learn half), and every level gained, and every first win, pays valor. Spend it here.";
  const sheet = (k, cols, portrait, note) => (
    <HeroSheet key={k} hkey={k} profile={profile} onBuy={buy} arm={arm} cols={cols} z={z} portrait={portrait} note={note} />
  );
  const smallNote = <div style={{ fontSize: 9.5, opacity: 0.55, lineHeight: 1.4 }}>{line}</div>;

  // The hero picker, as the tower picker is: pick a hero, then read their
  // sheet. A rail on the left (a phone on its side), or a row across the top.
  const rail = layout === "rail";
  const wide = layout === "wide";
  const picker = (
    <div style={rail
      ? { display: "grid", gridTemplateRows: `repeat(${HERO_KEYS.length}, 1fr)`, gap: 6, width: 124, flexShrink: 0, minHeight: 0 }
      : { display: "grid", gridTemplateColumns: `repeat(${HERO_KEYS.length}, 1fr)`, gap: wide ? 8 : 6, flexShrink: 0, ...(wide ? { width: "100%", maxWidth: 800 * z, margin: "0 auto" } : {}) }}>
      {HERO_KEYS.map((k) => {
        const { points, talents } = heroRecord(profile, k);
        // gold when the bank can buy a rank of something
        const can = HERO_TALENTS[k].some((t) => { const c = talentCost(talents[t.id] || 0); return c != null && points >= c; });
        return (
          <button key={k} onClick={() => setPick(k)} aria-label={HEROES[k].name}
            style={{
              // five heroes: the rail's buttons lay the portrait beside the name
              // (stacked they overran a phone's height), the top toggle's under it
              ...btn, position: "relative", display: "flex", flexDirection: rail ? "row" : "column", alignItems: "center",
              justifyContent: "center", gap: rail ? 5 : 3, padding: wide ? "6px 5px" : "3px 5px", minHeight: rail ? 0 : wide ? 76 : 52, minWidth: 0, textAlign: "center",
              ...(k === pick ? ON : {}),
            }}>
            <EnemyIcon type={HEROES[k].rig} box={rail ? 30 : wide ? 44 : 28} />
            <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, minWidth: 0 }}>
              <b style={{ ...LABEL, fontSize: rail ? 9.5 : wide ? 11 : 9, lineHeight: 1.15 }}>{HEROES[k].name}</b>
              <span style={{
                display: "flex", alignItems: "baseline", gap: 4, padding: "3px 5px", border: `2px solid ${INK}`,
                ...(can ? { background: GOLD.face, color: INK } : { background: "#262b35" }),
              }}>
                <span style={{ ...NUM, fontSize: 8.5 }}>{points}</span>
                <span style={{ alignSelf: "center" }}><ValorIcon size={9} /></span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
  const body = wide
    ? fitted(
      <div style={{ maxWidth: 800 * z, margin: "0 auto", display: "flex", flexDirection: "column", gap: 10 * z }}>
        {sheet(pick, 3, true, null)}
        <div style={{ fontSize: 10 * z, opacity: 0.6, lineHeight: 1.5, textAlign: "center" }}>{line}</div>
      </div>,
      [layout, z, pick, deps],
    )
    : fitted(sheet(pick, rail ? 3 : 2, false, smallNote), [layout, pick, deps]);
  return rail ? (
    <div style={{ flex: 1, minHeight: 0, display: "flex", gap: 8 }}>{picker}{body}</div>
  ) : (
    <>{picker}{body}</>
  );
}
