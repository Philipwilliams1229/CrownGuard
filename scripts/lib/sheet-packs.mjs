import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

// The ready-drawn figures' frames (src/render/pix/newheroes, newfoes, newunits) as a JSON file an army instead of 6 MB of
// strings in the game's one script: src/render/pix/sheetpacks.js has the why. Build only; the dev server, the labs and Node
// read the data modules whole. What stays in the code: every clip's numbers, the clips the title's people play (TITLE:
// titleCrowd.js WALKERS and STAYERS stand and walk), and each figure's standing frame, for the menus' portraits and icons.
const PIXDIR = path.resolve("src/render/pix");
const TITLE = ["newheroes/aldric", "newheroes/wren", "newheroes/osric", "newheroes/hale", "newheroes/ysolde", "newunits/knight", "newunits/paladin", "newunits/errant", "newunits/cp_farmer", "newunits/cp_guard", "newunits/cp_wallbow"];
// (the crossbowman is the crown's too: Captain Hale's levy brings two, in any chapter. The necromancer marches for the Hollowfen)
export const packOf = (id) => (!id.startsWith("newfoes/") || id === "newfoes/ir_crossbow" ? "crown" : /\/ir_/.test(id) ? "iron" : /\/hl_|\/necro$/.test(id) ? "hollow" : /\/rm_/.test(id) ? "rime" : "greenwood");
let ids = null;
export const sheetIds = () => (ids ||= ["newheroes", "newfoes", "newunits"].flatMap((dir) => fs.readdirSync(path.join(PIXDIR, dir)).sort().map((f) => `${dir}/${f.replace(/\.js$/, "")}`))
  .filter((id) => /^export default \{"name"/m.test(fs.readFileSync(path.join(PIXDIR, `${id}.js`), "utf8"))));
// { code: the figure with holes (each list of frames as [how many, ...the first ones, kept here]), pack: what fills them (0: kept here) }
export const splitSheet = async (id) => {
  const d = structuredClone((await import(pathToFileURL(path.join(PIXDIR, `${id}.js`)).href)).default), body = { clips: {}, normals: {} };
  const keep = (clip) => (TITLE.includes(id) && /^(idle|walk)$/.test(clip) ? Infinity : clip === (d.clips.idle ? "idle" : "walk") ? 1 : 0);
  const part = (list, n) => [[list.length, ...list.slice(0, n)], list.map((s, i) => (i < n ? 0 : s))];
  for (const [k, c] of Object.entries(d.clips)) { const [here, there] = part(c.frames, keep(k)); c.frames = here; if (there.some((s) => s)) body.clips[k] = there; }
  for (const [k, list] of Object.entries(d.normals || {})) { d.normals[k] = [list.length]; body.normals[k] = list; }
  return { code: d, pack: body };
};
// (plain ASCII, as the script is (vite.config.js asciiScript): Safari holds every string of a JSON file with one letter past
// Latin-1 in it at two bytes a letter, for as long as the page lives: 12 MB for the five files, 6 this way. 3% more to download)
export const asciiJson = (v) => JSON.stringify(v).replace(/[^\x00-\x7f]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
export const sheetPacks = {
  name: "sheet-packs",
  apply: "build",
  enforce: "pre",
  async load(file) {
    if (file.endsWith("render/pix/packlist.js")) {
      const packs = {};
      for (const id of sheetIds()) (packs[packOf(id)] ||= {})[id] = (await splitSheet(id)).pack;
      return `export const PACKS = { ${Object.entries(packs).map(([n, body]) => `${n}: import.meta.ROLLUP_FILE_URL_${this.emitFile({ type: "asset", name: `figures-${n}.json`, source: asciiJson(body) })}`).join(", ")} };`;
    }
    const id = file.split("?")[0].match(/render\/pix\/(new(?:heroes|foes|units)\/\w+)\.js$/)?.[1];
    if (!id || !sheetIds().includes(id)) return null;
    return `import { thin } from "../sheetdata.js";\nexport default thin(${JSON.stringify(id)}, ${JSON.stringify(packOf(id))}, ${JSON.stringify((await splitSheet(id)).code)});`;
  },
};
