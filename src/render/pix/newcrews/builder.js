// ============ the builder in the character style: what each hall's ask maps to (src/render/pix/newcrews.js) ============
// The build crew (concept/hero-rig-builder.js -> ./../newheroes/builder.js): the mason, the hod carrier and the setter,
// one figure with a look a man (variant = the look builders.js passes: "mason" | "hod" | "setter").
// Who asks: src/render/builders.js `workerSprite(look, pose, frame, load, dir)` (every new hall's crew: clipOf turns
// pose + load into the OLD clip name) and buildanim.js `raiseLevel` (the mason on a LEVEL upgrade's scaffold:
// stand / climb / hammer / jump). The old clips and the new ones have the same names and frame counts, but for:
//   stand          -> stand (the mason) | standHod | standSetter (the three differ in shape: one drawing each)
//   run (unloaded) -> run (the hod, empty-handed) | runSetter | runM (the mason always carries his mallet)
//   runM runH runS hammer hand pick jump land cheer climb -> the same name
import { sheetFig, scaleF } from "./kit.js";
import data from "../newheroes/builder.js";

const LOOKS = new Set(["mason", "hod", "setter"]);
const fig = sheetFig("crew-builder2", data, { loop: ["stand", "standHod", "standSetter", "idle", "run", "runSetter", "runM", "runH", "runS"] });
const clipFor = (clip, look) => {
  if (clip === "stand") return look === "hod" ? "standHod" : look === "setter" ? "standSetter" : "stand";
  if (clip === "run") return look === "setter" ? "runSetter" : look === "mason" ? "runM" : "run";
  return clip;
};
export default {
  fig,
  ask: (clip, f, variant, old) => {
    const look = LOOKS.has(variant) ? variant : "mason", name = clipFor(clip, look), c = fig.CLIPS[name];
    return c ? { clip: name, f: scaleF(f, old, clip, c.n), look } : null;
  },
};
// the block in flight (builders.js stamps it while "New heroes" is on): the same stone the men hold, art px (2 a unit)
let blockCv = null;
export const blockCanvas = () => {
  if (blockCv || !data.block || typeof document === "undefined") return blockCv;
  const { w, h, rows } = data.block, cv = document.createElement("canvas"), c = cv.getContext("2d");
  cv.width = w; cv.height = h;
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-/:;<=>?@[]^_{|}~ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ";
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = rows[y][x]; if (ch === ".") continue; c.fillStyle = data.pal[A.indexOf(ch)]; c.fillRect(x, y, 1, 1); }
  return (blockCv = cv);
};
