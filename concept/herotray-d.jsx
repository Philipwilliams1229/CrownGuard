// Hero tray concept D, "today split" (art/briefs/hero-tray.md, Round 2; owner: "the today view, but just split the box").
// Today's foot as it is (CrownguardGame.jsx, the "foot" block: the hero on a row of 56, Masons | militia half each on a
// row of 50 under it, gap 6), with only the hero row's one box split into one box per hero, side by side.
// - One hero: today's box (well 40 x 44, name, Lv, health bar, xp bar), with the round's fixed vocabulary.
// - Two: the same box, narrower (name shortened, the level moves onto the portrait's corner).
// - Three to five: a box is a portrait tile (level digit top left, ready tab top right, health bar along its foot).
// The fixed vocabulary: one gold tab with the COUNT of ready abilities (slate filling while cooling, none when locked or
// down), cream level, no horn glow, picked = the War Room's PICKED (#4a5162, inset 0 -3px 0 #e8e0c8) + a lift + a cream
// caret; aiming = picked + a cream flag plate. Tapping a hero opens a copy of today's hero menu (talentPanel) for him,
// laid over the tower grid's place in the tray, as today's takes the grid's place on a phone.
// Lab only: the taps switch the mock state (window.setFoot).
import { useLab, mockHeroes, mockCrews, HeroFace, abilIcon, PixHammer, EnemyIcon, FlagIcon, HEROES, HERO_ABILITIES } from "./herotray-kit.jsx";

const set = (p) => typeof window !== "undefined" && window.setFoot && window.setFoot(p);
const hpCol = (f) => (f > 0.5 ? "#7ad06a" : f > 0.25 ? "#e8c14a" : "#e07a72");
const cream = { fontFamily: "var(--numeric)", color: "var(--cream)", textShadow: "1px 1px 0 var(--ink)", lineHeight: 1 };
const PICK_BG = "#4a5162", PICK_LINE = "#e8e0c8";

// ONE corner tab: gold with the count of ready abilities; slate filling by the nearest recharge; nothing otherwise
function Tab({ abilities, dead, style }) {
  if (dead) return null;
  const n = abilities.filter((a) => a.state === "ready").length;
  const cool = abilities.filter((a) => a.state === "cooling");
  if (!n && !cool.length) return null;
  const fill = cool.length ? Math.max(...cool.map((a) => 1 - a.frac)) : 0;
  return (
    <span style={{ position: "absolute", right: 2, top: 2, width: 16, height: 14, boxSizing: "border-box", border: "1px solid var(--ink)", overflow: "hidden", zIndex: 3,
      background: n ? "var(--gold)" : "var(--slate-dk)", boxShadow: n ? "inset 1px 1px 0 var(--gold-lt)" : "inset 1px 1px 0 #120c14",
      display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--numeric)", fontSize: 12, lineHeight: 1, color: "var(--wood-deep)", textShadow: "none", ...style }}>
      {!n && <i style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * fill)}%`, background: "#8a7a92" }} />}
      {n || null}
    </span>
  );
}
const Flag = ({ style }) => (
  <span style={{ position: "absolute", left: 2, bottom: 2, width: 16, height: 14, boxSizing: "border-box", border: "1px solid var(--ink)", background: "var(--cream)",
    display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", color: "var(--wood-deep)", zIndex: 3, ...style }}><FlagIcon size={13} /></span>
);

// a hero's box. layout "full" (one hero: today's), "row" (two: today's narrowed), "tile" (three and more)
function HeroBox({ h, i, layout }) {
  const hpf = h.dead ? 0 : h.hp / h.maxHp;
  const xpf = Math.min(1, h.xp / h.next);
  const tile = layout === "tile";
  return (
    <button className="cg-btn cg-btn--slate" aria-label={`${h.name}: move and abilities`}
      style={{ flex: "1 1 0", minWidth: 0, minHeight: 56, height: 56, position: "relative",
        padding: tile ? "2px 2px 3px" : layout === "row" ? "4px 5px 4px 4px" : "4px 8px 4px 4px", gap: tile ? 0 : layout === "row" ? 5 : 7,
        flexDirection: tile ? "column" : "row", justifyContent: tile ? "center" : "flex-start", alignItems: "center",
        overflow: h.picked && !h.dead ? "visible" : "hidden", transform: h.picked ? "translateY(-6px)" : "none", zIndex: h.picked ? 2 : "auto",
        background: h.picked ? PICK_BG : undefined, boxShadow: h.picked ? `inset 0 -3px 0 ${PICK_LINE}, 0 6px 0 var(--ink)` : undefined }}
      onClick={() => set({ state: h.menu || h.aiming ? "idle" : "menu", sel: i })}>
      {h.picked && <span aria-hidden style={{ position: "absolute", left: "50%", top: -8, marginLeft: -6, width: 0, height: 0, borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderBottom: `6px solid ${PICK_LINE}`, zIndex: 4 }} />}
      {/* fallen: today's shutter drawn back from the right as he comes back */}
      {h.dead && <span aria-hidden style={{ position: "absolute", right: 0, top: 0, bottom: 0, zIndex: 2, width: `${Math.round(100 * (1 - h.back))}%`, background: "rgba(20,12,22,0.6)",
        borderLeft: h.back > 0 && h.back < 1 ? "2px solid rgba(240,210,120,0.8)" : "none", pointerEvents: "none" }} />}
      <span className={tile ? undefined : "cg-well"} style={{ width: tile ? "100%" : 40, height: tile ? 38 : 44, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        filter: h.dead ? "grayscale(1) brightness(0.6)" : "none" }}>
        <HeroFace hero={h} box={34} />
      </span>
      {tile ? <>
        <span style={{ position: "absolute", left: 3, top: 2, zIndex: 3, ...cream, fontSize: 13 }}>{h.level}</span>
        <Tab abilities={h.abilities} dead={h.dead} />
        {h.aiming && <Flag style={{ bottom: 12 }} />}
        <span className="cg-bar" style={{ position: "absolute", left: 3, right: 3, bottom: 3, height: 7 }}><i style={{ width: `${Math.round(100 * hpf)}%`, background: hpCol(hpf) }} /></span>
      </> : <>
        {h.aiming && <Flag style={{ left: 6, bottom: 6 }} />}
        {layout === "row" && <span style={{ position: "absolute", left: 6, top: 5, zIndex: 3, ...cream, fontSize: 13 }}>{h.level}</span>}
        <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3, minWidth: 0, position: "relative" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 5, minHeight: 14 }}>
            {layout === "full" && <span style={{ fontSize: 10, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0, flex: 1, textAlign: "left" }}>{h.short}</span>}
            {layout === "row" && <span style={{ flex: 1 }} />}
            {layout === "full" && <span style={{ fontSize: 10, color: "var(--cream)", flexShrink: 0 }}>Lv <span className="cg-num" style={{ fontSize: 10, color: "var(--cream)", textShadow: "1px 1px 0 var(--ink)" }}>{h.level}</span></span>}
            <Tab abilities={h.abilities} dead={h.dead} style={{ position: "relative", right: "auto", top: "auto", flexShrink: 0 }} />
          </span>
          <span className="cg-bar"><i style={{ width: `${Math.round(100 * hpf)}%`, background: hpCol(hpf) }} /></span>
          <span className="cg-bar" style={{ height: 5 }}><i style={{ width: `${Math.round(100 * xpf)}%`, background: "var(--blue)" }} /></span>
        </span>
        {h.dead && <span style={{ position: "absolute", inset: 0, zIndex: 3, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8 }}><span style={{ ...cream, fontSize: 13, color: "#f3e6c8" }}>{h.respawn}s</span></span>}
      </>}
      {tile && h.dead && <span style={{ position: "absolute", inset: 0, zIndex: 3, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ ...cream, fontSize: 12, color: "#f3e6c8" }}>{h.respawn}s</span></span>}
    </button>
  );
}

// today's crews: HALF planks, the recharge drains down them like sand
const HALF = { flex: 1, minWidth: 0, minHeight: 50, height: 50, gap: 6, padding: "2px 6px", overflow: "hidden", justifyContent: "center", position: "relative" };
function Crew({ c, kind }) {
  return (
    <button className="cg-btn" style={HALF} disabled={c.sec > 0} aria-label={kind === "masons" ? "Call the masons: set a barricade" : "Call the militia"}>
      {c.sec > 0 && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * c.frac)}%`, background: "rgba(20,12,22,0.45)" }} />}
      {kind === "masons" ? <PixHammer box={26} /> : <EnemyIcon type={c.rig} box={28} />}
      <span style={{ fontSize: 12, position: "relative" }}>{c.sec > 0 ? `${c.sec}s` : c.label}</span>
    </button>
  );
}

// a copy of today's hero menu (talentPanel) for the picked hero: head with name, level and ✕, a slim numbers line,
// one plank per ability, the Change hero plank
function Menu({ h, heroes, compact, fill }) {
  const close = () => set({ state: "idle" });
  const row = { width: "100%", minHeight: 44, flex: fill ? "1 0 auto" : "0 0 auto", padding: compact ? "4px 6px 5px" : "6px 9px 7px", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", gap: compact ? 2 : 3, textAlign: "left", position: "relative", overflow: "hidden" };
  const title = { fontSize: compact ? 11 : 12, fontWeight: 700, position: "relative", display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" };
  const fine = { fontFamily: "var(--body)", fontWeight: "normal", textShadow: "none", fontSize: compact ? 9 : 10, lineHeight: 1.3, position: "relative" };
  const oneLine = { alignSelf: "stretch", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" };
  const descOf = (id) => (HERO_ABILITIES[h.key] || []).find((a) => a.id === id)?.desc || "";
  const bench = Object.keys(HEROES).filter((k) => !heroes.some((o) => o.key === k));
  return (
    <div className="cg-panel" style={{ display: "flex", flexDirection: "column", padding: 0, overflow: "hidden", height: fill || undefined }}>
      <div className="cg-drawer-head" style={{ margin: 0, padding: compact ? "3px 3px 3px 8px" : "3px 3px 3px 10px", gap: compact ? 4 : 6 }}>
        <span className="cg-label" style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "baseline", gap: compact ? 4 : 5, fontSize: compact ? 10 : 12, letterSpacing: compact ? 0.5 : 1 }}>
          <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>{h.name}</span>
          <span style={{ flexShrink: 0, color: "var(--muted)" }}>·</span>
          <span style={{ flexShrink: 0 }}>Lv <span className="cg-num" style={{ fontSize: compact ? 10 : 12, textShadow: "1px 1px 0 var(--ink)" }}>{h.level}</span></span>
        </span>
        <button aria-label="Close the hero's menu" className="cg-btn cg-btn--slate cg-x" onClick={close}>✕</button>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: compact ? 5 : 6, padding: compact ? "5px 6px 6px" : "7px 8px 8px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", columnGap: 8, fontSize: compact ? 9 : 10, lineHeight: 1.25, color: "var(--muted)", padding: "0 1px" }}>
          <span style={h.dead ? { color: "#e07a72" } : undefined}>{h.dead ? `back in ${h.respawn}s` : `${h.hp}/${h.maxHp} hp`}</span>
          <span>{`xp ${h.xp}/${h.next}${compact ? "" : " · from kills"}`}</span>
        </div>
        {h.abilities.map((a) => {
          const ready = a.state === "ready";
          const label = ready ? (a.aim === "none" ? "Ready — tap to use" : a.aim === "foe" ? "Ready — tap a foe" : "Ready — tap to aim")
            : a.state === "cooling" ? `Recharging · ${a.sec}s` : a.state === "locked" ? `Wakes at level ${a.unlock}` : "Hero is down";
          const brief = compact && !ready;
          return (
            <button key={a.id} className={["cg-btn", ready ? "cg-btn--gold" : "cg-btn--slate is-off"].join(" ")} disabled={!ready} style={row}
              onClick={() => set({ state: a.aim === "none" ? "idle" : "aim" })}>
              {a.state === "cooling" && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * Math.min(1, a.frac))}%`, background: "rgba(20,12,22,0.4)" }} />}
              <span className="cg-display" style={title}>{abilIcon(a.id, 13)} {a.name}</span>
              <span className="cg-num" style={{ fontSize: 9, textShadow: "none", position: "relative", color: ready ? "var(--wood-deep)" : "var(--gold-lt)" }}>{label}</span>
              <span style={{ ...fine, color: ready ? "var(--wood-deep)" : "var(--muted)", ...(brief ? oneLine : {}) }}>{descOf(a.id)}</span>
            </button>
          );
        })}
        {bench.length > 0 && (
          <div className="cg-btn cg-btn--parch" style={{ ...row, cursor: "default" }}>
            <span className="cg-display" style={{ ...title, color: "#8a5a2a", textShadow: "none" }}>⇄ Change hero</span>
            <span style={{ display: "flex", gap: 4, width: "100%" }}>
              {bench.map((k) => (
                <button key={k} className="cg-btn cg-btn--slate" style={{ flex: "1 1 0", minWidth: 0, height: 40, padding: 2 }} aria-label={`Change to ${HEROES[k].name}`}>
                  <EnemyIcon type={HEROES[k].rig} box={30} />
                </button>
              ))}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function Foot({ compact, vp, s }) {
  const lab = useLab();
  const heroes = mockHeroes(lab);
  const crews = mockCrews(lab);
  const n = heroes.length;
  const layout = n === 1 ? "full" : n === 2 ? "row" : "tile";
  const open = heroes.find((h) => h.menu);
  // on a phone the menu takes the tower grid's place (as today's does): from under the tray's head (~64) down to the foot
  const footH = 56 + 6 + 50;
  const fill = compact && vp && s ? Math.max(200, Math.round(vp.h / s - footH - 64 - 10 - 8)) : 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0, position: "relative" }}>
      {/* the hero's menu stands where the tower grid is, right over the foot */}
      {open && <div style={{ position: "absolute", left: 0, right: 0, bottom: "100%", marginBottom: 10, zIndex: 5 }}><Menu h={open} heroes={heroes} compact={compact} fill={fill} /></div>}
      <div style={{ display: "flex", gap: n > 3 ? 4 : 6, alignItems: "stretch" }}>
        {heroes.map((h, i) => <HeroBox key={h.key} h={h} i={i} layout={layout} />)}
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "stretch" }}>
        {crews.masons && <Crew c={crews.masons} kind="masons" />}
        <Crew c={crews.militia} kind="militia" />
      </div>
    </div>
  );
}

export default { Foot, hideMenu: true };
