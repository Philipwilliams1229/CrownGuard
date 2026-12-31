// The hero rail (owner, 2026-12-11: option E of the hero tray round, art/briefs/hero-tray.md, "pinned to the bottom
// of the screen, like the other menu"). Every hero on the field is one even square tile in a column down the board's
// RIGHT edge, over the castle band, standing on the screen's foot; under them, after a gap, the Masons and the militia.
// The column is sized to fit below the gate (the road's last point) when it can, 48 design px a tile down to 34;
// when it can't, it runs past the gate at the size that fits.
// A tile: the hero's figure, his level (cream) top left, ONE corner tab (gold with the count of abilities ready,
// slate filling while they cool, none when locked or down), health along the foot; down, a shutter lifts as he comes
// back with the seconds on it. Gold means only "ready". Tapping a tile picks that hero (the War Room's PICKED look,
// a step out to the left, the others' figures dimmed) and opens his menu, fanned out to the left over the board: his
// name and level, Change hero before the first horn, his abilities. Picking him also arms his move (openHeroMenu).
import { useState } from "react";
import { HEROES } from "../data/bands.js";
import { PTS } from "../engine/path.js";
import EnemyIcon from "./EnemyIcon.jsx";
import { hasRig } from "../render/rigs.js";
import PixHammer from "./PixHammer.jsx";
import { LockIcon, FlagIcon } from "./hud/icons.jsx";

const GAP = 6;          // between tiles (they float apart: ground shows between)
const SPLIT = 14;       // between the heroes and the crews
const EDGE = 6;         // from the screen's edges (design px)
const FANH = 150;       // the open fan's height (design px, Change hero included)
const GATE = 30;        // half the gate's height kept clear round the road's end (board units)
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
    <button data-teach="hero" aria-label={`${h.name}: move and abilities`} title={HEROES[h.key]?.blurb}
      className="cg-btn cg-btn--slate"
      style={{ width: t, height: t, minWidth: t, minHeight: t, padding: 0, position: "relative", overflow: "visible", flexShrink: 0, pointerEvents: "auto", ...FLOAT,
        ...(picked ? { background: "#4a5162", boxShadow: `inset 0 -3px 0 ${CREAM}, 0 3px 0 rgba(20,12,22,0.45)` } : null) }}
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
        <span className="cg-well" style={{ position: "absolute", right: "calc(100% + 8px)", top: "50%", transform: "translateY(-50%)", padding: "2px 4px", display: "flex", alignItems: "center", gap: 3, background: "var(--slate)", whiteSpace: "nowrap" }}>
          <FlagIcon size={11} /><span className="cg-display" style={{ fontSize: 9, color: "var(--cream)" }}>MOVE</span>
        </span>
      )}
    </button>
  );
}

function CrewTile({ kind, c, t, on, onTap }) {
  const cooling = c.sec > 0;
  return (
    <button data-teach={kind} aria-label={kind === "masons" ? "Call the masons: set a barricade" : "Call the militia"} title={c.title}
      className={["cg-btn", on && "is-on"].filter(Boolean).join(" ")} disabled={cooling}
      style={{ width: t, height: t, minWidth: t, minHeight: t, padding: 0, position: "relative", overflow: "hidden", flexShrink: 0, pointerEvents: "auto", ...FLOAT }}
      onClick={onTap}>
      <span style={{ position: "relative", zIndex: 2, marginTop: cooling ? -8 : 0, display: "flex" }}>
        {kind === "masons" ? <PixHammer box={t - 18} /> : hasRig(c.rig) ? <EnemyIcon warm type={c.rig} box={t - 12} /> : <span style={{ fontSize: 18 }}>{c.icon}</span>}
      </span>
      {cooling && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * Math.min(1, c.frac))}%`, background: "rgba(20,12,22,0.5)" }} />}
      {cooling && <span className="cg-num" style={{ position: "absolute", left: 0, right: 0, bottom: 3, zIndex: 3, textAlign: "center", fontSize: 10, textShadow: "1px 1px 0 var(--ink)" }}>{c.sec}s</span>}
    </button>
  );
}

// the picked hero's menu, fanned out to the left of his tile (up from it when the screen below is short)
function Fan({ h, up, icons, others, onFire, onSwap }) {
  const [swapOpen, setSwapOpen] = useState(false);
  const row = { width: 150, minHeight: 40, height: 40, padding: "0 6px 0 4px", gap: 6, justifyContent: "flex-start", position: "relative", overflow: "hidden", pointerEvents: "auto" };
  const list = up ? [...h.abilities].reverse() : h.abilities;
  const swapRow = (h.canSwap || h.swapping) && (
    <div key="swap" data-teach="swap" style={{ display: "flex", alignItems: "center", gap: 4, pointerEvents: "auto" }}>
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
    <div style={{ position: "absolute", right: "calc(100% + 12px)", ...(up ? { bottom: -4 } : { top: -4 }), transform: `scale(${1 / 1.12})`, transformOrigin: up ? "bottom right" : "top right" }}>
      <div className="cg-pop" style={{ display: "flex", flexDirection: up ? "column-reverse" : "column", alignItems: "flex-end", gap: 4, transformOrigin: up ? "bottom right" : "top right" }}>
        {/* his name and level, and under them his experience toward the next level as a gold bar (owner, 2026-12-11) */}
        <span className="cg-label" style={{ alignSelf: "flex-end", padding: "3px 6px 4px", background: "var(--slate)", border: "2px solid var(--ink)", fontSize: 10, whiteSpace: "nowrap",
          display: "flex", flexDirection: "column", alignItems: "stretch", gap: 3 }}>
          <span>{h.name} · Lv <span className="cg-num" style={{ fontSize: 10, textShadow: "1px 1px 0 var(--ink)" }}>{h.level}</span></span>
          <span className="cg-bar" title={h.maxLevel ? "Highest level" : `xp ${h.xp}/${h.next}`} style={{ height: 5 }}>
            <i style={{ width: h.maxLevel ? "100%" : `${Math.round(100 * Math.min(1, h.xp / Math.max(1, h.next)))}%`, background: "var(--gold)" }} />
          </span>
        </span>
        {swapRow}
        {(up ? list.slice().reverse() : list).map((a) => {
          const ready = a.state === "ready";
          const sub = ready ? (a.aim === "none" ? "tap to use" : a.aim === "foe" ? "tap, then a foe" : "tap, then aim")
            : a.state === "cooling" ? `${a.sec}s` : a.state === "locked" ? `wakes at Lv ${a.unlock}` : "hero is down";
          return (
            <button key={a.id} data-teach={`ability-${a.id}`} title={a.desc} className={["cg-btn", ready ? "cg-btn--gold" : "cg-btn--slate is-off"].join(" ")} disabled={!ready} style={row} onClick={() => onFire(a)}>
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

// heroes: the live list, hud.rail (ui/hud/live.jsx); open: the id of the hero whose menu is open (or null); moving: the id whose move is armed;
// crews: [["masons" | "militia", { sec, frac, rig, icon, title, on }]]; board: boardCss; s: the HUD's scale
export default function HeroRail({ heroes, open, moving, crews, board, s, icons, onHero, onFire, onSwap, onCrew }) {
  if (!board?.vw || (!heroes.length && !crews.length)) return null;
  const k = board.w / 840;                                     // css px a board unit
  const top = Math.max(0, board.y) + EDGE * s;
  const bot = (board.ch || board.y + (board.vh ?? board.h)) - EDGE * s;   // the screen's foot, level with the wave button
  const right = board.x + board.vw - EDGE * s;
  const end = PTS[PTS.length - 1];
  const gy = end ? board.y + end[1] * (board.h / 560) : null;
  const segs = gy == null ? [[top, bot]] : [[top, Math.max(top, gy - GATE * k)], [Math.min(bot, gy + GATE * k), bot]];
  const nh = heroes.length, nc = crews.length;
  const need = (n, t) => (n ? n * t + (n - 1) * GAP : 0);
  const both = (t) => need(nh, t) + (nh && nc ? SPLIT : 0) + need(nc, t);
  const fitT = (room, f) => { for (let t = 48; t >= 34; t--) if (f(t) <= room) return t; return 0; };
  const len = ([a, b]) => (b - a) / s;
  let t = fitT(len(segs[segs.length - 1]), both);
  if (!t) t = fitT(len([top, bot]), both) || 34;
  const runTop = bot - (both(t) + 5) * s;
  const pickedAny = heroes.some((h) => h.id === open);
  const heroTiles = heroes.map((h, i) => {
    const picked = h.id === open;
    const tileTop = runTop + (2 + i * (t + GAP)) * s;
    const up = bot - tileTop < FANH * s;
    const others = Object.keys(HEROES).filter((key) => !heroes.some((x) => x.key === key));
    return (
      <div key={h.id} style={{ position: "relative", display: "flex", zIndex: picked ? 2 : 1,
        transform: picked ? "translateX(-12px) scale(1.12)" : "none", transformOrigin: "center right" }}>
        {picked && <span aria-hidden style={{ position: "absolute", right: -9, top: "50%", width: 0, height: 0, transform: "translateY(-50%)",
          borderTop: "6px solid transparent", borderBottom: "6px solid transparent", borderRight: `6px solid ${CREAM}` }} />}
        <HeroTile h={h} t={t} picked={picked} dim={pickedAny && !picked} onTap={() => onHero(h.id)} />
        {picked && <Fan h={h} up={up} icons={icons} others={others} onFire={(a) => onFire(h.id, a)} onSwap={(key) => onSwap(h.id, key)} />}
      </div>
    );
  });
  const crewTiles = crews.map(([kind, c]) => <CrewTile key={kind} kind={kind} c={c} t={t} on={c.on} onTap={() => onCrew(kind)} />);
  return (
    <div style={{ position: "absolute", right: `calc(100% - ${right}px)`, bottom: `calc(100% - ${bot}px)`, transform: `scale(${s})`, transformOrigin: "bottom right" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: GAP, padding: "2px 2px 3px" }}>
        {heroTiles}
        {nh > 0 && nc > 0 && <span aria-hidden style={{ height: SPLIT - 2 * GAP, flexShrink: 0 }} />}
        {crewTiles}
      </div>
    </div>
  );
}
