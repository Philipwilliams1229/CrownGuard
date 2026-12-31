// ============ CASTLE WORKS ============
// Defences built on the castle itself rather than on the field. In the
// campaign they are bought from the crown's TREASURY — the gold carried home
// from every won level — and stay built for good, in every realm: take the
// wall archers on the Vale Road and they are on the wall at Thornbrook, at
// the Citadel Gate and in the Hollowfen too (campaign.js loadCastle). Free
// Play pays from the run's purse, into a castle of its own shared by every
// realm. Six works, each in tiers, priced to be fought for.

import { H } from "./constants.js";
import { inRiver, RIVERS } from "./terrain.js";
import { cityOf } from "./city.js";   // (a walled town in the castle's place has its own standing places: feet, [x, y])

// The wall's shooters (archers, ballista, wizards) reach `range` STEPS ALONG THE ROAD back from
// the gate, not a circle round it (owner, 2026-11-18: top tiers 400 / 500 / 300; was 200 / 260 /
// 200 as a circle). engine/update.js `steps`; reach-lab.html&mode=road draws it on a board.
export const CASTLE_WORKS = {
  // BALANCE PASS 2026-11-30 (owner: "a balance pass on the castle upgrades", all suggestions taken):
  // every tier a clear step, the biggest at 25,000. Archers 16/18/24/44 -> 22/22/24/50; ballista
  // 220/240/260/280 -> 260/270/300/340; wizards 45/52 -> 60/58 (tiers 3-4 kept); Gate Guard sweep
  // every 6 s for 45 -> every 4 s for 60; Levy tier 3 two -> three swordsmen, tier 4 three -> four
  // knights (bands.js MILITIA_STANDS 6); Masons' barricades 128 -> 160 (tier 1), 408 -> 520 and
  // thorns 14 -> 18 (tier 4). Costs unchanged. Provisional, pending the owner's playtest.
  // THEN, the same day (owner: "drop their effectiveness by like 25 percent ... large groups break my
  // defenses and then die against the halberdiers while the wall picks them off"): every blow of the
  // archers, ballista and wizards, and the Gate Guard's blows, sweep and health, x0.75. The Levy and
  // the Masons were left as above.
  // THEN (owner, 2026-12-03): the ballistae reload twice as slowly (rate x2), the archers' and the
  // wizards' blows x0.75 again (archers 17/17/18/38 -> 13/13/14/29, wizards 45/44/45/54 -> 34/33/34/41).
  // THEN (owner, 2026-12-31): the ballistae half as often again (rate x2: 9600 / 9000 / 8700 / 8400 -> 19200 / 18000 / 17400 / 16800).
  archers: {
    name: "Wall Archers", icon: "",
    blurb: "Bowmen on the walk above the gate. They shoot the foe nearest the gate, along the road.",
    // four tiers since 2026-11-18 (owner: three bowmen at tier 2, four at 3, heavy crossbows the
    // final); `rate` is each man's, the wall looses every rate / count ms. Old saves move up one from
    // tier 2 so they keep what they bought (campaign.js loadCastle, WORKS_V).
    tiers: [
      { cost: 5000, label: "Two bowmen", dmg: 13, rate: 900, range: 340, count: 2 },
      { cost: 10000, label: "Three bowmen", dmg: 13, rate: 850, range: 360, count: 3 },
      { cost: 15000, label: "Four bowmen, longbows", dmg: 14, rate: 800, range: 380, count: 4 },
      { cost: 25000, label: "Heavy crossbows", dmg: 29, rate: 1100, range: 400, count: 4, pierce: true },
    ],
  },
  ballista: {
    name: "Gate Ballista", icon: "",
    blurb: "A siege bow on the bridge over the gate: slow, screaming bolts at the mightiest foe on the road before the gate.",
    // `rate` is each ballista's reload (x1.5 since 2026-11-18, owner: "fire less frequently"; x2 on 2026-12-03 and x2 again on 2026-12-31: "drop its rate of fire by like 50%"); twin
    // ballistae take turns, so the wall looses every rate / 2. Four tiers (owner, 2026-11-18; the fire bolts went; shield-breakers at 3, harpoons at 4): `pin` ms the chain harpoon holds its foe
    // where it stands (every THIRD bolt only, and never a boss or a ram: update.js harpoon); `breaker` knocks every blue
    // pip off and marks the foe (every blow `amp` harder for `ms`) before the bolt strikes (update.js)
    tiers: [
      { cost: 5000, label: "One ballista", dmg: 195, rate: 19200, range: 420 },
      { cost: 10000, label: "Twin ballistae", dmg: 200, rate: 18000, range: 450, twin: true },
      { cost: 15000, label: "Shield-breakers: strip every shield, foe takes +25% for 5 s", dmg: 225, rate: 17400, range: 475, twin: true, breaker: { amp: 0.25, ms: 5000 } },
      { cost: 25000, label: "Chain harpoons: every third bolt pins its foe 2 s (never a ram or a boss)", dmg: 255, rate: 16800, range: 500, twin: true, breaker: { amp: 0.25, ms: 5000 }, pin: 2000 },
    ],
  },
  guards: {
    name: "Gate Guard", icon: "",
    blurb: "Halberdiers stand on the road before the gate and hold what walks up to it, like a garrison's knights — one last chance for the towers.",
    // they fight as a knight garrison does (engine/update.js runMelee): each
    // holds one foe on foot, trades blows, falls and comes back after
    // respawnMs. `men` is each halberdier's health. Four tiers (owner, 2026-11-18;
    // the thicker gate went to the Masons): two, then three, then `armor` (every blow
    // on them, a ram's trample too, that much lighter) and `brace` (a charging rider's
    // trample breaks on the halberd: he keeps his feet and holds the rider), then the
    // `sweep`: every `every` ms each halberdier with a foe on foot before him swings
    // round a half-circle `r` across (0.7 as deep), striking every ground foe in it for
    // `dmg` (physical, riders x`mounted`), dazing it `stun` ms (Captain Hale's arc,
    // engine/heroes/hale.js halberdSweep).
    tiers: [
      { cost: 5000, label: "Two halberdiers", count: 2, men: 165, dmg: 17, rate: 850, range: 48 },
      { cost: 10000, label: "Three halberdiers", count: 3, men: 190, dmg: 20, rate: 830, range: 52 },
      { cost: 15000, label: "Braced, in heavy plate (30% less harm)", count: 3, men: 220, dmg: 23, rate: 820, range: 52, armor: 0.3, brace: true },
      { cost: 25000, label: "Halberd sweeps", count: 3, men: 240, dmg: 26, rate: 800, range: 52, armor: 0.3, brace: true, sweep: { every: 4000, r: 46, dmg: 45, stun: 800, mounted: 2 } },
    ],
  },
  masons: {
    name: "Masons' Guild", icon: "",
    blurb: "Masons on the wall mend the castle after every wave and thicken the gate. Call them like the militia: tap the Barricade button, then the road, and they set a row of spiked barricades there.",
    // Placed by the player (owner, 2026-11-18: "like the militia ... a rechargeable barricade
    // ability"; engine/actions.js placeBarricade): the tray's Barricade button, then a tap on the road,
    // sets ONE row of stake frames across it (one a lane); then the masons need `cooldown` ms before
    // the next. At most `rows` rows stand at once: a new one takes the oldest down. `spikeHp` a frame,
    // `mat` its look (wood / iron / steel, render/barricade.js). A foe on foot halts at one and hacks
    // it down while the spikes prick it for `thorns` a blow (x0.75 since 2026-11-18, owner: "barricades do too
    // much damage": 4 / 8 / 14 / 14); a siege ram smashes through, fliers pass
    // over. No repairs: a broken row is replaced by placing a new one. `hp` is extra castle life (the
    // thicker gate), `mend` lives mended a wave. `net` (tier 4): a net-thrower catches a flier over
    // any standing row (within `zone` road steps of it; never a boss) and reloads `every` ms; the
    // flier is held on the road in the net and flails at it until its `hp` is gone, then flies on;
    // killed in it, the net goes with it (engine/update.js, castle works).
    tiers: [
      { cost: 5000, label: "Wooden barricades, mend one life a wave", mend: 1, rows: 1, cooldown: 60000, spikeHp: 160, thorns: 4, mat: "wood" },
      { cost: 10000, label: "Iron-shod barricades, a thicker gate (+5 castle life)", mend: 1, hp: 5, rows: 1, cooldown: 60000, spikeHp: 255, thorns: 8, mat: "iron" },
      { cost: 15000, label: "Steel barricades, two rows at once, the wall shored up (+5 more life)", mend: 1, hp: 10, rows: 2, cooldown: 60000, spikeHp: 408, thorns: 14, mat: "steel" },
      { cost: 25000, label: "Mend two lives a wave, a net launcher snares fliers at the barricades, the stakes reinforced", mend: 2, hp: 10, rows: 2, cooldown: 60000, spikeHp: 520, thorns: 18, mat: "steel", net: { every: 15000, hp: 240, zone: 30 } },
    ],
  },
  wizards: {
    name: "Court Wizards", icon: "",
    blurb: "The crown's own mages on the wall's towers, hurling arcane bolts. Magic: it bites through armour the arrows glance off, but not through shields.",
    // they stand on the open tops of the wall's towers nearest the gate
    // (wizardSpots below); each casts on his own clock, `rate` ms, at the
    // most armoured foe within `range` road steps of the gate (then the nearest). `chain`
    // (the last tier): the bolt leaps on to that many more foes within
    // `chainRange`, 0.6 of its blow each time (update.js).
    // tier 4 (owner, 2026-11-18): `push` road steps the orb throws its first mark back (never a
    // boss, a ram or a swimmer; update.js), and more damage
    tiers: [
      { cost: 5000, label: "A court wizard", count: 1, dmg: 34, rate: 1600, range: 270 },
      { cost: 10000, label: "Two court wizards", count: 2, dmg: 33, rate: 1500, range: 280 },
      { cost: 15000, label: "Arcane bounce: each orb bounces to two more", count: 2, dmg: 34, rate: 1400, range: 290, chain: 2, chainRange: 80 },
      { cost: 25000, label: "Force orbs: the first foe each orb strikes is thrown 25 steps back (never a ram or a boss)", count: 2, dmg: 41, rate: 1400, range: 300, chain: 2, chainRange: 80, push: 25 },
    ],
  },
  militia: {
    name: "The Levy", icon: "", here: ", drilled and waiting on the horn",
    blurb: "The horn's free farmers, drilled: more of them, harder, and quicker to be called again (they leave when the horn is ready, once any fight is done).",
    // tier 0 is the plain horn (bands.js MILITIA: two farmers, 95 health, 9 a
    // blow, 24 s to call again; the men are recalled when the horn is ready, once any fight is done). Each tier names the whole
    // band, not a change to it (engine/actions.js callMilitia reads it through
    // bands.js militiaStats): `men` is each one's health, `cooldown` is ms; `noun` is what the horn raises; `rig` (the last
    // tier) puts them in the crown's squire's kit instead of a smock.
    tiers: [
      { cost: 5000, label: "Three farmers, sharper forks", count: 3, men: 105, dmg: 10, rate: 700, range: 60, cooldown: 22000, noun: "farmers" },
      { cost: 10000, label: "Four, and a stout hay-hook", count: 4, men: 125, dmg: 12, rate: 680, range: 60, cooldown: 20000, noun: "farmers" },
      // from here the band is mixed (bands.js militiaStats, update.js): `bows`
      // of the `count` loose arrows instead (`bow`: their health, blow, rate
      // and reach, physical), the rest hold the road with `men` / `dmg`;
      // `rig` is the swordsmen's kit, `bowRig` the archers'.
      { cost: 15000, label: "Swords and shortbows", count: 5, bows: 2, men: 170, dmg: 19, rate: 650, range: 62, cooldown: 18000, noun: "yeomen", rig: "yeoman", bowRig: "bowman", bow: { men: 90, dmg: 11, rate: 900, range: 120 } },
      // the knights are plainer than a Paladin Order's (280 health, 36 magic
      // a blow): steel, physical, and less of both
      { cost: 25000, label: "The Crown's levy: four knights, two archers", count: 6, bows: 2, men: 210, dmg: 24, rate: 700, range: 64, cooldown: 16000, noun: "levymen", rig: "squire", bowRig: "bowman", bow: { men: 120, dmg: 14, rate: 850, range: 130 } },
    ],
  },
};

export const emptyWorks = () => ({ archers: 0, ballista: 0, guards: 0, masons: 0, wizards: 0, militia: 0 });

// ENDLESS RANKS: in Free Play, a finished work can be raised again and
// again — each rank makes its last tier hit harder (or hold longer, or mend
// more) and costs twice the one before, from 50,000 up. Ranks belong to the
// run (g.castleRanks), never to the saved castle: a fortune made at wave 150
// buys nothing for the next run's wave 1.
export const RANK_COST = (key, r) => CASTLE_WORKS[key].tiers.at(-1).cost * 2 ** (r + 1);
export const rankLabel = (key, r) => ({
  archers: `Rank ${r}: +${r * 40}% bowmen damage`, ballista: `Rank ${r}: +${r * 40}% bolt damage`,
  guards: `Rank ${r}: +${r * 40}% halberdiers and sweeps`, wizards: `Rank ${r}: +${r * 40}% bolt damage`, masons: `Rank ${r}: mend ${2 + r} lives a wave, +${r * 2} castle life, +${r * 40}% barricade health and spikes`,
  militia: `Rank ${r}: +${r * 40}% levymen's health and blows`,
}[key]);
const ranked = (key, t, r) => {
  if (!r) return t;
  const m = 1 + 0.4 * r;
  if (key === "archers" || key === "ballista" || key === "wizards") return { ...t, dmg: t.dmg * m, burn: t.burn ? t.burn * m : t.burn, label: rankLabel(key, r) };
  if (key === "guards") return { ...t, men: t.men * m, dmg: t.dmg * m, sweep: t.sweep && { ...t.sweep, dmg: t.sweep.dmg * m }, label: rankLabel(key, r) };
  if (key === "militia") return { ...t, men: t.men * m, dmg: t.dmg * m, bow: t.bow && { ...t.bow, men: t.bow.men * m, dmg: t.bow.dmg * m }, label: rankLabel(key, r) };
  if (key === "masons") return { ...t, mend: (t.mend || 0) + r, hp: (t.hp || 0) + 2 * r, spikeHp: t.spikeHp * m, thorns: t.thorns * m, net: t.net && { ...t.net, hp: t.net.hp * m }, label: rankLabel(key, r) };
  return t;
};
// The next thing to buy for a work: its next tier, or in the endless its
// next rank once the tiers are done; null when there is nothing more.
export const nextWork = (works, key, ranks = null, endless = false) => {
  const n = works?.[key] || 0, tiers = CASTLE_WORKS[key].tiers;
  if (n < tiers.length) return tiers[n];
  if (!endless) return null;
  const r = (ranks?.[key] || 0) + 1;
  return { ...ranked(key, tiers.at(-1), r), cost: RANK_COST(key, r - 1), rank: r };
};

// What refunding a work gives back (owner, 2026-11-18: the full price, no penalty): its last step,
// the newest endless rank if it has one, else its top tier; null when nothing is built.
export const lastWork = (works, key, ranks = null) => {
  const r = ranks?.[key] || 0, n = works?.[key] || 0;
  if (r > 0) return { cost: RANK_COST(key, r - 1), rank: r, label: rankLabel(key, r) };
  if (n > 0) return { cost: CASTLE_WORKS[key].tiers[n - 1].cost, label: CASTLE_WORKS[key].tiers[n - 1].label };
  return null;
};

// Everything built, at what it cost: every tier of every work, plus any endless ranks (refund all).
export const worksValue = (works, ranks = null) => {
  let sum = 0;
  for (const key of Object.keys(CASTLE_WORKS)) {
    const n = works?.[key] || 0, r = ranks?.[key] || 0;
    for (let i = 0; i < n; i++) sum += CASTLE_WORKS[key].tiers[i].cost;
    for (let i = 0; i < r; i++) sum += RANK_COST(key, i);
  }
  return sum;
};

// The live tier of a work (with its endless rank), or null when none is built.
export const workTier = (works, key, ranks = null) => {
  const n = works?.[key] || 0;
  return n > 0 ? ranked(key, CASTLE_WORKS[key].tiers[n - 1], ranks?.[key] || 0) : null;
};

// Extra castle life the works grant, summed.
export const worksBonusHp = (works, ranks = null) => {
  let hp = 0;
  for (const key of Object.keys(CASTLE_WORKS)) { const t = workTier(works, key, ranks); if (t?.hp) hp += t.hp; }
  return hp;
};

// ---- where things stand on the wall ----
// Square towers bind the castle's two walls, spaced evenly down each stretch
// of it: from the gate towers at either end of the gatehouse out to one near
// the board's edge, every 90-120 units, and never on a river's culvert. The
// free walk between them is where the works' crews stand — clear of every
// tower, at most at a tower's foot in front of it, never on or behind it.
// Positions are the towers' FEET in world y; the renderer draws them from
// the same list.
// The gatehouse is a mirror: the gate block runs GATE_HALF either side of the gate's
// centreline, and a gate tower stands flush against each end of it (the north one's
// south face at gy - GATE_HALF, the south one's north face at gy + GATE_HALF), so the
// formulas, not numbers, keep them off the block (owner, 2026-11-14: symmetry top and
// bottom). TOWER is declared below.
export const GATE_HALF = 40;
// Every tower on the wall is square, with an open fighting platform on top.
// Its footprint on the ground runs from `foot - n` to `foot + s` down the
// wall, its west face stands at x0; it stands `h` tall, so its platform is
// that footprint lifted `h` up the board (foot - n - h to foot + s - h: the
// crews' spots below are laid out from that, so keep n + h = 44 and
// s - h = -12). It rises well above both of the castle's walls (the outer
// walk is 14 high, the inner 28), which butt into its flanks, and runs back
// into the inner wall's parapet; the renderer (render/castle.js) draws the
// joins.
export const TOWER = { x0: 741, n: 5.5, s: 26.5, h: 38.5 };
export const GATE_TOWER_N = -(GATE_HALF + TOWER.s), GATE_TOWER_S = GATE_HALF + TOWER.n;   // gate towers' feet, from gy (-66.5 / 45.5)
// the platform a tower's crew stands on, as [x, feet y]
// (toward its south-west, clear of the stair turret toward the back)
// (its feet stand 9 clear of the platform's south edge at foot - 12, so the
// flags show below them and the south merlons stand wholly in front)
export const towerDeck = (foot) => [771, foot - 21];
// The Gate Ballista stands on the gate towers' platforms: the north one
// first, the south one too once there are two. Feet positions, and where
// the bolt leaves the bow.
export const ballistaSpots = (gy, twin) => cityOf()?.ballista.slice(0, twin ? 2 : 1) || (twin ? [GATE_TOWER_N, GATE_TOWER_S] : [GATE_TOWER_N]).map((d) => towerDeck(gy + d));
export const ballistaMuzzle = ([x, y]) => [x - 2, y - 26];
// where the bowmen on the walk stand (and loose from), in x
export const BOW_X = 778;
const DRUM_EDGE_N = 34, DRUM_EDGE_S = H - 16, DRUM_STEP = 105, DRUM_MIN = 90;
const CULVERT_X = 748;
const wet = (foot) => { for (let y = foot - 14; y <= foot + 14; y += 2) if (inRiver(CULVERT_X, y, 2)) return true; return false; };
// (kept per board: RIVERS is a new array on each. The wall's archers ask every tick, and on a river board this was half of a
// whole battle's running time, 2026-12-23)
let DRUMS = { rivers: null, gy: null, out: null };
export const wallDrums = (gy) => {
  if (DRUMS.rivers !== RIVERS || DRUMS.gy !== gy) DRUMS = { rivers: RIVERS, gy, out: drumsAt(gy) };
  return DRUMS.out.slice();
};
const drumsAt = (gy) => {
  const out = [];
  for (const [from, to, dir] of [[gy + GATE_TOWER_N, DRUM_EDGE_N, -1], [gy + GATE_TOWER_S, DRUM_EDGE_S, 1]]) {
    const span = (to - from) * dir;
    if (span < DRUM_MIN) continue;
    // an even step near 105, held to 90-120; the last drum lands near the edge
    const n = Math.max(1, Math.round(span / DRUM_STEP)), step = Math.min(120, Math.max(90, span / n));
    const run = [];
    for (let k = 1; k <= n; k++) {
      let foot = Math.round(from + dir * k * step);
      if (foot < 14 || foot > H + 6) continue;
      // a river under the wall: slide the drum off the culvert, or leave it out
      if (wet(foot)) {
        let best = null;
        for (let d = 2; d <= 44 && best === null; d += 2) for (const f of [foot - d, foot + d]) {
          if (best !== null || wet(f) || (f - from) * dir < 56 || f < 20 || f > H - 8) continue;
          if (run.some((q) => Math.abs(q - f) < 64)) continue;
          best = f;
        }
        if (best === null) continue;
        foot = best;
      }
      run.push(foot);
    }
    out.push(...run);
  }
  return out.sort((a, b) => a - b);
};
export const wallSlots = (gy) => {
  // the stretches of walk crews may use: clear of the gate towers
  // (a crew's feet land 8 below its slot. The walk runs on BEHIND the tower
  // south of it, whose raised platform hides it from foot - n - h - 4 down —
  // its north merlons' tops: a man must stand wholly north of that with a
  // few flags showing below his boots, or he reads as standing on the
  // merlons. So the last slot is 17 above the platform: feet 9 clear. South
  // of a tower the first slot is 28 below its foot: he stands on the walk
  // just out of its door, his head no higher than the lintel.)
  // (and north of the gate the ballista rises off its tower: stand clear of that too)
  const runs = [[26, gy + GATE_TOWER_N - 67], [gy + GATE_TOWER_S + 30, H - 12]];
  const blocked = wallDrums(gy).map((f) => [f - TOWER.n - TOWER.h - 17, f + 28]);
  const out = [];
  for (const [a0, b0] of runs) {
    // split the run by the drums standing in it
    let gaps = [[a0, b0]];
    for (const [ba, bb] of blocked) gaps = gaps.flatMap(([a, b]) => (bb <= a || ba >= b ? [[a, b]] : [[a, ba], [bb, b]]));
    for (const [a, b] of gaps) {
      if (b < a) continue;
      const n = Math.floor((b - a) / 24) + 1, step = n > 1 ? (b - a) / (n - 1) : 0;
      for (let i = 0; i < n; i++) out.push(Math.round(n > 1 ? a + i * step : (a + b) / 2));
    }
  }
  return out.sort((a, b) => Math.abs(a - gy) - Math.abs(b - gy));
};
// The bowmen: the first pair stand on the gate block's deck behind its west battlement,
// one either side of the centre line (feet 8 below their slots: gy - 55.5 and gy - 7.5,
// clear of the windlass and the murder holes); the rest take the walk
// slots nearest the gate, alternating north and south; the masons at the far ends.
export const GATE_BOWS = [-63.5, -15.5];   // from gy
export const bowmenSpots = (gy, count) => {
  if (cityOf()) return cityOf().bow.slice(0, count);   // (engine/muzzles.js wallFeet takes either)
  const slots = wallSlots(gy);
  const n = slots.filter((y) => y < gy), s = slots.filter((y) => y > gy);
  const out = GATE_BOWS.map((d) => gy + d).slice(0, count);
  for (let i = 0; out.length < count && (n.length || s.length); i++) {
    const pick = (i % 2 === 0 ? n : s).shift() ?? (i % 2 === 0 ? s : n).shift();
    if (pick != null) out.push(pick);
  }
  // a short wall: the rest go up onto the open tops of the towers nearest the gate
  // (a drum at the board's very edge has no deck to stand on)
  for (const f of wallDrums(gy).filter((f) => f >= 60).sort((p, q) => Math.abs(p - gy) - Math.abs(q - gy))) if (out.length < count) out.push(towerDeck(f)[1] - 8);
  return out;
};
export const masonSpots = (gy, count) => wallSlots(gy).reverse().slice(0, count);
// The Gate Guard's halberdiers hold the road a stride out from the gate (the
// wall face is at x 738, and the road always runs straight in to it), in a
// line across it — their posts, [x, y], the way a garrison's slots are.
export const GUARD_X = 722;
export const guardSpots = (gy, count) =>
  (count >= 4 ? [-27, -9, 9, 27] : count === 3 ? [0, -19, 19] : count === 2 ? [-11, 11] : [0]).slice(0, count).map((d) => [GUARD_X, gy + d]);

// The Court Wizards stand on the open tops of the wall's towers nearest the
// gate (the gate towers are the ballistae's), skipping any a short wall's
// bowmen have gone up onto; with no tower free they take the walk slots next
// along from the bowmen's. Their feet, [x, y].
export const wizardSpots = (gy, count, bowCount = 0) => {
  if (cityOf()) return cityOf().wizard.slice(0, count);
  const bows = new Set(bowCount ? bowmenSpots(gy, bowCount) : []);
  const out = [];
  for (const f of wallDrums(gy).filter((f) => f >= 60).sort((p, q) => Math.abs(p - gy) - Math.abs(q - gy))) {
    if (out.length >= count) break;
    const [x, y] = towerDeck(f);
    if (!bows.has(y - 8)) out.push([x, y]);
  }
  for (const s of wallSlots(gy)) {
    if (out.length >= count) break;
    if (!bows.has(s)) out.push([BOW_X + 2 + (Math.round(s / 24) % 2 ? 4 : -1), s + 8]);
  }
  return out;
};
