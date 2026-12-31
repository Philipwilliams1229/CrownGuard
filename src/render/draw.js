// ============ MASTER RENDER ============
// Paints one whole frame into an off-screen buffer, then blits it — with
// smoothing off — onto the visible canvas. Handles camera zoom/pan, terrain,
// path, build previews, depth-sorted actors, projectiles, floating effects,
// and the pause overlay.
//
// The buffer is FULL board resolution (one world pixel to one buffer pixel).
// It used to be half that and get doubled on the way out, which cost every
// piece of art half its detail — a 13-cell-wide goblin landed on screen as 13
// actual pixels. Sprites that opt into `px: 1` (see sprites.js) now get four
// times the pixels inside the same footprint.

import { VIEW, viewW, viewH } from "./view.js";
import { drawApronGround, drawApronFront } from "./apron.js";   // the land past the board (agent 1, extend-view)
import { pmStart, pm } from "./perfmark.js";
import { W, H, CELL, S, INK, CASTLE_HP, RALLY_RANGE, RES } from "../data/constants.js";
import { REALM } from "../data/maps.js";
import { PTS, posAt, angleAt } from "../engine/path.js";
import { DECOR, PONDS, RIVERS, BRIDGES, bridgeLift, underBridge } from "../data/terrain.js";
import { groundLayer, drawRoadLive } from "./world.js";
import { ball as pip, glow as glowFx, shadow as softShadow, cylinder } from "./paint.js";
import { TOWERS } from "../data/towers.js";
import { getStats, getStatsClear } from "../engine/towers.js";
import { isBuilt, shocked, fights } from "../engine/build.js";
import { buildableAt } from "../engine/actions.js";
import { SPRITES, UNDEAD_PALS } from "../sprites/sprites.js";
import { hasRig, rigCrumble, LAYERS, drawRig, rigDef } from "./rigs.js";
import { STRIKE_MS, PASS_MS } from "../engine/update.js";
import { ENEMIES } from "../data/enemies.js";
import { drawEnemy, drawKnightUnit, drawBandUnit } from "./enemies.js";
import { iceFrame, drawIceBreak } from "./icestatue.js";
import { drawGroundBlend } from "./groundblend.js";
import { drawTraps, drawTrapBalloons } from "./traps.js";
import { drawBarricades, drawBarricadeBars } from "./barricade.js";
import { drawPinnedChains, drawRope } from "./chains.js";
import { bombMarks, bombsAir } from "./bombs.js";
import { pushKingFall, kickLift } from "./kingfall.js";
import { drawLog } from "./logs.js";
import { drawHeroUnder, drawHeroFx, heroLights } from "./heroes/index.js";

// shafts in each flight of Wren's Arrow Volley (the look only: every flight
// strikes the whole ring once, update.js)
const VOLLEY_SHAFTS = 6;
import { drawStoop } from "./birds.js";
import { drawMusketShot } from "./musketfx.js";
import { drawRingFx } from "./rings.js";
import { warmEffects } from "./warm.js";
import { drawRangeRing } from "./rangering.js";
import { collectRings } from "./ringflash.js";
import { drawBreath, drawFireFront } from "./flames.js";
import { beginLights, addLight, warmPix, vertSheet, isViewSheet, castFrame } from "./pix/pixrigs.js";
// a caster's light while its cast is raised: [height above the feet, reach, colour]
const CAST_LIGHT = { chaplain: [22, 46, "#ffc464"], magister: [36, 46, "#9fd8ff"] };
import { drawRaising, raiseSecs, raiseHidesPips } from "./buildanim.js";
import { builderDrawables } from "./builders.js";
import { drawBandNotes } from "./bandnotes.js";
import { drawArcherTower, drawWizardSpire, drawGarrison, drawSupportTower, drawCatapult, drawBladewheel, drawGoldworks, drawTrapsmith, drawFalconry, drawSunforge, drawAssassin, drawRiverwatchHall, drawGunpowder, drawBandTower } from "./towers.js";
import { sunLens } from "./halls/sunforge.js";   // where the held beam leaves
import { drawTree, drawCastle, drawCastleWorks, drawSpawn, spawnSteps } from "./scenery.js";
import { finish } from "./steps.js";
import { drawWaterLive } from "./water.js";
import { drawNewEagle } from "./pix/newunits/boats.js";
import { drawWatchWater, drawSkiffReach, drawSkiffMarks, drawWatchStation, warmWaterReach } from "./waterreach.js";
import { drawBridges, pushBridgeFronts, bridgeSteps } from "./bridge.js";
import { ovhOn, ovhFlags, OVH, setDefaults as ovhDefaults } from "./overhaul/index.js";
import "./overhaul/all.js";   // the overhaul builders' modules register their slots (overhaul/index.js)
let GATED = null;   // the ground (world.js) whose gate has been asked for
ovhDefaults({ waterLive: drawWaterLive, bridgesBack: drawBridges, bridgesReady: bridgeSteps, bridgeFronts: pushBridgeFronts });
import { drawCastleGround, drawCastleStone } from "./castle.js";
import { drawCloudShadows, drawAmbient, drawGrade } from "./atmosphere.js";
// zone IV placeholders: longships, ice shells, landing telegraphs, the blizzard
import { drawShip, drawFrostShells, drawFrostGround, drawSea, ZONE_FX } from "./rimefx.js";
import { drawWeather, drawWeatherGround, flierDrop } from "./weatherfx.js";
import { moonLights } from "./bloodmoon.js";
import { dayGround, dayOver, dayLights } from "./daylight.js";
import { drawHit, drawDeathPoof } from "./statusfx.js";
import { drawFlakBurst } from "./flakburst.js";
import { drawGround, isBlast, drawBlast, drawScorch, drawProjectile, spikeBehind, drawChain, drawQuarrel, drawSpark, drawPoof, drawFlash, drawFloatText, ringPx, ringHalf } from "./fx.js";
import { canvasFont } from "../ui/fonts.js";
import { prefs } from "../data/prefs.js";
import { lodFrame } from "./lod.js";
import { SUN } from "./sunset.js";

// The wave announcement: a ribbon that sweeps in, holds, and clears. Drawn in
// buffer space over the finished board, so it reads at any camera zoom. It's
// the one piece of type on the field, so it stays short and gets out of the way.
const BANNER_LIFE = 2.4;
const PAINT_WARNED = new Set();   // hall kinds whose painter has thrown (logged once)

function drawBanner(ctx, g) {
  const b = g.banner;
  if (!b) return;
  const age = g.time - b.t0;
  if (age < 0 || age > BANNER_LIFE) return;
  // ease in over a fifth of a second, hold, then fade out over the last half
  const inP = Math.min(1, age / 0.22);
  const out = Math.max(0, (age - (BANNER_LIFE - 0.5)) / 0.5);
  const a = (1 - out) * inP;
  const slide = (1 - inP) * (1 - inP) * 120;
  const cy = Math.round(H * 0.3);
  const hh = b.sub ? 26 : 18;

  ctx.save();
  ctx.translate(-slide, 0);
  // the ribbon: dark bar, a bright rule top and bottom, ends bleeding off-board
  // drawn wider than the board so the slide never uncovers its own edge
  // (a4, 2026-12-11: the ribbon spans the whole VIEW, render/view.js, and its words sit in the VIEW's middle)
  const rx0 = Math.min(-160, VIEW.x0 - 160), rw = Math.max(W, VIEW.x1) + 160 - rx0, mx = (VIEW.x0 + VIEW.x1) / 2;
  ctx.fillStyle = `rgba(14,12,18,${a * 0.72})`;
  ctx.fillRect(rx0, cy - hh, rw, hh * 2);
  const edge = b.boss ? "224,90,80" : "216,179,74";
  ctx.fillStyle = `rgba(${edge},${a * 0.85})`;
  ctx.fillRect(rx0, cy - hh, rw, 2);
  ctx.fillRect(rx0, cy + hh - 2, rw, 2);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = `rgba(${b.boss ? "240,168,160" : "240,224,168"},${a})`;
  ctx.font = canvasFont("board", 22, true);
  // letter-spacing the hard way: canvas has no such property here
  const chars = [...b.text];
  const gap = 22 * 0.72 + 5;
  let px = mx - ((chars.length - 1) * gap) / 2;
  for (const ch of chars) { ctx.fillText(ch, Math.round(px), cy + (b.sub ? -7 : 0)); px += gap; }
  if (b.sub) {
    ctx.font = canvasFont("board", 11);
    ctx.fillStyle = `rgba(196,190,176,${a * 0.85})`;
    ctx.fillText(b.sub, mx, cy + 13);
  }
  ctx.restore();
}

// a hit effect keeps the life it started with (the engine only counts ttl down)
const lifeOfHit = (fx) => fx._l || (fx._l = Math.max(fx.ttl, 220));
// The canvas whose last frame never got to its end (a painter threw), or null. Whatever that frame left open, a clip,
// a see-through pen, a dozen saved states, would hold for every frame after it and most of the board would stand still
// for good, so the next frame starts by resetting the canvas whole (assigning its width does). Not when it throws: a
// fault on every frame would then show nothing, where now each frame stands as far as it got (2026-12-27).
let torn = null;
const lifted = (ctx, up, fn) => { if (!up) return fn(); ctx.save(); ctx.translate(0, -up); fn(); ctx.restore(); };   // (a soldier in the air, kingfall.js)
export function draw(g, canvas, bufRef) {
  iceFrame(g);
  const cv = canvas;
  if (!cv) return;
  // The buffer is RES times the board on each side: everything below draws
  // in world units and the transform does the rest, so curves come out curved.
  // (since 2026-12-11 the canvas shows the whole VIEW, render/view.js: the board plus the land past it
  // on a screen of another shape; a lab's board-sized canvas keeps the board-only view)
  const PW = Math.round(viewW() * RES), PH = Math.round(viewH() * RES);
  if (cv.width !== PW || cv.height !== PH || torn === cv) { cv.width = PW; cv.height = PH; }
  torn = cv;
  // Painted straight onto the screen's canvas (2026-11-22: it used to go to a hidden copy first and be
  // copied across, a whole board of pixels a frame for nothing; the browser shows a canvas only once
  // the frame's work is done, so nothing half-drawn is ever seen). `bufRef` is no longer used.
  const ctx = cv.getContext("2d");
  pmStart();   // where the frame's time goes (perfmark.js; the frame counter and the crash log read it)
  if (ovhOn()) OVH.frame(g);   // the overhaul's per-frame bookkeeping (overhaul/index.js)
  // how packed the road is this frame, for the crowd's small extras (render/lod.js)
  lodFrame(g, typeof performance !== "undefined" ? performance.now() : g.time * 1000);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, PW, PH);
  ctx.save();
  // cached art is stamped pixel for pixel; zoom scales those pixels whole
  ctx.imageSmoothingEnabled = false;
  ctx.scale(RES, RES);
  ctx.translate(-VIEW.x0, -VIEW.y0);
  if (g.shake > 0 && !g.paused && prefs.shake) ctx.translate(S((Math.random() - 0.5) * g.shake), S((Math.random() - 0.5) * g.shake));
  ctx.scale(g.cam.zoom, g.cam.zoom);
  ctx.translate(-g.cam.x, -g.cam.y);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  SUN.board = ctx;   // a hall painted on any other canvas throws no shadow here (sunset.js noteHall)

  // the ground, painted once per realm at full detail, then the water that
  // lives on it and the road's kindling chevrons
  // (the land past the board, in the VIEW's margin first: apron.js; nothing on a board-only view. Its strips
  // stop at the board's edge, and its bake tells the ground layer which trees out there throw shadows onto
  // the board, so the ground bakes once, not twice, at a level's start)
  drawApronGround(ctx);
  const ground = groundLayer();
  // what the enemy's gate cuts out of a new ground (the Rimewater's ice), before anything is drawn over it: the surf asks where the ice lies
  if (ground !== GATED) { finish(spawnSteps()); GATED = ground; }
  ctx.drawImage(ground, 0, 0, W, H);
  // A River Watch's reach is its water: the river, pond or sea stretch its
  // skiffs row, lit (baked once from the ground under it) with a creeping
  // dotted edge over the water's live marks (waterreach.js) — laid with the
  // water, so the bridges and everything afloat pass over it. The build
  // ghost shows the water it would moor in, green (or red: no gold).
  warmWaterReach(ground, !g.noWatch || !!g.victory);   // (no use before the hall is learned; the win that teaches it marches on with it)
  let watch = null;
  {
    const selW = g.selectedId != null && g.towers.find((t) => t.id === g.selectedId);
    if (selW && selW.kind === "riverwatch") watch = [selW.x, selW.y, "sel"];
    else if (g.buildMode === "riverwatch" && g.hover && buildableAt(g, g.hover[0], g.hover[1], "riverwatch")) {
      watch = [g.hover[0], g.hover[1], g.gold >= TOWERS.riverwatch.cost ? "ok" : "bad"];
    }
  }
  if (watch) drawWatchWater(ctx, g, watch[0], watch[1], watch[2], "tint", ground);
  if (ovhOn()) OVH.waterLive(ctx, g); else drawWaterLive(ctx, g);
  drawRoadLive(ctx, g);
  if (watch) drawWatchWater(ctx, g, watch[0], watch[1], watch[2], "edge");
  // the castle's apron and the cobbled threshold go UNDER the foes, who walk right into the gate
  drawCastleGround(ctx, g.time, Math.min(1, Math.max(0, g.lives) / CASTLE_HP));
  pm("ground");

  // a River Watch skiff in under a bridge is drawn with the water, so the
  // span passes over it; everywhere else it sorts with the other actors
  const underSpan = new Set();
  if (BRIDGES.length) for (const t of g.towers) {
    if (t.kind !== "riverwatch" || !t.units || !isBuilt(t, g)) continue;
    for (const u of t.units) {
      if (u.state === "dead" || !underBridge(u.x, u.y)) continue;
      underSpan.add(u);
      drawKnightUnit(ctx, u, t, g.time);
    }
  }

  // timber or stone spans wherever the road wades a river — over the road texture
  // and the boats beneath, under everything that walks
  if (ovhOn()) OVH.bridgesBack(ctx, g); else drawBridges(ctx, g);

  // the trapsmith's work, waiting flush with the road
  drawTraps(ctx, g);
  // the masons' barricades before the Gate Guard
  drawBarricades(ctx, g);

  // clouds crossing the sun — over the ground, under everything standing on it
  drawCloudShadows(ctx, g.time);
  // the battle weather's ground half: puddles, splashes, scorches, rock shadows (weatherfx.js)
  // the level's fixed sun (data/sun.js): the hour's colour on the land and the cast shadows (daylight.js)
  dayGround(ctx, g);
  drawCastleStone(ctx, Math.min(1, Math.max(0, g.lives) / CASTLE_HP));
  drawWeatherGround(ctx, g);

  // Scorch marks and the ground half of every blast (its shockwave and
  // wash), drawn here, before the actors, so the crowd stands IN the blast
  // and walks over the burn rather than under it. All baked in render/fx.js.
  for (const fx of g.effects) {
    if (fx.type === "scorch") drawScorch(ctx, fx);
  }
  for (const fx of g.effects) {
    if (isBlast(fx.type)) drawBlast(ctx, fx, "g");
    // the ground half of the area effects (rime, scorch, cracks, stains)
    else drawRingFx(ctx, fx, Math.min(1, fx.ttl / 300), g, "g");
  }
  bombMarks(ctx, g);   // a bomb's shadow, and the ring on the hall it is meant for
  // Bladewheel spikes still flying out from behind their hall: under it, so the building hides them
  for (const p of g.projectiles) if (p.delay <= 0 && spikeBehind(p, g)) drawProjectile(ctx, p, g.time);
  // where each attack ring's front is now, so the foes it passes flash white (ringflash.js)
  collectRings(g);

  // Wren's arrow-volley zone: the whole ring under the crowd (never over a body)
  if (g.volleys) {
    const tmsV = g.time * 1000;
    for (const v of g.volleys) {
      const fade = Math.max(0, Math.min(1, (v.until - tmsV) / 450));
      ctx.save(); ctx.globalAlpha = 0.35 * Math.min(fade, Math.max(0.3, Math.min(1, (tmsV - v.t0) / 300)));
      ringPx(ctx, v.x, v.y, v.r, v.r * 0.62, 1, "#e8dcb4"); // whole ring under the crowd (owner)
      ctx.restore();
    }
  }

  // lingering ground effects: lava pools, the ghasts' plague, spore clouds
  // and the Caltrop Field's beds — pixel decals from fx.js
  if (g.grounds) {
    const tmsG = g.time * 1000;
    for (const gr of g.grounds) drawGround(ctx, gr, g.time, tmsG);
  }
  // a frozen hall's frost sheet and thaw puddle lie under the foes (rimefx.js)
  drawFrostGround(ctx, g);
  // the newer heroes' marks on the ground (render/heroes/<key>.js)
  drawHeroUnder(ctx, g);

  drawSpawn(ctx, g.time, REALM.spawn);
  pm("under");

  // A range ring, drawn as a slowly turning ring of ticks rather than a solid
  // hairline. It reads as a live area of control instead of a drawn-on circle,
  // and the rotation tells you which ring is following the cursor.
  // Tick count comes from the circumference, not a fixed number: a catapult's
  // ring is three times a garrison's, and 44 dots around it is confetti.
  // (render/rangering.js: a hard pixel ring, lit upper left, with a dithered inner band)
  const rangeRing = (cx, cy, radius, color, spin, fill = 1) => drawRangeRing(ctx, cx, cy, radius, color, spin, fill);

  // While weather cuts every hall's reach (the fog, a blizzard: WX.reach), a
  // hall's ring is its reach NOW, and a second, slate ring shows its full reach
  // for when the weather passes (owner, 2026-11-07).
  const FULL_RING = "rgba(58,78,110,0.8)";   // slate: it only shows over fog or snow
  const fullRing = (cx, cy, now, full) => {
    if (!(full - now > 0.5)) return;
    rangeRing(cx, cy, full, FULL_RING, -g.time * 0.35, 0);
  };
  // The Powder Works has two men with two reaches (owner, 2026-11-09: "show
  // two circles"): the bombardier's is the hall's own ring, the musketeer's
  // (`mRange`) a second one in steel blue, its fill fainter, under it.
  const MUSKET_RING = "rgba(150,196,236,0.9)";
  // (the Lifebinder's two circles: her mending light is the hall's own ring, her ring of ice, `novaR`, a second in ice blue)
  const iceRing = (cx, cy, st) => { if (st.novaR && st.novaR < st.range - 0.5) rangeRing(cx, cy, st.novaR, "rgba(168,228,240,0.9)", -g.time * 0.4, 0); };
  const musketRing = (cx, cy, st, clear, color = MUSKET_RING) => {
    if (!st.mRange) return;
    rangeRing(cx, cy, st.mRange, color, -g.time * 0.4, 0.6);
    if (clear) fullRing(cx, cy, st.mRange, clear.mRange);
  };

  const sel = g.towers.find((t) => t.id === g.selectedId);
  // The rings of the hall being placed or selected. Under the halls in clear
  // weather; ABOVE the weather while any is up (owner, 2026-11-07: the fog
  // washed them out), since they are the player's measure, not the world.
  const overWeather = !!(g.weather && g.weather.k > 0.02);
  const drawRanges = () => {
    if (g.buildMode && g.hover) {
      const [hx, hy] = g.hover;
      const ok = buildableAt(g, hx, hy, g.buildMode) && g.gold >= TOWERS[g.buildMode].cost;
      // the reach the new hall will have as it stands now (its skill-tree perks
      // and the weather), and in clear weather
      const ghostT = { kind: g.buildMode, level: 1 };
      const radius = g.buildMode === "knight" ? RALLY_RANGE : getStats(ghostT).range;
      const fullR = g.buildMode === "knight" ? RALLY_RANGE : getStatsClear(ghostT).range;
      // (a River Watch's reach is the water it moors in, laid with the water
      // above; here only her first skiff's station and musket reach, faint)
      if (g.buildMode === "riverwatch") { if (watch && watch[2] !== "sel") drawWatchStation(ctx, g, hx, hy, watch[2]); }
      else {
        if (g.buildMode === "gunpowder") musketRing(hx, hy, getStats(ghostT), getStatsClear(ghostT));
        rangeRing(hx, hy, radius, ok ? "rgba(150,232,150,0.85)" : "rgba(232,120,110,0.85)", g.time * 0.5);
        fullRing(hx, hy, radius, fullR);
        const minR = TOWERS[g.buildMode].levels[0].minRange;
        if (minR) rangeRing(hx, hy, minR, "rgba(232,120,110,0.7)", -g.time * 0.7, 0);
      }
    }

    // a River Watch fights from its skiffs: each one's own reach, following her
    if (sel && sel.kind === "riverwatch") drawSkiffReach(ctx, g, sel, isBuilt(sel, g));
    else if (sel) {
      const st = getStats(sel);
      // the King's Band: a ring at the foot of every hall it is playing for now
      if (sel.kind === "band") for (const id of sel.playsFor || []) {
        const h = g.towers.find((o) => o.id === id);
        if (h) rangeRing(h.x, h.y, 16, sel.branch === "b" ? "rgba(232,80,90,0.95)" : "rgba(244,212,122,0.95)", g.time * 0.8);
      }
      const radius = sel.kind === "knight" ? RALLY_RANGE : st.range;
      if (sel.kind === "gunpowder") musketRing(sel.x, sel.y, st, getStatsClear(sel));
      iceRing(sel.x, sel.y, st);
      rangeRing(sel.x, sel.y, radius, "rgba(240,176,40,0.95)", g.time * 0.5);
      if (sel.kind !== "knight") fullRing(sel.x, sel.y, radius, getStatsClear(sel).range);
      if (st.minRange) rangeRing(sel.x, sel.y, st.minRange, "rgba(232,120,110,0.7)", -g.time * 0.7, 0);
      // an upgrade armed in the panel: the reach it would buy, in bright gold
      if (g.upPreview && g.upPreview.id === sel.id && sel.kind !== "knight") {
        const st2 = getStats({ ...sel, ...g.upPreview.form });
        if (sel.kind === "gunpowder" && st2.mRange && Math.abs(st2.mRange - st.mRange) > 0.5) musketRing(sel.x, sel.y, st2, null, "rgba(205,232,255,1)");
        if (st2.range && Math.abs(st2.range - radius) > 0.5) {
          rangeRing(sel.x, sel.y, st2.range, "rgba(255,236,150,1)", -g.time * 0.8);
          fullRing(sel.x, sel.y, st2.range, getStatsClear({ ...sel, ...g.upPreview.form }).range);
        }
      }
    }
  };
  if (!overWeather) drawRanges();

  // Paints one tower of `kind` at (x, y). Used both for the real thing and
  // for the ghost under the cursor, so what you preview is what you get.
  const paintTower = (t) => {
    // one hall's painter failing must never take the whole frame (and the
    // game with it) down: skip it this frame, restore the pen, say so once
    // (the shadow offset, which shows only with a shadow colour, marks this save: a painter that throws leaves saves of its own open above it)
    ctx.save(); ctx.shadowOffsetX = 0.5;
    try { paintTowerRaw(t); }
    catch (err) { if (!PAINT_WARNED.has(t.kind)) { PAINT_WARNED.add(t.kind); console.error("hall paint failed", t.kind, err); } while (ctx.shadowOffsetX) ctx.restore(); return; }
    ctx.restore();
  };
  const paintTowerRaw = (t) => {
    // a hall stunned by the storm's lightning holds still, frozen at the
    // moment it was struck, for as long as its sparks crackle (engine/build.js
    // shocked, weather.js t.shockAt; owner, 2026-11-09)
    const time = shocked(t) && t.shockAt != null ? t.shockAt : g.time;
    if (t.kind === "archer") drawArcherTower(ctx, t, time);
    else if (t.kind === "wizard") drawWizardSpire(ctx, t, time);
    else if (t.kind === "support") drawSupportTower(ctx, t, time);
    else if (t.kind === "catapult") drawCatapult(ctx, t, time);
    else if (t.kind === "spiker") drawBladewheel(ctx, t, time);
    else if (t.kind === "goldworks") drawGoldworks(ctx, t, time);
    else if (t.kind === "trapsmith") drawTrapsmith(ctx, t, time);
    else if (t.kind === "assassin") drawAssassin(ctx, t, time);
    else if (t.kind === "falconry") drawFalconry(ctx, t, time);
    else if (t.kind === "sunforge") drawSunforge(ctx, t, time);
    else if (t.kind === "band") drawBandTower(ctx, t, time);
    else if (t.kind === "riverwatch") drawRiverwatchHall(ctx, t, time);
    else if (t.kind === "gunpowder") drawGunpowder(ctx, t, time);
    else drawGarrison(ctx, t, time);
  };

  // whoever stands on a bridge is drawn up on its arched deck
  // (`foot`: how far south of (x, y) the figure's feet are drawn, so a narrow deck can keep them on it)
  const onDeck = (x, y, fn, foot = 0) => {
    if (!BRIDGES.length) return fn();
    const pose = ovhOn() ? OVH.deckPose(x, y, foot) : null;
    if (pose) { ctx.save(); ctx.translate(pose.dx, pose.dy - pose.lift); fn(); ctx.restore(); return; }
    const lift = ovhOn() ? OVH.deckLift(x, y) : bridgeLift(x, y);
    if (!lift) return fn();
    ctx.save(); ctx.translate(0, -lift); fn(); ctx.restore();
  };
  const drawables = [];
  // what burns this frame, for the redrawn figures' firelight (render/pix/pixrigs.js):
  // a Dragonbreath jet is three lights along its reach, flickering in steps
  warmPix();      // (once: bakes the new figures' walks in the background so none hitches on its first step)
  beginLights();
  // the blood moon's red key light, far off at the upper left: every figure catches a red rim on its upper-left edge
  dayLights(g, addLight);   // the level's fixed sun: its edge light on every figure (daylight.js)
  if (prefs.spellLight !== false) moonLights(g, addLight);   // the setting sun's amber rim, then the moon's red (bloodmoon.js)
  if (prefs.spellLight !== false) for (const t of g.towers) if (t.breath && t.breath.on > 0) {
    const b = t.breath, fl = [1, 0.86, 0.94, 0.8, 1, 0.9, 0.78, 0.96][Math.floor(g.time * 14 + (t.id | 0)) % 8];
    const k = Math.min(1, b.on * 1.4) * fl, ca = Math.cos(b.ang), sa = Math.sin(b.ang), r = b.len * 0.42 + 16;
    for (const q of [0.4, 0.7, 1]) addLight(t.x + ca * b.len * q, t.y + sa * b.len * q, r, "#ffb040", k);
  }
  // ...and burning ground (lava pools, the Inferno Throne's fire) glows up at whoever stands in it
  if (prefs.spellLight !== false) for (const gr of g.grounds) if (gr.kind === "lava" || gr.kind === "fire") {
    const left = gr.until - g.time * 1000;
    if (left > 0) addLight(gr.x, gr.y, gr.r + 20, "#ff9a3c", Math.min(1, left / 500) * [0.8, 0.7, 0.76, 0.66][Math.floor(g.time * 12 + gr.x) & 3]);
  }
  heroLights(g);   // ...and Ysolde's ball of fire
  // ...and a foe on fire is a small warm light (the status burn, statusfx.js): at most 12 a frame
  if (prefs.spellLight !== false) { let nb = 0, tb = g.time * 1000; for (const e of g.enemies) if (!e.dead && e.burnUntil > tb && !(e.guard > 0) && nb < 12) { nb++; addLight(e.x, e.y, 24 + e.size * 0.4, "#ff9a3c", 0.55 * [1, 0.85, 0.95, 0.8][Math.floor(g.time * 12 + e.id) & 3]); }
    // the Battle Chaplain's lantern and the Aegis Magister's crystal light those near them while raised to heal / ward
    // (their glow is also drawn in their frames, so it shows with Lighting effects off; this is the light cast on others)
    let nc = 0; for (const e of g.enemies) { const cl = !e.dead && nc < 8 && CAST_LIGHT[e.type]; if (!cl) continue; const cf = castFrame(e.type, e, tb); if (cf > 0) { nc++; addLight(e.x, e.y - cl[0], cl[1], cl[2], 0.7 * Math.sin(Math.PI * cf)); } } }
  for (const d of DECOR) drawables.push({ y: d.y + 14, fn: () => drawTree(ctx, d, g.time) });
  pm("prep");
  if (ovhOn()) OVH.drawables(drawables, ctx, g);   // the overhaul's standing things, sorted with the actors
  pm("scenery");   // (its own mark since 2026-11-26: a phone's slow "prep" at a level's start was this or the rest)
  // the tower you're about to buy, standing on the spot at half weight
  if (g.buildMode && g.hover) {
    const [hx, hy] = g.hover;
    // every field a real, freshly built hall carries — the hall painters read
    // their crew's timers, and a missing one poisoned a whole frame (NaN glow)
    const ghost = {
      kind: g.buildMode, x: S(hx), y: S(hy), level: 1,
      branch: null, rank4: null, id: 0, anim: 0, lastAim: Math.PI, rally: null, range: 0,
      cd: 0, aim: "first", shotIdx: 0, critIdx: 0, invested: 0, units: [], kills: 0, dmgOut: 0,
      liveTime: 0, _idle: true, charges: 0, ramp: 0, mAnim: 0, eagle: null,
    };
    drawables.push({
      y: hy + 14,
      fn: () => {
        ctx.globalAlpha = 0.45 + Math.sin(g.time * 4) * 0.08;
        paintTower(ghost);
        ctx.globalAlpha = 1;
      },
    });
  }
  for (const t of g.towers) {
    // idle detection: no living foe in reach, and the soldiers find small
    // things to do with their hands — see each tower's own habits
    // (wardens read how many stand inside their cold before they draw it)
    {
      const R = getStats(t).range, count = t.kind === "support";
      let n = 0;
      if (R >= 0) for (const e of g.enemies) { if (e.dead) continue; const dx = e.x - t.x, dy = e.y - t.y; if (dx * dx + dy * dy <= R * R) { n++; if (!count) break; } }
      if (count) t._auraLive = n;
      t._idle = !n;
    }
    drawables.push({
      y: t.y + 14,
      fn: () => {
        // the realm's own ground round the footing: behind, then over its front edge
        drawGroundBlend(ctx, t, false);
        // a hall just bought or reworked rises into its new form (buildanim.js)
        if (t.raised && g.time - t.raised.at < raiseSecs(t) && g.time >= t.raised.at) drawRaising(ctx, t, g.time, paintTower);
        else paintTower(t);
        drawGroundBlend(ctx, t, true);
        // rank pips: one gold stud per level, a small crown once evolved
        // (a new hall shows them once its person is in)
        if (raiseHidesPips(t, g.time)) return;
        if (!t.branch) {
          for (let i = 0; i < t.level; i++) pip(ctx, t.x - (t.level - 1) * 4 + i * 8, t.y + 21, 2.2, 2.2, "#e8c14a");
        } else {
          pip(ctx, t.x, t.y + 20, 2.6, 2.6, "#e8c14a");
          pip(ctx, t.x - 5, t.y + 21.5, 1.6, 1.6, "#e8c14a");
          pip(ctx, t.x + 5, t.y + 21.5, 1.6, 1.6, "#e8c14a");
        }
      },
    });
    // (a hall still going up keeps its knights, blades and skiffs back: engine/build.js)
    if (t.units && isBuilt(t, g)) for (const u of t.units) if (!underSpan.has(u)) drawables.push({ y: u.y + 9, fn: () => onDeck(u.x, u.y, () => lifted(ctx, kickLift(u, g), () => drawKnightUnit(ctx, u, t, g.time)), 9) });
    // a new hall's builders, on their run out from the gate and back (builders.js)
    // — still, if the hall was reworked while it went up (t.raised.build)
    const br = t.raised && (t.raised.how === "build" ? t.raised : t.raised.build);
    if (br && g.time >= br.at) for (const d of builderDrawables(ctx, t, g.time, br)) drawables.push(d);
  }
  if (g.bands) for (const b of g.bands) {
    for (const u of b.units) drawables.push({ y: u.y + 9, fn: () => onDeck(u.x, u.y, () => { if (u.fade != null) { ctx.save(); ctx.globalAlpha *= Math.max(0.02, u.fade); drawBandUnit(ctx, u, b, g.time); ctx.restore(); } else lifted(ctx, kickLift(u, g), () => drawBandUnit(ctx, u, b, g.time)); }, 9) });
    // a fallen hero's ghost of a marker, and the militia's dwindling time
    if (b.kind === "hero" && b.units[0].state === "dead") drawables.push({ y: b.rally.y, fn: () => {
      const left = Math.max(0, Math.ceil(b.units[0].respawn / 1000));
      ctx.fillStyle = "rgba(20,16,20,0.6)"; ctx.fillRect(b.rally.x - 12, b.rally.y - 4, 24, 9);
      ctx.fillStyle = "#e8d47a"; ctx.font = canvasFont("board", 7, true); ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(`${left}s`, b.rally.x, b.rally.y + 0.5);
    } });
  }
  const tms = g.time * 1000;
  for (const e of g.enemies) {
    // (a flyer is sorted above the whole ground crowd — it sails over a siege ram
    // instead of being painted behind it)
    // (a longship is drawn by rimefx.js; in a blizzard fliers come down low, weatherfx.js)
    if (!e.dead && e.ship) { drawables.push({ y: e.y + 4, fn: () => drawShip(ctx, e, g) }); continue; }
    // (the sea monsters, engine/serpent.js: drawn by rimefx.js drawSea, never as a rig)
    if (e.sea) { if (!e.dead) drawables.push({ y: e.y + 4, fn: () => drawSea(ctx, e, g) }); continue; }
    const low = e.flying ? flierDrop(g) : 0;
    if (!e.dead) drawables.push({ y: e.y + 10 + (e.flying ? 1000 : 0), fn: () => (e.flying ? (low ? (ctx.save(), ctx.translate(0, low), drawEnemy(ctx, e, g.time, tms), ctx.restore()) : drawEnemy(ctx, e, g.time, tms)) : onDeck(e.x, e.y, () => drawEnemy(ctx, e, g.time, tms), e.size * 0.55)) });
  }
  // whoever got in at a city's gate, seen walking on under the arch until the wall hides him (engine/update.js: he is gone from the field)
  for (const fx of g.effects) if (fx.type === "goin") {
    const e = fx.e, on = (2600 - fx.ttl) / 1000 * Math.max(40, Math.min(110, e.speed || 60)), x = fx.x + on;
    if (x > 832 || (e.flying && on > 34)) continue;   // (a flier is over the wall and away)
    drawables.push({ y: fx.y + 10 + (e.flying ? 1000 : 0), fn: () => { e.gait = (fx.g0 ??= e.gait || 0) + on / 14; e.x = x; e.y = fx.y; if (e.flying) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - on / 34); } drawEnemy(ctx, e, g.time, tms); if (e.flying) ctx.restore(); } });
  }
  pushKingFall(drawables, ctx, g);   // the Goblin King's fall, and the tribes running for the trees
  if (ovhOn()) OVH.bridgeFronts(drawables, ctx); else pushBridgeFronts(drawables, ctx);   // a span's near rail, in front of the walkers on its deck (bridge.js)
  drawables.sort((a, b) => a.y - b.y);
  pm("prep");
  for (const d of drawables) d.fn();
  drawApronFront(ctx);   // the landmarks south of the board, in front of everything north of them (apron.js)
  pm("actors");
  drawBandNotes(ctx, g);   // the King's Band: a note over every hall it plays for, on the beat
  // the Masons' barricades' health, over the foes hacking at them (barricade.js)
  drawBarricadeBars(ctx, g);
  // the ballista's harpoon: the bolt in the foe, a light chain to its stake (chains.js)
  drawPinnedChains(ctx, g);
  bombsAir(ctx, g);   // the Siege Bombardier's bombs (bombs.js)
  // halls a Rime Seer has shrouded in ice (rimefx.js)
  drawFrostShells(ctx, g);
  // a selected River Watch's skiffs, each marked over the crowd
  if (sel && sel.kind === "riverwatch") drawSkiffMarks(ctx, g, sel, isBuilt(sel, g));
  // the aerostat's tethered bombs ride above the whole fray
  drawTrapBalloons(ctx, g);

  // the Sunforge's held light: drawn over the fray so the line of the beam
  // is never lost, its width and fury growing with the focus
  for (const t of g.towers) {
    if (t.kind !== "sunforge" || t.beamId == null || !(fights(t, g) || shocked(t))) continue;   // (shut in ice it burns no one: no beam)
    const st = getStats(t);
    const heatAll = ((t.ramp || 1) - 1) / Math.max(1, (st.rampMax || 3) - 1);
    const moon = t.branch === "b";
    const glowC = moon ? "168,196,240" : "232,193,74";
    const coreC = moon ? "236,244,252" : "252,244,220";
    const beamTo = (id, dim, heat = heatAll, i = 0) => {
      const e = g.enemies.find((en) => en.id === id && !en.dead);
      if (!e) return;
      const [lx, ly] = sunLens(t, i), x1 = S(t.x) + lx, y1 = S(t.y) + ly, x2 = S(e.x), y2 = S(e.y) - 6;
      ctx.strokeStyle = `rgba(${glowC},${(0.2 + heat * 0.35) * dim})`;
      ctx.lineWidth = 5 + heat * 5;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = `rgba(${coreC},${(0.55 + heat * 0.45) * dim})`;
      ctx.lineWidth = 1 + heat * 2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.lineWidth = 1;
      // the burn-point
      ctx.fillStyle = `rgba(${glowC},${0.5 * dim})`;
      ctx.beginPath(); ctx.arc(x2, y2, 4 + heat * 4 + Math.sin(g.time * 14) * heat * 2, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(${coreC},${0.9 * dim})`;
      ctx.fillRect(x2 - 1, y2 - 1, 3, 3);
    };
    if (t.lances) {
      // Noon Eternal: every beam burns at its own focus
      for (const [i, l] of t.lances.entries()) {
        const h = (l.ramp - 1) / Math.max(1, (st.rampMax || 3) - 1);
        beamTo(l.id, 0.75 + 0.25 * h, h, i);
      }
    } else {
      beamTo(t.beamId, 1);
      if (t.beamId2 != null) beamTo(t.beamId2, 0.55);
    }
  }
  // Dragonbreath's held jet of flame, over the fray like the beam (flames.js)
  for (const t of g.towers) if (t.breath && t.breath.on > 0) drawBreath(ctx, t, g.time);

  // Skyknight war-eagles fly free of their roosts, so they paint above the
  // fray, the mistress on their backs.
  for (const t of g.towers) {
    if (t.kind !== "falconry" || !t.eagle) continue;
    const eg = t.eagle;
    if (eg.respawn > 0) continue;
    const dir = (eg.vx ?? 1) < 0 ? -1 : 1;
    // her frames: wingbeats cruising; on a strafing pass the lance couched
    // down the dive (fight 0), the thrust at the strike (1), carried through
    // (2) and back to the couch on the climb (3); in a duel, wingbeats while
    // she waits, couched (0) over the last 45% of her reload, then each blow
    // 1, 2, 3 (engine: eg.passAt, eg.blowAt, eg.latched)
    const four = (rigDef("eagle").fightN || 2) === 4, ems = g.time * 1000;
    let esheet = "walk", efr = Math.floor(g.time * 8 + t.id) % 4;
    if (eg.passAt != null) {
      const ms = ems - eg.passAt;
      esheet = "fight";
      efr = ms < STRIKE_MS ? 0 : ms < STRIKE_MS + 90 ? 1 : !four ? 0 : ms < STRIKE_MS + 290 ? 2 : 3;
    } else if (eg.latched) {
      const since = ems - (eg.blowAt ?? -1e9), rate = getStats(t).eagleRate || 620;
      if (since < 90) { esheet = "fight"; efr = 1; }
      else if (four && since < 360) { esheet = "fight"; efr = since < 240 ? 2 : 3; }
      else if (since > rate * 0.55) { esheet = "fight"; efr = 0; }
    }
    softShadow(ctx, eg.x + 4, eg.y + 22, 12, 3, 0.24);
    const up = drawNewEagle(ctx, t, eg, dir, g.time, getStats(t).eagleRate || 620, STRIKE_MS, PASS_MS) || 0;   // PixelLab's ("New towers"); how far above her place she is drawn
    if (!up) drawRig(ctx, "eagle", eg.x, eg.y + 10, dir, esheet, efr);
    if (eg.healGlow > 0) for (let i2 = 0; i2 < 3; i2++) glowFx(ctx, eg.x - 8 + i2 * 8, eg.y - up - 18 - ((g.time * 22 + i2 * 6) % 10), 1.4, "#8ce08c", 0.8);
    if (eg.hp < eg.maxHp) {
      // held clear above the rider's plume and the raised wingtips
      ctx.fillStyle = INK; ctx.fillRect(eg.x - 12, eg.y - up - 34, 24, 5);
      ctx.fillStyle = eg.hp / eg.maxHp > 0.4 ? "#7fc95e" : "#e07a72";
      ctx.fillRect(eg.x - 11, eg.y - up - 33, Math.max(1, Math.round(22 * eg.hp / eg.maxHp)), 3);
    }
  }

  if (g.logs) {
    for (const lg of g.logs) drawLog(ctx, lg, g.time);
  }

  drawCastle(ctx, g.time, Math.min(1, Math.max(0, g.lives) / CASTLE_HP));
  drawCastleWorks(ctx, g);
  if (ovhOn()) OVH.overCastle(ctx, g);   // (the overhaul: a crown standing in front of the wall face)
  pm("castle");

  // shots in flight: arrows, orbs, boulders, shells, spikes, musket balls —
  // each a cached pixel sprite (render/fx.js)
  for (const p of g.projectiles) {
    if (p.delay > 0 || spikeBehind(p, g)) continue;
    drawProjectile(ctx, p, g.time);
  }

  // Arrow Volley: each flight leaves Wren's bow going up, then comes down
  // on its spot on a slant from her side and sticks in the ground; the stuck
  // shafts fade as the volley ends (engine: actions.js, update.js)
  if (g.volleys) {
    const tmsV = g.time * 1000;
    const hash = (n) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); };
    // a shaft: fletching at x0,y0, the head at x1,y1
    const shaft = (x0, y0, x1, y1) => {
      ctx.strokeStyle = "#3a2a1c"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.fillStyle = "#c8383a"; ctx.fillRect(S(x0) - 0.5, S(y0) - 0.5, CELL, CELL);
      ctx.fillStyle = "#d8dce4"; ctx.fillRect(S(x1) - 0.5, S(y1) - 0.5, CELL, CELL);
    };
    for (const v of g.volleys) {
      const dx = v.x - v.fx, dy = v.y - v.fy, d = Math.hypot(dx, dy);
      const ux = d > 8 ? dx / d : 1, uy = d > 8 ? dy / d : 0;
      // the way down: from high up and back toward her
      const ox = -ux * 34, oy = -uy * 20 - 66, ol = Math.hypot(ox, oy);
      const fade = Math.max(0, Math.min(1, (v.until - tmsV) / 450));
      const up = v.flight * 0.42, down = v.flight * 0.45;
      for (let k = 0; k < v.beats; k++) {
        const L = v.t0 + v.lead + k * v.gap, land = L + v.flight;
        if (tmsV < L) break;
        for (let i = 0; i < VOLLEY_SHAFTS; i++) {
          const seed = v.t0 * 0.0013 + k * 17.3 + i * 3.71;
          // rising: a fan of shafts climbing out of sight from her bow
          if (tmsV < L + up) {
            const q = (tmsV - L) / up, fan = i - (VOLLEY_SHAFTS - 1) / 2;
            const sx = ux * (8 + Math.abs(fan) * 3) + fan * 5 + (hash(seed) - 0.5) * 4;
            const hx = v.fx + sx * q, hy = v.fy - 4 - (100 + (i % 3) * 12) * q;
            ctx.globalAlpha = 1 - q * 0.7;
            shaft(hx - sx * 0.08, hy + 8, hx, hy);
            continue;
          }
          if (tmsV < land - down) continue;
          // falling, then stuck where it fell
          const ang = hash(seed + 1.1) * Math.PI * 2, rr = Math.sqrt(hash(seed + 2.7)) * v.r * 0.95;
          const gx = v.x + Math.cos(ang) * rr, gy = v.y + Math.sin(ang) * rr * 0.62;
          if (tmsV < land) {
            const r1 = (land - tmsV) / down, ax = gx + ox * r1, ay = gy + oy * r1;
            ctx.globalAlpha = 1;
            shaft(ax + (ox / ol) * 10, ay + (oy / ol) * 10, ax, ay);
          } else {
            ctx.globalAlpha = fade;
            shaft(gx + (ox / ol) * 5, gy + (oy / ol) * 5, gx, gy);
            if (tmsV < land + 120) { ctx.fillStyle = "rgba(232,220,180,0.7)"; ctx.fillRect(S(gx) - 1, S(gy), CELL * 2, CELL); }
          }
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  // the newer heroes' bolts, rings and flashes (render/heroes/<key>.js)
  drawHeroFx(ctx, g);
  if (g.grounds) for (const gr of g.grounds) if (gr.kind === "fire") drawFireFront(ctx, gr, g.time, g.time * 1000);   // tongues in a pool's front half, over the figures

  for (const fx of g.effects) {
    const a = Math.min(1, fx.ttl / 300);
    // zone IV's effects: landing telegraphs, wrecks, frost casts (rimefx.js)
    if (ZONE_FX[fx.type]) { ZONE_FX[fx.type](ctx, fx, g); continue; }
    // the towers' and heroes' area effects: novas, waves, marks (rings.js)
    if (drawRingFx(ctx, fx, a, g, "a")) continue;
    if (fx.type === "flakburst") drawFlakBurst(ctx, fx);   // the Flak Crew's star shell, over the fliers
    else if (isBlast(fx.type)) {
      // the air half of a blast (fireball, flash, flying debris); its ground
      // half went down under the crowd earlier. Shrapnel landings are small dust.
      drawBlast(ctx, fx, "a");
    } else if (fx.type === "bolt") {
      // chain lightning between struck foes — or, carrying x/tx instead of
      // pts, a crossbow quarrel or a harpoon in flight
      if (fx.pts) drawChain(ctx, fx); else drawQuarrel(ctx, fx);
    } else if (fx.type === "rope") {
      drawRope(ctx, fx);   // the Harpooner's line (chains.js)
    } else if (fx.type === "talon") {
      drawStoop(ctx, fx, a);
    } else if (fx.type === "musket") {
      // a River Watch skiff's shot: flash, ball, knock, drifting smoke
      drawMusketShot(ctx, fx, a);
    } else if (fx.type === "shrapnel") {
      // actual flying shards: fling out, then rain down
      const prog = 1 - fx.ttl / fx.life;
      for (let i = 0; i < 7; i++) {
        const ang = i * 0.9 + 0.35;
        const dist = prog * (22 + (i % 3) * 9);
        const fall = prog * prog * 26 - prog * 12;
        ctx.fillStyle = i % 2 ? `rgba(184,184,192,${a})` : `rgba(138,138,146,${a})`;
        ctx.fillRect(S(fx.x + Math.cos(ang) * dist), S(fx.y + Math.sin(ang) * dist * 0.6 + fall), i % 3 === 0 ? 3 : 2, 2);
      }
    } else if (fx.type === "death" && hasRig(fx.etype)) {
      // a rigged foe: flash white, then come apart pixel by pixel
      const prog = 1 - fx.ttl / fx.life;
      const feet = fx.y + (ENEMIES[fx.etype]?.size || 15) * 0.55;
      const variant = fx.revived ? "revived" : "";
      // the view it died in: walking up the screen it crumbles from behind, down it from the
      // front (or the foreshortened walk of a figure with no views), as enemies.js drew it last;
      // (a flier only where it has views: vertSheet's foreshortened walks are for feet); views are never mirrored
      const dsheet = vertSheet(fx.etype, "walk", fx.mv || 0);
      const dface = isViewSheet(dsheet) ? 1 : fx.face;
      if (fx.ice && drawIceBreak(ctx, fx.ice, fx.life - fx.ttl)) {   // felled in the ice: he goes to pieces with it (icestatue.js)
        drawDeathPoof(ctx, fx, feet, ENEMIES[fx.etype]?.size || 15, prog);
      } else if (fx.ice?.B) {   // (the last piece has fallen)
      } else if (fx.lite) {
        // a crowd's worth of deaths: a white blink and a puff, no crumble
        if (prog < 0.3) drawRig(ctx, fx.etype, fx.x, feet, fx.face, dsheet, 0, "white", 0.9 * (1 - prog / 0.3));
        drawDeathPoof(ctx, fx, feet, ENEMIES[fx.etype]?.size || 15, prog);
      } else if (prog < 0.22) drawRig(ctx, fx.etype, fx.x, feet, fx.face, dsheet, 0, "white", 0.9);
      else {
        const p2 = (prog - 0.22) / 0.78;
        const C = rigCrumble(fx.etype, variant, dsheet);   // its pixels, in the layers they fly in (rigs.js)
        ctx.globalAlpha = 1 - p2;
        ctx.imageSmoothingEnabled = g.cam.zoom === 1;      // (a layer flies by fractions of a pixel: its squares keep their soft edges; zoomed in, their hard ones)
        for (let q = 0; q < LAYERS; q++) {
          const hh = q / LAYERS;
          if (hh < p2 * 1.15 || !C.n[q]) continue;
          const X = fx.x + p2 * (hh - 0.5) * 26, Y = feet + p2 * p2 * (18 + hh * 22);
          if (dface < 0) { ctx.save(); ctx.translate(X + 1, Y); ctx.scale(-1, 1); ctx.drawImage(C.cv, q * C.w, 0, C.w, C.h, C.x0, C.y0, C.w / 2, C.h / 2); ctx.restore(); }
          else ctx.drawImage(C.cv, q * C.w, 0, C.w, C.h, X + C.x0, Y + C.y0, C.w / 2, C.h / 2);
        }
        ctx.imageSmoothingEnabled = false;
        ctx.globalAlpha = 1;
        drawDeathPoof(ctx, fx, feet, ENEMIES[fx.etype]?.size || 15, prog);
      }
    } else if (fx.type === "death") {
      // flash white, then crumble into drifting pixels
      const spr = SPRITES[fx.etype];
      if (spr) {
        const sp = spr.px || CELL;   // hi-res sprites crumble on their own grid
        const prog = 1 - fx.ttl / fx.life;
        if (prog < 0.22) {
          ctx.globalAlpha = 0.9;
          const map = spr.frames[0];
          const w2 = map[0].length, h2 = map.length;
          const ox2 = Math.round((fx.x - (w2 * sp) / 2) / sp) * sp;
          const oy2 = Math.round((fx.y - (h2 * sp) / 2) / sp) * sp;
          ctx.fillStyle = "#f4f2ea";
          for (let rr = 0; rr < h2; rr++) {
            for (let cc = 0; cc < w2; cc++) {
              if (map[rr][fx.face < 0 ? w2 - 1 - cc : cc] !== ".") ctx.fillRect(ox2 + cc * sp, oy2 + rr * sp, sp, sp);
            }
          }
          ctx.globalAlpha = 1;
        } else {
          const p2 = (prog - 0.22) / 0.78;
          const map = spr.frames[0];
          const w2 = map[0].length, h2 = map.length;
          const ox2 = fx.x - (w2 * sp) / 2, oy2 = fx.y - (h2 * sp) / 2;
          ctx.globalAlpha = 1 - p2;
          for (let rr = 0; rr < h2; rr++) {
            for (let cc = 0; cc < w2; cc++) {
              const ch = map[rr][fx.face < 0 ? w2 - 1 - cc : cc];
              if (ch === "." || ch === undefined) continue;
              const hash = ((rr * 31 + cc * 17) % 13) / 13;
              if (hash < p2 * 1.15) continue; // pixels crumble away over time
              const dpal = fx.revived && UNDEAD_PALS[fx.etype] ? UNDEAD_PALS[fx.etype] : spr.pal;
              const col = dpal?.[ch];
              if (!col) continue;
              const scatter = p2 * (hash - 0.5) * 26;
              const fall = p2 * p2 * (18 + hash * 22);
              ctx.fillStyle = col;
              ctx.fillRect(S(ox2 + cc * sp + scatter), S(oy2 + rr * sp + fall), sp, sp);
            }
          }
          ctx.globalAlpha = 1;
        }
      }
    } else if (fx.type === "coin") {
      // a minted coin and the take, in the little arcade font
      if (prefs.floats) drawFloatText(ctx, fx);
    } else if (fx.type === "poof") {
      drawPoof(ctx, fx);
    } else if (fx.type === "hit") {
      drawHit(ctx, fx, lifeOfHit(fx));
    } else if (fx.type === "spark") {
      drawSpark(ctx, fx, fx.gold ? "gold" : "white", 200);
    } else if (fx.type === "burst") {
      const prog = 1 - fx.ttl / fx.life;
      ctx.fillStyle = fx.gold ? `rgba(232,196,90,${1 - prog})` : `rgba(150,224,150,${1 - prog})`;
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + (fx.gold ? prog * 1.6 : 0);
        const r = prog * (fx.gold ? 44 : 30);
        ctx.fillRect(S(fx.x + Math.cos(ang) * r), S(fx.y + Math.sin(ang) * r * 0.75 - prog * 8), CELL, CELL);
      }
    } else if (fx.type === "flash") {
      drawFlash(ctx, fx);
    } else if (fx.type === "leak") {
      if (prefs.floats) drawFloatText(ctx, fx, true);
    } else if (fx.type === "pierce") {
      drawSpark(ctx, fx, "gold", 250);
    }
  }

  // ---- passing life (purely cosmetic) ----
  // now and then a pair of birds crosses the high sky — not over the fens
  if (REALM.ambient !== "wisps") {
    const cyc = ((g.time + 7) % 23) / 23;
    if (cyc < 0.42) {
      const bx = -20 + cyc / 0.42 * (W + 40);
      for (let bi = 0; bi < 2; bi++) {
        const wx = S(bx - bi * 14);
        const wy = S(40 + bi * 9 + Math.sin(g.time * 2.4 + bi) * 3);
        const up = Math.sin(g.time * 8 + bi * 1.7) > 0;
        ctx.fillStyle = "rgba(26,30,38,0.55)";
        if (up) { ctx.fillRect(wx - 2, wy - 1, 2, 1); ctx.fillRect(wx + 1, wy - 1, 2, 1); ctx.fillRect(wx, wy, 1, 1); }
        else { ctx.fillRect(wx - 2, wy + 1, 2, 1); ctx.fillRect(wx + 1, wy + 1, 2, 1); ctx.fillRect(wx, wy, 1, 1); }
      }
    }
  }
  // butterflies work the greenwood meadows
  if (REALM.ambient === "leaves" && !(ovhOn() && !ovhFlags().butterflies)) {
    for (let i = 0; i < 3; i++) {
      const ax = (i * 173 + 89) % W, ay = (i * 131 + 60) % (H - 80) + 30;
      const fx2 = ax + Math.sin(g.time * 0.7 + i * 2.4) * 34 + Math.sin(g.time * 1.9 + i) * 10;
      const fy2 = ay + Math.cos(g.time * 0.53 + i * 1.8) * 22 + Math.sin(g.time * 2.6 + i) * 5;
      const open = Math.sin(g.time * 11 + i * 2) > 0;
      const col = i % 2 ? "#e8dcc0" : "#e0a050";
      ctx.fillStyle = col;
      if (open) { ctx.fillRect(S(fx2) - 2, S(fy2) - 1, 2, 2); ctx.fillRect(S(fx2) + 1, S(fy2) - 1, 2, 2); }
      else ctx.fillRect(S(fx2) - 1, S(fy2) - 1, 3, 2);
      ctx.fillStyle = "rgba(16,19,26,0.8)";
      ctx.fillRect(S(fx2), S(fy2), 1, 2);
    }
  }

  // ---- ambient weather (per realm, purely cosmetic) ----
  // Snow, embers, fireflies, leaves, blown grit — all of it derived from
  // g.time in render/atmosphere.js, so there is no state to keep.
  pm("fx");
  dayOver(ctx, g);   // the hour's colour over everything standing (daylight.js)
  if (ovhOn()) OVH.over(ctx, g);
  pm("light");
  drawAmbient(ctx, g.time);
  // a realm's battle weather over it (engine/weather.js; weatherfx.js painters)
  drawWeather(ctx, g);
  pm("weather");
  if (overWeather) { ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; drawRanges(); }
  ctx.restore();

  // The realm's light, laid over the finished board in buffer space so camera
  // zoom and screen shake can't drag the vignette around with them.
  ctx.save();
  ctx.scale(RES, RES);
  ctx.translate(-VIEW.x0, -VIEW.y0);
  drawGrade(ctx);
  drawBanner(ctx, g);
  ctx.restore();
  pm("grade");

  const sc = ctx;
  sc.setTransform(1, 0, 0, 1, 0, 0);

  if (g.paused && g.phase !== "won" && g.phase !== "lost") {
    sc.save();
    sc.scale(RES, RES);
    sc.translate(-VIEW.x0, -VIEW.y0);
    sc.fillStyle = "rgba(16,14,20,0.5)";
    sc.fillRect(VIEW.x0, VIEW.y0, VIEW.x1 - VIEW.x0, VIEW.y1 - VIEW.y0);
    sc.fillStyle = "#e8d47a";
    sc.font = canvasFont("board", 24, true);
    sc.textAlign = "center"; sc.textBaseline = "middle";
    sc.fillText("* PAUSED *", W / 2, H / 2);
    sc.restore();
  }
  warmEffects(g);   // what this battle will ask for soon, painted in the quiet moments (warm.js)
  torn = null; SUN.board = false;   // (not kept: it would hold the whole canvas in memory after the battle is left)
}
