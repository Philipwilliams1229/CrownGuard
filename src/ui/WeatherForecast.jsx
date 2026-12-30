// ============ THE WEATHER FORECAST ============
// A small chip in the wave preview: the weather the next wave will bring
// (engine/weather.js `forecast`), an icon and a few words; nothing on a
// level without weather. Stages (engine/weather.js forecast): "Clear", a
// spell brewing (it rolls in during the wave), rolling in, at its height,
// passing. `compact` is the folded wave chip's version (the icon alone,
// nothing when clear). Its (i) unfolds the weather RIGHT NOW: how hard it
// blows and its effects this moment (weather-info.js nowOf), nothing more.
// Pixel icons drawn as SVG rects, one per kind.

import { useState } from "react";
import useTap from "./useTap.js";
import { useLive, hud } from "./hud/live.jsx";
import { forecast } from "../engine/weather.js";
import { nowOf } from "../data/weather-info.js";

const PX = {
  // fog: three soft bars
  fog: [["#dfe4e2", [[2, 4, 10, 2], [0, 7, 14, 2], [3, 10, 9, 2]]]],
  // storm: a dark cloud and a yellow bolt
  storm: [["#a4aec2", [[2, 2, 10, 4], [1, 3, 12, 2]]], ["#f4e070", [[7, 6, 2, 2], [5, 8, 3, 2], [6, 10, 2, 3]]]],
  // grave mist: green-grey curls
  gravemist: [["#9ab49a", [[1, 4, 6, 2], [6, 6, 7, 2], [2, 9, 9, 2]]], ["#c4d4c0", [[3, 4, 2, 1], [8, 6, 2, 1]]]],
  // blood moon: a blood-red disc with a dark rim and a pale highlight
  bloodmoon: [["#4a0a18", [[6, 1, 2, 1], [4, 2, 6, 1], [3, 3, 8, 1], [2, 4, 10, 1], [2, 5, 10, 1], [1, 6, 12, 1], [1, 7, 12, 1], [2, 8, 10, 1], [2, 9, 10, 1], [3, 10, 8, 1], [4, 11, 6, 1], [6, 12, 2, 1]]], ["#d4303a", [[6, 2, 2, 1], [4, 3, 6, 1], [3, 4, 8, 1], [3, 5, 8, 1], [2, 6, 10, 1], [2, 7, 10, 1], [3, 8, 8, 1], [3, 9, 8, 1], [4, 10, 6, 1], [6, 11, 2, 1]]], ["#ff8a74", [[4, 4, 2, 1], [3, 5, 1, 2], [4, 5, 1, 1]]], ["#9a1e2c", [[8, 7, 2, 1], [9, 8, 1, 1], [6, 9, 2, 1], [5, 8, 1, 1], [9, 5, 1, 1]]]],
  // blizzard: flakes
  blizzard: [["#eef6ff", [[3, 2, 2, 2], [9, 3, 2, 2], [6, 6, 2, 2], [2, 9, 2, 2], [10, 10, 2, 2]]]],
  // clear: a pale sun
  clear: [["#f0d878", [[5, 3, 4, 8], [3, 5, 8, 4]]], ["#fff4c0", [[6, 5, 2, 2]]]],
  // eruptions: a falling ember rock
  eruption: [["#3a2420", [[6, 7, 5, 5]]], ["#f08838", [[7, 8, 2, 2], [3, 3, 2, 2], [1, 1, 2, 2]]]],
};

export const WeatherIcon = ({ kind, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden="true">
    {(PX[kind] || []).map(([col, rects], i) => rects.map(([x, y, w, h], j) => <rect key={`${i}-${j}`} x={x} y={y} width={w} height={h} fill={col} />))}
  </svg>
);

export default function WeatherForecast({ g, wave, compact = false }) {
  const [open, setOpen] = useState(false);
  const tap = useTap();   // one tap opens it on a phone too (no echoing click)
  // the sky moves by itself: looked at four times a second, not only when the rest of the HUD changes
  useLive(hud.beat, () => JSON.stringify([forecast(g, wave), open && nowOf(g)]));
  const f = forecast(g, wave);
  if (!f) return null;
  const icon = f.stage === "clear" ? "clear" : f.kind;
  if (compact) return f.stage === "clear" ? null : <span title={f.text} style={{ display: "flex", alignItems: "center" }}><WeatherIcon kind={icon} size={14} /></span>;
  // the (i): the weather right now and its effects, nothing more (owner,
  // 2026-11-07: the kind's description is the level card's, not the battle's)
  const now = open ? nowOf(g) : null;
  return (
    <div style={{ marginBottom: 8, padding: "3px 6px", background: "rgba(20,26,36,0.55)", border: "2px solid var(--ink)", width: "fit-content", maxWidth: "100%", boxSizing: "border-box" }}>
      <div title={f.stage === "clear" ? "no weather is due during this wave" : f.sure ? "the weather this wave will bring" : "this weather may roll in during the wave"}
        style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <WeatherIcon kind={icon} size={16} />
        <span style={{ fontSize: 11, color: "var(--cream)", fontStyle: f.sure ? "normal" : "italic" }}>{f.text}</span>
        <button aria-expanded={open} aria-label={open ? "Hide weather details" : "About this weather"} {...tap(() => setOpen((o) => !o))}
          style={{ width: 20, height: 20, minWidth: 20, padding: 0, marginLeft: 2, cursor: "pointer", background: "rgba(255,255,255,0.12)", border: "1px solid var(--ink)", color: "var(--cream)", fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: "bold", fontSize: 12, lineHeight: 1 }}>
          {open ? "×" : "i"}
        </button>
      </div>
      {now && (
        <div style={{ marginTop: 5, paddingTop: 5, borderTop: "1px dashed rgba(255,255,255,0.25)", fontSize: 10.5, lineHeight: 1.5, color: "var(--cream)", display: "flex", flexDirection: "column", gap: 4, maxWidth: 260 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <b>{now.title}</b>
            <span title={`${now.level}% of its full strength`} aria-label={`${now.level}% of its full strength`}
              style={{ width: 54, height: 6, marginLeft: "auto", background: "rgba(255,255,255,0.15)", border: "1px solid var(--ink)", position: "relative" }}>
              <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${now.level}%`, background: "var(--cream)" }} />
            </span>
          </div>
          <ul style={{ margin: 0, paddingLeft: 14 }}>
            {now.lines.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
