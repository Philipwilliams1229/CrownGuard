// FABLE'S FIX of concept A (art/briefs/hero-tray.md, last section): one corner tab for abilities, cream level,
// no horn glow, the War Room's PICKED look, no xp hair. The original is concept/herotray-a.jsx.
// Hero tray concept A, "the slim foot" (art/briefs/hero-tray.md). Everything stays in the tray's foot, about half
// of today's height: ONE row of tiles (heroes, then the two crews) while up to four fit; from five tiles on, the
// heroes keep the row and the crews drop to a thin row under it. A hero tile: the real figure, his level, two
// ability lamps (gold = ready), a health bar along its foot and a hair of xp; the gold horn glow when any ability is
// ready. Dead: the figure greys, a shutter lifts as he comes back, the seconds in the middle. Picking a hero (tap)
// arms his move and opens his abilities as ONE compact row laid over the bottom of the grid, never a whole panel.
// Lab only: the taps switch the mock state (window.setFoot); the real game would call openHeroMenu / fire / rallyFor.
import { useLab, mockHeroes, mockCrews, HeroFace, abilIcon, PixHammer, EnemyIcon, FlagIcon } from "./herotray-kit.jsx";

const set = (p) => typeof window !== "undefined" && window.setFoot && window.setFoot(p);
const hpCol = (f) => (f > 0.5 ? "#7ad06a" : f > 0.25 ? "#e8c14a" : "#e07a72");
const small = { fontFamily: "var(--body)", fontWeight: "normal", textShadow: "none" };
const num = (size) => ({ fontFamily: "var(--numeric)", fontSize: size, color: "var(--gold-lt)", textShadow: "1px 1px 0 var(--ink)", lineHeight: 1 });

// ONE corner tab: gold with the count of ready abilities; with none ready but one cooling, slate filling by the
// nearest one's progress; locked only or dead: nothing
function Tab({ abilities, dead, inline }) {
  if (dead) return null;
  const n = abilities.filter((a) => a.state === "ready").length;
  const cool = abilities.filter((a) => a.state === "cooling");
  if (!n && !cool.length) return null;
  const fill = cool.length ? Math.max(...cool.map((a) => 1 - a.frac)) : 0;
  return (
    <span style={{ position: inline ? "relative" : "absolute", right: inline ? "auto" : 2, top: inline ? "auto" : 2, flexShrink: 0, width: 16, height: 14, boxSizing: "border-box", border: "1px solid var(--ink)", overflow: "hidden", zIndex: 3,
      background: n ? "var(--gold)" : "var(--slate-dk)", boxShadow: n ? "inset 1px 1px 0 var(--gold-lt)" : "inset 1px 1px 0 #120c14",
      display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--numeric)", fontSize: 12, lineHeight: 1, color: "var(--wood-deep)", textShadow: "none" }}>
      {!n && <i style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * fill)}%`, background: "#8a7a92" }} />}
      {n ? n : null}
    </span>
  );
}

// (unused in the fix) the two ability lamps: gold = ready, a slate lamp filling = cooling, a dark socket = locked / down
function Lamps({ abilities, size = 7 }) {
  return (
    <span style={{ display: "flex", gap: 2 }}>
      {abilities.map((a) => {
        const ready = a.state === "ready", cool = a.state === "cooling";
        return (
          <span key={a.id} style={{ width: size, height: size, boxSizing: "border-box", border: "1px solid var(--ink)", position: "relative", overflow: "hidden",
            background: ready ? "var(--gold)" : "var(--slate-dk)", boxShadow: ready ? "inset 1px 1px 0 var(--gold-lt)" : "inset 1px 1px 0 #120c14" }}>
            {cool && <i style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * (1 - a.frac))}%`, background: "#8a7a92" }} />}
          </span>
        );
      })}
    </span>
  );
}

function HeroTile({ h, i, wide, H }) {
  const hpf = h.dead ? 0 : h.hp / h.maxHp;
    const cls = "cg-btn cg-btn--slate";
  const face = Math.min(H - 16, wide ? 32 : 34);
  return (
    <button className={cls} aria-label={`${h.name}: move and abilities`}
      style={{ flex: wide ? "1 1 0" : "1 1 0", minWidth: 0, height: H, padding: wide ? "3px 6px 3px 3px" : "2px 2px 3px", gap: wide ? 6 : 0,
        flexDirection: wide ? "row" : "column", justifyContent: wide ? "flex-start" : "center", alignItems: "center", position: "relative",
        overflow: h.picked && !h.dead ? "visible" : "hidden", transform: h.picked ? "translateY(-6px)" : "none", zIndex: h.picked ? 2 : "auto",
        background: h.picked ? "#4a5162" : undefined, boxShadow: h.picked ? "inset 0 -3px 0 #e8e0c8, 0 6px 0 var(--ink)" : undefined }}
      onClick={() => set({ state: h.menu ? "idle" : "menu", sel: i })}>
      <span className={wide ? "cg-well" : undefined} style={{ position: "relative", width: wide ? 30 : "100%", height: wide ? H - 8 : face, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center", filter: h.dead ? "grayscale(1) brightness(0.55)" : "none" }}>
        <HeroFace hero={h} box={face} />
      </span>
      {h.picked && <span aria-hidden style={{ position: "absolute", left: "50%", top: -8, marginLeft: -6, width: 0, height: 0, borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderBottom: "6px solid #e8e0c8", zIndex: 4 }} />}
      {/* the corner marks of a small tile: level top left, ability lamps top right, the move flag while aiming */}
      {!wide && <span style={{ position: "absolute", left: 3, top: 2, ...num(13), color: "var(--cream)" }}>{h.level}</span>}
      {!wide && <Tab abilities={h.abilities} dead={h.dead} />}
      {h.aiming && <span style={{ position: "absolute", left: 2, bottom: wide ? 3 : 12, width: 16, height: 14, boxSizing: "border-box", border: "1px solid var(--ink)", background: "var(--cream)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", color: "var(--wood-deep)", zIndex: 3 }}><FlagIcon size={13} /></span>}
      {wide && (
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3, overflow: "hidden" }}>
          <span style={{ fontSize: 10, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0, textAlign: "left" }}>{h.short}</span>
          <span className="cg-bar" style={{ height: 6 }}><i style={{ width: `${Math.round(100 * hpf)}%`, background: hpCol(hpf) }} /></span>
          <span style={{ display: "flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
            <span style={{ ...num(11), color: "var(--cream)" }}>Lv{h.level}</span>
            <span className="cg-bar" style={{ height: 3, flex: 1, minWidth: 10, border: "none" }}><i style={{ width: `${Math.round(100 * Math.min(1, h.xp / h.next))}%`, background: "var(--blue)", boxShadow: "none" }} /></span>
            <Tab abilities={h.abilities} dead={h.dead} inline />
          </span>
        </span>
      )}
      {/* a small tile's health along its foot, a hair of xp under it */}
      {!wide && (
        <span style={{ position: "absolute", left: 3, right: 3, bottom: 3, display: "flex", flexDirection: "column", gap: 0 }}>
          <span className="cg-bar" style={{ height: 7 }}><i style={{ width: `${Math.round(100 * hpf)}%`, background: hpCol(hpf) }} /></span>
        </span>
      )}
      {/* fallen: a shutter that lifts as he comes back, the seconds over it */}
      {h.dead && <>
        <span aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${Math.round(100 * (1 - h.back))}%`, background: "rgba(20,12,22,0.55)",
          borderBottom: "2px solid rgba(255,243,210,0.7)", zIndex: 2, pointerEvents: "none" }} />
        <span style={{ position: "absolute", inset: 0, zIndex: 3, display: "flex", alignItems: "center", justifyContent: wide ? "flex-end" : "center", paddingRight: wide ? 8 : 0 }}>
          <span style={{ ...num(wide ? 13 : 12), color: "#f3e6c8" }}>{h.respawn}s</span>
        </span>
      </>}
    </button>
  );
}

// a crew: the militia horn or the Masons' barricade; the recharge drains down it like sand
function CrewTile({ c, kind, H, slim }) {
  const cooling = c.sec > 0;
  const icon = kind === "masons" ? <PixHammer box={slim ? 22 : 20} /> : <EnemyIcon type={c.rig} box={slim ? 24 : 22} />;
  return (
    <button className="cg-btn" disabled={cooling} aria-label={kind === "masons" ? "Call the masons: set a barricade" : "Call the militia"}
      style={{ flex: slim ? "1 1 0" : "0 0 44px", minWidth: 0, height: H, padding: "2px", gap: slim ? 6 : 0, flexDirection: slim ? "row" : "column",
        justifyContent: "center", alignItems: "center", position: "relative", overflow: "hidden" }}>
      {cooling && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * c.frac)}%`, background: "rgba(20,12,22,0.45)" }} />}
      <span style={{ position: "relative", display: "flex" }}>{icon}</span>
      <span style={{ position: "relative", fontSize: slim ? 11 : 8, lineHeight: 1 }}>{cooling ? `${c.sec}s` : c.label}</span>
    </button>
  );
}

// the picked hero's orders, one compact row laid over the bottom of the grid: two abilities and Change hero
function Orders({ h, compact }) {
  const B = compact ? 46 : 50;
  if (h.aiming && !h.menu) {
    return (
      <div className="cg-panel cg-rise" style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 6px", minHeight: 30 }}>
        <span style={{ color: "var(--cream)", display: "flex" }}><FlagIcon size={12} /></span>
        <span style={{ fontSize: 10, flex: 1, color: "var(--cream)" }}>Tap the road to send {h.short}</span>
      </div>
    );
  }
  return (
    <div className="cg-panel cg-rise" style={{ display: "flex", gap: 4, padding: 4, alignItems: "stretch" }}>
      {h.abilities.map((a) => {
        const ready = a.state === "ready", cool = a.state === "cooling", locked = a.state === "locked";
        return (
          <button key={a.id} className={["cg-btn", ready ? "cg-btn--gold" : "cg-btn--slate"].join(" ")} disabled={!ready}
            style={{ flex: 1, minWidth: 0, height: B, padding: "3px 5px", gap: 2, flexDirection: "column", alignItems: "flex-start", justifyContent: "center", position: "relative", overflow: "hidden" }}>
            {cool && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * a.frac)}%`, background: "rgba(20,12,22,0.45)" }} />}
            <span style={{ display: "flex", alignItems: "center", gap: 4, position: "relative" }}>
              {abilIcon(a.id, 13)}
              {(cool || locked) && <span style={{ ...small, fontSize: 9, color: "var(--muted)" }}>{cool ? `${a.sec}s` : `Lv ${a.unlock}`}</span>}
            </span>
            <span style={{ fontSize: 9, lineHeight: 1.1, textAlign: "left", position: "relative" }}>{a.name}</span>
          </button>
        );
      })}
      {/* Change hero: before the first horn only (the lab sits in the build phase before wave 1) */}
      <button className="cg-btn cg-btn--slate" aria-label="Change hero" title="Change hero"
        style={{ flex: "0 0 34px", height: B, padding: 2, flexDirection: "column", gap: 1 }}>
        <span style={{ fontSize: 15, lineHeight: 1 }}>⇄</span>
        <span style={{ ...small, fontSize: 8, color: "var(--muted)" }}>hero</span>
      </button>
    </div>
  );
}

function Foot({ compact }) {
  const lab = useLab();
  const heroes = mockHeroes(lab), crews = mockCrews(lab);
  const crewList = [crews.masons && ["masons", crews.masons], ["militia", crews.militia]].filter(Boolean);
  const oneRow = heroes.length + crewList.length <= 4;
  const H = compact ? 50 : 56;                 // the hero row (today: 56 + 6 + 50)
  const CH = compact ? 40 : 44;                // the crews' own row, when they drop under the heroes
  const picked = heroes.find((h) => h.picked);
  const wide = heroes.length === 1;
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 }}>
      {picked && <div style={{ position: "absolute", left: 0, right: 0, bottom: "100%", marginBottom: 10, zIndex: 5 }}><Orders h={picked} compact={compact} /></div>}
      <div style={{ display: "flex", gap: 4, alignItems: "stretch" }}>
        {heroes.map((h, i) => <HeroTile key={h.key} h={h} i={i} wide={wide} H={H} />)}
        {oneRow && crewList.map(([k, c]) => <CrewTile key={k} kind={k} c={c} H={H} />)}
      </div>
      {!oneRow && (
        <div style={{ display: "flex", gap: 4 }}>
          {crewList.map(([k, c]) => <CrewTile key={k} kind={k} c={c} H={CH} slim />)}
        </div>
      )}
    </div>
  );
}

export default { Foot, hideMenu: true };
