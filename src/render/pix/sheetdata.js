// ============ A FIGURE WHOSE FRAMES COME LATER (a build only: sheetpacks.js has the why) ============
// scripts/lib/sheet-packs.mjs writes each ready-drawn figure's data as `thin(id, pack, data)`: every clip's numbers, and
// its frames as [how many, ...the first ones, in the code from the start]. `pour` fills the holes, in place.
// (A leaf that imports nothing, so the figures' own chunk leans on no other: vite.config.js `chunkOf`.)
const DATA = {}, PACK = new WeakMap();
const holes = ([n, ...first]) => Object.assign(new Array(n), first);
export const thin = (id, pack, d) => {
  for (const c of Object.values(d.clips)) c.frames = holes(c.frames);
  for (const k of Object.keys(d.normals || {})) d.normals[k] = holes(d.normals[k]);
  PACK.set(d, pack);
  return (DATA[id] = d);
};
export const packOf = (data) => PACK.get(data);
export const pour = (body) => {
  const into = (to, from) => from.forEach((s, i) => { if (s) to[i] = s; });   // (0: a frame the code already carries)
  for (const [id, b] of Object.entries(body)) {
    for (const k in b.clips) into(DATA[id].clips[k].frames, b.clips[k]);
    for (const k in b.normals) into(DATA[id].normals[k], b.normals[k]);
  }
};
