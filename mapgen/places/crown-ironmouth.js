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
import { curtain } from "./crown-masonry.js";

const OWN = "place:ironmouth";
const STOP = [878, 641];
// the Aldwater's centre line here (world.js's river, sampled), north-east to south-west; half-width ~2.1
const RIVER = [[918, 617.25], [910, 622.25], [902, 627.25], [894, 632], [886, 636.75], [878, 641], [870, 644.75], [862, 647.5], [854, 651.75], [846, 655], [838, 658.5]];
// the walls (straight runs, world units). North quarter: A from the bank to the west gate's south drum; B from the west
// gate's north drum round to the chain-keep. South quarter: S from the bank downstream round to the south chain tower.
// Two wedges offset along the river (never an oval): the north quarter wide at its west gate, narrowing to the keep;
// the south quarter narrow at its downstream tip, widening east to the foundry quarter.
const WALL_A = [[849.55, 642.0], [849.4, 643.6], [850.8, 649.4]];
const WALL_B = [[850.0, 630.6], [853.5, 624.6], [898.4, 619.9]];
// the south wall stops either side of the march (so no piece of it stands on the road); our gate fills the gap
// (the runs end at the gatehouse's flanking towers' outer faces, so the wall walks butt into them: see GH_S)
const WALL_S1 = [[864.6, 650.4], [866.2, 655.6], [877.35, 653.2]];
const WALL_S2 = [[885.15, 651.45], [910.0, 646.0], [909.4, 637.2], [906.2, 632.4]];
const WALL_S = [...WALL_S1, ...WALL_S2];
const BEND_E = [895.4, 649.2];        // the east run's bend (its first drum) where it turns to meet the south gate's line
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
const TOWERS = [[850.0, 630.6, 4, 16, 1], [849.55, 642.0, 4, 16, 1], [850.8, 649.4, 4, 15, 0], [853.5, 624.6, 4, 14, 0],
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
const ROOF = R("#1c2234", "#28324a", "#384868", "#4e6690", "#6a84ac", "#8aa2c4");   // the gate towers' cones (the town's blue)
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
// a lamp post at the bridge's town end: an iron post, a lantern lit warm
function lampSprite(lw) {
  return cached(`im:lamp:${lw ? 1 : 0}`, () => {
    const s = sprite(4, 11, 1, 10);
    for (let j = 3; j <= 10; j++) sset(s, 1, j, lw ? IRONL : IRON, 0.3);
    sset(s, 0, 3, IRON, 0.2); sset(s, 2, 3, IRON, 0.2);
    for (const [i, j, c] of [[0, 1, hx("#c88a30")], [1, 1, hx("#ffe08a")], [2, 1, hx("#e8a840")], [0, 2, hx("#a86a28")], [1, 2, hx("#ffd070")], [2, 2, hx("#c88a30")]]) sset(s, i, j, c, 0.95);
    sset(s, 1, 0, IRON, 0.3);
    return s;
  });
}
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
    // a SHORT CONE on a gate tower (painted r6 note 2: "only do the cones above the gate"): merlons round the coping,
    // then a slate-blue cone like the town's roofs, set inside them, about as tall as the tower is wide, lit on the sun's side
    const coneTop = (i0, i1, top) => {
      for (let i = i0; i <= i1; i += 2) put(s, X + i, top - 1, STONE, i === i0 && lw ? 0.95 : 0.82);
      const cx = (i0 + i1) / 2, ch = Math.max(5, i1 - i0 + 2), hw0 = (i1 - i0) / 2 + 1;   // eaves a px out each side
      for (let k = 0; k < ch; k++) {
        const hw = hw0 * (1 - k / ch), j = top - 1 - k;
        for (let i = Math.ceil(cx - hw); i <= Math.floor(cx + hw); i++) {
          const u = (i - cx) / (hw0 || 1), litSide = lw ? u < -0.15 : u > 0.15, shadeSide = lw ? u > 0.35 : u < -0.35;
          const t = k === 0 ? (litSide ? 0.45 : 0.25) : k === ch - 1 ? 0.95 : litSide ? 0.8 : shadeSide ? 0.3 : 0.56;
          sset(s, X + i, j, rp(ROOF, t), 0.6);
        }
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
      coneTop(i0, i1, top);                                              // a short blue cone (painted r6 note 2: cones only at gates)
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

// The WEST GATE (painted r6 note 3: "put it on the other road heading west"; r7: make the GATEWAY visible from above).
// The road runs due west there, so no arch can show: the gateway is read from above instead. Two gate drums (masonry's,
// short cones, banners) stand north and south of the road, the south one lower so its top stays clear of the road on
// screen; between them only a THIN SPAN over the road at the wall-walk's level (BH 10 px, as the curtain): a flagged
// bridge-walk GW px deep (west to east), crenellated down its outer (west) edge, a low lip on its inner one, so the walk
// runs drum -> span -> drum. Under it the raised portcullis's teeth on its west side, its shadow on the road to the east,
// and outside, the two open timber leaves swung back flat beside the drums' feet. Drawn at 4 px a unit, its anchor the
// span's south end; L = the span's north-south length in rows, RN / RS the road's north / south edge in rows from the anchor.
function gateSpan(L, RN, RS, lw) {
  return cached(`im:gs:${L}:${RN}:${RS}:${lw ? 1 : 0}`, () => {
    const GW = 5, BH = 10, WX = 9, EX = 5;                         // the span; room west for the leaves, east for the shadow
    const Wd = WX + GW + EX, H = BH + L + 4, F = H - 1;
    const s = sprite(Wd, H, WX + (GW >> 1), F), X0 = WX;
    const TIMB = R("#2a1c14", "#3e2a1e", "#5a4030", "#7a5a44", "#9c7c60");
    // the span's shadow on the road, east of it (a checker of the vault's shade over the setts)
    for (let r = RS; r <= RN; r++) for (let i = 0; i < 3; i++) if (((i + r) & 1) === 0 || i === 0) sset(s, X0 + GW + i, F - r, rp(ROADP, 0.12), 0.1);
    // the leaves: dark planks with two iron straps, lying open along the road's edges just outside the drums' feet
    for (const [r0, r1] of [[RN, RN + 2], [RS - 2, RS]]) for (let r = r0; r <= r1; r++) for (let i = 0; i < 7; i++) {
      const c = (i === 1 || i === 5) ? IRON : rp(TIMB, r === r0 ? 0.75 : r === r1 ? 0.2 : (i & 1) ? 0.45 : 0.6);
      sset(s, i + 1, F - r, c, 0.3);
    }
    // the span: its south face (most of it behind the south drum), then the deck receding north at the walk's height
    for (let i = 0; i < GW; i++) {
      for (let j = F - BH + 1; j <= F; j++) put(s, X0 + i, j, STONE, j === F - BH + 1 ? 0.88 : i === (lw ? 0 : GW - 1) ? 0.8 : 0.5);
      for (let d = 1; d <= L; d++) put(s, X0 + i, F - BH + 1 - d, STONE, i === 0 || i === GW - 1 ? (i === (lw ? 0 : GW - 1) ? 0.82 : 0.5) : d % 4 === 0 ? 0.3 : 0.42);
    }
    // the outer (west) parapet's merlons, every other pair down the span; the inner lip a step lower
    for (let d = 1; d <= L; d++) { if ((d % 3) !== 2) put(s, X0, F - BH - d, STONE, 0.95); }
    for (let d = 1; d <= L; d += 2) put(s, X0 + GW - 1, F - BH + 1 - d, STONE, 0.7);
    // the raised portcullis: dark iron teeth hanging just under the span's west edge, over the road
    for (let r = RS + 1; r <= RN - 1; r++) { const j = F - r - BH + 2; sset(s, X0 - 1, j, (r & 1) ? IRON : VAULT, 0.1); if (r & 1) sset(s, X0 - 1, j + 1, IRON, 0.1); }
    return s;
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
      const dy = seg.by - seg.ay;
      if (Math.abs(dy) > 0.01) GH_S.slope = Math.round((seg.bx - seg.ax) / dy * 100) / 100;
      // the runs meet the gatehouse ON ITS OWN LINE (painted r7 note 2: "make it so that southern gate lines up better
      // with the wall"): the turned gatehouse's face runs (1, -slope) from the road's centre, so each flank tower's outer
      // side stands at x = gx +- half, y = gy -+ slope * half; the wall's centre line ends there, set back 0.5 (the middle
      // of the tower's depth, its 4-row deck), so its walk lands in the tower's side and its faces meet the tower's.
      // The east run, which arrived 1.2 units forward of the east tower, now bends at its first drum (east of the gate).
      const e1 = WALL_S1[WALL_S1.length - 1], e2 = WALL_S2[0], sl = GH_S.slope, DEP = 0.5;
      e1[0] = gx - half; e1[1] = gy + sl * half - DEP;
      e2[0] = gx + half; e2[1] = gy - sl * half - DEP;
      if (!(WALL_S2[1][0] === BEND_E[0] && WALL_S2[1][1] === BEND_E[1])) WALL_S2.splice(1, 0, BEND_E);
      P.southGate = { x: gx, y: gy, off: best, slope: GH_S.slope };
    }
  }
  // the WEST GATE where the routed road crosses the west wall's gap (between WALL_B's and WALL_A's first points)
  if (W.roadIx) {
    const x = (WALL_A[0][0] + WALL_B[0][0]) / 2; let best = 1e9, by = 0;
    for (let y = WALL_B[0][1] + 0.5; y <= WALL_A[0][1] - 0.5; y += 0.02) { const q = W.roadIx.near(x, y, 3); if (q && q.d < best) { best = q.d; by = y; } }
    if (best < 1) { P.westGate = { x, y: by, n: WALL_B[0][1], s: WALL_A[0][1] }; taken.push([x - 3, WALL_B[0][1] - 1.5, x + 1.8, WALL_A[0][1] + 0.5]); }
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

// ---------------------------------------------------------------- the curtain and its towers
// (2026-12-14, the owner on the great walls' new towers: "Have that artist do the walls and towers around the towns too")
// Every run is crown-masonry's curtain in our pale stone (o.stone) with its parapet on the OUTER edge (o.centre: away from
// the town's middle, so the north quarter, whose inside faces the camera, shows its walk and the far parapet), and its
// towers built INTO it (o.drums: one depth-tested body, each drum's axis on the wall's line, wider than the wall, its
// feet on its own ground, the walk landing level and running into it). The local copy of the painter is gone.
function runDrums(L) {
  const acc = accOf(L), out = [], used = new Set();
  const list = [...TOWERS.map(([x, y, r, h, b], i) => ({ i, x, y, r, h, b, lim: 0.6 })), { i: "chain", x: CHAIN_S[0], y: CHAIN_S[1], r: 5, h: 20, b: 1, lim: 1.4 }];
  for (const t of list) {
    let best = null;
    for (let n = 1; n < L.length; n++) {
      const ax = L[n - 1][0], ay = L[n - 1][1], dx = L[n][0] - ax, dy = L[n][1] - ay, l2 = dx * dx + dy * dy || 1;
      const u = clamp(((t.x - ax) * dx + (t.y - ay) * dy) / l2), d = Math.hypot(ax + dx * u - t.x, ay + dy * u - t.y);
      if (d < t.lim && (!best || d < best.d)) best = { d, a: acc[n - 1] + u * Math.sqrt(l2) };
    }
    if (!best) continue;
    used.add(t.i);
    // a drum r >= the wall's half-thickness + 0.9 units (1.45): the west gate's pair r 5.8 (the march passes between
    // them), the rest 6, the bigger ones (r 5 before) and the chain tower 7
    const r = t.r >= 5 ? 7 : t.i === 0 || t.i === 1 ? 5.8 : 6;
    out.push({ a: best.a, r, h: t.i === 1 ? 14 : Math.max(18, t.h + 3), top: t.i === 0 || t.i === 1 ? "cone" : "flat", banner: t.b ? BANNER : null, door: t.i === 3 || t.i === 9, seed: 30 + (typeof t.i === "number" ? t.i : 20) });
  }
  return { drums: out, used };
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
  const used = new Set();
  for (const [L, nm] of [[WALL_S1, "S1"], [WALL_A, "A"], [WALL_B, "B"], [WALL_S2, "S2"]]) {
    const R0 = runDrums(L); for (const i of R0.used) used.add(i);
    for (const it of curtain(W, L, { px: Q.px, sun, key: "im:curtain" + nm, id: "ironmouth:wall" + nm, h: 10, thick: 1.1, butEvery: 0, slitEvery: 3.6, seed: 951, stone: STONE, centre: [880, 640], drums: R0.drums }))
      items.push({ ...it, foot: 0.85 });     // its footprint: half its 1.1 thickness + the plinth
  }
  items.push({ x: GATE_S[0], y: GATE_S[1], s: gateSprite(GH_S, lw), foot: 1, onRoad: true, id: "ironmouth:southgate" });
  // any tower no run took (none today) keeps the kit's drum, so nothing goes missing
  TOWERS.forEach(([x, y, r, h, b], i) => { if (!used.has(i)) items.push({ x, y, s: tower("crown", { r, h, top: "cone", banner: !!b, sun }), foot: (r + 0.5) / 4, id: "ironmouth:tower" }); });
  // the chain-keep, its banner; the south chain tower
  for (const sp of P.specials) {
    if (sp.t === "keep") {
      items.push({ x: sp.x, y: sp.y, s: keep("crown", { w: 16, d: 8, h: 30, sun }), foot: 1.8, id: "ironmouth:keep" });
      items.push({ x: sp.x, y: sp.y + 0.02, s: flagSprite(30 + 8 + 1, 7, BANNER, lw), foot: 0.2, shadow: 0, id: "ironmouth:keepflag" });
    } else if (sp.t === "ctower") { if (!used.has("chain")) items.push({ x: sp.x, y: sp.y, s: tower("crown", { r: 5, h: 20, top: "cone", banner: true, sun }), foot: 1.3, id: "ironmouth:chaintower" }); }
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
  // the town bridge stands OPEN (painted r6 note 3: "it doesn't make much sense for this gate to be here in the middle of
  // the city"): its parapets and cutwaters (ground layer) only, and a lamp on each corner at its town (north) end
  if (P.bridge && P.span) {
    const px_ = -P.span.uy, py_ = P.span.ux, off = P.span.hw + 0.15;
    for (const sg of [-1, 1]) items.push({ x: P.bridge.x + px_ * off * sg, y: P.bridge.y + py_ * off * sg, s: lampSprite(lw), foot: 0.2, shadow: 0.4, onRoad: true, id: "ironmouth:bridgelamp" });
  }
  // the west gate: its block over the march between the two gate drums
  if (P.westGate) {
    const g = P.westGate, n = g.n + 1.45, sth = g.s - 1.45, L = Math.round((sth - n) * 4);   // between the drums' faces
    const RN = Math.round((sth - (g.y - 1.5)) * 4), RS = Math.round((sth - (g.y + 1.5)) * 4);
    items.push({ x: g.x, y: sth, s: gateSpan(L, RN, RS, lw), foot: 0.6, onRoad: true, id: "ironmouth:westgate" });
  }
  // the muster yard outside the west gate: tents round a fire, stakes, the Marshal's pennants
  items.push(...camp("crown", { W, px: Q.px, sun, x: 836.0, y: 626.0, r: 5.2, n: 7, seed: 41, id: "ironmouth:muster" }));
  for (const [x, y, c] of [[830.0, 623.0, BANNER], [842.6, 622.0, hx("#8a2222")], [832.6, 630.0, hx("#8a2222")], [843.6, 629.6, BANNER]])
    items.push({ x, y, s: flagSprite(0, 11, c, lw), foot: 0.2, shadow: 0.5, id: "ironmouth:pennant" });
  emit(Q, items);
}

export default { id: "crown-ironmouth", region: "crown", build, layers: [{ name: "ironmouth", before: "roads", fn: ground }], sprites };
