// ============ THE WORLD MAP: IRONMOUTH, the Crownlands' mid-chapter boss seat (a place; the paint run, 2026-12-14) ============
// Stop `ironmouth` (878, 641), water kind river, level 8 in the map's order. Where the Iron Marches' road meets the
// Aldwater, upstream (north-east) of Kingshold: a fortified river town STRADDLING the river, long and low along the
// water, never a ring (Kingshold is the round one with the dark citadel).
//   - the bridge-castle: the march's own stone bridge (roads.js paints the deck; the stop sits ON it) with a gatehouse
//     standing on the deck's north end (kit gate(), its arch over the road, onRoad)
//   - the chain towers at the town's upstream end: a tall square chain-keep on the north-west bank (the one tall thing)
//     and a drum tower on the south-east bank, the iron boom across the water between them (painted on the water)
//   - an irregular town wall of straight runs following the banks: the north quarter from the west gate (two drums
//     flanking the march) round to the chain-keep; the south quarter from the bank downstream round to the south gate
//     on the march (kit gate, auto where the march crosses) and up to the south chain tower
//   - quays (a stone band on the bank inside the walls), warehouses gable-on along them, two treadwheel cranes, barges
//   - the foundry quarter on the south bank east of the march: dark soot roofs, a foundry hall with a smoking stack,
//     smithies with chimneys
//   - outside the west gate, north of the march: the Marshal's muster yard (trampled ground, tents, a fire, pennants)
// Streets: the march is the main street on both banks; a north back street, a street up the north bank to the keep,
// a south riverside lane and the foundry street (ways, kind "street"). Houses stand in rows along them.
// SEAM SAFETY: every position is a world constant or comes from world lookups (W.bridges, onWay, rivIx, hidesStop);
// the item list is planned once per world (cached on W) and emitted whole to every window whose rect holds its foot.
import { R, hx, mix, clamp, h2, vn, bay, dSeg, LIFT, tint, INK } from "../kit/core.js";
import { sprite, sset, cached, sunLeft } from "../kit/stamp.js";
import { tower, keep, wallRun, camp, emit, hidesStop } from "../kit/sites.js";
import { houseSprite, hamlet } from "../kit/settle.js";
import { onWay } from "../world.js";
import { curtain, STONE as MSTONE } from "./crown-masonry.js";

const OWN = "place:ironmouth";
const STOP = [878, 641];
// the Aldwater's centre line here (world.js's river, sampled), north-east to south-west; half-width ~2.1
const RIVER = [[918, 617.25], [910, 622.25], [902, 627.25], [894, 632], [886, 636.75], [878, 641], [870, 644.75], [862, 647.5], [854, 651.75], [846, 655], [838, 658.5]];
// the walls (straight runs, world units). North quarter: A from the bank to the west gate's south drum; B from the west
// gate's north drum round to the chain-keep. South quarter: S from the bank downstream round to the south chain tower.
// Two wedges offset along the river (never an oval): the north quarter wide at its west gate, narrowing to the keep;
// the south quarter narrow at its downstream tip, widening east to the foundry quarter.
const WALL_A = [[850.0, 636.9], [849.4, 643.6], [850.8, 649.4]];
const WALL_B = [[850.0, 631.1], [853.5, 624.6], [898.4, 619.9]];
// the south wall stops either side of the march (so no piece of it stands on the road); our gate fills the gap
// (the runs end at the gatehouse's flanking towers' outer faces, so the wall walks butt into them: see GH_S)
const WALL_S1 = [[864.6, 650.4], [866.2, 655.6], [877.35, 653.2]];
const WALL_S2 = [[885.15, 651.45], [910.0, 646.0], [909.4, 637.2], [906.2, 632.4]];
const WALL_S = [...WALL_S1, ...WALL_S2];
const GATE_S = [881.1, 652.4];         // on the march's centre line where it crosses the south wall
// the two gatehouses (painter-made, below): arch as wide as the march (12 px at 4 a unit), piers, flanking towers.
// tiltL / tiltR: left 0 (gateSprite turns the whole block to the road instead: slope = the road's run east a unit south)
const GH_S = { aw: 12, p: 3, tw: 7, bh: 14, th: 19, tiltL: 0, tiltR: 0, plinth: false, slope: 0.25, foff: 2, flank: 2 };
const GH_B = { aw: 12, p: 2, tw: 6, bh: 16, th: 20, tiltL: 0, tiltR: 0, plinth: true, foff: 2, flank: 2 };   // slope: the deck's own heading (plan)
const KEEP = [900.6, 623.4];          // the chain-keep's foot (front middle) on the north-west bank
const CHAIN_S = [905.6, 631.4];       // the south chain tower
// the quarters (claims and the cobbled ground), closed through the river's middle
const NWP = [...WALL_B, KEEP, ...RIVER.slice(2, 9), ...WALL_A.slice().reverse()];
const SEP = [...WALL_S, ...RIVER.slice(2, 8)];
// open ground before the walls (no farm or hamlet leaning on them; the woods and fields keep off too)
const GLACIS = [[846.0, 619.0], [853.0, 617.0], [898.0, 613.0], [906.0, 618.0], [913.5, 630.0], [915.5, 648.0], [881.0, 658.5], [866.0, 661.0], [858.0, 656.0], [846.5, 655.5], [845.5, 637.0]];
const YARD = [[827.6, 631.4], [828.6, 621.6], [837.0, 619.9], [844.0, 620.6], [846.0, 624.6], [845.6, 631.2]];
// the streets
const ST_BACK = [[852.4, 634.0], [858.0, 629.4], [874.0, 627.3], [889.0, 625.6], [896.4, 624.8]];
const ST_NE = [[875.0, 634.6], [880.6, 629.6], [884.0, 626.3]];
const ST_X = [[867.0, 651.6], [872.0, 650.4], [880.1, 648.2], [892.0, 645.0], [905.5, 639.6]];
// the wall's towers (ours, not the kit's): [x, y, r, h, banner]
const TOWERS = [[850.0, 631.1, 4, 16, 1], [850.0, 636.9, 4, 16, 0], [850.8, 649.4, 4, 15, 0], [853.5, 624.6, 4, 14, 0],
  [864.6, 623.4, 3, 12, 0], [875.6, 622.2, 3, 12, 0], [886.7, 621.0, 3, 12, 0],
  [864.6, 650.4, 4, 15, 0], [866.2, 655.6, 4, 14, 0], [873.6, 654.0, 3, 12, 0], [895.4, 649.2, 3, 12, 0], [910.0, 646.0, 5, 15, 1], [909.4, 637.2, 3, 13, 0]];

// ---------------------------------------------------------------- palettes (the crown style; soot for the foundry)
const STONE = R("#5a524a", "#80766a", "#a29682", "#c0b4a0", "#d8ceb8", "#e8dfcc");
const GREY = R("#3c3a40", "#58565a", "#767270", "#958f88", "#b2aba0");
const TIMB = R("#3a2a20", "#5a4232", "#7a5e48", "#a08468", "#c0a888");
const SLATE = R("#22242e", "#33374a", "#474e64", "#5f687e", "#7a8498");
const TILE = R("#3a1c18", "#5c2a20", "#80402c", "#a0583a", "#bc7450");
const LIME = R("#5a524a", "#80766a", "#a29682", "#c0b4a0", "#d8ceb8");
const SOOT = R("#18161a", "#26232a", "#36323a", "#48434c", "#5c5660");      // the foundry quarter's roofs
const DARKST = R("#2e2c30", "#423f44", "#58545a", "#6e6a6e", "#86817f");    // its smoke-stained walls
const BRICKR = R("#3a2220", "#55302a", "#6e4234", "#8a5640", "#a46c50");
const SMOKE = R("#646268", "#828088", "#a2a0a4", "#c2c0c2", "#dedcd8");
const COB = R("#46423c", "#58534b", "#6c665c", "#7e776c", "#91897c");       // the town's cobbles
const YARDG = R("#4a4230", "#5e553c", "#746a4a", "#8a7f58", "#9e9264");     // trampled ground (sites' crown TRAMP)
const IRON = hx("#26242c"), IRONL = hx("#5a5866");
const BANNER = hx("#2c4a9a"), GOLD = hx("#e8b830");
const rp = (ramp, t) => ramp[clamp(Math.round(t * (ramp.length - 1)), 0, ramp.length - 1)];
const put = (s, i, j, ramp, t) => sset(s, i, j, rp(ramp, t), clamp(t, 0, 1));

// ---------------------------------------------------------------- small geometry
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const lineDist = (L, x, y) => { let d = 1e9; for (let n = 1; n < L.length; n++) d = Math.min(d, dSeg(x, y, L[n - 1][0], L[n - 1][1], L[n][0], L[n][1])); return d; };
const accOf = (L) => { const a = [0]; for (let n = 1; n < L.length; n++) a.push(a[n - 1] + Math.hypot(L[n][0] - L[n - 1][0], L[n][1] - L[n - 1][1])); return a; };
const along = (L, acc, s) => {
  let n = 1; while (n < L.length - 1 && acc[n] < s) n++;
  const l = acc[n] - acc[n - 1] || 1, t = clamp((s - acc[n - 1]) / l), ux = (L[n][0] - L[n - 1][0]) / l, uy = (L[n][1] - L[n - 1][1]) / l;
  return { x: L[n - 1][0] + (L[n][0] - L[n - 1][0]) * t, y: L[n - 1][1] + (L[n][1] - L[n - 1][1]) * t, ux, uy };
};
const WALLS = [WALL_A, WALL_B, WALL_S1, WALL_S2];
const wallDist = (x, y) => Math.min(...WALLS.map((L) => lineDist(L, x, y)));
// the river's edge: + on land (units from the water), - in it (world.js's own river test)
const edgeOf = (W, x, y) => { const q = W.rivIx.near(x, y, 8); return q ? q.d - q.s.hw : 9; };

// ---------------------------------------------------------------- sprites of our own (4 px a unit, lit by the sun)
// a barge moored along the flow: a low black-pitched hull, a cargo of ore (dark heap) or bales, a steering oar
function bargeSprite(kind, lw) {
  return cached(`im:barge:${kind}:${lw ? 1 : 0}`, () => {
    const L = 18, s = sprite(L + 2, 9, (L >> 1) + 1, 7);
    for (let x = 0; x < L; x++) {
      const end = x < 2 || x > L - 3, y0 = end ? 5 : 4;
      for (let y = y0; y <= 7; y++) put(s, x + 1, y, TIMB, y === y0 ? 0.75 : y === 7 ? 0.08 : 0.3);
    }
    if (kind === "ore") for (let x = 4; x < L - 4; x++) { const hh = x > 6 && x < L - 6 ? 2 : 1; for (let y = 4 - hh; y < 4; y++) put(s, x + 1, y, GREY, (lw ? x < L / 2 : x > L / 2) ? 0.5 : 0.15); }
    else for (const bx of [4, 8, 12]) for (let x = bx; x < bx + 3; x++) for (let y = 2; y < 4; y++) put(s, x + 1, y, TIMB, y === 2 ? 0.95 : (lw ? x === bx : x === bx + 2) ? 0.85 : 0.6);
    for (let k = 0; k < 4; k++) sset(s, L - k, 3 - (k >> 1), TIMB[1], 0.3);     // the steering oar over the stern
    return s;
  });
}
// a treadwheel crane on the quay: a stone foot, the post and jib swung out over the water, a bale on the rope
function craneSprite(face, lw) {
  return cached(`im:crane:${face}:${lw ? 1 : 0}`, () => {
    const s = sprite(18, 24, 6, 22);
    for (let y = 18; y < 23; y++) for (let x = 3; x < 10; x++) put(s, x, y, STONE, y === 18 ? 0.85 : (lw ? x > 7 : x < 5) ? 0.25 : 0.55);
    for (let y = 3; y < 18; y++) { put(s, 6, y, TIMB, 0.8); put(s, 7, y, TIMB, 0.3); }
    for (let k = 0; k < 10; k++) put(s, 7 + k, 3 + (k >> 2), TIMB, k < 2 ? 0.85 : 0.6);
    for (let y = 6; y < 11; y++) sset(s, 16, y, IRON, 0.2);
    for (let y = 11; y < 14; y++) for (let x = 15; x < 18; x++) put(s, x, y, TIMB, x === 17 ? 0.35 : 0.8);
    return face < 0 ? mirror(s) : s;
  });
}
function mirror(s) {
  const o = sprite(s.w, s.h, s.w - 1 - s.ox, s.oy);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { o.c[j * s.w + (s.w - 1 - i)] = s.c[j * s.w + i]; o.lk[j * s.w + (s.w - 1 - i)] = s.lk[j * s.w + i]; }
  return o;
}
// the foundry's stack: square brick, a stone cap, soot at the lip (its foot just behind the hall, so the hall hides it)
function stackSprite(h, lw) {
  return cached(`im:stack:${h}:${lw ? 1 : 0}`, () => {
    const s = sprite(6, h + 3, 2, h + 2);
    for (let y = 2; y <= h + 2; y++) for (let x = 1; x < 5; x++) put(s, x, y, BRICKR, (lw ? x === 1 : x === 4) ? 0.85 : (lw ? x === 4 : x === 1) ? 0.15 : 0.5 - ((y % 3 === 0 && x === 2) ? 0.15 : 0));
    for (let x = 0; x < 6; x++) { put(s, x, 1, STONE, 0.9); put(s, x, 2, STONE, 0.45); }
    for (let x = 1; x < 5; x++) sset(s, x, 0, SOOT[0], 0.1);
    return s;
  });
}
// a plume of smoke leaning east from a stack top hPx above the foot (no ink, no shadow), thinning as it rises
function smokeSprite(hPx, big) {
  return cached(`im:smoke:${hPx}:${big ? 1 : 0}`, () => {
    // it leans WEST (away from the chain-keep and the boom): drawn east-leaning, then mirrored below
    const W2 = big ? 26 : 18, H2 = big ? 33 : 19, s = sprite(W2, hPx + H2, 5, hPx + H2 - 1), top = H2 - 1;
    const puffs = big ? [[5, -1, 2.3], [6, -5, 3.1], [7, -9, 3.7], [9, -14, 4.1], [12, -19, 4.2], [15, -24, 3.7], [19, -28, 2.9]]
                      : [[5, -1, 1.6], [6, -4, 2.2], [7, -8, 2.6], [9, -12, 2.6], [12, -15, 2.0]];
    puffs.forEach(([cx, cy, r], n) => {
      const fade = n / puffs.length;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const d = Math.hypot(x - cx, (y - cy) * 1.2) / r; if (d > 1) continue;
        if (fade > 0.55 && bay(x, y) < (fade - 0.55) * 1.6 + d * 0.35 - 0.1) continue;      // thinning at the top: a dither
        const t = 0.3 + 0.55 * clamp(-(x - cx) / r * 0.5 - (y - cy) / r * 0.6 + 0.35) + fade * 0.15;
        sset(s, x, top + y, rp(SMOKE, t), 0.6);
      }
    });
    const m = mirror(s); m.noInk = true; return m;
  });
}
// a pennant on a pole (the muster yard), or a banner pole standing hAbove px over a building's foot
function flagSprite(hAbove, pole, col, lw) {
  return cached(`im:flag:${hAbove}:${pole}:${col.join()}:${lw ? 1 : 0}`, () => {
    const s = sprite(7, hAbove + pole + 4, 1, hAbove + pole + 3), top = 1;
    for (let j = top; j < top + pole + 1; j++) sset(s, 1, j, TIMB[1], 0.4);
    for (let j = 0; j < 3; j++) for (let i = 2; i < 7 - j * 1.5; i++) sset(s, i, top + j, j === 0 ? mix(col, [255, 255, 255], 0.2) : col, j === 0 ? 0.85 : 0.6);
    sset(s, 3, top + 1, GOLD, 0.9);
    s.noInk = true; return s;
  });
}

// A gatehouse the road passes THROUGH (the owner, painted r1 note 6: the old kit gates "look pasted on"). Its south face
// is what the camera sees: a block whose arch is as wide as the road, the road's own setts running in along the
// floor and darkening under the vault, the far opening lit at the back (the street beyond), a raised portcullis's
// teeth in the crown of the arch, a voussoir ring and keystone; two square flanking towers, taller, their feet
// stepped to follow the wall's slant (tiltL / tiltR px), so the curtain's walks butt into their flanks. plinth: the
// bridge gate's towers stand on battered footings with a wet line (they rise from the abutments at the water's edge).
const ROADP = R("#625a52", "#7c7368", "#988e80", "#b2a796", "#c8bdaa");      // the crown march's paving (roads.js)
const VAULT = hx("#17151b");
function gateFlat(g, lw) {
  return cached(`im:ghf:${g.aw}:${g.p}:${g.tw}:${g.bh}:${g.th}:${g.tiltL}:${g.tiltR}:${g.plinth ? 1 : 0}:${g.foff || 0}:${lw ? 1 : 0}`, () => {
    const { aw, p, tw, bh, th, tiltL, tiltR, plinth } = g;
    const Wd = 2 * tw + 2 * p + aw, dn = Math.max(0, tiltL, tiltR) + (plinth ? 1 : 0), up = Math.max(0, -tiltL, -tiltR);
    const H = th + up + dn + 10, F = H - 1 - dn;                       // F: the block's foot row (the road's level); 9 rows over
                                                                      // the towers' tops for their open fighting decks
    const s = sprite(Wd + 2, H, (Wd >> 1) + 1, F), X = 1;
    const litW = (i, i0, i1) => (lw ? i === i0 : i === i1) ? 0.86 : (lw ? i === i1 : i === i0) ? 0.24 : 0.58;
    // a FIGHTING DECK on top of a face whose coping row is `top` (painted r5 note 3: "the walls have the space on top for
    // dudes to walk ... the gates are missing that"): seen from the south, the flagged walk (the curtain walk's lit tone,
    // a joint every unit) recedes D rows behind the coping, a row of shade at the foot of the back parapet; merlons on the
    // front edge (one row, every other pair, the deck showing between them), the back parapet's south face and its merlons
    // beyond; side parapets one px at each end (none on the block, whose ends meet the towers)
    const deck = (i0, i1, top, D, open) => {
      for (let i = i0; i <= i1; i++) {
        for (let d = 1; d <= D; d++) {
          const side = !open && (i === i0 || i === i1);
          const t = side ? litW(i, i0, i1) * 0.8 + 0.12 : d === D ? 0.2 : ((i - i0) % 6 === 5 && d === 2 ? 0.3 : 0.42);   // (the pale ramp has 6 steps: flags a step under the face)
          put(s, X + i, top - d, STONE, t);
        }
        put(s, X + i, top - D - 1, STONE, 0.7);                            // the back parapet's face
        if (((i - i0) % 3) !== 2) put(s, X + i, top - D - 2, STONE, 0.86);   // its merlons
        if (((i - i0) % 3) !== 2) put(s, X + i, top - 1, STONE, i === i0 && lw ? 0.95 : 0.84);   // the front merlons
      }
    };
    // the flanking towers (drawn first; the block's front stands flush between them)
    for (const [i0, tilt] of [[0, tiltL], [Wd - tw, tiltR]]) {
      const i1 = i0 + tw - 1, foot = F + tilt, top = foot - th;
      for (let i = i0; i <= i1; i++) for (let j = top; j <= foot; j++) {
        let t = litW(i, i0, i1);
        if (j === top) t = 0.9;                                          // the lit parapet coping
        else if (j === top + 1) t = Math.min(t, 0.5);                    // its shadow line
        else if ((j - top) % 4 === 0 && ((i + (j >> 2)) & 1)) t -= 0.1;    // coursing
        if (j === foot) t -= 0.16;                                       // the footing in its own shade
        put(s, X + i, j, STONE, t);
      }
      deck(i0, i1, top, 4);                                              // an open top to stand on, crenellated round
      const mx = i0 + (tw >> 1);                                         // two arrow slits, one over the other
      for (const sj of [top + 5, top + 11]) if (sj < foot - 2) { sset(s, X + mx, sj, VAULT, 0.05); sset(s, X + mx, sj + 1, VAULT, 0.05); }
      if (plinth) for (let i = i0 - 1; i <= i1 + 1; i++) for (let j = foot - 1; j <= foot + 1; j++) {
        if ((i === i0 - 1 || i === i1 + 1) && j === foot - 1) continue;  // the batter: a step out at the foot
        put(s, X + i, j, STONE, j === foot + 1 ? 0.05 : (lw ? i <= i0 : i >= i1) ? 0.7 : 0.4);    // last row: the wet line
      }
    }
    // the block between them
    const b0 = tw, b1 = Wd - tw - 1, btop = F - bh;
    for (let i = b0; i <= b1; i++) for (let j = btop; j <= F; j++) {
      let t = j === btop ? 0.88 : j === btop + 1 ? 0.5 : j === btop + 3 && (i & 1) ? 0.2 : 0.56;   // coping, its shadow, corbels
      if (j > btop + 3 && (j - btop) % 3 === 0 && ((i + j) % 5 === 0)) t -= 0.08;
      put(s, X + i, j, STONE, t);
    }
    deck(b0, b1, btop, 5, true);                                       // the fighting deck over the arch
    // the tower nearer the sun throws a 1-px shade down the block's edge beside the far tower
    for (let j = btop + 2; j <= F; j++) put(s, X + (lw ? b1 : b0), j, STONE, 0.4);
    // the arch: a round head on short jambs (the opening a little wider than tall, as the road asks)
    const a0 = tw + p, a1 = a0 + aw - 1, cx = (a0 + a1) / 2, rr = aw / 2, spring = F - Math.max(3, bh - 4 - Math.ceil(rr));
    const inArch = (i, j) => i >= a0 && i <= a1 && (j >= spring || Math.hypot(i - cx, (j - spring) * 1.1) <= rr - 0.1);
    const ptop = Math.ceil(spring - (rr - 0.1) / 1.1);                 // the portcullis's bar, its teeth the row below
    const fo = g.foff || 0, fa0 = a0 + 3 - fo, fa1 = a1 - 3 - fo, ftop = Math.max(F - 6, ptop + 2), fbot = F - 4;   // the far opening, under the teeth
    for (let i = a0 - 1; i <= a1 + 1; i++) for (let j = btop + 2; j <= F; j++) {
      if (inArch(i, j)) {
        const r = F - j;                                                 // rows above the road
        let c = VAULT, t = 0.05;
        if (r <= 1) { c = rp(ROADP, ((i + r) & 1) ? 0.62 : 0.45); t = 0.5; }                   // the setts running in
        else if (r === 2) { c = rp(ROADP, 0.12); t = 0.1; }                                      // into the vault's shade
        else if (j >= ftop && j <= fbot && i >= fa0 && i <= fa1) {
          const rf = fbot - j;                                          // the far end: lit setts, then the street beyond
          if (rf <= 0) { c = rp(ROADP, (i & 1) ? 0.85 : 0.7); t = 0.8; }
          else { c = rp(STONE, (i & 1) ? 0.72 : 0.64); t = 0.8; }                               // the sunlit street beyond
        } else if (j === ptop || (j === ptop + 1 && (i & 1) === 0)) { c = IRON; t = 0.15; }    // the raised portcullis
        sset(s, X + i, j, c, t);
      } else if (i >= a0 - 1 && i <= a1 + 1) {
        // the voussoir ring: one stone wide round the head, the keystone pale; jambs lit / shaded
        const ring = (j < spring && Math.hypot(i - cx, (j - spring) * 1.1) <= rr + 1.1) || (j >= spring && (i === a0 - 1 || i === a1 + 1));
        if (ring) {
          const key = j < spring && Math.abs(i - cx) < 1;
          const jamb = j >= spring ? ((lw ? i === a1 + 1 : i === a0 - 1) ? 0.8 : 0.32) : null;  // the inner jamb in the sun
          put(s, X + i, j, STONE, key ? 0.97 : jamb ?? (((i + j) % 3 === 0) ? 0.62 : 0.8));
        }
      }
    }
    // a slit over the arch, between the corbels and the ring
    const sj = btop + 5; if (sj < spring - rr - 2) { sset(s, X + Math.round(cx - 0.5), sj, VAULT, 0.05); sset(s, X + Math.round(cx + 0.5), sj, VAULT, 0.05); }
    return s;
  });
}

// The gatehouse TURNED to the road (owner, painted r2 note 3: "angle it so it sits correctly over the road ... follow the
// roads angle for the orientation of the tunnel"). The block's plan is turned so its passage runs along the road's heading:
// g.slope = the road's run east per unit south (tan of its angle off the screen's vertical). Seen from the south, the
// turned front face (perpendicular to the road) rises toward the east by that slope, so every column of the square-drawn
// block is lifted by slope x its offset (a vertical shear: coping, crenels, arch and towers all follow the turned plan);
// the far opening sits g.foff px west, where the passage comes out; and the west flank, which the turn brings round
// toward the camera, shows as a strip g.flank px wide going back up-left along the road (lit by a western sun).
function gateSprite(g, lw) {
  const slope = g.slope || 0, fl = slope > 0.05 ? (g.flank ?? 2) : 0;
  return cached(`im:gh:${g.aw}:${g.p}:${g.tw}:${g.bh}:${g.th}:${g.plinth ? 1 : 0}:${slope.toFixed(2)}:${fl}:${g.foff || 0}:${lw ? 1 : 0}`, () => {
    const f = gateFlat({ ...g, tiltL: 0, tiltR: 0 }, lw), Wd = f.w - 2, mid = (f.w - 1) / 2;
    const shOf = (x) => Math.round(slope * (x - mid));                // px lifted (east up) for flat column x
    const lo = Math.min(...[0, f.w - 1].map(shOf)), hi = Math.max(...[0, f.w - 1].map(shOf));
    const rise = fl ? Math.min(5, Math.round(1 / slope)) : 0;
    const padT = hi + fl * rise + 1, padB = -lo;
    const s = sprite(f.w + fl, f.h + padT + padB, f.ox + fl, f.oy + padT);
    for (let j = 0; j < f.h; j++) for (let x = 0; x < f.w; x++) {
      const c = f.c[j * f.w + x]; if (!c) continue;
      sset(s, x + fl, j + padT - shOf(x), c, f.lk[j * f.w + x]);
    }
    if (fl) {
      // the west flank of the west tower: its outer column (flat x 1), carried back up-left along the road
      const x0 = 1, sh0 = shOf(x0);
      let top = -1, foot = -1;
      for (let j = 0; j < f.h; j++) if (f.c[j * f.w + x0]) { if (top < 0) top = j; foot = j; }
      for (let k = 1; k <= fl; k++) {
        const X = x0 + fl - k, dy = padT - sh0 - k * rise;
        for (let j = top + 1; j <= foot; j++) put(s, X, j + dy, STONE, j === top + 1 ? 0.9 : j === foot ? (lw ? 0.6 : 0.15) : (lw ? 0.74 : 0.26) - ((j % 4 === 0 && k === 1) ? 0.06 : 0));
        if (k === 1) put(s, X, top + dy, STONE, 0.86);                  // a merlon on the flank's crest
      }
    }
    // crop the empty rows the shear left at the top (the box stays tight, so it never claims ground it does not cover)
    let t0 = 0; while (t0 < s.h - 1 && !s.c.slice(t0 * s.w, (t0 + 1) * s.w).some(Boolean)) t0++;
    if (t0 > 0) { const o = sprite(s.w, s.h - t0, s.ox, s.oy - t0); o.c = s.c.slice(t0 * s.w); o.lk = s.lk.slice(t0 * s.w); o.ink = f.ink; return o; }
    s.ink = f.ink; return s;
  });
}

// ---------------------------------------------------------------- the plan (once a world; world values only)
function plan(W) {
  if (W._ironmouth) return W._ironmouth;
  const P = { houses: [], quays: [], specials: [] };
  const taken = [];                              // top-view rects [x0, y0, x1, y1] of what stands
  const free = (r, gap = 0.25) => !taken.some((q) => r[0] < q[2] + gap && r[2] > q[0] - gap && r[1] < q[3] + gap && r[3] > q[1] - gap);
  const inTown = (x, y) => inPoly(NWP, x, y) || inPoly(SEP, x, y);
  // a building with its foot (front middle) at (x, y), wPx wide, dPx deep (top view), hPx tall over all
  const fits = (x, y, wPx, dPx, hPx, o = {}) => {
    const r = [x - wPx / 8, y - dPx / 4 - 0.15, x + wPx / 8, y];
    for (const [cx, cy] of [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]], [x, y - dPx / 8]]) {
      if (!inTown(cx, cy) || wallDist(cx, cy) < (o.wallGap ?? 1.4)) return null;
      if (W.waterAt(cx, cy) || edgeOf(W, cx, cy) < (o.edge ?? 1.5)) return null;
      if (onWay(W, cx, cy, 0.25)) return null;
    }
    if (onWay(W, x, y, 0.95)) return null;
    if (hidesStop(W, x, y, hPx, wPx + 2)) return null;
    if (!free(r, o.gap)) return null;
    return r;
  };
  const place = (list, it) => { const r = fits(it.x, it.y, it.wPx, it.dPx, it.hPx, it); if (!r) return false; taken.push(r); list.push(it); return true; };
  for (const [x, y, r] of TOWERS) taken.push([x - r / 4 - 0.4, y - r / 4 - 0.6, x + r / 4 + 0.4, y + 0.3]);
  // the bridge gate: astride the deck's north (town) end, its foot where the deck meets the north bank, the arch over
  // the deck; the piers' cutwaters (ground layer) stand in the water. Room is kept for both gatehouses.
  P.bridge = null; P.span = null;
  for (const b of W.bridges || []) {
    if (b.kind !== "bridge" || Math.hypot(b.x - STOP[0], b.y - STOP[1]) > 3) continue;
    const [sx, sy, nx_, ny_] = b.ay > b.by ? [b.ax, b.ay, b.bx, b.by] : [b.bx, b.by, b.ax, b.ay];
    const t = clamp((sy - (ny_ + 0.45)) / (sy - ny_ || 1), 0, 1);
    P.bridge = { x: sx + (nx_ - sx) * t, y: sy + (ny_ - sy) * t };
    P.span = { sx, sy, nx: nx_, ny: ny_, hw: b.hw ?? 1.5 };
    // where the deck's centre line meets each bank (the first dry step in from either end): the abutments
    const L = Math.hypot(nx_ - sx, ny_ - sy), ux = (nx_ - sx) / L, uy = (ny_ - sy) / L, ends = [];
    for (const [x0, y0, dir] of [[sx, sy, 1], [nx_, ny_, -1]]) {
      let d = 0; while (d < L && !W.waterAt(x0 + ux * dir * d, y0 + uy * dir * d)) d += 0.05;
      if (d < L) ends.push({ x: x0 + ux * dir * d, y: y0 + uy * dir * d });
    }
    P.span.ends = ends; P.span.ux = ux; P.span.uy = uy;
  }
  const ghRoom = (x, y, g) => { const hwU = (2 * g.tw + 2 * g.p + g.aw) / 8 + 0.3; taken.push([x - hwU, y - 2.4, x + hwU, y + 0.4]); };
  if (P.bridge) ghRoom(P.bridge.x, P.bridge.y, GH_B);
  ghRoom(GATE_S[0], GATE_S[1], GH_S);
  // the south gate on the march's OWN centre line (owner, painted r3 note 1: "make sure it's centered over the road"):
  // where the routed road crosses the south wall's line, read from W.roadIx at build time; the gate's heading from the
  // road's segment there; the wall runs either side end at the flanking towers' outer faces, symmetric about it.
  // (Mutates the shared point arrays, so WALL_S / SEP / wallDist / the wall runs all follow; seam-safe: world values.)
  if (W.roadIx) {
    const A = WALL_S1[1], B = WALL_S2[1], wl = Math.hypot(B[0] - A[0], B[1] - A[1]), wx = (B[0] - A[0]) / wl, wy = (B[1] - A[1]) / wl;
    let best = 1e9, bu = 0, seg = null;
    for (let u = 4; u < wl - 4; u += 0.02) {
      const q = W.roadIx.near(A[0] + wx * u, A[1] + wy * u, 4);
      if (q && q.d < best) { best = q.d; bu = u; seg = q.s; }
    }
    if (seg && best < 1) {
      const gx = A[0] + wx * bu, gy = A[1] + wy * bu, half = (2 * GH_S.tw + 2 * GH_S.p + GH_S.aw) / 8;
      GATE_S[0] = gx; GATE_S[1] = gy;
      const e1 = WALL_S1[WALL_S1.length - 1], e2 = WALL_S2[0];
      e1[0] = gx - wx * (half - 0.25); e1[1] = gy - wy * (half - 0.25);
      e2[0] = gx + wx * half; e2[1] = gy + wy * half;
      const dy = seg.by - seg.ay;
      if (Math.abs(dy) > 0.01) GH_S.slope = Math.round((seg.bx - seg.ax) / dy * 100) / 100;
      P.southGate = { x: gx, y: gy, off: best, slope: GH_S.slope };
    }
  }
  // the landmarks first
  P.specials.push({ t: "keep", x: KEEP[0], y: KEEP[1] }); taken.push([KEEP[0] - 2.1, KEEP[1] - 2.3, KEEP[0] + 2.1, KEEP[1]]);
  P.specials.push({ t: "ctower", x: CHAIN_S[0], y: CHAIN_S[1] }); taken.push([CHAIN_S[0] - 1.4, CHAIN_S[1] - 1, CHAIN_S[0] + 1.4, CHAIN_S[1]]);
  const big = [
    { t: "church", x: 866.0, y: 626.45, wPx: 14, dPx: 5, hPx: 24, wallGap: 1.2, look: { w: 14, d: 5, wh: 6, roof: SLATE, wall: STONE, tower: "battle" } },
    { t: "hall", x: 881.6, y: 624.5, wallGap: 1.2, wPx: 15, dPx: 6, hPx: 16, look: { w: 15, d: 6, wh: 6, roof: SLATE, wall: LIME, chim: true } },
    { t: "foundry", x: 898.5, y: 640.2, wPx: 19, dPx: 7, hPx: 18, look: { w: 19, d: 7, wh: 6, roof: SOOT, wall: DARKST, gable: false, big: true } },
    { t: "forge", x: 887.5, y: 644.2, wPx: 11, dPx: 6, hPx: 14, look: { w: 11, d: 6, wh: 5, roof: SOOT, wall: DARKST, chim: true } },
    { t: "forge", x: 896.5, y: 646.3, wallGap: 1.2, wPx: 10, dPx: 5, hPx: 13, look: { w: 10, d: 5, wh: 5, roof: SOOT, wall: DARKST, chim: true } },

  ];
  for (const b of big) if (place(P.specials, b) && b.t === "foundry") {
    P.specials.push({ t: "stack", x: b.x + 2.2, y: b.y - b.dPx / 4 - 0.25, h: 24, big: true });
  }
  // the quays: warehouses gable-on to the water, cranes, barges (each bank's stretch inside the walls)
  const racc = accOf(RIVER);
  const bank = (side, s0, s1, step, seed) => {
    for (let s = s0; s < s1; s += step) {
      const p = along(RIVER, racc, s), nx = -p.uy * side, ny = p.ux * side;          // side +1: the north-west bank
      const k = h2(Math.round(s * 10), side, seed), w = 11 + Math.floor(k * 4), d = 6;
      const off = 2.1 + 1.45 + 0.7 + (ny < 0 ? 0 : d / 4 + 0.1);
      const it = { t: "ware", x: p.x + nx * off, y: p.y + ny * off, wPx: w, dPx: d, hPx: 16, edge: 0.95, gap: 0.35,
        look: { w, d, wh: 5, roof: k < 0.55 ? TILE : SLATE, wall: k < 0.3 ? TIMB : LIME, gable: true, big: true } };
      place(P.quays, it);
    }
  };
  // NW bank: below the bridge (downstream) and above it up to the keep; SE bank: both sides of the bridge
  const sAt = (x) => { let best = 0, bd = 1e9; for (let s = 0; s < racc.at(-1); s += 0.5) { const p = along(RIVER, racc, s); const d = Math.abs(p.x - x); if (d < bd) { bd = d; best = s; } } return best; };
  bank(-1, sAt(903), sAt(882), 3.6, 11); bank(-1, sAt(873), sAt(848), 3.5, 13);
  bank(1, sAt(900), sAt(884), 3.7, 17); bank(1, sAt(874), sAt(856), 3.6, 19);
  // cranes on the quay's edge, barges moored along the flow
  for (const [x, side, face] of [[870.0, -1, -1], [891.5, 1, 1]]) {
    const p = along(RIVER, racc, sAt(x)), nx = -p.uy * side, ny = p.ux * side, off = 2.1 + 0.55;
    P.specials.push({ t: "crane", x: p.x + nx * off, y: p.y + ny * off, face: ny < 0 ? face : face });
  }
  for (const [x, side, kind] of [[855.5, 1, "ore"], [889.5, -1, "bales"], [894.5, 1, "ore"]]) {
    const p = along(RIVER, racc, sAt(x)), nx = -p.uy * side, ny = p.ux * side, off = 0.95;
    P.specials.push({ t: "barge", x: p.x + nx * off, y: p.y + ny * off, kind });
  }
  // houses in rows along the streets (the march is the main street on both banks)
  const MAIN_N = [[850.6, 634.0], [874.0, 634.0]];
  const streets = [[MAIN_N, 1.5], [ST_BACK, 0.9], [ST_NE, 0.9], [ST_X, 0.9]];
  let seed = 1;
  for (const [L, hw] of streets) {
    const acc = accOf(L), tot = acc.at(-1);
    for (const side of [1, -1]) for (const row of [0, 1, 2]) {
      let s = 0.6 + h2(seed, row, 5) * 1.2;
      while (s < tot - 0.6) {
        seed++;
        const p = along(L, acc, s), nx = -p.uy * side, ny = p.ux * side;
        const k = h2(seed, side + 3, 7), k2 = h2(seed, row, 9);
        const soot = L === ST_X && p.x > 882 && k2 < 0.8;
        const w = 7 + Math.floor(k * 4), d = 5 + (k2 > 0.5 ? 1 : 0), wh = 4 + (k2 > 0.7 ? 1 : 0);
        const north = ny < 0, off = hw + (north ? 0.95 : 0.6 + d / 4) + row * (1.2 + d / 4 + 0.35);
        const pair = Math.floor(h2(seed, 1, 13) * 5);
        const look = soot ? { w, d, wh, roof: SOOT, wall: k < 0.5 ? DARKST : GREY, chim: k2 < 0.4 }
          : { w, d, wh, roof: [SLATE, TILE, SLATE, TILE, SLATE][pair], wall: [STONE, LIME, LIME, STONE, LIME][pair], gable: k2 > 0.78, chim: k > 0.55 };
        const it = { t: "house", x: p.x + nx * off, y: p.y + ny * off, wPx: w, dPx: d, hPx: d + wh + 4, look, gap: 0.2 };
        if (place(P.houses, it)) s += w / 4 + 0.3 + h2(seed, 2, 3) * 0.35;
        else s += 0.8;
      }
    }
  }
  W._ironmouth = P;
  return P;
}

// ---------------------------------------------------------------- build: claims and streets
function build(W, M) {
  M.claim(W, { pts: NWP, noTrees: true }, OWN);
  M.claim(W, { pts: SEP, noTrees: true }, OWN);
  M.claim(W, { pts: YARD, noTrees: true }, OWN);
  M.claim(W, { pts: GLACIS, noTrees: true }, OWN);
  // the suburb outside the south gate, along the march (crofts behind; it also keeps the default pass's village from
  // laying its lane out of our gate along the wall)
  hamlet(W, M, { street: [[882.0, 656.6], [882.8, 659.8], [883.4, 662.9], [883.9, 666.1], [884.4, 669.4], [884.7, 672.9]], style: "crown", owner: OWN, n: 6, seed: 877 });
  for (const L of [ST_BACK, ST_NE, ST_X]) M.addWay(W, { pts: L, kind: "street", hw: 0.9, owner: OWN });
}

// ---------------------------------------------------------------- the ground: cobbles, quays, the yard, the boom
const BOOM = [KEEP[0], KEEP[1] - 0.2, CHAIN_S[0], CHAIN_S[1] - 0.2];
const BB = [824, 612, 916, 662];
// upstream along the Aldwater here (it flows north-east to south-west): the cutwaters point this way
const UPL = Math.hypot(RIVER[0][0] - RIVER[3][0], RIVER[0][1] - RIVER[3][1]);
const UPX = (RIVER[0][0] - RIVER[3][0]) / UPL, UPY = (RIVER[0][1] - RIVER[3][1]) / UPL;
function ground(S, W) {
  if (S.px < 1) return;
  const { gw, gh } = S, L2 = S.sun.L[2];
  const xL = S.xs(0), xR = S.xs(gw - 1), yT = S.ys(0), yB = S.ys(gh - 1);
  if (xR < BB[0] || xL > BB[2] || yB < BB[1] || yT > BB[3]) return;
  const set = (k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
  // the bridge's piers: a pointed cutwater nose into the current on the upstream (east) side of each, a shorter
  // rounded one downstream (west), each with a wet foot line, foam at the upstream point and a wake below
  const P = plan(W), SP = P.span, noses = [];
  if (SP && S.px >= 3) {
    const nx = -SP.uy, ny = SP.ux, ex = nx > 0 ? 1 : -1, pw = SP.hw + 0.55;          // (nx, ny) * ex: the east normal
    // two piers, mirrored about the span's middle a quarter of the water in from each bank, so the middle opening
    // (the boats') is the widest and clear (art/BRIDGES.md); the deck (roads.js) covers each pier's body
    if (SP.ends.length === 2) for (const f of [0.26, 0.74]) {
      const e = { x: SP.ends[0].x + (SP.ends[1].x - SP.ends[0].x) * f, y: SP.ends[0].y + (SP.ends[1].y - SP.ends[0].y) * f };
      noses.push({ x: e.x + nx * ex * pw, y: e.y + ny * ex * pw, ux: UPX, uy: UPY, len: 1.25, hw: 0.5, up: true });
      noses.push({ x: e.x - nx * ex * pw, y: e.y - ny * ex * pw, ux: -UPX, uy: -UPY, len: 0.7, hw: 0.5, up: false });
    }
  }
  const lightW = S.sun.L[0] <= 0;
  const bl = Math.hypot(BOOM[2] - BOOM[0], BOOM[3] - BOOM[1]), bux = (BOOM[2] - BOOM[0]) / bl, buy = (BOOM[3] - BOOM[1]) / bl;
  for (let j = 0; j < gh; j++) {
    const y = S.ys(j); if (y < BB[1] || y > BB[3]) continue;
    const ay = S.AY + j - 1;
    for (let i = 0; i < gw; i++) {
      const x = S.xs(i); if (x < BB[0] || x > BB[2]) continue;
      const k = j * gw + i, ax = S.AX + i - 1;
      // the boom: a chain of iron links on log floats, from the keep's foot to the south tower, over water and bank
      const bu = (x - BOOM[0]) * bux + (y - BOOM[1]) * buy, bv = -(x - BOOM[0]) * buy + (y - BOOM[1]) * bux;
      if (bu > -0.2 && bu < bl + 0.2) {
        const fl = Math.abs(((bu + 0.65) % 1.3) - 0.65);
        if (S.kind[k] !== 0 && fl < 0.42 && Math.abs(bv) < 0.5) { set(k, fl > 0.3 ? TIMB[0] : rp(TIMB, bv < -0.1 ? 0.95 : 0.6)); S.noTree[k] = 1; continue; }
        if (Math.abs(bv) < 0.3) { set(k, Math.abs(bv) < 0.12 || ((ax + ay) & 1) ? IRON : IRONL); S.noTree[k] = 1; continue; }
      }
      if (S.kind[k] !== 0) {
        let done = false;
        for (const N of noses) {
          const rx = x - N.x, ry = y - N.y, a = rx * N.ux + ry * N.uy, b = -rx * N.uy + ry * N.ux;    // b > 0: the nose's right
          if (a < -0.45 || a > N.len + 0.5 || Math.abs(b) > N.hw + 0.4) continue;
          const half = N.hw * (N.up ? 1 - Math.max(0, a) / N.len : Math.sqrt(Math.max(0, 1 - (Math.max(0, a) / N.len) ** 2)));
          const inside = a >= -0.45 && a <= N.len && Math.abs(b) <= half;
          if (inside) {
            const edge = half - Math.abs(b) < 0.16 || a > N.len - 0.16;
            const facesW = (b > 0 ? N.uy : -N.uy) < 0 ? 0 : 1;                                   // the flank's normal points west
            const lit = (facesW ? lightW : !lightW);
            set(k, edge ? STONE[0] : Math.abs(b) < 0.14 ? STONE[4] : lit ? STONE[3] : STONE[1]);
            S.noTree[k] = 1; done = true; break;
          }
          // foam round the upstream point, a wake trailing off the downstream one (dithered, water lightened)
          const r0 = S.rgb[k * 3], g0 = S.rgb[k * 3 + 1], b0 = S.rgb[k * 3 + 2];
          const foam = N.up ? (a > N.len * 0.55 && a < N.len + 0.35 && Math.abs(b) < half + 0.32) : (a > N.len - 0.1 && Math.abs(b) < 0.28);
          if (foam && bay(ax, ay) < (N.up ? 0.55 : 0.4)) { set(k, mix([r0, g0, b0], [236, 240, 236], 0.45)); done = true; break; }
        }
        if (done) continue;
      }
      if (S.kind[k] !== 0) continue;
      const lt = S.light[k] - L2, li = S.shade[k] || lt < -0.08 ? -1 : lt > 0.06 ? 1 : 0;
      if (inPoly(YARD, x, y)) {
        const e = Math.min(lineDist([...YARD, YARD[0]], x, y), 9) + (vn(x * 0.8, y * 0.8, 931) - 0.5) * 0.9;
        if (e > 0.35 || bay(ax, ay) < e / 0.35) { set(k, vn(x * 1.1, y * 1.1, 933) > 0.62 ? YARDG[1 + li] : YARDG[2 + li]); S.noTree[k] = 1; }
        continue;
      }
      if (!(inPoly(NWP, x, y) || inPoly(SEP, x, y))) continue;
      S.noTree[k] = 1;
      const e = edgeOf(W, x, y);
      if (e < 1.35) {      // the quay: dressed stone slabs, a dark lip over the water, a lit coping behind it
        const c = e < 0.28 ? STONE[1] : e > 1.12 ? STONE[2 + (li > 0 ? 1 : 0)] : ((Math.floor(x * 1.1) + Math.floor(y * 1.1)) & 1) ? STONE[3 + (li > 0 ? 1 : 0)] : STONE[3];
        set(k, c); continue;
      }
      const wd = wallDist(x, y);
      if (wd < 1.1) { set(k, COB[li < 0 ? 0 : 1]); continue; }                   // the wall's footing in its own shade
      const n = vn(x * 2.3, y * 2.3, 941), m = vn(x * 0.45, y * 0.45, 943);
      set(k, n > 0.64 ? COB[1 + li + 1] : n < 0.3 ? COB[1 + li] : COB[2 + li + (m > 0.7 ? 1 : 0) - (m > 0.7 && li > 0 ? 1 : 0)]);
    }
  }
}

// ---------------------------------------------------------------- the north curtain (crown-masonry's recipe, copied)
// crown-masonry.js's curtain() puts the crenellated parapet on the edge nearer the camera; the north quarter's runs face
// their INSIDE toward us, so their parapet must stand on the far (outer) edge, the low lip on the near (inner) one. This
// is that painter as copied on 2026-12-14 (stairs and o.front included), with one option `outerFar`, in our pale stone.
// (The south runs, whose outside faces us, use crown-masonry's own curtain, recoloured: see pale().)
const MSN_WET = R("#161c1e", "#222a2c", "#323c3c", "#465050");
const MSN_MOSS = R("#26301c", "#34401f", "#465426", "#5a6830");
const MSN_TURF = R("#2e3a1c", "#3e4c24", "#52602c", "#687436");
const MSN_SCREE = R("#3a3432", "#544c46", "#6e665c", "#8a8072");
const MSN_FOAM = hx("#e6eeec");
const fr = (v) => v - Math.floor(v);
const RUNS_IM = new Map();
function faceToneIM(t, a, z, k4, zt, o = {}) {
  // courses 2 px (at 4 px a unit) high, blocks ~0.8 units long, staggered by half a block a course; each block one of
  // three close values; joints one pixel a step darker
  const cH = Math.max(2, Math.round(2 * k4)), row = Math.floor(z / cH), zi = Math.floor(z), px = 4 * k4;
  const L = 0.8 + 0.25 * h2(row, 3, 915), u = a / L + (row & 1) * 0.5 + h2(row, 1, 916) * 0.3, bi = Math.floor(u);
  if (k4 >= 2 && zi % cH === 0 && zi > 0) return t - 0.09;                        // a bed joint
  if (k4 >= 2 && fr(u) * L * px < 1) return t - 0.07;                               // a head joint
  const q = h2(bi, row, o.seed ?? 917);
  let v = t + (q < 0.18 ? 0.06 : q > 0.9 ? -0.06 : 0);
  if (k4 < 2 && (row & 1) && fr(u) < 0.5) v -= 0.03;                               // at 4 px: a faint stagger only
  const col = Math.floor(a * 3);
  if (zt - z < zt * 0.55 && h2(col, 5, 921) < 0.1) v -= 0.08 * (1 - (zt - z) / (zt * 0.55));   // a rain streak from the top
  return v;
}
function curtainOut(W, pts, o) {
  const px = o.px, k4 = px / 4, sun = o.sun, lw = sunLeft(sun), key = `${o.key}:${px}:${lw ? 1 : 0}:${sun.id || ""}`;
  let got = RUNS_IM.get(key); if (got) return got;
  const hp = Math.max(3, Math.round(o.h * k4)), T = o.thick ?? 1.2, H = (x, y) => W.heightAt(x, y), L = sun.L;
  const cum = [0]; for (let n = 1; n < pts.length; n++) cum.push(cum[n - 1] + Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]));
  const tot = cum[cum.length - 1];
  const at = (a) => { let n = 1; while (n < pts.length - 1 && cum[n] < a) n++; const t = clamp((a - cum[n - 1]) / (cum[n] - cum[n - 1] || 1)); return [pts[n - 1][0] + (pts[n][0] - pts[n - 1][0]) * t, pts[n - 1][1] + (pts[n][1] - pts[n - 1][1]) * t]; };
  const gaps = o.gaps || [], towers = o.towers || [];
  // the wall-walk climbs in FLIGHTS OF STEPS (owner: "add some stairs on the top of the wall for these sections going up
  // cliffs"): the walk's level is the ground under the wall's centre line, held level over each tread of TR units along
  // the run; where the ground climbs, each tread steps up from the last (a riser), where it is flat the treads meet level.
  const TR = o.tread ?? 1.0;
  const gAt = (a) => { const [x, y] = at(clamp(a, 0, tot)); return H(x, y); };
  const gs = (a) => gAt((Math.floor(a / TR) + 0.5) * TR);
  const inGap = (a) => gaps.some(([g0, g1]) => a > g0 && a < g1);
  const inTower = (a, e) => towers.some((t) => Math.hypot(a - t.a, e) < t.r * 0.92);
  const bE = o.butEvery ?? 0, bHalf = 0.32, bOut = 0.5;
  const butAt = (a) => {
    if (!bE) return false;
    const m = Math.round(a / bE) * bE;
    if (m <= 2 || m >= tot - 2 || Math.abs(a - m) > bHalf) return false;
    return !towers.some((t) => Math.abs(t.a - m) < t.r + 1.5) && !gaps.some(([g0, g1]) => m > g0 - 1.5 && m < g1 + 1.5);
  };
  const sE = o.slitEvery ?? 4.3, slitW = Math.max(0.5, Math.round(k4 * 0.6)) / px;
  const slitAt = (a) => { const m = Math.round((a - 1.9) / sE) * sE + 1.9; return Math.abs(a - m) < slitW / 2 + 1e-6 && !butAt(a) && !towers.some((t) => Math.abs(t.a - a) < t.r + 0.6); };
  const mP = 1.0;                                  // a merlon and a gap every unit along the parapet
  const mH = Math.max(1, Math.round(2 * k4)), sZ0 = Math.round(hp * 0.42), sZ1 = sZ0 + Math.max(2, Math.round(3 * k4));
  // what laps the foot: the world's ground under it
  const lap = (x, y, X, zi) => {
    const wa = W.waterAt(x, y);
    if (wa === "sea" || !W.landAt(x, y)) return zi === 0 && h2(X, 3, 931) < 0.45 ? MSN_FOAM : rp(MSN_WET, 1 + (h2(X, zi, 933) < 0.5 ? 1 : 0));
    if (wa) return rp(MSN_WET, 2);
    const hh = H(x, y);
    if (hh > 14 && h2(X, zi, 935) < 0.6) return rp(MSN_SCREE, 1 + (h2(X, 7, 936) < 0.5 ? 1 : 0));
    return h2(X, zi, 937) < 0.55 ? rp(MSN_TURF, 1 + (h2(X, 9, 938) < 0.4 ? 1 : 0)) : null;
  };
  const MAPX = new Map(), ds = 0.35 / px, PIECE = 3;
  for (let n = 1; n < pts.length; n++) {
    let A = pts[n - 1], B = pts[n], a0 = cum[n - 1], a1 = cum[n], rev = false;
    if (B[1] < A[1]) { [A, B] = [B, A]; rev = true; }
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / len, uy = (B[1] - A[1]) / len;
    let nx = -uy, ny = ux; if (ny < 0 || (Math.abs(ny) < 1e-6 && nx < 0)) { nx = -nx; ny = -ny; }
    // which edge is the OUTER one: away from o.centre (the town) when given, else the far edge when o.outerFar
    const oF = o.centre ? nx * ((A[0] + B[0]) / 2 - o.centre[0]) + ny * ((A[1] + B[1]) / 2 - o.centre[1]) < 0 : !!o.outerFar;
    const lit = clamp(0.35 + 0.65 * (nx * L[0] + ny * L[1] + 0.15 * L[2])), litB = clamp(0.35 + 0.65 * (-nx * L[0] - ny * L[1] + 0.15 * L[2]));
    const tF = 0.2 + 0.5 * lit, tB = 0.16 + 0.42 * litB;           // the near face, the far face
    // e from the far side to the near side, then the plinth and buttress rows beyond the near face
    const NE = Math.max(2, Math.ceil(T * px / 0.7) + 1), rows = [];
    for (let ei = 0; ei < NE; ei++) rows.push({ e: -T / 2 + (T * ei) / (NE - 1), kind: ei === 0 ? "far" : ei === NE - 1 ? "near" : "mid" });
    const PN = Math.max(1, Math.ceil(0.32 * px / 0.7)); for (let k = 1; k <= PN; k++) rows.push({ e: T / 2 + 0.32 * k / PN, kind: "plinth" });
    const BN = Math.max(1, Math.ceil(bOut * px / 0.7)); if (bE) for (let k = 1; k <= BN; k++) rows.push({ e: T / 2 + bOut * k / BN, kind: "but" });
    for (const R0 of rows) {
      const e = R0.e;
      for (let s = 0; s <= len + 1e-6; s += ds) {
        const a = rev ? a1 - s : a0 + s;
        if (inGap(a) || inTower(a, e)) continue;
        const x = A[0] + ux * s + nx * e, y = A[1] + uy * s + ny * e;
        const X = Math.floor(x * px), Y = Math.floor((y - H(x, y) * LIFT) * px), piece = Math.floor(a / PIECE);
        const set = (yy, c, lk) => MAPX.set(yy * 1e6 + X, [c, lk, piece]);
        if (R0.kind === "plinth") {                                   // the battered base course, sloping in to the wall
          const ph = Math.max(1, Math.round((2.5 - 1.8 * (e - T / 2) / 0.32) * k4));
          for (let z = 0; z < ph; z++) { const g = z < Math.max(1, k4) ? lap(x, y, X, z) : null; const t = tF - 0.1 + (Math.floor(a / 1.35 + 0.25) % 2 ? 0.04 : 0); set(Y - z, g || rp(STONE, z === ph - 1 ? t + 0.18 : t), 0.4); }
          continue;
        }
        if (R0.kind === "but") {
          if (!butAt(a)) continue;
          const f = (e - T / 2) / bOut, bt = Math.round((hp - 3 * k4) * (1 - 0.55 * f)), m = Math.round(a / bE) * bE;
          const sideLit = (a - m) * (lw ? -1 : 1) * (rev ? -1 : 1) > bHalf * 0.55;
          for (let z = 0; z <= bt; z++) {
            const g = z < Math.max(1, k4) ? lap(x, y, X, z) : null;
            let t = z === bt ? 0.82 : tF + 0.04 - (z % Math.max(2, Math.round(2 * k4)) === 0 && k4 >= 2 ? 0.08 : 0) + (sideLit ? 0.14 : Math.abs(a - m) > bHalf * 0.6 ? -0.12 : 0);
            set(Y - z, g || rp(STONE, t), t);
          }
          continue;
        }
        const near = R0.kind === "near";
        const lvl = gs(a), hpe = Math.max(2, Math.round(hp + (H(x, y) - lvl) * LIFT * px));   // this column's height to the stepped walk
        const rise = Math.round((lvl - gs(a - TR)) * LIFT * px), stepEdge = fr(a / TR) * TR * px < Math.max(1, k4 * 0.7);
        for (let z = 0; z < hpe; z++) {
          let t = faceToneIM(near ? tF : tB, a, z, k4, hpe, o), c;
          if (near && !oF && slitAt(a) && z >= sZ0 && z < sZ1) { c = rp(STONE, 0.02); set(Y - z, c, 0.05); continue; }
          if (near && Math.abs(a - (Math.round((a - 1.9) / sE) * sE + 1.9)) < slitW * 1.6 && z === sZ0 - 1 && !butAt(a)) t += 0.18;   // the slit's lit sill
          if (z < Math.max(1, Math.round(1.5 * k4))) { const g = lap(x, y, X, z); if (g) { set(Y - z, g, 0.3); continue; } t -= 0.12; }
          if (z < 3 * k4 && h2(Math.floor(a * px), z, 941) < 0.22) { set(Y - z, rp(MSN_MOSS, 1 + (h2(Math.floor(a * px), 2, 942) < 0.5 ? 1 : 0)), 0.25); continue; }
          if (near && o.panel) {                                     // a slight change of plane every panel along long runs
            const pu = a / o.panel, pi = Math.floor(pu), pp = fr(pu) * o.panel * px;
            if (!towers.some((tt) => Math.abs(tt.a - pi * o.panel) < tt.r + 1) && pi > 0) {
              if (pp < Math.max(1, k4 * 0.6)) t += 0.13; else if (pp < Math.max(2, k4 * 1.2)) t -= 0.1;
            }
            t += (pi & 1) ? 0.025 : -0.02;
          }
          c = rp(STONE, t);
          set(Y - z, c, t);
        }
        // the wall-walk (lit, flagged every unit), the parapet on the near edge, a low lip on the far edge
        // the tread: lit; its nosing a step darker where it rises from the last one (the riser's shadow line)
        const pv = stepEdge && Math.abs(rise) >= 1 ? 0.5 : fr(a) < 1 / px ? 0.62 : 0.8;
        set(Y - hpe, rp(STONE, oF ? (R0.kind === "far" || R0.kind === "mid" && R0.e < -T / 2 + T * 0.3 ? 0.22 : pv < 0.7 ? 0.3 : 0.42) : R0.kind === "far" ? 0.66 : pv), 0.8);   // outerFar: flags in the parapet's shade
        // (Ironmouth: the parapet on the OUTER edge: the far one for a run whose outside faces away from the camera)
        const outer = oF ? R0.kind === "far" : near, inner = oF ? near : R0.kind === "far";
        if (outer) {
          const mer = fr(a / mP + 0.25) < 0.5;
          const top = mer ? mH + 1 : 1;
          for (let z = 1; z <= top; z++) set(Y - hpe - z, rp(STONE, z === top ? 0.9 : (oF ? 0.66 : tF + 0.08)), 0.8);
        } else if (inner && k4 >= 2) set(Y - hpe - 1, rp(STONE, 0.7), 0.7);
      }
    }
  }
  // what stands IN FRONT of the curtain (its drums, its gatehouse: o.front, sprites at this px placed as the stage places
  // them): the curtain's pixels under their opaque pixels are dropped, so a tower stands whole on the wall line and the
  // walk runs into it, whatever order the stage sorts the pieces in
  for (const f of o.front || []) {
    if (!f || !f.s) continue;
    const fs = f.s, X0 = Math.floor(f.x * px) - fs.ox, Y0 = Math.floor((f.y - H(f.x, f.y) * LIFT) * px) - fs.oy;
    for (let j = 0; j < fs.h; j++) for (let i = 0; i < fs.w; i++) if (fs.c[j * fs.w + i]) MAPX.delete((Y0 + j) * 1e6 + X0 + i);
  }
  // the ink: a tinted rim on the whole run (the stage's rule), so the pieces meet with no line
  const side = L[0] <= 0 ? 1 : -1, pieces = new Map();
  for (const [key2, [c, lk, piece]] of MAPX) {
    const Y = Math.floor(key2 / 1e6), X = key2 - Y * 1e6;
    const e = (dx, dy) => !MAPX.has((Y + dy) * 1e6 + X + dx);
    let cc = c;
    if (e(0, 1) || e(side, 0)) cc = tint(c, 0.6, INK); else if (e(0, -1) || e(-side, 0)) cc = tint(c, 0.26, INK);
    let P2 = pieces.get(piece); if (!P2) pieces.set(piece, (P2 = []));
    P2.push([X, Y, cc, lk]);
  }
  const items = [];
  for (const [piece, list] of pieces) {
    const a = clamp((piece + 0.5) * PIECE, 0, tot), [fx, fy] = at(a);
    const X0 = Math.floor(fx * px), Y0 = Math.floor((fy - H(fx, fy) * LIFT) * px);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const [X, Y] of list) { mx = Math.min(mx, X); my = Math.min(my, Y); Mx = Math.max(Mx, X); My = Math.max(My, Y); }
    const s = sprite(Mx - mx + 1, My - my + 1, X0 - mx, Y0 - my);
    for (const [X, Y, c, lk] of list) { s.c[(Y - my) * s.w + (X - mx)] = c; s.lk[(Y - my) * s.w + (X - mx)] = lk; }
    s.noInk = true;
    items.push({ x: fx, y: fy, s, foot: T, native: true, id: (o.id || "curtain") + ":" + piece });
  }
  RUNS_IM.set(key, items); if (RUNS_IM.size > 200) RUNS_IM.delete(RUNS_IM.keys().next().value);
  return items;
}

// ---------------------------------------------------------------- the curtain's stone, its towers
// crown-masonry's stone is the great walls' grey; Ironmouth is built of the pale crown stone. Each stone pixel (warm grey:
// red >= blue, not green) is read at its place on the masonry ramp by its lightness and scaled to ours at the same place,
// so courses, joints, the lit walk and the ink rim keep their steps; turf, moss, wet stone and foam stay as they are.
const lumOf = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const ML = MSTONE.map(lumOf);
const rampAt = (ramp, t) => { const f = clamp(t) * (ramp.length - 1), i = Math.min(ramp.length - 2, Math.floor(f)), u = f - i; return [0, 1, 2].map((k) => ramp[i][k] + (ramp[i + 1][k] - ramp[i][k]) * u); };
const PALE = new WeakMap(), PMEMO = new Map();
function paleOf(c) {
  const k = c[0] * 65536 + c[1] * 256 + c[2]; let o = PMEMO.get(k); if (o) return o;
  const l = lumOf(c); let t;
  if (l <= ML[0]) t = 0; else if (l >= ML[ML.length - 1]) t = 1;
  else { let i = 0; while (ML[i + 1] < l) i++; t = (i + (l - ML[i]) / (ML[i + 1] - ML[i])) / (ML.length - 1); }
  const a = rampAt(MSTONE, t), b = rampAt(STONE, t);
  o = c.map((v, q) => clamp(Math.round(v * b[q] / a[q]), 0, 255)); PMEMO.set(k, o); return o;
}
function pale(s) {
  let g = PALE.get(s); if (g) return g;
  g = { ...s, c: s.c.map((c) => (!c || c[0] < c[2] || c[1] > c[0] + 6 || c[1] < c[2] - 4 ? c : paleOf(c))) };
  PALE.set(s, g); return g;
}
// our towers standing on a run (and the chain tower at the south run's end), as distances along it, so the walk runs
// into each tower's side and stops there
function runTowers(L) {
  const acc = accOf(L), out = [];
  for (const [x, y, r, lim] of [...TOWERS.map(([x, y, r]) => [x, y, r, 0.6]), [CHAIN_S[0], CHAIN_S[1], 5, 1.4]]) {
    let best = null;
    for (let n = 1; n < L.length; n++) {
      const ax = L[n - 1][0], ay = L[n - 1][1], dx = L[n][0] - ax, dy = L[n][1] - ay, l2 = dx * dx + dy * dy || 1;
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / l2), d = Math.hypot(ax + dx * t - x, ay + dy * t - y);
      if (d < lim && (!best || d < best.d)) best = { d, a: acc[n - 1] + t * Math.sqrt(l2) };
    }
    if (best) out.push({ a: best.a, r: r / 4 + 0.15 });
  }
  return out;
}

// ---------------------------------------------------------------- the sprites
function sprites(Q, W) {
  if (Q.px < 1) return;
  if (Q.x1 < BB[0] - 10 || Q.x0 > BB[2] + 10 || Q.y1 < BB[1] - 10 || Q.y0 > BB[3] + 10) return;
  const P = plan(W), sun = Q.sun, lw = sunLeft(sun), items = [], sid = sun.id || "noon";
  const H = (o) => cached(`im:h:${o.w}:${o.d}:${o.wh}:${o.roof[2].join()}:${o.wall[2].join()}:${o.gable ? 1 : 0}:${o.chim ? 1 : 0}:${o.tower || ""}:${o.big ? 1 : 0}:${sid}`, () => houseSprite(o, sun));
  // the walls (no kit towers: ours stand where we put them), the south gate where the march crosses
  // the curtain: the kingdom's finished masonry (crown-masonry.js: thickness, a lit wall-walk, a crenellated parapet and
  // a low lip, coursed stone, a battered foot in the ground), each run ending in its towers, recoloured to our pale stone
  for (const [L, nm] of [[WALL_S1, "S1"]])
    for (const it of curtain(W, L, { px: Q.px, sun, key: "im:curtain" + nm, id: "ironmouth:wall" + nm, h: 10, thick: 1.1, towers: runTowers(L), butEvery: 0, slitEvery: 3.6, seed: 951 }))
      items.push({ ...it, s: pale(it.s), foot: 0.85 });     // its footprint: half its 1.1 thickness + the plinth
  for (const [L, nm] of [[WALL_A, "A"], [WALL_B, "B"], [WALL_S2, "S2"]])     // S2 turns up the east side: outer edge by the town
    for (const it of curtainOut(W, L, { px: Q.px, sun, key: "im:curtain" + nm, id: "ironmouth:wall" + nm, h: 10, thick: 1.1, towers: runTowers(L), butEvery: 0, slitEvery: 3.6, seed: 951, centre: [880, 640] }))
      items.push({ ...it, foot: 0.85 });
  items.push({ x: GATE_S[0], y: GATE_S[1], s: gateSprite(GH_S, lw), foot: 1, onRoad: true, id: "ironmouth:southgate" });
  const T = (x, y, r, h, top, banner) => items.push({ x, y, s: tower("crown", { r, h, top, banner, sun }), foot: (r + 0.5) / 4, id: "ironmouth:tower" });
  for (const [x, y, r, h, b] of TOWERS) T(x, y, r, h, "cone", !!b);       // the west gate's two drums stand either side of the march
  // the chain-keep, its banner; the south chain tower
  for (const sp of P.specials) {
    if (sp.t === "keep") {
      items.push({ x: sp.x, y: sp.y, s: keep("crown", { w: 16, d: 8, h: 30, sun }), foot: 1.8, id: "ironmouth:keep" });
      items.push({ x: sp.x, y: sp.y + 0.02, s: flagSprite(30 + 8 + 1, 7, BANNER, lw), foot: 0.2, shadow: 0, id: "ironmouth:keepflag" });
    } else if (sp.t === "ctower") items.push({ x: sp.x, y: sp.y, s: tower("crown", { r: 5, h: 20, top: "cone", banner: true, sun }), foot: 1.3, id: "ironmouth:chaintower" });
    else if (sp.t === "stack") {
      items.push({ x: sp.x, y: sp.y, s: stackSprite(sp.h, lw), foot: 0.5, id: "ironmouth:stack" });
      items.push({ x: sp.x, y: sp.y + 0.01, s: smokeSprite(sp.h + 3, sp.big), foot: 0.2, shadow: 0, ink: 0, id: "ironmouth:smoke" });
    } else if (sp.t === "crane") items.push({ x: sp.x, y: sp.y, s: craneSprite(sp.face, lw), foot: 0.6, id: "ironmouth:crane" });
    else if (sp.t === "barge") items.push({ x: sp.x, y: sp.y, s: bargeSprite(sp.kind, lw), foot: 0.4, shadow: 0.3, id: "ironmouth:barge" });
    else if (sp.look) {
      items.push({ x: sp.x, y: sp.y, s: H(sp.look), foot: 0.9, id: "ironmouth:" + sp.t });
      if (sp.t === "forge") items.push({ x: sp.x + sp.wPx / 8 - 0.6, y: sp.y - sp.dPx / 4 + 0.05, s: smokeSprite(sp.dPx + sp.look.wh + 5, false), foot: 0.2, shadow: 0, ink: 0, id: "ironmouth:smoke" });
    }
  }
  for (const it of P.quays) items.push({ x: it.x, y: it.y, s: H(it.look), foot: 0.9, id: "ironmouth:ware" });
  for (const it of P.houses) items.push({ x: it.x, y: it.y, s: H(it.look), foot: 0.9, id: "ironmouth:house" });
  // the bridge-castle's gatehouse, standing on the deck (the road runs through its arch)
  if (P.bridge) {
    items.push({ x: P.bridge.x, y: P.bridge.y, s: gateSprite({ ...GH_B, slope: P.span ? Math.round(P.span.ux / P.span.uy * 100) / 100 : 0 }, lw), foot: 1, onRoad: true, id: "ironmouth:bridgegate" });
    items.push({ x: P.bridge.x, y: P.bridge.y + 0.02, s: flagSprite(GH_B.bh + 2, 6, BANNER, lw), foot: 0.2, shadow: 0, onRoad: true, id: "ironmouth:bridgeflag" });
  }
  // the muster yard outside the west gate: tents round a fire, stakes, the Marshal's pennants
  items.push(...camp("crown", { W, px: Q.px, sun, x: 836.0, y: 626.0, r: 5.2, n: 7, seed: 41, id: "ironmouth:muster" }));
  for (const [x, y, c] of [[830.0, 623.0, BANNER], [842.6, 622.0, hx("#8a2222")], [832.6, 630.0, hx("#8a2222")], [843.6, 629.6, BANNER]])
    items.push({ x, y, s: flagSprite(0, 11, c, lw), foot: 0.2, shadow: 0.5, id: "ironmouth:pennant" });
  emit(Q, items);
}

export default { id: "crown-ironmouth", region: "crown", build, layers: [{ name: "ironmouth", before: "roads", fn: ground }], sprites };
