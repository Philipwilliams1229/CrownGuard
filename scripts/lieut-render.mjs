// The lieutenants' concept round (art/briefs/lieutenants-r1.md): bakes any pix figure module's clips to the
// concept page's strips, with no browser.
//   node scripts/lieut-render.mjs mod=concept/lt-troll-a.js tag=troll_a [clips=walk,attack,special] [zoom=4]
//   a clip may be out:clip:variant (e.g. loose:walk:loose renders the walk of the variant "loose" as "loose").
// Writes .shots/lt_<tag>_<clip>.png (1 art px a pixel, transparent), .shots/lt_<tag>_meta.json and a review sheet
// .shots/lt_<tag>_sheet.png (every frame at zoom on grass; frames=0,2,4 keeps only those).
import zlib from "node:zlib";
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const { Pix } = await import(ROOT + "/src/render/pix/pix.js");
const { frameAt } = await import(ROOT + "/src/render/pix/rig.js");
const fig = await import(`${ROOT}/${q.mod}?${Date.now()}`);
const tag = q.tag || "tmp", Z = Number(q.zoom) || 4;
const want = (q.clips || "walk,attack,special").split(",").map((s) => { const [o, c, v] = s.split(":"); return { out: o, clip: c || o, variant: v || "" }; }).filter((w) => fig.CLIPS[w.clip]);
const bakeClip = (name, variant) => {
  const clip = fig.CLIPS[name], out = [];
  for (let f = 0; f < clip.n; f++) {
    const F = frameAt(clip, f, fig.BONES);
    const px = new Pix(fig.BOX.w, fig.BOX.h, fig.BOX.ox, fig.BOX.oy);
    const info = fig.draw(px, F, { variant, clip: name }) || {};
    const img = px.resolve({ lights: (info.lights || (info.light ? [info.light] : [])).filter((l) => l && l.k > 0.02) });
    if (fig.fx) {
      const fxp = new Pix(fig.BOX.w, fig.BOX.h, fig.BOX.ox, fig.BOX.oy);
      fig.fx(fxp, F, info, name);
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
  fs.writeFileSync(`${ROOT}/.shots/lt_${tag}_${name}.png`, png(W, h, buf));
  return { w, h, n: frames.length };
};
const rows = want.map((w) => [w.out, bakeClip(w.clip, w.variant), w.clip]);
const meta = { tag, box: fig.BOX, clips: {} };
for (const [n, fr, c] of rows) { const s = strip(fr, n); meta.clips[n] = { ...s, ms: fig.CLIPS[c].ms }; }
fs.writeFileSync(`${ROOT}/.shots/lt_${tag}_meta.json`, JSON.stringify(meta));
const only = q.frames ? q.frames.split(",").map(Number) : null;
const sel = rows.map(([, fr]) => (only ? only.map((i) => fr[i]).filter(Boolean) : fr));
const cw = Math.max(...sel.map((r) => r[0].w)), n = Math.max(...sel.map((r) => r.length));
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
const sp = `${ROOT}/.shots/lt_${tag}_sheet.png`; fs.writeFileSync(sp, png(W, H, buf));
console.log(sp, W + "x" + H, JSON.stringify(meta.clips));
