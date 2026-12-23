// ============ THE WORLD MAP: putting it together (the lead's file; the paint run, 2026-12-13) ============
// The bake page calls setup(L, opt): it builds the world (world.js), loads the kit's layers, the regions' hooks and
// every place file, runs their BUILD hooks in a fixed order (so ways and claims exist before the first window), then
// closes the ways index. Served by Vite only (it globs mapgen/places/), never imported by src/ or by Node.
//
// A module may export (all optional):
//   install(M)            register layers / sprite passes with world.js's register / registerSprites (kit files)
//   build(W, M)           once, after the world is built: add ways (M.addWay), claims (M.claim), precompute layouts
//   layers: [{ name, before, fn(S, W) }]   (regions and places) extra layers, inserted before `before` (default "roads")
//   sprites(Q, W)         (regions and places) a sprite pass (see world.js registerSprites)
// The BUILD order: places (they claim their ground first) -> regions -> kit water -> roads -> sites -> settle (it plants
// villages and lanes on what is left). A module that throws is skipped and named in the status line.
import * as M from "./world.js";

const KIT = ["woods", "water", "roads", "sites", "settle"];
const BUILD_ORDER = ["water", "roads", "sites", "settle"];
const PLACES = import.meta.glob("./places/*.js"), KITS = import.meta.glob("./kit/*.js");

export async function setup(L, opt = {}) {
  const notes = [], t0 = performance.now();
  const kit = {};
  for (const n of KIT) {
    const load = KITS[`./kit/${n}.js`]; if (!load) { notes.push(n + " absent"); continue; }
    try { const m = await load(); kit[n] = m; m.install?.(M); notes.push(n + " on"); }
    catch (e) { notes.push(n + " FAILED: " + String(e.message || e).split("\n")[0]); console.error(n, e); }
  }
  const places = [];
  for (const [path, load] of Object.entries(PLACES).sort()) {
    try { const m = await load(); const P = m.default || m; P.id ||= path.replace(/^.*\/|\.js$/g, ""); places.push(P); }
    catch (e) { notes.push("place " + path + " FAILED: " + String(e.message || e).split("\n")[0]); }
  }
  // two builds when roads.js routes the march: the first gives the routes, the second cuts the plateau's ramps where the
  // routed road climbs the steps (world.js opt.routes), and roads.js reuses the same routes in its second build
  let W = M.buildWorld(L, opt); W.kit = kit;
  if (kit.roads?.build) {
    try {
      kit.roads.build(W, M);
      // (full paint) a place may bend the routed march before the second build: `routes(routes, W)` (the wall decides
      // a gate, then the road bends square to its arch: Kingshold's outer gates)
      for (const P of places) if (P.routes && W.routes) { try { P.routes(W.routes, W); } catch (e) { notes.push("place " + P.id + " routes FAILED: " + String(e.message || e).split("\n")[0]); } }
      if (W.routes) { W = M.buildWorld(L, { ...opt, routes: W.routes }); W.kit = kit; }
    }
    catch (e) { notes.push("roads first pass FAILED: " + String(e.message || e).split("\n")[0]); }
  }
  const run = (who, fn) => { try { fn(); } catch (e) { notes.push(who + " build FAILED: " + String(e.message || e).split("\n")[0]); console.error(who, e); } };
  for (const P of places) if (P.build) run("place " + P.id, () => P.build(W, M));
  for (const R of M.REGIONS) if (R.build) run("region " + R.id, () => R.build(W, M));
  for (const n of BUILD_ORDER) if (kit[n]?.build) run(n, () => kit[n].build(W, M));
  M.finishWays(W);
  // the woods keep off every way and off any claim made with { noTrees: true }
  const nt0 = W.noTrees, nc = (W.claims || []).filter((c) => c.noTrees);
  W.noTrees = (x, y) => nt0(x, y) || M.onWay(W, x, y, 1.2) || (nc.length > 0 && M.claimedBy({ claims: nc }, x, y) !== null);
  // the regions' and places' own layers and sprite passes (registered after the kit's, so they paint over it)
  for (const R of M.REGIONS) {
    for (const l of R.layers || []) M.register(R.id + ":" + l.name, wrap("region " + R.id, l.fn, notes), l.before || "roads");
    if (R.sprites) M.registerSprites("region:" + R.id, R.sprites);
  }
  for (const P of places) {
    for (const l of P.layers || []) M.register("place:" + P.id + ":" + l.name, wrap("place " + P.id, l.fn, notes), l.before || "roads");
    if (P.sprites) M.registerSprites("place:" + P.id, P.sprites);
  }
  W.places = places;
  notes.push(`${places.length} places, ${W.ways.length} ways, ${(W.claims || []).length} claims, setup ${(performance.now() - t0).toFixed(0)} ms`);
  return { W, M, notes };
}
// a layer that throws costs that layer only (logged once), never the bake
function wrap(who, fn, notes) {
  let said = false;
  return (S, W) => { try { fn(S, W); } catch (e) { if (!said) { said = true; notes.push(who + " layer FAILED: " + String(e.message || e).split("\n")[0]); console.error(who, e); } } };
}
