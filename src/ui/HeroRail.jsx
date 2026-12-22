// The heroes and the call-ins, in one row with the horn and the speed button along the screen's foot (owner,
// 2026-12-22: "One cohesive row", "the same size and design from the two on the left"; before, a column down the
// board's right edge). The caller renders it INSIDE that row, after the speed button. A tile per hero, then the
// Masons and the militia, each TILE wide, the speed button's square; they shrink (never under MIN) only when the
// whole row would not fit in `room`.
// A tile: the hero's figure, his level (cream) top left, ONE corner tab (gold with the count of abilities ready,
// slate filling while they cool, none when locked or down), health along the foot; down, a shutter lifts as he comes
// back with the seconds on it. Tapping a tile picks that hero (the pressed look every button of the row shares) and
// opens his menu over it: his name and level, Change hero before the first horn, his abilities. Picking him also
// arms his move (openHeroMenu).
import { useLayoutEffect, useRef, useState } from "react";
import { HEROES } from "../data/bands.js";
import EnemyIcon from "./EnemyIcon.jsx";
import { hasRig } from "../render/rigs.js";
import PixHammer from "./PixHammer.jsx";
import { LockIcon, FlagIcon } from "./hud/icons.jsx";

const GAP = 6;          // between tiles, as between the horn and the speed button
const TILE = 54, MIN = 34;   // the speed button's square (design px), and the least it shrinks to
const FAN_W = 150;      // the open menu's width
const hpCol = (f) => (f > 0.5 ? "#7ad06a" : f > 0.25 ? "#e8c14a" : "#e07a72");
const CREAM = "#e8e0c8";
const FLOAT = { outline: "2px solid var(--ink)", boxShadow: "0 3px 0 rgba(20,12,22,0.45)" };

const Face = ({ heroKey, box }) => {
  const h = HEROES[heroKey];
  return hasRig(h?.rig) ? <EnemyIcon type={h.rig} box={box} /> : <span style={{ fontSize: Math.round(box * 0.55) }}>{h?.icon}</span>;
};

// ONE corner tab: gold with the COUNT of ready abilities; slate filling from the bottom while all cool; none if locked only
function Tab({ abilities }) {
  const ready = abilities.filter((a) => a.state === "ready").length;
  const cool = abilities.filter((a) => a.state === "cooling");
  if (!ready && !cool.length) return null;
  const fill = cool.length ? Math.max(...cool.map((a) => 1 - Math.min(1, a.frac || 0))) : 0;
  return (
    <span aria-hidden style={{ position: "absolute", top: 2, right: 2, width: 16, height: 14, boxSizing: "border-box", zIndex: 3, overflow: "hidden",
      border: "1px solid var(--ink)", background: ready ? "var(--gold)" : "var(--slate-dk)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {!ready && <i style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * fill)}%`, background: "#8a7a92" }} />}
      {ready > 0 && <span className="cg-num" style={{ fontFamily: "var(--numeric)", fontSize: 12, lineHeight: 1, color: "var(--wood-deep)", textShadow: "none" }}>{ready}</span>}
    </span>
  );
}

function HeroTile({ h, t, dim, picked, moving, onTap }) {
  const hpf = h.dead ? 0 : h.hp / h.maxHp;
  return (
    <button aria-label={`${h.name}: move and abilities`} title={HEROES[h.key]?.blurb}
      className={["cg-btn", picked && "is-on"].filter(Boolean).join(" ")}
      style={{ width: t, height: t, minWidth: t, minHeight: t, padding: 0, position: "relative", overflow: "visible", flexShrink: 0, pointerEvents: "auto" }}
      onClick={onTap}>
      <span style={{ position: "absolute", inset: 2, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
        filter: h.dead ? "grayscale(1) brightness(0.55)" : dim ? "brightness(0.72) saturate(0.8)" : "none" }}>
        <span style={{ marginTop: -4 }}><Face heroKey={h.key} box={t - 10} /></span>
      </span>
      <span className="cg-num" style={{ position: "absolute", left: 2, top: 2, zIndex: 3, fontSize: 13, color: "var(--cream)", textShadow: "1px 1px 0 var(--ink)" }}>{h.level}</span>
      {!h.dead && <Tab abilities={h.abilities} />}
      <span className="cg-bar" style={{ position: "absolute", left: 2, right: 2, bottom: 2, height: 6, zIndex: 3 }}>
        <i style={{ width: `${Math.round(100 * hpf)}%`, background: hpCol(hpf) }} />
      </span>
      {h.dead && (<>
        <span aria-hidden style={{ position: "absolute", left: 2, right: 2, top: 2, zIndex: 2, height: `calc(${Math.round(100 * (1 - h.back))}% - 4px)`,
          background: "rgba(20,12,22,0.55)", borderBottom: "2px solid rgba(240,210,120,0.85)" }} />
        <span className="cg-num" style={{ position: "absolute", left: 0, right: 0, top: 8, bottom: "45%", zIndex: 4, display: "flex", alignItems: "center", justifyContent: "center", fontSize: t > 42 ? 15 : 13, color: "#e07a72" }}>{h.respawn}</span>
      </>)}
      {moving && (
        <span className="cg-well" style={{ position: "absolute", left: "50%", bottom: "calc(100% + 3px)", transform: "translateX(-50%)", padding: "2px 4px", display: "flex", alignItems: "center", gap: 3, background: "var(--slate)", whiteSpace: "nowrap" }}>
          <FlagIcon size={11} /><span className="cg-display" style={{ fontSize: 9, color: "var(--cream)" }}>MOVE</span>
        </span>
      )}
    </button>
  );
}

function CrewTile({ kind, c, t, on, onTap }) {
  const cooling = c.sec > 0;
  return (
    <button aria-label={kind === "masons" ? "Call the masons: set a barricade" : "Call the militia"} title={c.title}
      className={["cg-btn", on && "is-on"].filter(Boolean).join(" ")} disabled={cooling}
      style={{ width: t, height: t, minWidth: t, minHeight: t, padding: 0, position: "relative", overflow: "hidden", flexShrink: 0, pointerEvents: "auto" }}
      onClick={onTap}>
      <span style={{ position: "relative", zIndex: 2, marginTop: cooling ? -8 : 0, display: "flex" }}>
        {kind === "masons" ? <PixHammer box={t - 18} /> : hasRig(c.rig) ? <EnemyIcon type={c.rig} box={t - 12} /> : <span style={{ fontSize: 18 }}>{c.icon}</span>}
      </span>
      {cooling && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * Math.min(1, c.frac))}%`, background: "rgba(20,12,22,0.5)" }} />}
      {cooling && <span className="cg-num" style={{ position: "absolute", left: 0, right: 0, bottom: 3, zIndex: 3, textAlign: "center", fontSize: 10, textShadow: "1px 1px 0 var(--ink)" }}>{c.sec}s</span>}
    </button>
  );
}

// the picked hero's menu, opened above his tile; `shift` slides it left so it never leaves the row's room
function Fan({ h, shift, icons, others, onFire, onSwap }) {
  const [swapOpen, setSwapOpen] = useState(false);
  const row = { width: 150, minHeight: 40, height: 40, padding: "0 6px 0 4px", gap: 6, justifyContent: "flex-start", position: "relative", overflow: "hidden", pointerEvents: "auto" };
  const swapRow = (h.canSwap || h.swapping) && (
    <div key="swap" style={{ display: "flex", alignItems: "center", gap: 4, pointerEvents: "auto" }}>
      {swapOpen && !h.swapping && others.map((key) => (
        <button key={key} className="cg-btn cg-btn--slate" title={`${HEROES[key].name} ${HEROES[key].title || ""}`} aria-label={`Change hero to ${HEROES[key].name}`}
          style={{ width: 36, height: 36, minWidth: 36, minHeight: 36, padding: 0, ...FLOAT }} onClick={() => { setSwapOpen(false); onSwap(key); }}>
          <Face heroKey={key} box={28} />
        </button>
      ))}
      <button className={["cg-btn", h.swapping ? "cg-btn--slate is-off" : swapOpen ? "cg-btn--parch" : "cg-btn--slate"].join(" ")} disabled={h.swapping || !others.length}
        style={{ ...row, height: 28, minHeight: 28, width: 104, fontSize: 9, justifyContent: "center" }} onClick={() => setSwapOpen((v) => !v)}>
        {h.swapping ? "Changing…" : "Change hero"}
      </button>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: -shift, bottom: "calc(100% + 8px)" }}>
      <div className="cg-pop" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, transformOrigin: "bottom left" }}>
        {/* his name and level, and under them his experience toward the next level as a gold bar (owner, 2026-12-11) */}
        <span className="cg-label" style={{ padding: "3px 6px 4px", background: "var(--slate)", border: "2px solid var(--ink)", fontSize: 10, whiteSpace: "nowrap",
          display: "flex", flexDirection: "column", alignItems: "stretch", gap: 3 }}>
          <span>{h.name} · Lv <span className="cg-num" style={{ fontSize: 10, textShadow: "1px 1px 0 var(--ink)" }}>{h.level}</span></span>
          <span className="cg-bar" title={h.maxLevel ? "Highest level" : `xp ${h.xp}/${h.next}`} style={{ height: 5 }}>
            <i style={{ width: h.maxLevel ? "100%" : `${Math.round(100 * Math.min(1, h.xp / Math.max(1, h.next)))}%`, background: "var(--gold)" }} />
          </span>
        </span>
        {swapRow}
        {h.abilities.map((a) => {
          const ready = a.state === "ready";
          const sub = ready ? (a.aim === "none" ? "tap to use" : a.aim === "foe" ? "tap, then a foe" : "tap, then aim")
            : a.state === "cooling" ? `${a.sec}s` : a.state === "locked" ? `wakes at Lv ${a.unlock}` : "hero is down";
          return (
            <button key={a.id} title={a.desc} className={["cg-btn", ready ? "cg-btn--gold" : "cg-btn--slate is-off"].join(" ")} disabled={!ready} style={row} onClick={() => onFire(a)}>
              {a.state === "cooling" && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * Math.min(1, a.frac))}%`, background: "rgba(20,12,22,0.4)" }} />}
              <span className="cg-well" style={{ width: 28, height: 28, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
                background: ready ? "var(--gold-dk)" : "var(--slate-in)" }}>
                {a.state === "locked" ? <LockIcon size={12} /> : icons(a.id, 15)}
              </span>
              <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2, minWidth: 0, position: "relative" }}>
                <span style={{ fontSize: 10, whiteSpace: "nowrap", color: ready ? "var(--wood-deep)" : undefined, textShadow: ready ? "none" : undefined }}>{a.name}</span>
                <span className="cg-num" style={{ fontSize: 9, textShadow: "none", color: ready ? "var(--wood-deep)" : "var(--gold-lt)", whiteSpace: "nowrap" }}>{sub}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// heroes: ui.heroes; open: the id of the hero whose menu is open (or null); moving: the id whose move is armed;
// crews: [["masons" | "militia", { sec, frac, rig, icon, title, on }]]; room: the whole row's width (design px)
export default function HeroRail({ heroes, open, moving, crews, room, icons, onHero, onFire, onSwap, onCrew }) {
  // how much of the row the horn and the speed button take before us
  const ref = useRef(null);
  const [used, setUsed] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { const x = ref.current ? ref.current.offsetLeft : 0; if (Math.abs(x - used) > 1) setUsed(x); });
  const n = heroes.length + crews.length;
  if (!n) return null;
  const t = Math.max(MIN, Math.min(TILE, Math.floor((room - used - (n - 1) * GAP) / n)));
  const pickedAny = heroes.some((h) => h.id === open);
  return (
    <div ref={ref} style={{ display: "flex", alignItems: "flex-end", gap: GAP }}>
      {heroes.map((h, i) => {
        const picked = h.id === open;
        const x = used + i * (t + GAP);
        const others = Object.keys(HEROES).filter((key) => !heroes.some((o) => o.key === key));
        return (
          <div key={h.id} style={{ position: "relative", display: "flex", zIndex: picked ? 2 : 1 }}>
            <HeroTile h={h} t={t} picked={picked} dim={pickedAny && !picked} onTap={() => onHero(h.id)} />
            {picked && <Fan h={h} shift={Math.max(0, x + FAN_W - room)} icons={icons} others={others} onFire={(a) => onFire(h.id, a)} onSwap={(key) => onSwap(h.id, key)} />}
          </div>
        );
      })}
      {crews.map(([kind, c]) => <CrewTile key={kind} kind={kind} c={c} t={t} on={c.on} onTap={() => onCrew(kind)} />)}
    </div>
  );
}
