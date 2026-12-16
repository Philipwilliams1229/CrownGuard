import { execFileSync } from "node:child_process";
export const W = "/Users/philiplago-williams/Desktop/CrownGuard/.claude/worktrees/hero-ysolde-22a32c/art/heroes/ysolde-pixellab/options/notes2/clean";
export const read = (file) => { const [w, h] = execFileSync("magick", ["identify", "-format", "%w %h", file]).toString().split(" ").map(Number);
  return { w, h, px: Buffer.from(execFileSync("magick", [file, "-depth", "8", "rgba:-"])) }; };
export const write = (img, file) => execFileSync("magick", ["-size", `${img.w}x${img.h}`, "-depth", "8", "rgba:-", file], { input: img.px });
export const hex = (px, q) => px[q+3] === 0 ? null : "#" + [px[q], px[q+1], px[q+2]].map(v => v.toString(16).padStart(2, "0")).join("") + (px[q+3] < 255 ? "/" + px[q+3] : "");
export const today = (f) => read(`${W}/frames/front/frame_00${f}.png`);
export const optA = (f) => read(`${W}/notes2/frontA/frame_00${f}.png`);
export const optB = (f) => read(`${W}/options/clothB/frames/front/frame_00${f}.png`);
