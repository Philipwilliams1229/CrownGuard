// Do the boards on the new roads (a realm's `road`, data/constants.js ROADS) keep the owner's rules (2026-12-22)?
//   1. two stretches of road never touch: at least ROAD_GAP of ground between their edges (room for a Bladewheel);
//   2. the road keeps clear of the phone's bottom row of buttons and of the gold / wave chips top left.
//      Phone = 874x402: the board shows y 40..520 there, the buttons start at y ~464, the chips end at ~84.
// `x` crossings: `crosses: true` on a realm allows a clean junction. Usage: node scripts/check-roads.mjs [--old]
// (--old also lists the boards still on the old three lanes, as information)
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const src = new URL("../src/", import.meta.url).href;
const { REALMS, selectRealm } = await import(src + "data/maps.js");
const P = await import(src + "engine/path.js"), C = await import(src + "data/constants.js");
const BOTTOM = 462, TOP = 56, CHIPS = [250, 86], old = process.argv.includes("--old");
let bad = 0;
for (const id of Object.keys(REALMS)) {
  const r = REALMS[id];
  if (!r.road && !old) continue;
  selectRealm(id);
  const half = C.PATH_HALF, pts = [];
  for (let d = 0; d <= P.TOTAL_LEN; d += 3) pts.push([d, ...P.posAt(d)]);
  let gap = Infinity, at = null;
  // (nearer than this ALONG the road is the same bend, not another stretch)
  const near = Math.PI * (half + C.ROAD_GAP / 2) + 20;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    if (pts[j][0] - pts[i][0] < near) continue;
    const g = Math.hypot(pts[i][1] - pts[j][1], pts[i][2] - pts[j][2]) - 2 * half;
    if (g < gap) { gap = g; at = pts[i].slice(1).map(Math.round); }
  }
  const low = Math.max(...pts.map((p) => p[2])) + half;
  // (the road's first steps out of the wood are let off the top rule)
  const high = Math.min(...pts.filter((p) => p[0] > 110).map((p) => p[2] - half - (p[1] - half < CHIPS[0] ? CHIPS[1] - TOP : 0)));
  const no = [!r.crosses && gap < C.ROAD_GAP && `stretches ${gap.toFixed(0)} apart at ${at}`, low > BOTTOM && `runs under the buttons (y ${low.toFixed(0)})`, high < TOP && `runs under the top chips`].filter(Boolean);
  if (r.road && no.length) bad++;
  console.log(`${no.length ? (r.road ? "BAD" : "old") : "ok "} ${id.padEnd(13)} ${(r.road || "3 lanes").padEnd(9)} length ${P.TOTAL_LEN.toFixed(0).padStart(5)}  gap ${gap.toFixed(0).padStart(4)}  ${no.join("; ")}`);
}
if (bad) process.exitCode = 1;
