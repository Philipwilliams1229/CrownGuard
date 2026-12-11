// The hero tray concept round, option B FIXED (Fable's fix, art/briefs/hero-tray.md): one corner tab for ability
// state, cream level digit, War Room PICKED, only figures dim, no cg-horn, tiles float with no backing panel.
// Option B: THE BOARD'S EDGE.
// The heroes and the two crews leave the tray for one slim rail along the BOTTOM edge of the board, on the
// wave chip's own baseline, starting right after its speed button and never running past ~70% of the board's
// width (the castle band and the gate stay clear whatever the board). Why the bottom: the left edge holds the
// purse and, on most boards, the foes' cave; the top holds the "next tap" ribbon; the right is the castle. The
// bottom-left corner is already where the player's thumb works the wave, so the rail joins it.
// Each tile: the real figure, level in its corner, a health bar along its foot, one corner tab (gold with the count of ready abilities).
// The picked hero's abilities fan UP out of his tile. The tray's foot is empty: the grid keeps all its height.
import { useEffect, useRef, useState } from "react";
import { useLab, mockHeroes, mockCrews, HeroFace, EnemyIcon, PixHammer, FlagIcon, abilIcon } from "./herotray-kit.jsx";
import { LockIcon } from "/src/ui/hud/icons.jsx";

const GAP = 6;          // between tiles (they float apart: ground shows between)
const MAX_X = 600 / 840; // the rail never runs past this much of the board (the wall face is at 738)
const hpCol = (f) => (f > 0.5 ? "#7ad06a" : f > 0.25 ? "#e8c14a" : "#e07a72");
const CREAM = "#e8e0c8";
const FLOAT = { outline: "2px solid var(--ink)", boxShadow: "0 3px 0 rgba(20,12,22,0.45)" };
const lab = (p) => window.setFoot && window.setFoot(p);

// where the wave chip's row ends, read off the page (in the build the rail would sit in that row's own flex)
function useWaveRow(layer) {
  const [r, setR] = useState(null);
  useEffect(() => {
    const read = () => {
      const btn = document.querySelector('button[aria-label^="Sound the horn"], button[aria-label^="Wave "]');
      const row = btn?.parentElement?.parentElement, me = layer.current;
      if (!row || !me) return;
      const a = row.getBoundingClientRect(), b = me.getBoundingClientRect();
      const nx = { right: a.right - b.left, bottom: b.bottom - a.bottom, h: a.height };
      setR((o) => (o && o.right === nx.right && o.bottom === nx.bottom && o.h === nx.h ? o : nx));
    };
    read();
    const id = setInterval(read, 400);
    return () => clearInterval(id);
  }, [layer]);
  return r;
}

// ONE corner tab: gold with the COUNT of ready abilities; slate filling from the bottom while all cool; none if locked only
function Tab({ abilities }) {
  const ready = abilities.filter((a) => a.state === "ready").length;
  const cool = abilities.filter((a) => a.state === "cooling");
  if (!ready && !cool.length) return null;
  const fill = cool.length ? Math.max(...cool.map((a) => 1 - a.frac)) : 0;
  return (
    <span aria-hidden style={{ position: "absolute", top: 2, right: 2, width: 16, height: 14, boxSizing: "border-box", zIndex: 3, overflow: "hidden",
      border: "1px solid var(--ink)", background: ready ? "var(--gold)" : "var(--slate-dk)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {!ready && <i style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * fill)}%`, background: "#8a7a92" }} />}
      {ready > 0 && <span className="cg-num" style={{ fontFamily: "var(--numeric)", fontSize: 12, lineHeight: 1, color: "var(--wood-deep)", textShadow: "none" }}>{ready}</span>}
    </span>
  );
}

function HeroTile({ h, i, t, dim }) {
  const hpf = h.dead ? 0 : h.hp / h.maxHp;
  return (
    <button aria-label={`${h.name}: move and abilities`}
      className="cg-btn cg-btn--slate"
      style={{ width: t, height: t, minWidth: t, minHeight: t, padding: 0, position: "relative", overflow: "visible", flexShrink: 0, pointerEvents: "auto", ...FLOAT,
        ...(h.picked ? { background: "#4a5162", boxShadow: `inset 0 -3px 0 ${CREAM}, 0 3px 0 rgba(20,12,22,0.45)` } : null) }}
      onClick={() => lab(h.menu ? { state: "idle" } : { state: "menu", sel: i })}>
      <span style={{ position: "absolute", inset: 2, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
        filter: h.dead ? "grayscale(1) brightness(0.55)" : dim ? "brightness(0.72) saturate(0.8)" : "none" }}>
        <span style={{ marginTop: -4 }}><HeroFace hero={h} box={t - 10} /></span>
      </span>
      {/* level, top left */}
      <span className="cg-num" style={{ position: "absolute", left: 2, top: 2, zIndex: 3, fontSize: 13, color: "var(--cream)", textShadow: "1px 1px 0 var(--ink)" }}>{h.level}</span>
      {!h.dead && <Tab abilities={h.abilities} />}
      {/* health along the foot */}
      <span className="cg-bar" style={{ position: "absolute", left: 2, right: 2, bottom: 2, height: 6, zIndex: 3 }}>
        <i style={{ width: `${Math.round(100 * hpf)}%`, background: hpCol(hpf) }} />
      </span>
      {/* down: the shutter lifts as he comes back, the seconds on it */}
      {h.dead && (<>
        <span aria-hidden style={{ position: "absolute", left: 2, right: 2, top: 2, zIndex: 2, height: `calc(${Math.round(100 * (1 - h.back))}% - 4px)`,
          background: "rgba(20,12,22,0.55)", borderBottom: "2px solid rgba(240,210,120,0.85)" }} />
        <span className="cg-num" style={{ position: "absolute", left: 0, right: 0, top: 8, bottom: "45%", zIndex: 4, display: "flex", alignItems: "center", justifyContent: "center", fontSize: t > 42 ? 15 : 13, color: "#e07a72" }}>{h.respawn}</span>
      </>)}
      {/* aiming the move: a flag over his tile */}
      {h.aiming && (
        <span className="cg-well" style={{ position: "absolute", left: "50%", bottom: "calc(100% + 5px)", transform: "translateX(-50%)", padding: "2px 4px", display: "flex", alignItems: "center", gap: 3, background: "var(--slate)", whiteSpace: "nowrap" }}>
          <FlagIcon size={11} /><span className="cg-display" style={{ fontSize: 9, color: "var(--cream)" }}>MOVE</span>
        </span>
      )}
    </button>
  );
}

function CrewTile({ kind, c, t }) {
  const cooling = c.sec > 0;
  return (
    <button aria-label={kind === "masons" ? "Call the masons: set a barricade" : "Call the militia"}
      className="cg-btn" disabled={cooling}
      style={{ width: t, height: t, minWidth: t, minHeight: t, padding: 0, position: "relative", overflow: "hidden", flexShrink: 0, pointerEvents: "auto", filter: cooling ? "none" : undefined, ...FLOAT }}>
      <span style={{ position: "relative", zIndex: 2, marginTop: cooling ? -8 : 0, display: "flex" }}>
        {kind === "masons" ? <PixHammer box={t - 18} /> : <EnemyIcon type={c.rig} box={t - 12} />}
      </span>
      {cooling && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * c.frac)}%`, background: "rgba(20,12,22,0.5)" }} />}
      {cooling && <span className="cg-num" style={{ position: "absolute", left: 0, right: 0, bottom: 3, zIndex: 3, textAlign: "center", fontSize: 10, textShadow: "1px 1px 0 var(--ink)" }}>{c.sec}s</span>}
    </button>
  );
}

// the picked hero's two abilities (and Change hero before the first horn), fanned up out of his tile
function Fan({ h, wave0 }) {
  const row = { width: 150, minHeight: 40, height: 40, padding: "0 6px 0 4px", gap: 6, justifyContent: "flex-start", position: "relative", overflow: "hidden", pointerEvents: "auto" };
  const list = [...h.abilities].reverse();
  return (
    <div style={{ position: "absolute", left: 0, bottom: "calc(100% + 10px)", transform: `scale(${1 / 1.12})`, transformOrigin: "bottom left" }}>
    <div className="cg-pop" style={{ display: "flex", flexDirection: "column", gap: 4, transformOrigin: "bottom left" }}>
      <span className="cg-label" style={{ alignSelf: "flex-start", padding: "3px 6px", background: "var(--slate)", border: "2px solid var(--ink)", fontSize: 10, whiteSpace: "nowrap" }}>
        {h.name} · Lv <span className="cg-num" style={{ fontSize: 10, textShadow: "1px 1px 0 var(--ink)" }}>{h.level}</span>
      </span>
      {wave0 && <button className="cg-btn cg-btn--slate" style={{ ...row, height: 28, minHeight: 28, width: 104, fontSize: 9 }}>Change hero</button>}
      {list.map((a) => {
        const ready = a.state === "ready";
        const sub = ready ? (a.aim === "none" ? "tap to use" : a.aim === "foe" ? "tap, then a foe" : "tap, then aim")
          : a.state === "cooling" ? `${a.sec}s` : a.state === "locked" ? `wakes at Lv ${a.unlock}` : "hero is down";
        return (
          <button key={a.id} className={["cg-btn", ready ? "cg-btn--gold" : "cg-btn--slate is-off"].join(" ")} disabled={!ready} style={row}>
            {a.state === "cooling" && <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${Math.round(100 * a.frac)}%`, background: "rgba(20,12,22,0.4)" }} />}
            <span className="cg-well" style={{ width: 28, height: 28, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
              background: ready ? "var(--gold-dk)" : "var(--slate-in)" }}>
              {a.state === "locked" ? <LockIcon size={12} /> : abilIcon(a.id, 15)}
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

function Board({ ui, s, board }) {
  const st = useLab();
  const layer = useRef(null);
  const wr = useWaveRow(layer);
  const heroes = mockHeroes(st), crews = mockCrews(st);
  const crewList = [crews.masons && ["masons", crews.masons], ["militia", crews.militia]].filter(Boolean);
  const picking = heroes.some((x) => x.picked);
  let rail = null;
  if (wr && board?.vw) {
    const left = wr.right + 6 * s;
    const limit = board.x + Math.min(board.vw, board.w * MAX_X);
    const avail = (limit - left) / s;                       // design px
    const n = heroes.length + crewList.length;
    const room = avail - 4 - GAP * (n - 1);
    const big = s >= 0.95 ? 52 : 48;
    const t = Math.max(36, Math.min(big, Math.floor(room / n)));
    const h = wr.h / s;                                     // the wave row's height, design px
    rail = (
      <div style={{ position: "absolute", left, bottom: wr.bottom, transform: `scale(${s})`, transformOrigin: "bottom left" }}>
        <div style={{ display: "flex", alignItems: "center", gap: GAP, padding: "2px 2px 3px", minHeight: Math.max(h, t + 5), boxSizing: "border-box" }}>
          {heroes.map((hh, i) => (
            // the picked hero is RAISED out of the rail (lifted, War Room picked slate, cream underline, a step bigger) and the others dim their figures only
            <div key={hh.key} style={{ position: "relative", display: "flex", zIndex: hh.picked ? 2 : 1,
              transform: hh.picked ? "translateY(-12px) scale(1.12)" : "none", transformOrigin: "bottom center" }}>
              {hh.picked && <span aria-hidden style={{ position: "absolute", left: "50%", bottom: -9, width: 0, height: 0, transform: "translateX(-50%)",
                borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderTop: `6px solid ${CREAM}` }} />}
              <HeroTile h={hh} i={i} t={t} dim={picking && !hh.picked} />
              {hh.menu && <Fan h={hh} wave0={(ui?.wave ?? 0) === 0} />}
            </div>
          ))}
          {crewList.map(([k, c]) => <CrewTile key={k} kind={k} c={c} t={t} />)}
        </div>
      </div>
    );
  }
  return <div ref={layer} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>{rail}</div>;
}

// the tray's foot stays empty: the grid and the tower menu keep the whole tray
const Foot = () => null;

export default { Foot, Board, hideMenu: true };
