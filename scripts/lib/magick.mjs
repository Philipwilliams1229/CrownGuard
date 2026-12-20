// ImageMagick 7 is `magick`; a machine with only ImageMagick 6 (the cloud containers) has `convert` and `identify`.
// magick(["identify", ...]) / magick([file, ...]) runs whichever is installed, with execFileSync's options.
import { execFileSync } from "node:child_process";
let seven = null;
const hasSeven = () => {
  if (seven === null) { try { execFileSync("magick", ["-version"], { stdio: "ignore" }); seven = true; } catch { seven = false; } }
  return seven;
};
export const magick = (args, opts) => hasSeven() ? execFileSync("magick", args, opts)
  : args[0] === "identify" ? execFileSync("identify", args.slice(1), opts) : execFileSync("convert", args, opts);
