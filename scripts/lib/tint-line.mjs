// The tinted one-pixel line for the new-style figures (owner's picks, 2026-12-14 / 2026-12-15; art/CHARACTER-DESIGN.md
// rule 2). Shared by scripts/build-hero-sheets.mjs (the game's data) and scripts/hero-style-render.mjs tint=1 (review
// renders), so a review shows exactly what the game will draw.
// THE OLD STYLE'S LINES (owner, 2026-12-14, after a side-by-side on the five heroes: "i like that better! lets swap them and
// their followers"): the rigs draw one navy line ("a"); for the figures in TINT every line pixel is redrawn as the old
// pix sculptor's tinted line (the dark of the part it borders, and a lighter line on the sunward, upper-left outer edge). The part a line pixel borders is its right / lower neighbour first
// (pix.js's rule), then left, then above; effect letters (FX) never own a line. Face marks stay navy: a little island of
// line no larger than FACE_MARK pixels that touches no empty pixel (eyes, lashes, brows, a visor slit). Each (part, lit)
// pair becomes a palette letter of its own, so a crew's LOOKS get their own tints. `node scripts/crew-tint-line.py` is the
// picture-only version this was judged from.
export const LINE = "a", FACE_MARK = 10;
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const gam = (c) => Math.round(255 * Math.max(0, Math.min(1, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)));
const toLab = ([r, g, b]) => {
  [r, g, b] = [r, g, b].map(lin);
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const X = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), Y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), Z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [(116 * Y - 16) / 100, (500 * (X - Y)) / 100, (200 * (Y - Z)) / 100];
};
const fromLab = ([L, a, b]) => {
  const fy = (L * 100 + 16) / 116, fx = fy + a, fz = fy - b * 0.5, g = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
  const X = g(fx) * 0.95047, Y = g(fy), Z = g(fz) * 1.08883;
  return [gam(3.2406 * X - 1.5372 * Y - 0.4986 * Z), gam(-0.9689 * X + 1.8758 * Y + 0.0415 * Z), gam(0.0557 * X - 0.204 * Y + 1.057 * Z)];
};
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (p, q, t) => p.map((v, i) => Math.round(v + (q[i] - v) * t));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), toHex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
// (2026-12-15, owner: Osric's line "reads too red, do a darker brown", the same on Hale's blue and on Ysolde, and "that dark
// brown red color shows up alot ... it doesnt look good on most of them"): the plum ink the old sculptor mixed in tinted
// every line toward brown-red. Now the line keeps the part's own hue with no ink, much darker and less colourful, and its
// red cut hard (Lab a* x 0.15 where it leans red, x 0.5 where it leans green; b* x 0.5): steel gets a neutral line, brown a
// dark umber, blue a deep blue, violet an indigo. Picked from four options on .shots/lines_variants2.png ("no red, darker").
export const tintOf = (col, lit) => {
  const [L, a, b] = toLab(hex(col)), ar = a * (a > 0 ? 0.15 : 0.5);
  return toHex(lit ? fromLab([cl(L * 0.46, 0.14, 0.4), ar * 1.15, b * 0.6]) : fromLab([cl(L * 0.32, 0.08, 0.28), ar, b * 0.5]));
};
// a frame (rows of letters) with its line letters swapped for derived keys "<owner letter>|d" / "|l"
export const tintFrame = (fr, legend, fx) => {
  const H = fr.length, W = fr[0].length, at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? "" : legend[fr[y][x]] ? fr[y][x] : "");
  const fill = (x, y) => { const c = at(x, y); return c && c !== LINE && !fx.has(c) ? c : ""; };
  const out = fr.map((r) => [...r]), seen = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (at(x, y) !== LINE || seen[y * W + x]) continue;
    const comp = [], stack = [[x, y]]; let open = false; seen[y * W + x] = 1;
    while (stack.length) {
      const [i, j] = stack.pop(); comp.push([i, j]);
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const c = at(i + di, j + dj);
        if (!c) open = true;
        else if (c === LINE && !seen[(j + dj) * W + i + di]) { seen[(j + dj) * W + i + di] = 1; stack.push([i + di, j + dj]); }
      }
    }
    if (!open && comp.length <= FACE_MARK) continue;   // a face mark: stays navy
    for (const [i, j] of comp) {
      const R = fill(i + 1, j), B = fill(i, j + 1), Lf = fill(i - 1, j), T = fill(i, j - 1);
      let own = R || B || Lf || T, lit = false;
      if (own) lit = !!(R || B) && !at(i, j - 1) && !at(i - 1, j);
      else for (let r = 1; r <= 2 && !own; r++) for (let dj = -r; dj <= r && !own; dj++) for (let di = -r; di <= r && !own; di++) own = fill(i + di, j + dj);
      if (own) out[j][i] = own + (lit ? "|l" : "|d");
    }
  }
  return out;
};
// a whole module: { LEGEND, CLIPS, LOOKS } with every frame's line tinted and the derived letters added to each palette
export const tintModule = (M) => {
  const fxSet = new Set(M.FX || ""), used = new Set();
  const CLIPS = Object.fromEntries(Object.entries(M.CLIPS).map(([k, c]) => [k, { ...c, frames: c.frames.map((fr) => { const t = tintFrame(fr, M.LEGEND, fxSet); t.forEach((r) => r.forEach((ch) => ch.length > 1 && used.add(ch))); return t; }) }]));
  const der = (L) => ({ ...L, ...Object.fromEntries([...used].sort().map((k) => [k, tintOf(L[k[0]], k[2] === "l")])) });
  return { LEGEND: der(M.LEGEND), CLIPS, LOOKS: M.LOOKS && Object.fromEntries(Object.entries(M.LOOKS).map(([k, L]) => [k, der({ ...M.LEGEND, ...L })])) };
};
