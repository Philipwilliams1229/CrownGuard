// CSS colour strings to [r, g, b, a] (r, g, b 0..255, a 0..1), for the WebGL renderer (render/gl/glctx.js).
// The painters' fillStyle strings: "#rgb", "#rrggbb", "#rrggbbaa", "rgb(...)", "rgba(...)"; anything else
// (a name, hsl()) is read back from a 1 x 1 canvas's own parser once. Cached by string.
const CACHE = new Map();
let probe = null;
const BAD = Object.assign([0, 0, 0, 1], { bad: true });   // what a string that isn't a colour reads as
export const isColour = (s) => !parseColour(s).bad;
const clamp8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
const hex = (s) => {
  const n = s.length - 1;
  const h = (i) => parseInt(s.substr(i, 1), 16), hh = (i) => parseInt(s.substr(i, 2), 16);
  if (n === 3) return [h(1) * 17, h(2) * 17, h(3) * 17, 1];
  if (n === 4) return [h(1) * 17, h(2) * 17, h(3) * 17, (h(4) * 17) / 255];
  if (n === 6) return [hh(1), hh(3), hh(5), 1];
  if (n === 8) return [hh(1), hh(3), hh(5), hh(7) / 255];
  return null;
};
const func = (s) => {
  const m = /^rgba?\(\s*([^)]*)\)$/i.exec(s);
  if (!m) return null;
  const parts = m[1].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const ch = (p) => (p.endsWith("%") ? (parseFloat(p) * 255) / 100 : parseFloat(p));
  const r = ch(parts[0]), g = ch(parts[1]), b = ch(parts[2]);
  let a = 1;
  if (parts.length > 3) a = parts[3].endsWith("%") ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
  if (![r, g, b, a].every(Number.isFinite)) return null;
  // the canvas stores 8-bit channels: round as it does
  return [clamp8(Math.round(r)), clamp8(Math.round(g)), clamp8(Math.round(b)), a < 0 ? 0 : a > 1 ? 1 : a];
};
const viaCanvas = (s) => {
  if (!probe) { const c = document.createElement("canvas"); c.width = c.height = 1; probe = c.getContext("2d"); }
  probe.fillStyle = "#000000";
  probe.fillStyle = s;
  const n = probe.fillStyle;   // normalised: "#rrggbb" or "rgba(r, g, b, a)"
  probe.fillStyle = "#ffffff";
  probe.fillStyle = s;
  if (probe.fillStyle !== n) return BAD;   // not a colour: the canvas kept the one before
  return (n[0] === "#" ? hex(n) : func(n)) || BAD;
};
export const parseColour = (s) => {
  let c = CACHE.get(s);
  if (c) return c;
  const t = typeof s === "string" ? s.trim() : String(s);
  c = (t[0] === "#" ? hex(t) : t[0] === "r" || t[0] === "R" ? func(t) : null) || viaCanvas(t);
  if (CACHE.size > 4096) CACHE.clear();
  CACHE.set(s, c);
  return c;
};
