// The gryphon wing concept round (art/briefs/gryphon-wings.md): bakes a gryphon module's wingbeat (walk), its
// air strike (attack) and the riderless variant, with no browser.
//   node scripts/gryphon-wings-render.mjs mod=concept/gryphon-wings-a.js tag=a [views=concept/gryphon-wings-a-views.js]
//   (mod=src/render/pix/fig-gryphon.js tag=today is TODAY)
// Writes to .shots/:
//   gw_<tag>_walk.png / _attack.png / _loose.png  raw frame strips, 1 art px a pixel, transparent (the page plays these)
//   gw_<tag>_front.png / _back.png                 the same for a views module, if given (its FRONT / BACK walk)
//   gw_<tag>_sheet.png                             a review sheet: every frame of walk, attack, loose at zoom 4 on grass
// zoom=N changes the sheet's zoom; frames=0,2,4 keeps only those frames on the sheet; crop=x,y,w,h crops each frame.
import zlib from "node:zlib";
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const { Pix } = await import(ROOT + "/src/render/pix/pix.js");
const { frameAt } = await import(ROOT + "/src/render/pix/rig.js");
const fig = await import(`${ROOT}/${q.mod || "src/render/pix/fig-gryphon.js"}?${Date.now()}`);
const tag = q.tag || "tmp", Z = Number(q.zoom) || 4;

const bakeClip = (F0, name, variant) => {
  const clip = F0.CLIPS[name], out = [];
  for (let f = 0; f < clip.n; f++) {
    const F = frameAt(clip, f, F0.BONES);
    const px = new Pix(F0.BOX.w, F0.BOX.h, F0.BOX.ox, F0.BOX.oy);
    const info = F0.draw(px, F, { variant }) || {};
    const img = px.resolve({ lights: (info.lights || []).filter((l) => l && l.k > 0.02) });
    if (F0.fx) {
      const fxp = new Pix(F0.BOX.w, F0.BOX.h, F0.BOX.ox, F0.BOX.oy);
      F0.fx(fxp, F, info, name);
      const o = fxp.resolve({ line: "tint" });
      for (let k = 0; k < o.w * o.h; k++) if (o.data[k * 4 + 3]) for (let c = 0; c < 4; c++) img.data[k * 4 + c] = o.data[k * 4 + c];
    }
    out.push(img);
  }
  return out;
};
const png = (W, H, buf) => {
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([len, td, crc]); };
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; buf.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
};
fs.mkdirSync(`${ROOT}/.shots`, { recursive: true });
const strip = (frames, name) => {
  const w = frames[0].w, h = frames[0].h, W = w * frames.length, buf = Buffer.alloc(W * h * 4);
  frames.forEach((f, i) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (y * w + x) * 4, d = (y * W + i * w + x) * 4; for (let c = 0; c < 4; c++) buf[d + c] = f.data[s + c]; } });
  const p = `${ROOT}/.shots/gw_${tag}_${name}.png`; fs.writeFileSync(p, png(W, h, buf));
  return { p, w, h, n: frames.length };
};
const rows = [["walk", bakeClip(fig, "walk", "")], ["attack", bakeClip(fig, "attack", "")], ["loose", bakeClip(fig, "walk", "loose")]];
const meta = { tag, box: fig.BOX, clips: {} };
for (const [n, fr] of rows) { const s = strip(fr, n); meta.clips[n] = { w: s.w, h: s.h, n: s.n, ms: fig.CLIPS[n === "loose" ? "walk" : n].ms }; }
if (q.views) {
  const V = await import(`${ROOT}/${q.views}?${Date.now()}`);
  for (const [n, M] of [["front", V.FRONT], ["back", V.BACK]]) if (M) { const fr = bakeClip(M, "walk", ""); const s = strip(fr, n); meta.clips[n] = { w: s.w, h: s.h, n: s.n, ms: M.CLIPS.walk.ms }; rows.push([n, fr]); }
}
fs.writeFileSync(`${ROOT}/.shots/gw_${tag}_meta.json`, JSON.stringify(meta));

// the review sheet
const only = q.frames ? q.frames.split(",").map(Number) : null;
const cut = (f) => { if (!q.crop) return f; const [cx, cy, cw2, ch2] = q.crop.split(",").map(Number), d = new Uint8ClampedArray(cw2 * ch2 * 4); for (let y = 0; y < ch2; y++) for (let x = 0; x < cw2; x++) { const sx = x + cx, sy = y + cy; if (sx < 0 || sy < 0 || sx >= f.w || sy >= f.h) continue; for (let c = 0; c < 4; c++) d[(y * cw2 + x) * 4 + c] = f.data[(sy * f.w + sx) * 4 + c]; } return { w: cw2, h: ch2, data: d }; };
const sel = rows.map(([, fr]) => (only ? only.map((i) => fr[i]).filter(Boolean) : fr).map(cut));
const cw = Math.max(...sel.map((r) => r[0].w)), ch = Math.max(...sel.map((r) => r[0].h)), n = Math.max(...sel.map((r) => r.length));
const W = n * cw * Z, H = sel.reduce((a, r) => a + r[0].h * Z, 0), buf = Buffer.alloc(W * H * 4);
const bg = [0x82, 0xb2, 0x56];
let oy = 0;
sel.forEach((r) => {
  const h = r[0].h;
  r.forEach((f, i) => {
    for (let y = 0; y < h * Z; y++) for (let x = 0; x < cw * Z; x++) {
      const sx = Math.floor(x / Z), sy = Math.floor(y / Z), d = ((oy + y) * W + i * cw * Z + x) * 4;
      let c = (i % 2) ? [bg[0] - 6, bg[1] - 8, bg[2] - 5] : bg;
      if (sx < f.w) { const k = (sy * f.w + sx) * 4; if (f.data[k + 3]) c = [f.data[k], f.data[k + 1], f.data[k + 2]]; }
      buf[d] = c[0]; buf[d + 1] = c[1]; buf[d + 2] = c[2]; buf[d + 3] = 255;
    }
  });
  oy += h * Z;
});
const sp = `${ROOT}/.shots/gw_${tag}_sheet.png`; fs.writeFileSync(sp, png(W, H, buf));
console.log(sp, W + "x" + H, JSON.stringify(meta.clips));
