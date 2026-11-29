// Prints what each take of a hero-hd figure measures, in art px from the feet (no browser needed):
//   node scripts/hero-hd-measure.mjs <hero> [more heroes]      e.g. node scripts/hero-hd-measure.mjs wren aldric
// top = the highest pixel (headwear / weapon), x0..x1 = the widest reach. Compare with the HEIGHTS plan in
// art/briefs/hero-portraits-kit.md. `hash` changes whenever any pixel of the take changes.
import { bounds, BOX as KIT_BOX } from "../src/render/pix/hero-hd/kit.js";
const heroes = process.argv.slice(2); if (!heroes.length) heroes.push("aldric");
for (const h of heroes) {
  let A; try { A = await import(`../src/render/pix/hero-hd/${h}.js`); } catch (e) { console.log(h, "NOT DRAWN YET or failed to load:", e.message.split("\n")[0]); continue; }
  const B = A.BOX || KIT_BOX;
  for (const t of A.TAKES) {
    const img = A.sculpt(t.id), b = bounds(img); let s = 0; for (let i = 0; i < img.data.length; i++) s = (s * 31 + img.data[i]) >>> 0;
    const edge = b.x0 <= -B.ox || b.x1 >= B.w - B.ox - 1 || b.top <= -B.oy || b.bottom >= B.h - B.oy - 1;
    console.log(`${h} ${t.id}: top ${b.top}  bottom ${b.bottom}  x ${b.x0}..${b.x1}  hash ${s}${edge ? "  FAIL: touches the BOX edge (cut off)" : ""}`);
  }
}
