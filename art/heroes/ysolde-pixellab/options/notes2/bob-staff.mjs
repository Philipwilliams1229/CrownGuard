// Ysolde front walk, option B: clothB's front walk with the staff's top (crystal, gold holder, shaft above her grip)
// lifted 1 px on frames 2,3,6,7 (the rhythm today's front walk rises on). The staff is still in every frame, so its
// pixels are frame 0's inside the box x16..26, rows 0..36, where they match frame 0 in that frame (her hair can swing
// into the box: it is never moved). A lifted pixel leaves see-through behind it, except the box's bottom row, which
// keeps the shaft (the shaft grows a pixel under the holder). Her own pixels only.
// usage: node bob.mjs <in dir> <out dir>
import { execFileSync } from "node:child_process"; import fs from "node:fs";
const [inn, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const UP = new Set([2, 3, 6, 7]), X0 = 16, X1 = 26, YMAX = 36;
const read = (f) => { const file = `${inn}/frame_00${f}.png`;
  const [w, h] = execFileSync("magick", ["identify", "-format", "%w %h", file]).toString().split(" ").map(Number);
  return { w, h, px: Buffer.from(execFileSync("magick", [file, "-depth", "8", "rgba:-"])) }; };
const ref = read(0), same = (a, b, q) => a[q] === b[q] && a[q + 1] === b[q + 1] && a[q + 2] === b[q + 2] && a[q + 3] === b[q + 3];
let report = [];
for (let f = 0; f < 8; f++) {
  const { w, h, px } = read(f);
  if (UP.has(f)) { const src = Buffer.from(px); let n = 0;
    const isStaff = (x, y) => { const q = (y * w + x) * 4; return x >= X0 && x <= X1 && y >= 0 && y <= YMAX && ref.px[q + 3] > 0 && same(src, ref.px, q); };
    for (let y = 0; y <= YMAX; y++) for (let x = X0; x <= X1; x++) if (isStaff(x, y)) {
      const q = (y * w + x) * 4; src.copy(px, ((y - 1) * w + x) * 4, q, q + 4); n++;
      if (!isStaff(x, y + 1) && y < YMAX) px.fill(0, q, q + 4);           // vacated: see-through
    }
    report.push(`f${f}:${n}`);
  }
  execFileSync("magick", ["-size", `${w}x${h}`, "-depth", "8", "rgba:-", `${out}/frame_00${f}.png`], { input: px });
}
console.log("staff pixels lifted", report.join(" "));
