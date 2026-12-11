// The hero tray concept round, option E: THE RIGHT RAIL (art/briefs/hero-tray.md, "Round 2"; begun as herotray-b-fix.jsx).
// B fixed's floating tiles in a COLUMN down the board's RIGHT edge, over the castle band (the owner allows covering the
// castle): heroes top to bottom, a gap, then Masons and militia. The column keeps off the gate where the road ends: it
// reads the road's last point and stands in the taller stretch of the edge above or below the gate (or splits, heroes on
// one side, crews on the other, when neither alone holds them). The picked hero's abilities fan out to the LEFT over
// the board. Same marks as the fixed options: one gold count tab, cream level, War Room picked, figure-only dimming.
import { useEffect, useRef, useState } from "react";
import { useLab, mockHeroes, mockCrews, HeroFace, EnemyIcon, PixHammer, FlagIcon, abilIcon } from "./herotray-kit.jsx";
import { LockIcon } from "/src/ui/hud/icons.jsx";

const GAP = 6;          // between tiles (they float apart: ground shows between)
const SPLIT = 14;       // between the heroes and the crews
const EDGE = 6;         // from the board's visible edges (design px)
const FANH = 150;       // the open fan's height (design px, Change hero included)
const GATE = 30;        // half the gate's height kept clear round the road's end (board units)
const MAX_X = 600 / 840; // the rail never runs past this much of the board (the wall face is at 738)
const hpCol = (f) => (f > 0.5 ? "#7ad06a" : f > 0.25 ? "#e8c14a" : "#e07a72");
const CREAM = "#e8e0c8";
const FLOAT = { outline: "2px solid var(--ink)", boxShadow: "0 3px 0 rgba(20,12,22,0.45)" };
const lab = (p) => window.setFoot && window.setFoot(p);

// the road's last point (the gate), from the game's own path module (found among the loaded modules, so it is the
// game's copy and not a second empty one)
function useGate() {
  const [g, setG] = useState(null);
  useEffect(() => {
    let live = true;
    const read = async () => {
      const url = performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/src/engine/path.js"));
      if (!url) return;
      const m = await import(/* @vite-ignore */ url);
      const p = m.PTS?.[m.PTS.length - 1];
      if (live && p) setG((o) => (o && o.x === p[0] && o.y === p[1] ? o : { x: p[0], y: p[1] }));
    };
    read();
    const id = setInterval(read, 800);
    return () => { live = false; clearInterval(id); };
  }, []);
  return g;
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
        <span className="cg-well" style={{ position: "absolute", right: "calc(100% + 8px)", top: "50%", transform: "translateY(-50%)", padding: "2px 4px", display: "flex", alignItems: "center", gap: 3, background: "var(--slate)", whiteSpace: "nowrap" }}>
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
function Fan({ h, wave0, up }) {
  const row = { width: 150, minHeight: 40, height: 40, padding: "0 6px 0 4px", gap: 6, justifyContent: "flex-start", position: "relative", overflow: "hidden", pointerEvents: "auto" };
  const list = up ? [...h.abilities].reverse() : h.abilities;
  return (
    <div style={{ position: "absolute", right: "calc(100% + 12px)", ...(up ? { bottom: -4 } : { top: -4 }), transform: `scale(${1 / 1.12})`, transformOrigin: up ? "bottom right" : "top right" }}>
    <div className="cg-pop" style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, transformOrigin: up ? "bottom right" : "top right" }}>
      <span className="cg-label" style={{ alignSelf: "flex-end", padding: "3px 6px", background: "var(--slate)", border: "2px solid var(--ink)", fontSize: 10, whiteSpace: "nowrap" }}>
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
  const gate = useGate();
  const heroes = mockHeroes(st), crews = mockCrews(st);
  const crewList = [crews.masons && ["masons", crews.masons], ["militia", crews.militia]].filter(Boolean);
  const picking = heroes.some((x) => x.picked);
  let col = null;
  if (board?.vw) {
    const k = board.w / 840;                                   // css px a board unit
    const top = Math.max(0, board.y) + EDGE * s;
    const bot = Math.min(board.vh ?? board.h, board.y + board.h) - EDGE * s;
    const right = board.x + board.vw - EDGE * s;               // css px from the layer's left
    // the gate's band, css px
    const gy = gate ? board.y + gate.y * (board.h / 560) : null;
    const gA = gy == null ? null : gy - GATE * k, gB = gy == null ? null : gy + GATE * k;
    const segs = gy == null ? [[top, bot]] : [[top, Math.max(top, gA)], [Math.min(bot, gB), bot]];
    const nh = heroes.length, nc = crewList.length;
    const need = (n, t) => n * t + (n - 1) * GAP;               // design px for n tiles in one run
    const both = (t) => need(nh, t) + SPLIT + need(nc, t);
    const fitT = (room, f) => { for (let t = 48; t >= 34; t--) if (f(t) <= room) return t; return 0; };
    const len = ([a, b]) => (b - a) / s;
    // 1) everything in the taller stretch; 2) heroes in one, crews in the other; 3) over the gate, at the smallest size
    const tall = segs.reduce((m, x) => (len(x) > len(m) ? x : m), segs[0]);
    let plan = null, t = fitT(len(tall), both);
    if (t) plan = { runs: [[tall, "all"]] };
    else if (segs.length === 2) {
      const [up, dn] = segs;
      const a = Math.min(fitT(len(up), (q) => need(nh, q)), fitT(len(dn), (q) => need(nc, q)));
      const b = Math.min(fitT(len(dn), (q) => need(nh, q)), fitT(len(up), (q) => need(nc, q)));
      if (a || b) { t = Math.max(a, b); plan = a >= b ? { runs: [[up, "heroes"], [dn, "crews"]] } : { runs: [[dn, "heroes"], [up, "crews"]] }; }
    }
    if (!plan) { t = 34; plan = { runs: [[[top, bot], "all"]], overGate: true }; }
    // where each hero tile's top lands (css), to open his fan downward when the board below has room, else upward
    const [hSeg, hWhat] = plan.runs.find((r) => r[1] !== "crews");
    const hFoot = hWhat === "all" && gy != null && hSeg[0] >= gy;
    const runH = (hWhat === "all" ? both(t) : need(nh, t)) + 5;
    const runTop = hFoot ? hSeg[1] - runH * s : hSeg[0];
    const heroTiles = heroes.map((hh, i) => {
      const tileTop = runTop + (2 + i * (t + GAP)) * s;
      const lower = bot - tileTop < FANH * s;
      return (
        // the picked hero steps OUT of the column toward the board (lifted left, a step bigger); others dim their figure
        <div key={hh.key} style={{ position: "relative", display: "flex", zIndex: hh.picked ? 2 : 1,
          transform: hh.picked ? "translateX(-12px) scale(1.12)" : "none", transformOrigin: "center right" }}>
          {hh.picked && <span aria-hidden style={{ position: "absolute", right: -9, top: "50%", width: 0, height: 0, transform: "translateY(-50%)",
            borderTop: "6px solid transparent", borderBottom: "6px solid transparent", borderRight: `6px solid ${CREAM}` }} />}
          <HeroTile h={hh} i={i} t={t} dim={picking && !hh.picked} />
          {hh.menu && <Fan h={hh} wave0={(ui?.wave ?? 0) === 0} up={lower} />}
        </div>
      );
    });
    const crewTiles = crewList.map(([kk, c]) => <CrewTile key={kk} kind={kk} c={c} t={t} />);
    const run = ([a, b], what, key) => {
      const body = what === "all" ? [...heroTiles, <span key="split" aria-hidden style={{ height: SPLIT - 2 * GAP, flexShrink: 0 }} />, ...crewTiles]
        : what === "heroes" ? heroTiles : crewTiles;
      const n = what === "all" ? null : what;
      // heroes hang from the top of their stretch, crews stand on its foot (a run below the gate stands on the foot)
      const atFoot = what === "crews" || (what === "all" && gy != null && a >= gy);
      return (
        <div key={key} style={{ position: "absolute", right: `calc(100% - ${right}px)`, ...(atFoot ? { bottom: `calc(100% - ${b}px)` } : { top: a }),
          transform: `scale(${s})`, transformOrigin: atFoot ? "bottom right" : "top right" }}>
          <div data-run={n || "all"} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: GAP, padding: "2px 2px 3px" }}>{body}</div>
        </div>
      );
    };
    col = <>{plan.runs.map(([seg, what], i) => run(seg, what, i))}</>;
  }
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>{col}</div>;
}

// the tray's foot stays empty: the grid and the tower menu keep the whole tray
const Foot = () => null;

export default { Foot, Board, hideMenu: true };
