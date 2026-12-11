// The hero tray concept round, option C WITH FABLE'S FIX (art/briefs/hero-tray.md, "Fable's fix"): no pulsing halo, ONE
// corner tab for the abilities (gold plate + the count ready; a slate tab filling while they recharge), a cream level
// digit, the War Room's PICKED look (slate #4a5162, cream underline) instead of gold, a two-row panel only from the "⋮",
// a Change-hero key in the card before the first horn, cream (not gold) armed crews. The original is herotray-c.jsx.
// The hero tray concept round, option C: "the expanding portraits" (art/briefs/hero-tray.md).
// Nothing in the tray at all. Every hero is a round medallion and every crew a square seal, hung in ONE band along
// the board's TOP edge, beside the gold chip (B takes the left / bottom edge, A the tray's foot). A medallion alone
// says: who (the real figure), health (the rim), level (the badge), abilities (two pips; a gold halo when one is
// ready). The hero you command WIDENS in place, inside the same band, into a card: name, health in numbers, his two
// abilities as buttons one tap away. A hero who falls widens by himself into a "back in Ns" tag. Only the full menu
// (ability names, xp, Change hero) drops below the band.
import { useState } from "react";
import { useLab, mockHeroes, mockCrews, HeroFace, abilIcon, HERO_ABILITIES, EnemyIcon, PixHammer, FlagIcon } from "./herotray-kit.jsx";
import { LockIcon, CloseIcon } from "/src/ui/hud/icons.jsx";

const D = 44;                 // a medallion's size, design px (the tray's own scale `s` is applied to the band)
const LEFT = 142, TOP = 12;   // the band starts right of the gold chip, on its line (design px from the board cell's corner)
const hpCol = (f) => (f > 0.5 ? "#7ad06a" : f > 0.25 ? "#e8c14a" : "#e07a72");
const set = (p) => typeof window !== "undefined" && window.setFoot && window.setFoot(p);

const CSS = `
.htc-med { all: unset; box-sizing: border-box; position: relative; width: ${D}px; height: ${D}px; border-radius: 50%; flex-shrink: 0; cursor: pointer; display: block; box-shadow: 0 2px 0 var(--ink); -webkit-tap-highlight-color: transparent; }
.htc-med:active { transform: translateY(1px); }
.htc-coin.cg-btn { min-width: 40px; width: 40px; min-height: 40px; height: 40px; padding: 0; flex-direction: column; gap: 1px; overflow: hidden; }
`;

const CREAM = "#e8e0c8", PICK = "#4a5162";   // the War Room's PICKED (src/ui/WarRoom.jsx)

// the ONE ability tab on a medallion's lower left: a gold plate with how many are ready; none ready, a slate tab that
// fills from the bottom as the nearest one recharges; only locked ones (or a fallen hero), no tab at all
const Tab = ({ hero }) => {
  const ready = hero.abilities.filter((a) => a.state === "ready").length;
  const cool = hero.abilities.filter((a) => a.state === "cooling").sort((a, b) => a.sec - b.sec)[0];
  if (!ready && !cool) return null;
  const box = { position: "absolute", left: -3, bottom: -2, width: 16, height: 14, boxSizing: "border-box", border: "1px solid var(--ink)", overflow: "hidden" };
  if (ready) return <span aria-hidden style={{ ...box, background: "var(--gold)", boxShadow: "inset 1px 1px 0 var(--gold-lt)", fontFamily: "var(--numeric)", fontSize: 12, lineHeight: "12px", textAlign: "center", color: "var(--wood-deep)", textShadow: "none" }}>{ready}</span>;
  return <span aria-hidden style={{ ...box, background: "var(--slate-dk)" }}><i style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * Math.max(0, Math.min(1, 1 - cool.frac)))}%`, background: "#8a7a92" }} /></span>;
};

// one hero as a medallion: the rim is his health (or, fallen, how far back he is), the badge his level
function Medal({ hero, onTap, ring, dim }) {
  const f = hero.dead ? hero.back : hero.hp / hero.maxHp;
  const C = 2 * Math.PI * 17.5;
  return (
    <button className="htc-med" aria-label={`${hero.name}: command`} onClick={onTap}
      style={ring ? { boxShadow: "0 2px 0 var(--ink), 0 0 0 2px #e8e0c8, 0 0 0 4px var(--ink)" } : undefined}>
      <svg width={D} height={D} viewBox="0 0 44 44" shapeRendering="crispEdges" style={{ position: "absolute", inset: 0, display: "block" }}>
        <circle cx="22" cy="22" r="22" fill="#241a26" />
        <circle cx="22" cy="22" r="17.5" fill="none" stroke="#1b141e" strokeWidth="5" />
        <circle cx="22" cy="22" r="17.5" fill="none" stroke={hero.dead ? "#b9ab93" : hpCol(f)} strokeWidth="5"
          strokeDasharray={`${C * Math.max(0, Math.min(1, f))} ${C}`} transform="rotate(-90 22 22)" />
        <circle cx="22" cy="22" r="15" fill="#241a26" />
        <circle cx="22" cy="22" r="13.5" fill={hero.dead ? "#1b141e" : "#3a2f40"} />
      </svg>
      <span style={{ position: "absolute", left: 8, top: 8, width: 28, height: 28, borderRadius: "50%", overflow: "hidden", display: "flex", alignItems: "flex-start", justifyContent: "center",
        filter: hero.dead ? "grayscale(1) brightness(0.45)" : dim ? "brightness(0.7) saturate(0.7)" : "none" }}>
        {/* a bust, not the whole man: the figure is drawn large and the circle keeps his head and shoulders */}
        <span style={{ display: "flex", marginTop: 1, flexShrink: 0 }}><HeroFace hero={hero} box={40} /></span>
      </span>
      {hero.dead
        ? <span className="cg-num" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "var(--cream)", textShadow: "1px 1px 0 var(--ink), -1px 1px 0 var(--ink), 1px -1px 0 var(--ink), -1px -1px 0 var(--ink)" }}>{hero.respawn}</span>
        : <>
          <Tab hero={hero} />
          <span className="cg-num" style={{ position: "absolute", right: -3, bottom: -2, minWidth: 17, height: 14, boxSizing: "border-box", padding: "0 2px", background: "var(--slate)", border: "1px solid var(--ink)", fontSize: 12, lineHeight: "12px", textAlign: "center", color: "var(--cream)", textShadow: "1px 1px 0 var(--ink)" }}>{hero.level}</span>
        </>}
    </button>
  );
}

// one of his two abilities as a 40-px button: gold when ready, draining with its seconds while it recharges
function Coin({ a, onFire }) {
  const ready = a.state === "ready";
  return (
    <button className={`cg-btn htc-coin ${ready ? "cg-btn--gold" : "cg-btn--slate"}${a.state === "locked" || a.state === "down" ? " is-off" : ""}`} disabled={!ready}
      aria-label={a.name} title={a.name} onClick={onFire}>
      {a.state === "cooling" && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * Math.min(1, a.frac))}%`, background: "rgba(20,12,22,0.5)" }} />}
      <span style={{ position: "relative", display: "flex", opacity: ready ? 1 : 0.75 }}>{a.state === "locked" ? <LockIcon size={12} /> : abilIcon(a.id, ready ? 18 : 13)}</span>
      {a.state === "cooling" && <span className="cg-num" style={{ position: "relative", fontSize: 11, textShadow: "1px 1px 0 var(--ink)", color: "var(--cream)" }}>{a.sec}s</span>}
      {a.state === "locked" && <span className="cg-num" style={{ position: "relative", fontSize: 9, textShadow: "1px 1px 0 var(--ink)", color: "var(--muted)" }}>Lv{a.unlock}</span>}
    </button>
  );
}

// the ribbon a medallion pulls out to its right: a slate panel that starts under the medallion's middle
const Ribbon = ({ children, on, width }) => (
  <span className="cg-panel" style={{ position: "relative", marginLeft: -D / 2, height: 40, width, boxSizing: "border-box", padding: `0 3px 0 ${D / 2 + 5}px`, display: "flex", alignItems: "center", gap: 4,
    ...(on ? { background: PICK, boxShadow: `inset 0 -3px 0 ${CREAM}, 0 3px 0 rgba(20,12,22,0.45)` } : {}) }}>{children}</span>
);

// the hero being commanded: his medallion pulls out a card in the same band (name, health, both abilities, the menu's key)
function Card({ hero, i, preHorn }) {
  const f = hero.hp / hero.maxHp;
  return (
    <span style={{ position: "relative", display: "flex", alignItems: "center", flexShrink: 0 }}>
      <span style={{ position: "relative", zIndex: 2, display: "flex" }}><Medal hero={hero} ring onTap={() => set({ state: "idle" })} /></span>
      <Ribbon on>
        <span style={{ width: 74, display: "flex", flexDirection: "column", gap: 2, minWidth: 0, paddingBottom: 4 }}>
          {hero.aiming
            ? <span className="cg-display" style={{ fontSize: 9, color: "var(--cream)", textShadow: "1px 1px 0 var(--ink)", display: "flex", alignItems: "center", gap: 3, whiteSpace: "nowrap" }}><FlagIcon size={10} />Tap the road</span>
            : <span className="cg-display" style={{ fontSize: 10, textShadow: "1px 1px 0 var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{hero.short}</span>}
          <span className="cg-bar" style={{ height: 7 }}><i style={{ width: `${Math.round(100 * f)}%`, background: hpCol(f) }} /></span>
          <span className="cg-num" style={{ fontSize: 9, lineHeight: 1, color: "var(--muted)", textShadow: "1px 1px 0 var(--ink)", whiteSpace: "nowrap" }}>{hero.hp}<span style={{ opacity: 0.7 }}>/{hero.maxHp}</span></span>
        </span>
        {hero.abilities.map((a) => <Coin key={a.id} a={a} onFire={() => set({ state: "idle" })} />)}
        {preHorn && !hero.menu
          /* before the first horn the card's last key swaps the hero; once the battle is on it is the "⋮" that opens the panel */
          ? <button className="cg-btn cg-btn--slate" aria-label="Change hero" title="Change hero" style={{ minWidth: 24, width: 24, minHeight: 40, height: 40, padding: 0, fontSize: 15, color: "var(--cream)" }}>⇄</button>
          : <button className="cg-btn cg-btn--slate" aria-label={hero.menu ? "Close his panel" : "More: his abilities by name, xp"}
              style={{ minWidth: 24, width: 24, minHeight: 40, height: 40, padding: 0, fontSize: 16, color: "var(--cream)", ...(hero.menu ? { background: PICK, boxShadow: `inset 0 -3px 0 ${CREAM}` } : {}) }}
              onClick={() => set({ state: hero.menu ? "aim" : "menu", sel: i })}>⋮</button>}
      </Ribbon>
      {!hero.menu && <i aria-hidden style={{ position: "absolute", left: D / 2 - 5, top: D + 4, width: 0, height: 0, borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderBottom: `5px solid ${CREAM}` }} />}
      {hero.menu && <Menu hero={hero} />}
    </span>
  );
}

// the only piece that leaves the band, and only from the "⋮": two one-line rows (icon, name, Ready / 8s / Lv 5) and a foot
function Menu({ hero }) {
  const word = (a) => a.state === "ready" ? "Ready" : a.state === "cooling" ? `${a.sec}s` : a.state === "locked" ? `Lv ${a.unlock}` : "Down";
  return (
    <div className="cg-panel" style={{ position: "absolute", left: D / 2, right: 0, top: D + 2, padding: 4, display: "flex", flexDirection: "column", gap: 3, pointerEvents: "auto" }}>
      {hero.abilities.map((a) => {
        const ready = a.state === "ready";
        return (
          <button key={a.id} className={`cg-btn ${ready ? "cg-btn--gold" : "cg-btn--slate is-off"}`} disabled={!ready} onClick={() => set({ state: "idle" })}
            style={{ width: "100%", minHeight: 28, height: 28, padding: "0 6px", flexDirection: "row", alignItems: "center", justifyContent: "flex-start", gap: 5, overflow: "hidden" }}>
            <span style={{ display: "flex", flexShrink: 0 }}>{a.state === "locked" ? <LockIcon size={11} /> : abilIcon(a.id, 13)}</span>
            <span className="cg-display" style={{ flex: 1, minWidth: 0, fontSize: 10, textAlign: "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</span>
            <span className="cg-num" style={{ flexShrink: 0, fontSize: 11, textShadow: "none", color: ready ? "var(--wood-deep)" : "var(--cream)" }}>{word(a)}</span>
          </button>
        );
      })}
      <div style={{ display: "flex", alignItems: "center", gap: 6, height: 28 }}>
        <span className="cg-num" style={{ flex: 1, minWidth: 0, fontSize: 10, color: "var(--muted)", textShadow: "1px 1px 0 var(--ink)", whiteSpace: "nowrap" }}>Lv {hero.level} · xp {hero.xp}/{hero.next}</span>
        <button className="cg-btn cg-btn--slate" style={{ minHeight: 28, height: 28, minWidth: 0, padding: "0 7px", fontSize: 9, whiteSpace: "nowrap" }}>⇄ Change hero</button>
      </div>
    </div>
  );
}

// a hero who has just fallen tells you so without being asked: his medallion pulls out a short tag
const Fallen = ({ hero, i }) => (
  <span style={{ position: "relative", display: "flex", alignItems: "center", flexShrink: 0 }}>
    <span style={{ position: "relative", zIndex: 2, display: "flex" }}><Medal hero={hero} onTap={() => set({ state: "aim", sel: i })} /></span>
    <Ribbon>
      <span style={{ width: 72, display: "flex", flexDirection: "column", gap: 3, paddingRight: 4 }}>
        <span className="cg-display" style={{ fontSize: 9, color: "#e07a72", textShadow: "1px 1px 0 var(--ink)", whiteSpace: "nowrap" }}>{hero.short} fell</span>
        <span className="cg-bar" style={{ height: 6 }}><i style={{ width: `${Math.round(100 * hero.back)}%`, background: "var(--muted)" }} /></span>
        <span className="cg-num" style={{ fontSize: 9, lineHeight: 1, color: "var(--muted)", textShadow: "1px 1px 0 var(--ink)", whiteSpace: "nowrap" }}>back in {hero.respawn}s</span>
      </span>
    </Ribbon>
  </span>
);

// a crew is a square seal (people are round, the crown's tools square): the recharge drains down it with its seconds
function Seal({ crew, label, armed, onTap, children }) {
  const cooling = crew.sec > 0;
  return (
    <span style={{ position: "relative", display: "flex", alignItems: "center", flexShrink: 0 }}>
      <button className="cg-btn" disabled={cooling} aria-label={label} title={label} onClick={onTap}
        style={{ minWidth: D, width: D, minHeight: D - 2, height: D - 2, padding: 0, overflow: "hidden", zIndex: 2 }}>
        {cooling && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * Math.min(1, crew.frac))}%`, background: "rgba(20,12,22,0.5)" }} />}
        <span style={{ position: "relative", display: "flex", opacity: cooling ? 0.55 : 1 }}>{children}</span>
        {armed && <i aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3, background: CREAM }} />}
        {cooling && <span className="cg-num" style={{ position: "absolute", left: 0, right: 0, bottom: 3, textAlign: "center", fontSize: 12, color: "var(--cream)", textShadow: "1px 1px 0 var(--ink), -1px 1px 0 var(--ink), 1px -1px 0 var(--ink), -1px -1px 0 var(--ink)" }}>{crew.sec}s</span>}
      </button>
      {armed && (
        <span className="cg-panel" style={{ marginLeft: -4, height: 34, padding: "0 7px 0 9px", display: "flex", alignItems: "center", gap: 3, background: PICK, boxShadow: `inset 0 -3px 0 ${CREAM}, 0 3px 0 rgba(20,12,22,0.45)` }}>
          <span className="cg-display" style={{ fontSize: 9, color: "var(--cream)", textShadow: "1px 1px 0 var(--ink)", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 3 }}><FlagIcon size={10} />{crew.label}: tap the road</span>
        </span>
      )}
    </span>
  );
}

function Board({ s = 1, compact }) {
  const lab = useLab();
  const heroes = mockHeroes(lab), crews = mockCrews(lab);
  const [armed, setArmed] = useState(typeof location !== "undefined" ? new URLSearchParams(location.search).get("arm") : null);     // a crew waiting for its spot on the road (the lab has no state for it)
  const arm = (k) => { setArmed((a) => (a === k ? null : k)); set({ state: lab.state === "aim" || lab.state === "menu" ? "idle" : lab.state }); };
  return (
    <div className="cg-hud" style={{ position: "absolute", left: 0, top: 0, transform: `scale(${s})`, transformOrigin: "0 0", pointerEvents: "none" }}>
      <style>{CSS}</style>
      {/* a phone stacks gold over lives, so the band runs beside the gold chip; a tall screen lays its chips (gold, lives,
          the level's name) in one row, so there the band is the line under them */}
      <div style={{ position: "absolute", left: compact ? LEFT : 10, top: compact ? TOP : 58, display: "flex", alignItems: "center", gap: 7, pointerEvents: "auto", width: "max-content" }}>
        {heroes.map((h, i) => (h.picked ? <Card key={h.key} hero={h} i={i} preHorn={lab.state !== "fight"} />
          : h.dead ? <Fallen key={h.key} hero={h} i={i} />
          // while one hero is raised into his card only the others' FIGURES step back a shade (rim, tab and badge stay bright)
          : <Medal key={h.key} hero={h} dim={heroes.some((x) => x.picked)} onTap={() => { setArmed(null); set({ state: "aim", sel: i }); }} />))}
        {/* a notch of air, then the crown's crews */}
        <span aria-hidden style={{ width: 2, height: 26, background: "var(--ink)", opacity: 0.55, margin: "0 1px" }} />
        {crews.masons && <Seal crew={crews.masons} label="Call the masons: set a barricade" armed={armed === "masons"} onTap={() => arm("masons")}><PixHammer box={26} /></Seal>}
        <Seal crew={crews.militia} label="Call the militia" armed={armed === "militia"} onTap={() => arm("militia")}><EnemyIcon type={crews.militia.rig} box={30} /></Seal>
      </div>
    </div>
  );
}

// the tray's foot is EMPTY in this option: all of today's ~118 design px go back to the build grid and the tower menu
const Foot = () => null;

export default { Foot, Board, hideMenu: true };
