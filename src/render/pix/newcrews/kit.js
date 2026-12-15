// ============ the shared bits every new-style crew entry uses (src/render/pix/newcrews.js) ============
export { sheetFig } from "../sheetfig.js";
// a frame of the OLD clip the hall asks for, scaled onto a new clip of nNew frames (the halls keep counting the old
// figure's frames: oldFig.CLIPS[oldClip].n)
export const scaleF = (f, oldFig, oldClip, nNew) => {
  const nOld = oldFig?.CLIPS?.[oldClip]?.n || nNew;
  return nOld === nNew ? f : Math.min(nNew - 1, Math.floor((f * nNew) / nOld));
};
// "<head>@<deg>" -> [head, deg snapped to the drawn 10-degree aims, -70..70]
export const aimOf = (v) => {
  const [head, a] = (v || "").split("@");
  return [head, a == null ? 0 : Math.max(-70, Math.min(70, Math.round(Number(a) / 10) * 10)) || 0];
};
