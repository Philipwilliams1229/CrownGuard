// How much does a rigged hero MOVE, beside the game's own figure? (art/briefs/hero-rig.md, the fluidity pass)
//   node scripts/hero-rig-motion.mjs [hero ...]
// For each clip: the share of the figure's pixels that change from one frame to the next (mean over the clip), for the
// game's figure and for concept/hero-rig-<hero>.js, and the ratio. A stiff body with only the limbs moving scores low.
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const { Pix } = await import(ROOT + "/src/render/pix/pix.js");
const { frameAt } = await import(ROOT + "/src/render/pix/rig.js");
const FIG = { wren: "archer", aldric: "knight", osric: "friar", hale: "captain", ysolde: "storm" };
const heroes = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(FIG);
// frames as arrays of { w, h, key(x, y) } -> mean changed share
const share = (frames, loop) => { let tot = 0, n = 0; const N = frames.length; for (let i = loop ? 0 : 1; i < N; i++) { const a = frames[(i + N - 1) % N], b = frames[i]; let ch = 0, un = 0; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const p = a.key(x, y), q = b.key(x, y); if (p || q) { un++; if (p !== q) ch++; } } tot += ch / (un || 1); n++; } return tot / (n || 1); };
const game = (fig, clip) => { const fr = []; for (let f = 0; f < clip.n; f++) { const px = new Pix(fig.BOX.w, fig.BOX.h, fig.BOX.ox, fig.BOX.oy); fig.draw(px, frameAt(clip, f, fig.BONES), { variant: "" }); const im = px.resolve({}); fr.push({ w: im.w, h: im.h, key: (x, y) => { const k = (y * im.w + x) * 4; return im.data[k + 3] ? (im.data[k] >> 3) << 10 | (im.data[k + 1] >> 3) << 5 | (im.data[k + 2] >> 3) | 32768 : 0; } }); } return share(fr, clip.loop); };
const grid = (clip, loop) => share(clip.frames.map((g) => ({ w: g[0].length, h: g.length, key: (x, y) => (g[y][x] === "." ? 0 : g[y][x]) })), loop);
for (const h of heroes) {
  const side = await import(`${ROOT}/src/render/pix/fig-${FIG[h]}.js`), V = await import(`${ROOT}/src/render/pix/fig-${FIG[h]}-views.js`);
  const rig = await import(`${ROOT}/concept/hero-rig-${h}.js?${Date.now()}`);
  const row = [];
  for (const [c, fig, clip] of [["walk", side, side.CLIPS.walk], ["attack", side, side.CLIPS.attack], ["front", V.FRONT, V.FRONT.CLIPS.walk], ["back", V.BACK, V.BACK.CLIPS.walk]]) {
    if (!rig.CLIPS[c]) continue; const g = game(fig, clip), r = grid(rig.CLIPS[c], clip.loop);
    row.push(`${c} game ${(g * 100).toFixed(0)}% rig ${(r * 100).toFixed(0)}% (x${(r / g).toFixed(2)})`);
  }
  console.log(`${h}: ${row.join("; ")}`);
}
