// The hero style round (art/briefs/hero-style.md): helpers for hand-pixelled grids.
// A GRID is an array of equal-length strings, one character a pixel; "." (or a space) is empty, every other
// character is a key of the file's LEGEND ({ K: "#1c1a22", ... }). Row 0 is the top; the feet stand on the last row.
// None of these change the grid they are given: each returns a new one.

// lay `rows` over `grid` with their top-left at (x, y); a "." in `rows` leaves the pixel as it was, "_" empties it
export const put = (grid, x, y, rows) => {
  const g = grid.map((r) => r.split(""));
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === "." || ch === " ") return;
    if (g[y + j] && x + i >= 0 && x + i < g[y + j].length) g[y + j][x + i] = ch === "_" ? "." : ch;
  }));
  return g.map((r) => r.join(""));
};
// move the rows y0..y1 (inclusive) by dy rows and dx columns; what they leave behind is empty, what they land on is
// overwritten where they have a pixel. A breath: shift(grid, 0, waistRow, 0, 1) drops everything above the waist 1 px.
export const shift = (grid, y0, y1, dx = 0, dy = 0) => {
  const W = grid[0].length, g = grid.map((r) => r.split(""));
  for (let y = y0; y <= y1; y++) g[y] = Array(W).fill(".");
  for (let y = y0; y <= y1; y++) for (let x = 0; x < W; x++) {
    const ch = grid[y][x]; if (ch === "." || ch === " ") continue;
    const ty = y + dy, tx = x + dx; if (g[ty] && tx >= 0 && tx < W) g[ty][tx] = ch;
  }
  return g.map((r) => r.join(""));
};
// the same for a box of pixels (x0..x1, y0..y1 inclusive): a cloak hem, a plume, a hand
export const nudge = (grid, x0, y0, x1, y1, dx = 0, dy = 0) => {
  const g = grid.map((r) => r.split(""));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ".";
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const ch = grid[y][x]; if (ch === "." || ch === " ") continue;
    if (g[y + dy] && x + dx >= 0 && x + dx < g[y + dy].length) g[y + dy][x + dx] = ch;
  }
  return g.map((r) => r.join(""));
};
// swap one legend key for another everywhere (a crystal's pulse, a blink done by colour)
export const swap = (grid, from, to) => grid.map((r) => r.split(from).join(to));
