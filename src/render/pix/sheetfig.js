// ============ SHEET FIGURES: the new-style heroes (owner, 2026-12-14: "i want these in the game") ============
// The five heroes approved in their own concept sessions (art/HERO-DIRECTION.md, art/briefs/hero-rig.md) are hand-
// pixelled frames, not sculpts: scripts/build-hero-sheets.mjs carries each clip's frames from concept/hero-rig-<hero>.js
// into ./newheroes/<hero>.js, and this file hands them to the game in the shape bake.js gives a sculpted frame
// ({ cv, fx, ox, oy, ... }), so rigs.js draws them through the same door. What a sheet figure does NOT have: a sculpt
// buffer, so no rim from nearby spell light and no re-lighting for the level's sun (its light is painted in, upper
// left; facing left is a mirror, the owner's call); no per-angle aim; no named marks.
//   sheetFig(NAME, data, o)  ->  a figure for PIX: { NAME, sheet: true, BOX, CLIPS: { <clip>: { n, ms, loop } }, rec(clip, f) }
//     o.clips  { <game name>: <data clip name> }   which data clips to expose and under what names
//     o.loop   names that loop (idle, walk)
//     o.nofx   clips whose free-flying effect pixels (the data's `fx` letters: an arrow in flight, a bolt, a ring) are
//              left out because the engine draws the real thing; "*" = every clip
const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-/:;<=>?@[]^_{|}~ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ";   // (the Latin-1 letters since 2026-12-14: the tinted lines need more colours)
const EMPTY = typeof document === "undefined" ? null : (() => { const c = document.createElement("canvas"); c.width = c.height = 1; return c; })();
export const sheetFig = (NAME, data, o = {}) => {
  const pal = data.pal.map(hexRGB), pals = new Map(), fxSet = new Set(data.fx || "");
  const map = o.clips || Object.fromEntries(Object.keys(data.clips).map((k) => [k, k]));
  const loops = new Set(o.loop || ["idle", "walk"]), nofx = new Set(o.nofx || []);
  const CLIPS = {}, cache = new Map();
  let L = 1, R = 1, U = 1, D = 0;
  for (const [nm, src] of Object.entries(map)) {
    const c = data.clips[src];
    if (!c) continue;
    CLIPS[nm] = { n: (c.frames || c.fi).length, ms: c.ms, loop: loops.has(nm), src };
    const ox = Math.round(c.ox);
    L = Math.max(L, ox); R = Math.max(R, c.w - ox); U = Math.max(U, c.oy); D = Math.max(D, c.h - c.oy);
  }
  const palOf = (look) => { if (!look || !data.looks || !data.looks[look]) return pal; let P = pals.get(look); if (!P) pals.set(look, (P = data.looks[look].map(hexRGB))); return P; };
  const rec = (name, f, look = "") => {
    const key = name + "|" + f + "|" + look;
    let r = cache.get(key);
    if (r) return r;
    const info = CLIPS[name], c = data.clips[info.src], fi = Math.max(0, Math.min((c.frames || c.fi).length - 1, f)), s = c.frames ? c.frames[fi] : data.uf[c.fi[fi]], pal = palOf(look);
    const W = c.w, H = c.h, body = new Uint8ClampedArray(W * H * 4), fxd = new Uint8ClampedArray(W * H * 4);
    const drop = nofx.has("*") || nofx.has(name);
    let p = 0, anyFx = false;
    for (let i = 0; i < s.length;) {
      const ch = s[i++]; let n = 0;
      while (i < s.length && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) n = n * 10 + s.charCodeAt(i++) - 48;
      n = n || 1;
      if (ch !== ".") {
        const col = pal[ALPHA.indexOf(ch)], isFx = fxSet.has(ch), d = isFx ? fxd : body;
        if (isFx) anyFx = true;
        if (col) for (let k = 0; k < n; k++) { const q = (p + k) * 4; d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = 255; }
      }
      p += n;
    }
    const mk = (d) => { const cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.getContext("2d").putImageData(new ImageData(d, W, H), 0, 0); return cv; };
    r = { cv: mk(body), glow: null, fx: anyFx && !drop ? mk(fxd) : null, ox: Math.round(c.ox), oy: c.oy, ph: f / Math.max(1, (c.frames || c.fi).length - 1), light: null, marks: (data.marks && data.marks[info.src] && data.marks[info.src][fi]) || null, flat: true, rims: new Map() };
    cache.set(key, r);
    return r;
  };
  return { NAME, sheet: true, BOX: { w: L + R, h: U + D, ox: L, oy: U }, CLIPS, rec };
};
// the overlay rigs.js lays for light from one side: a sheet frame has none
export const noRim = () => EMPTY;
