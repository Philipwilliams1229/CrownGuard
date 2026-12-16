import { execFileSync } from "node:child_process";
export const read = (file) => {
  const [w, h] = execFileSync("magick", ["identify", "-format", "%w %h", file]).toString().split(" ").map(Number);
  return { w, h, px: new Uint8Array(execFileSync("magick", [file, "+repage", "-depth", "8", "rgba:-"], { maxBuffer: 1 << 28 })) };
};
export const write = (file, img) => {
  execFileSync("magick", ["-size", `${img.w}x${img.h}`, "-depth", "8", "rgba:-", file], { input: Buffer.from(img.px) });
};
export const blank = (w, h, c = [0, 0, 0, 0]) => { const px = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) px.set(c, i * 4); return { w, h, px }; };
export const blit = (dst, src, ox, oy, s = 1, bg = null) => {
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    const q = (y * src.w + x) * 4; let c = [src.px[q], src.px[q + 1], src.px[q + 2], src.px[q + 3]];
    if (c[3] < 128) { if (!bg) continue; c = bg; }
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const X = ox + x * s + i, Y = oy + y * s + j; if (X < 0 || Y < 0 || X >= dst.w || Y >= dst.h) continue; dst.px.set([c[0], c[1], c[2], 255], (Y * dst.w + X) * 4); }
  }
};
