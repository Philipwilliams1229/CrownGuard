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
@keyframes htc-ready { 0%, 100% { box-shadow: 0 2px 0 var(--ink), 0 0 0 2px var(--gold); } 50% { box-shadow: 0 2px 0 var(--ink), 0 0 0 2px var(--gold), 0 0 0 4px rgba(255,243,210,0.6); } }
.htc-med { all: unset; box-sizing: border-box; position: relative; width: ${D}px; height: ${D}px; border-radius: 50%; flex-shrink: 0; cursor: pointer; display: block; box-shadow: 0 2px 0 var(--ink); -webkit-tap-highlight-color: transparent; }
.htc-med:active { transform: translateY(1px); }
.htc-med.htc-ready { animation: htc-ready 1.6s steps(4) infinite; }
.htc-coin.cg-btn { min-width: 40px; width: 40px; min-height: 40px; height: 40px; padding: 0; flex-direction: column; gap: 1px; overflow: hidden; }
`;

// the two ability pips on a medallion's lower left: gold = ready, grey = recharging, dark = asleep
const Pips = ({ hero }) => (
  <span aria-hidden style={{ position: "absolute", left: -2, bottom: 0, display: "flex", gap: 1 }}>
    {hero.abilities.map((a) => (
      <i key={a.id} style={{ width: 7, height: 7, boxSizing: "border-box", border: "1px solid var(--ink)", transform: "rotate(45deg)",
        background: a.state === "ready" ? "var(--gold-lt)" : a.state === "cooling" ? "#7d6f86" : "var(--slate-dk)" }} />
    ))}
  </span>
);

// one hero as a medallion: the rim is his health (or, fallen, how far back he is), the badge his level
function Medal({ hero, onTap, ring }) {
  const f = hero.dead ? hero.back : hero.hp / hero.maxHp;
  const C = 2 * Math.PI * 17.5;
  const ready = !hero.dead && hero.abilities.some((a) => a.state === "ready");
  return (
    <button className={`htc-med${ready && !ring ? " htc-ready" : ""}`} aria-label={`${hero.name}: command`} onClick={onTap}
      style={ring ? { boxShadow: "0 2px 0 var(--ink), 0 0 0 2px var(--gold-lt), 0 0 0 4px var(--ink)" } : undefined}>
      <svg width={D} height={D} viewBox="0 0 44 44" shapeRendering="crispEdges" style={{ position: "absolute", inset: 0, display: "block" }}>
        <circle cx="22" cy="22" r="22" fill="#241a26" />
        <circle cx="22" cy="22" r="17.5" fill="none" stroke="#1b141e" strokeWidth="5" />
        <circle cx="22" cy="22" r="17.5" fill="none" stroke={hero.dead ? "#b9ab93" : hpCol(f)} strokeWidth="5"
          strokeDasharray={`${C * Math.max(0, Math.min(1, f))} ${C}`} transform="rotate(-90 22 22)" />
        <circle cx="22" cy="22" r="15" fill="#241a26" />
        <circle cx="22" cy="22" r="13.5" fill={hero.dead ? "#1b141e" : "#3a2f40"} />
      </svg>
      <span style={{ position: "absolute", left: 8, top: 8, width: 28, height: 28, borderRadius: "50%", overflow: "hidden", display: "flex", alignItems: "flex-start", justifyContent: "center",
        filter: hero.dead ? "grayscale(1) brightness(0.45)" : "none" }}>
        {/* a bust, not the whole man: the figure is drawn large and the circle keeps his head and shoulders */}
        <span style={{ display: "flex", marginTop: 1, flexShrink: 0 }}><HeroFace hero={hero} box={40} /></span>
      </span>
      {hero.dead
        ? <span className="cg-num" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "var(--cream)", textShadow: "1px 1px 0 var(--ink), -1px 1px 0 var(--ink), 1px -1px 0 var(--ink), -1px -1px 0 var(--ink)" }}>{hero.respawn}</span>
        : <>
          <Pips hero={hero} />
          <span className="cg-num" style={{ position: "absolute", right: -3, bottom: -2, minWidth: 15, height: 13, boxSizing: "border-box", padding: "0 2px", background: "var(--slate)", border: "1px solid var(--ink)", boxShadow: "inset 1px 1px 0 var(--slate-lt)", fontSize: 9, lineHeight: "11px", textAlign: "center", color: "var(--gold-lt)", textShadow: "1px 1px 0 var(--ink)" }}>{hero.level}</span>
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
    ...(on ? { boxShadow: "inset 0 0 0 2px var(--gold), inset 3px 3px 0 var(--slate-dk), 0 3px 0 rgba(20,12,22,0.45)" } : {}) }}>{children}</span>
);

// the hero being commanded: his medallion pulls out a card in the same band (name, health, both abilities, the menu's key)
function Card({ hero, i }) {
  const f = hero.hp / hero.maxHp;
  return (
    <span style={{ position: "relative", display: "flex", alignItems: "center", flexShrink: 0 }}>
      <span style={{ position: "relative", zIndex: 2, display: "flex" }}><Medal hero={hero} ring onTap={() => set({ state: "idle" })} /></span>
      <Ribbon on={hero.aiming}>
        <span style={{ width: 74, display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
          {hero.aiming
            ? <span className="cg-display" style={{ fontSize: 9, color: "var(--gold-lt)", textShadow: "1px 1px 0 var(--ink)", display: "flex", alignItems: "center", gap: 3, whiteSpace: "nowrap" }}><FlagIcon size={10} />Tap the road</span>
            : <span className="cg-display" style={{ fontSize: 10, textShadow: "1px 1px 0 var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{hero.short}</span>}
          <span className="cg-bar" style={{ height: 8 }}><i style={{ width: `${Math.round(100 * f)}%`, background: hpCol(f) }} /></span>
          <span className="cg-num" style={{ fontSize: 9, lineHeight: 1, color: "var(--muted)", textShadow: "1px 1px 0 var(--ink)", whiteSpace: "nowrap" }}>{hero.hp}<span style={{ opacity: 0.7 }}>/{hero.maxHp}</span></span>
        </span>
        {hero.abilities.map((a) => <Coin key={a.id} a={a} onFire={() => set({ state: "idle" })} />)}
        <button className={`cg-btn cg-btn--slate${hero.menu ? " is-on" : ""}`} aria-label={hero.menu ? "Close his menu" : "More: his abilities in words, change hero"}
          style={{ minWidth: 24, width: 24, minHeight: 40, height: 40, padding: 0, fontSize: 13 }} onClick={() => set({ state: hero.menu ? "aim" : "menu", sel: i })}>
          {hero.menu ? <CloseIcon size={10} /> : <span style={{ lineHeight: 0.5, letterSpacing: 0, transform: "rotate(90deg)" }}>···</span>}
        </button>
      </Ribbon>
      {hero.menu && <Menu hero={hero} />}
    </span>
  );
}

// the only piece that leaves the band: the full menu, hung under the card (ability names and tales, xp, Change hero)
function Menu({ hero }) {
  const words = (a) => a.state === "ready" ? (a.aim === "none" ? "Ready: tap to use" : a.aim === "foe" ? "Ready: tap a foe" : "Ready: tap to aim")
    : a.state === "cooling" ? `Recharging, ${a.sec}s` : a.state === "locked" ? `Wakes at level ${a.unlock}` : "Hero is down";
  return (
    <div className="cg-panel" style={{ position: "absolute", left: D / 2, right: 0, top: D + 2, padding: 5, display: "flex", flexDirection: "column", gap: 4, pointerEvents: "auto" }}>
      {hero.abilities.map((a) => {
        const ready = a.state === "ready";
        const desc = (HERO_ABILITIES[hero.key] || []).find((x) => x.id === a.id)?.desc;
        return (
          <button key={a.id} className={`cg-btn ${ready ? "cg-btn--gold" : "cg-btn--slate is-off"}`} disabled={!ready} onClick={() => set({ state: "idle" })}
            style={{ width: "100%", minHeight: 40, padding: "3px 6px 4px", flexDirection: "column", alignItems: "flex-start", gap: 1, textAlign: "left", overflow: "hidden" }}>
            <span className="cg-display" style={{ fontSize: 11, display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>{a.state === "locked" ? <LockIcon size={11} /> : abilIcon(a.id, 12)} {a.name}</span>
            <span className="cg-num" style={{ fontSize: 9, textShadow: "none", color: ready ? "var(--wood-deep)" : "var(--gold-lt)" }}>{words(a)}</span>
            {desc && <span style={{ fontFamily: "var(--body)", textShadow: "none", fontSize: 9, lineHeight: 1.2, alignSelf: "stretch", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: ready ? "var(--wood-deep)" : "var(--muted)" }}>{desc}</span>}
          </button>
        );
      })}
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <span className="cg-num" style={{ fontSize: 9, color: "var(--muted)", textShadow: "1px 1px 0 var(--ink)", whiteSpace: "nowrap" }}>Lv {hero.level} · xp {hero.xp}/{hero.next}</span>
          <span className="cg-bar" style={{ height: 5 }}><i style={{ width: `${Math.round(100 * Math.min(1, hero.xp / hero.next))}%`, background: "var(--blue)" }} /></span>
        </span>
        <button className="cg-btn cg-btn--slate" style={{ minHeight: 40, minWidth: 0, padding: "0 7px", fontSize: 9, lineHeight: 1.1, flexDirection: "column", gap: 0 }}><span>Change</span><span>hero</span></button>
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
      <button className={`cg-btn${armed ? " is-on" : ""}`} disabled={cooling} aria-label={label} title={label} onClick={onTap}
        style={{ minWidth: D, width: D, minHeight: D - 2, height: D - 2, padding: 0, overflow: "hidden", zIndex: 2 }}>
        {cooling && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * Math.min(1, crew.frac))}%`, background: "rgba(20,12,22,0.5)" }} />}
        <span style={{ position: "relative", display: "flex", opacity: cooling ? 0.55 : 1 }}>{children}</span>
        {cooling && <span className="cg-num" style={{ position: "absolute", left: 0, right: 0, bottom: 3, textAlign: "center", fontSize: 12, color: "var(--cream)", textShadow: "1px 1px 0 var(--ink), -1px 1px 0 var(--ink), 1px -1px 0 var(--ink), -1px -1px 0 var(--ink)" }}>{crew.sec}s</span>}
      </button>
      {armed && (
        <span className="cg-panel" style={{ marginLeft: -4, height: 34, padding: "0 7px 0 9px", display: "flex", alignItems: "center", gap: 3, boxShadow: "inset 0 0 0 2px var(--gold), 0 3px 0 rgba(20,12,22,0.45)" }}>
          <span className="cg-display" style={{ fontSize: 9, color: "var(--gold-lt)", textShadow: "1px 1px 0 var(--ink)", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 3 }}><FlagIcon size={10} />{crew.label}: tap the road</span>
        </span>
      )}
    </span>
  );
}

function Board({ s = 1, compact }) {
  const lab = useLab();
  const heroes = mockHeroes(lab), crews = mockCrews(lab);
  const [armed, setArmed] = useState(null);     // a crew waiting for its spot on the road (the lab has no state for it)
  const arm = (k) => { setArmed((a) => (a === k ? null : k)); set({ state: lab.state === "aim" || lab.state === "menu" ? "idle" : lab.state }); };
  return (
    <div className="cg-hud" style={{ position: "absolute", left: 0, top: 0, transform: `scale(${s})`, transformOrigin: "0 0", pointerEvents: "none" }}>
      <style>{CSS}</style>
      {/* a phone stacks gold over lives, so the band runs beside the gold chip; a tall screen lays its chips (gold, lives,
          the level's name) in one row, so there the band is the line under them */}
      <div style={{ position: "absolute", left: compact ? LEFT : 10, top: compact ? TOP : 58, display: "flex", alignItems: "center", gap: 7, pointerEvents: "auto", width: "max-content" }}>
        {heroes.map((h, i) => (h.picked ? <Card key={h.key} hero={h} i={i} />
          : h.dead ? <Fallen key={h.key} hero={h} i={i} />
          // while one hero is raised into his card the others step back a shade (still whole, still tappable)
          : <span key={h.key} style={{ display: "flex", filter: heroes.some((x) => x.picked) ? "brightness(0.82) saturate(0.85)" : "none" }}><Medal hero={h} onTap={() => { setArmed(null); set({ state: "aim", sel: i }); }} /></span>))}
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
