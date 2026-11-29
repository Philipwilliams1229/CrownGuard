// ============ HOME SCREEN MOCKUP: HONOR GUARD (2026-11-29) ============
// A concept for the title screen with the game's working name, HONOR GUARD, and the five
// heroes front and centre: the king's sworn guard standing before the castle at dawn.
// Not the game: home-mock.html mounts it with made-up props (a save part-way through).
//   /home-mock.html?opt=a|b      a: the guard facing you (their FRONT views)
//                                b: the guard in their idle stance, turned in toward the centre
// The heroes are the board's own pix figures, enlarged by whole pixels (nearest neighbour);
// the real screen would want 2x sculpts of them for a finer look up close.

import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { FONT, MARK, WAR_ROOM } from "../src/ui/theme.js";
import { woodBtn, goldBtn, frame } from "../src/ui/frames.js";
import Studs from "../src/ui/Studs.jsx";
import { titleVistaAsync, VW, VH } from "../src/ui/titleArt.js";
import { rigFrame } from "../src/render/rigs.js";
import { PX } from "../src/render/paint.js";
import "../src/ui/hud/hud.css";

const INK = "#10131a";
const q = new URLSearchParams(location.search);
const OPT = q.get("opt") || "a";

// left to right; the knight in the middle and a step forward
const GUARD = [
  { rig: "heroHunter", name: "WREN", role: "the Ranger", lift: 0.06, face: 1 },
  { rig: "heroFriar", name: "BROTHER OSRIC", role: "the Lantern", lift: 0.03, face: 1 },
  { rig: "heroKnight", name: "SIR ALDRIC", role: "the King's Knight", lift: 0, face: 1 },
  { rig: "heroCaptain", name: "CAPTAIN HALE", role: "of the Watch", lift: 0.03, face: -1 },
  { rig: "heroStorm", name: "YSOLDE", role: "the Stormcaller", lift: 0.06, face: -1 },
];

function useVp() {
  const [vp, set] = useState({ w: innerWidth, h: innerHeight });
  useEffect(() => { const f = () => set({ w: innerWidth, h: innerHeight }); addEventListener("resize", f); return () => removeEventListener("resize", f); }, []);
  return vp;
}

// the guard on their own canvas, the size of the screen in device pixels
function Guard({ vp, compact }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, dpr = devicePixelRatio || 1;
    c.width = Math.round(vp.w * dpr); c.height = Math.round(vp.h * dpr);
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = false;
    // whole device pixels per art pixel: a hero ~38% of the screen's height (46% on a phone)
    const k = Math.max(1, Math.round((vp.h * dpr * (compact ? 0.40 : 0.30)) / 56));
    // the line they stand on and the stretch they fill (right of the menu)
    const left = vp.w * (compact ? 0.44 : 0.36), right = vp.w * 0.99;
    const base = vp.h * (compact ? 0.95 : 0.9);
    let raf = 0, t0 = performance.now();
    const draw = (now) => {
      x.clearRect(0, 0, c.width, c.height);
      const t = (now - t0) / 1000;
      // the far ones first, so the knight in front overlaps them
      const order = [0, 4, 1, 3, 2];
      for (const i of order) {
        const h = GUARD[i];
        const cx = (left + ((right - left) * (i + 0.5)) / GUARD.length) * dpr;
        const fy = (base - h.lift * vp.h) * dpr;
        const kk = h.lift ? k - (h.lift > 0.04 ? 1 : 0) * Math.max(0, Math.round(k * 0.12)) : k;
        let sheet, frame;
        if (OPT === "a") { sheet = "walkFront"; frame = 0; }
        else { sheet = "idle"; frame = Math.floor(t * 4 + i * 1.7) % 6; }
        const { cv, ax, ay } = rigFrame(h.rig, sheet, frame);
        const w = cv.width * kk, hh = cv.height * kk;
        const ox = ax * PX * kk, oy = ay * PX * kk;
        // a soft ground shadow, then the warm rim of the dawn behind them
        x.save();
        x.globalAlpha = 0.45; x.fillStyle = "#141018";
        x.beginPath(); x.ellipse(cx, fy, 15 * kk, 4.5 * kk, 0, 0, Math.PI * 2); x.fill();
        x.restore();
        const flip = OPT === "b" && h.face < 0;
        x.save();
        if (flip) { x.translate(cx, 0); x.scale(-1, 1); x.drawImage(cv, -ox, fy - oy, w, hh); }
        else x.drawImage(cv, cx - ox, fy - oy, w, hh);
        x.restore();
      }
      if (OPT === "b") raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [vp.w, vp.h, compact]);
  return <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", imageRendering: "pixelated", pointerEvents: "none" }} />;
}

// the heroes' names on small slate plates under their feet
function Plates({ vp, compact }) {
  const left = vp.w * (compact ? 0.44 : 0.36), right = vp.w * 0.99, base = vp.h * (compact ? 0.95 : 0.9);
  if (compact) return null;
  return GUARD.map((h, i) => {
    const cx = left + ((right - left) * (i + 0.5)) / GUARD.length;
    return (
      <div key={h.rig} style={{
        position: "absolute", left: cx, top: base - h.lift * vp.h + 14, transform: "translateX(-50%)", textAlign: "center",
        whiteSpace: "nowrap", pointerEvents: "none", background: "rgba(27,20,30,0.82)", border: "1px solid #8a6a24",
        padding: "3px 7px 4px", lineHeight: 1.25,
      }}>
        <div style={{ fontFamily: MARK, fontSize: 11, letterSpacing: 1.5, color: "#f2cf4a", textShadow: `1px 1px 0 ${INK}, -1px 0 0 ${INK}, 0 -1px 0 ${INK}, 1px 0 0 ${INK}` }}>{h.name}</div>
        <div style={{ fontFamily: FONT, fontSize: 9, letterSpacing: 1, color: "#e8dcc0" }}>{h.role}</div>
      </div>
    );
  });
}

function Home() {
  const vp = useVp();
  const compact = vp.h < 500;
  const vistaRef = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => titleVistaAsync((v) => { vistaRef.current?.getContext("2d").drawImage(v, 0, 0); setShown(true); }), []);

  const bigBtn = (gold) => ({
    ...(gold ? goldBtn : woodBtn), width: "100%", textAlign: "center",
    padding: compact ? "8px 10px" : "14px 12px", minHeight: compact ? 44 : 52,
    fontSize: compact ? 13 : 14, letterSpacing: compact ? 1.5 : 2, fontWeight: "bold",
  });
  const smallBtn = { ...bigBtn(false), fontSize: compact ? 12 : 12.5, letterSpacing: 1.5 };
  const sub = { fontSize: 9, letterSpacing: 1, opacity: 0.85, marginTop: compact ? 2 : 4, fontWeight: "normal" };

  const title = (
    <div style={{ textAlign: "center" }}>
      <h1 style={{
        margin: 0, fontFamily: MARK, fontWeight: "bold", color: "#f2cf4a", whiteSpace: "nowrap",
        fontSize: compact ? 38 : "clamp(30px, 6.2vw, 64px)", letterSpacing: compact ? 3 : "clamp(3px, 0.8vw, 8px)",
        textShadow: `0 3px 0 #9a7424, 0 5px 0 ${INK}, 3px 5px 0 ${INK}, -2px 0 0 ${INK}, 2px 0 0 ${INK}, 0 -2px 0 ${INK}`,
      }}>HONOR GUARD</h1>
      <div style={{ fontSize: compact ? 11 : 13, marginTop: compact ? 8 : 12, letterSpacing: 1.5, color: "#f6ead0", textShadow: `1px 1px 0 ${INK}, 0 0 6px rgba(16,19,34,0.9)` }}>
        Sworn to a fallen king. Sworn to his realm.
      </div>
    </div>
  );

  const board = (
    <div style={{
      ...frame, background: "rgba(46,32,22,0.92)", padding: compact ? 12 : 16, width: compact ? 330 : 330,
      boxSizing: "border-box", position: "relative", display: "flex", flexDirection: "column", gap: compact ? 7 : 10,
    }}>
      <Studs />
      <button style={bigBtn(true)}>CONTINUE CAMPAIGN<div style={sub}>12/60 held · next: Ravenscar</div></button>
      <div style={{ display: "flex", gap: compact ? 7 : 10 }}>
        <button style={smallBtn}>{WAR_ROOM}<div style={{ ...sub, color: "#f2cf4a" }}>castle, towers, heroes</div></button>
        <button style={smallBtn}>FREE PLAY</button>
      </div>
      <div style={{ display: "flex", gap: compact ? 7 : 10 }}>
        <button style={smallBtn}>STATS</button>
        <button style={smallBtn}>FIELD GUIDE</button>
      </div>
      <div style={{ display: "flex", gap: compact ? 7 : 10 }}>
        <button style={smallBtn}>SAVE FILES</button>
        <button style={smallBtn}>SETTINGS</button>
      </div>
    </div>
  );

  const vistaStyle = {
    position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
    objectPosition: "70% 60%", imageRendering: "pixelated", opacity: shown ? 1 : 0, transition: "opacity 0.6s",
  };
  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", background: "#1c2450", color: "#e8e0c8", fontFamily: FONT }}>
      <canvas ref={vistaRef} width={VW} height={VH} style={vistaStyle} />
      {/* a shade at the left for the menu, and at the foot so the guard stand out from the meadow */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
        background: "linear-gradient(90deg, rgba(16,19,34,0.55) 0%, rgba(16,19,34,0.2) 34%, rgba(16,19,34,0) 50%), linear-gradient(180deg, rgba(16,19,34,0) 55%, rgba(16,19,34,0.45) 100%)" }} />
      <Guard vp={vp} compact={compact} />
      <Plates vp={vp} compact={compact} />
      {/* the wordmark over the sky, above the guard */}
      <div style={{ position: "absolute", top: compact ? 12 : vp.h * 0.06, left: compact ? "50%" : "36%", right: 0, display: "flex", justifyContent: "center" }}>{title}</div>
      {/* the menu at the left */}
      <div style={{ position: "absolute", left: compact ? 14 : vp.w * 0.035, top: compact ? "50%" : "55%", transform: "translateY(-50%)" }}>{board}</div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Home />);
