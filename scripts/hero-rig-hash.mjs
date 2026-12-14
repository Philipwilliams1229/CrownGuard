// Fingerprint every clip frame of the hero (or roster) rig files, to prove a refactor changed no pixel.
//   node scripts/hero-rig-hash.mjs [name ...] > before.txt   ... edit ...   node scripts/hero-rig-hash.mjs > after.txt; diff before.txt after.txt
// Names are concept/hero-rig-<name>.js (default: the five heroes and their -cut files). One line a clip:
// "<file> <clip> <frames>f <ms>ms <hash of every frame's letters + the palette>".
import crypto from "node:crypto";
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const names = process.argv.slice(2).length ? process.argv.slice(2)
  : ["aldric", "wren", "osric", "hale", "ysolde"].flatMap((h) => [h, h + "-cut"]);
for (const n of names) {
  const M = await import(`${ROOT}/concept/hero-rig-${n}.js`);
  const pal = JSON.stringify(M.LEGEND ?? null);
  for (const [clip, c] of Object.entries(M.CLIPS)) {
    const h = crypto.createHash("sha1");
    h.update(pal); h.update(JSON.stringify(c.pal ?? null));
    for (const g of c.frames) h.update(g.join("\n") + "\n--\n");
    console.log(`${n} ${clip} ${c.frames.length}f ${c.ms}ms ${h.digest("hex").slice(0, 16)}`);
  }
}
