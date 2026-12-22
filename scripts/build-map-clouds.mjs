// The campaign map's clouds: art/map-clouds/c0..c3.png (drawn by PixelLab in the map's style, 128 x 128, cut flat where they
// met the picture's edge) -> public/map/clouds.webp, the four side by side with their sides and undersides rounded into
// puffs, the underside shaded and a one-pixel tinted edge. Needs ImageMagick (magick) and cwebp.
//   node scripts/build-map-clouds.mjs
import { execFileSync } from "child_process";
import { tmpdir } from "os";
import { writeFileSync, unlinkSync } from "fs";
const TMP = tmpdir();
const N = 128, W = N * 4, out = Buffer.alloc(W * N * 4), EDGE = [128, 136, 186], UNDER = [150, 160, 208];
for (let n = 0; n < 4; n++) {
  const d = execFileSync("magick", [`art/map-clouds/c${n}.png`, "-depth", "8", "rgba:-"]), at = (x, y) => (y * N + x) * 4;
  // the outline to keep: a wide oval, scalloped with puffs of mixed sizes along its sides and foot (the top is the cloud's own)
  const balls = [];
  for (let a = -52, k = 0; a <= 232; a += 25, k++) { const t = ((a + n * 6) * Math.PI) / 180, r = 14 + ((k * 7 + n * 5) % 6); balls.push([64 + Math.cos(t) * (62.5 - r), 70 + Math.sin(t) * (56 - r), r]); }
  const keep = (x, y) => ((x - 64) / 49) ** 2 + ((y - 70) / 44) ** 2 < 1 || balls.some(([bx, by, r]) => (x - bx) ** 2 + (y - by) ** 2 < r * r) || (y < 50 && Math.abs(x - 64) < 46);
  const on = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) on[y * N + x] = d[at(x, y) + 3] > 127 && keep(x + 0.5, y + 0.5) ? 1 : 0;
  // only the one heap: loose scraps go
  const id = new Int32Array(N * N); let best = 0, bestN = 0, c = 0;
  for (let i = 0; i < on.length; i++) { if (!on[i] || id[i]) continue; c++; let q = [i], m = 0; id[i] = c; while (q.length) { const j = q.pop(); m++; for (const k of [j - 1, j + 1, j - N, j + N]) if (k >= 0 && k < on.length && Math.abs((k % N) - (j % N)) <= 1 && on[k] && !id[k]) { id[k] = c; q.push(k); } } if (m > bestN) { bestN = m; best = c; } }
  const is = (x, y) => x >= 0 && y >= 0 && x < N && y < N && id[y * N + x] === best;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!is(x, y)) continue;
    let p = [d[at(x, y)], d[at(x, y) + 1], d[at(x, y) + 2]];
    let below = 0; while (below < 14 && is(x, y + below + 1)) below++;   // how much cloud hangs under this pixel
    const k = below < 4 ? 0.62 : below < 8 ? 0.4 : below < 13 ? 0.18 : 0;
    p = p.map((v, i) => Math.round(v + (Math.min(v, UNDER[i]) - v) * k));
    if (!is(x, y + 1) || !is(x + 1, y) || !is(x - 1, y)) p = p.map((v, i) => Math.round(Math.min(v, EDGE[i] + (is(x, y + 1) ? 34 : 0))));
    out.set([...p, 255], (y * W + n * N + x) * 4);
  }
}
writeFileSync(TMP + "/cg-clouds.rgba", out);
execFileSync("magick", ["-size", `${W}x${N}`, "-depth", "8", "rgba:" + TMP + "/cg-clouds.rgba", TMP + "/cg-clouds.png"]);
execFileSync("cwebp", ["-quiet", "-lossless", "-exact", TMP + "/cg-clouds.png", "-o", "public/map/clouds.webp"]);
unlinkSync(TMP + "/cg-clouds.rgba"); unlinkSync(TMP + "/cg-clouds.png");
