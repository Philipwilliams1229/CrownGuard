// ============ THE CASTLE FROM ABOVE: WHAT LIVES ON IT, AND THE GAME'S SIDE (concept, 2026-12-27) ============
// makeCastle({ plan, spots, nose, half }) turns a drawing made with castle-td-kit.js into a stand-in for src/render/castle.js (the same exports), so a lab can swap it into the real game.
//   plan(S, { gy, tier, ya, yb }) builds the castle in the scene S (board units; ya..yb is the stretch being painted, which runs PAST the board for the land beyond it) and returns
//     { flags: [[x, y, "pennant" | "standard"]], torches: [[x, y]], windows: [[x, y]], burn: [[x, y]], smoke: [x, y] | null, perches: [[x, y]], stamps: (c) => {} }   all where they are DRAWN (S.at)
//     tier 0 whole, 1 under 75% health, 2 under 50%, 3 under 25% (flags gone, fires at `burn`)
//   spots(gy) -> { bow: [[x, y] x4], ballista: [[x, y] x2], wizard: [[x, y] x2], mason: [[x, y, dir] x2], sentry: [x, y0, y1] | null }   feet, where they are DRAWN
// The torches, birds, sentry, masons, bowmen, ballistae and wizards are the game's own (copied from src/render/castle.js, their spots passed in).
import { W, H } from "/src/data/constants.js";
import { PTS } from "/src/engine/path.js";
import { workTier } from "/src/data/castle.js";
import * as mageFig from "/src/render/pix/fig-mage.js";
import * as bowmanFig from "/src/render/pix/fig-bowman.js";
import * as halberdierFig from "/src/render/pix/fig-halberdier.js";
import { WALLMEN, newWallmen, shotClip, staffTip } from "/src/render/pix/newunits/castlewall.js";   // the wall's people as PixelLab drew them (src/render/castle.js draws them the same way)
import * as masonFig from "/src/render/pix/fig-mason.js";
import { crew, drawCrewPix, loopFrame, shotFrame, fracFrame, markOf } from "/src/render/pix/crews.js";
import { ballistaPix, PITCHES } from "/src/render/pix/castle-ballista.js";
import { pixSprite, stampPix } from "/src/render/pix/halls.js";
import { DAY } from "/src/data/sun.js";
import { nightOn } from "/src/render/nightlight.js";
import { stampTorch, torchLate } from "/src/render/torchflame.js";
import { REALM } from "/src/data/maps.js";
import { inSea, onSand, inRiver } from "/src/data/terrain.js";
import { groundKind } from "/src/render/groundblend.js";
import { lighten, darken, soft, shadow, ball, glow, cylinder, hash } from "/src/render/paint.js";
import { scene, stamp, PAL, TOPS, rnd } from "/concept/castle-td-kit.js";

const S2 = (v) => Math.round(v * 2) / 2, TOP = -14, BOT = H + 14, X0 = 690, X1 = W + 10;
const tierOf = (hpPct) => (hpPct < 0.25 ? 3 : hpPct < 0.5 ? 2 : hpPct < 0.75 ? 1 : 0);

// ---- flags ---- cloth in art pixels, each column a beat behind the one before; they fly toward the field (left). Baked once: 8 frames a kind.
const FLAGK = { "#": "#0e1230", d: "#1d3180", b: "#2747a6", B: "#3562c6", l: "#4d82de", g: "#b87e22", G: "#f2c84e", p: "#553318", P: "#936334" };
const CROWN = ["G.G.G", "GGGGG", "gGgGg", "ggggg"];
const FLAGS = {};
const flagFrames = (kind) => FLAGS[kind] || (FLAGS[kind] = [...Array(8)].map((_, f) => {
  const big = kind === "standard", L = big ? 34 : 20, F = big ? 21 : 10, PO = big ? 58 : 32, w = L + 8, h = PO + 8, px = w - 4, g = Array.from({ length: h }, () => Array(w).fill(null));
  const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; };
  for (let y = 5; y < h; y++) { set(px, y, "P"); set(px + 1, y, "p"); }
  set(px, 3, "G"); set(px + 1, 3, "g"); set(px, 4, "G"); set(px + 1, 4, "g");
  for (let i = 0; i < L; i++) {
    const a = (f / 8) * Math.PI * 2 - i * (big ? 0.3 : 0.42), dy = Math.round(Math.sin(a) * (big ? 2.2 : 1.6) * Math.min(1, i / 6)), sl = Math.cos(a), hh = big ? F : Math.max(3, Math.round(F * (1 - (i / L) * 0.45))), y0 = 7 + dy + Math.round((F - hh) / 2), n = i - (L - (big ? 8 : 6));
    for (let j = 0; j < hh; j++) { if (n > 0 && Math.abs(j - (hh - 1) / 2) < n * (big ? 0.95 : 0.4)) continue;
      const hem = j === 0 || j === hh - 1; set(px - 1 - i, y0 + j, hem ? (sl > 0 ? "G" : "g") : sl > 0.45 ? "l" : sl > -0.35 ? "B" : sl > -0.8 ? "b" : "d"); }
    if (big) for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) { const cx = 21 - i; const ch = cx >= 0 && cx < 10 ? CROWN[r][cx >> 1] : "."; if (ch !== ".") set(px - 1 - i, y0 + 6 + r * 2 + q, ch); }
  }
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d");
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let k = g[y][x]; if (!k && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[y + b]?.[x + a])) k = "#"; if (k) { c.fillStyle = FLAGK[k]; c.fillRect(x, y, 1, 1); } }
  return { cv, w: w / 2, h: h / 2, ax: (px + 1) / 2 };
}));
export const drawFlag = (ctx, x, y, kind, time, k = 0) => { const f = flagFrames(kind)[Math.floor(time * 9 + k * 3) % 8]; ctx.drawImage(f.cv, S2(x - f.ax), S2(y - f.h), f.w, f.h); };

// ---- fire ----
const flame = (ctx, x, y, h, w, time, k) => {
  const f = Math.floor(time * 10 + k * 5) % 3;
  const hh = h * [1, 1.18, 0.88][f];
  for (let r = 0; r < hh; r += 1) {
    const u = r / hh, ww = Math.max(1, S2(w * Math.pow(1 - u, 0.8)));
    const sx = S2(x + Math.sin(f * 2.1 + r * 0.9 + k) * u * 1.2 - ww / 2);
    ctx.fillStyle = u > 0.72 ? "#f0903a" : "#d8582a";
    ctx.fillRect(sx, S2(y - r - 1), ww, 1);
    if (ww > 1.5 && u < 0.7) { ctx.fillStyle = u < 0.35 ? "#ffe08a" : "#f8b048"; ctx.fillRect(sx + 0.5, S2(y - r - 1), ww - 1, 1); }
  }
};
// A torch on the gatehouse, and its light on the stone.
const torch = (ctx, x, y, time, k, dark) => {
  const flick = 1 + Math.sin(time * 7.3 + k * 2) * 0.08 + Math.sin(time * 13.1 + k) * 0.05;
  glow(ctx, x, y - 2, (dark ? 13 : 7) * flick, "#ffb050", dark ? 0.42 : 0.3);
  torchFlame(ctx, x, y + 0.5, 5, 3, time, k);
};
// a torch's or brazier's flame (h, w in units, as `flame`): the owner's Round 20 A (render/torchflame.js); under the
// Blood Moon drawn over the night's shade (a fire is a light)
const torchFlame = (ctx, x, y, h, w, time, k) => {
  const sd = ((Math.round(k * 3) % 7) + 7) % 7, id = Math.round(k * 5);
  if (nightOn(time)) torchLate(ctx, (c) => stampTorch(c, x, y, w * 2, h * 2, time, sd, id));
  else stampTorch(ctx, x, y, w * 2, h * 2, time, sd, id);
};

// ---- the crews and the life between fights ----
const HALB = crew("halberdier", halberdierFig), BOWMAN = crew("bowman", bowmanFig), MASON = crew("mason", masonFig), MAGE = crew("mage", mageFig);
const BIRDS = { calm: true, since: -99, flushed: -99, last: 0 };

const BIRD_INK = "#241a26";
const bird = (ctx, x, y, dir, pose, col) => {
  const dk = darken(col, 0.3), lt = lighten(col, 0.25);
  const px = (dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(S2(dir > 0 ? x + dx : x - dx - w), S2(y + dy), w, h); };
  const parts = pose >= 2
    ? [[-1.5, -1, 3, 1, col], [1.5, -1.5, 1, 1, col], [2.5, -1, 0.5, 0.5, "#d8a040"],
      ...(pose === 2 ? [[-0.5, -3, 1, 2, dk], [0.5, -2.5, 1, 1.5, dk]] : [[-0.5, 0, 1, 1.5, dk], [0.5, 0, 1, 1, dk]])]
    : [[-1.5, -2.5, 3, 1.5, col], [-1, -1.5, 2, 0.5, lt], [-2.5, -2.5, 1, 0.5, dk], [-1, -2.5, 1.5, 0.5, dk],
      ...(pose === 1 ? [[1.5, -2, 1.5, 1.5, col], [3, -1, 0.5, 0.5, "#d8a040"]] : [[1, -3.5, 1.5, 1.5, col], [2.5, -3, 0.5, 0.5, "#d8a040"]]),
      [0, -1, 0.5, 1, "#3a3440"]];
  for (const [dx, dy, w, h] of parts) px(dx - 0.5, dy - 0.5, w + 1, h + 1, BIRD_INK);
  for (const [dx, dy, w, h, c] of parts) px(dx, dy, w, h, c);
};const drawIdleLife = (ctx, g, gy, SP, perches) => {
  const time = g.time;
  const tier = tierOf(Math.min(1, Math.max(0, g.lives ?? 20) / 20));
  const near = (g.enemies || []).some((e) => !e.dead && e.x > 560);
  // the sentry: paces his stretch, stops at each end to look out over the
  // field, and stands to face it while the horde is near
  const beat = null, SENTRY_X = 0;   // no halberdier pacing the top of the wall (owner, 2026-12-30: "You can also take off the halberd guy that patrols the top"); the Gate Guard on the road is a castle work and stays
  if (beat) {
    const a = beat[0] + 2, b = beat[1] - 2;
    const L = Math.max(0, b - a), v = 6.5, pause = 2.6, leg = L / v, T = 2 * (leg + pause);
    let y = a, dir = -1, moving = false;
    if (!near && L > 4) {
      const t = (time + 5.3) % T;
      if (t < pause) y = a;
      else if (t < pause + leg) { y = a + (t - pause) * v; moving = true; }
      else if (t < 2 * pause + leg) y = b;
      else { y = b - (t - 2 * pause - leg) * v; dir = 1; moving = true; }
    } else y = (a + b) / 2;
    // the halberdier (pix/fig-halberdier.js): walking, a cycle of 8 frames takes ~12 units of the beat;
    // at each end of his beat he looks out; facing the horde he stands, breathing
    const clip = moving ? "walk" : "idle";
    const f = moving ? Math.floor(((time * v) / 12 % 1) * 8) % 8 : loopFrame(HALB, "idle", time);
    drawCrewPix(ctx, HALB, SENTRY_X, S2(y), dir, clip, f, { variant: "sentry" });
  }
  // the birds on the battlements
  if (time < BIRDS.last - 1) Object.assign(BIRDS, { calm: !near, since: -99, flushed: -99 });
  BIRDS.last = time;
  const calm = !near && tier < 2;
  if (calm !== BIRDS.calm) { BIRDS.calm = calm; if (calm) BIRDS.since = time; else BIRDS.flushed = time; }
  if (perches.length < 4) return;
  const kind = groundKind();
  const col = kind === "marsh" || kind === "ash" ? "#34303c" : "#5a5664";
  const nB = 3;
  const perchOf = (i, cyc) => perches[Math.floor(hash(i * 17 + 3, cyc) * perches.length)];
  for (let i = 0; i < nB; i++) {
    const P = 11 + i * 4.3, off = i * 5.1, F = 1.4;
    const cyc = Math.floor((time + off) / P), t = (time + off) % P;
    const from = perchOf(i, cyc), to = perchOf(i, cyc + 1);
    const fx = (i - 1) * 1.5;
    const away = (p) => [p[0] + 70, p[1] - 60];
    const fly = (p0, p1, u) => {
      const x = p0[0] + (p1[0] - p0[0]) * u, y = p0[1] + (p1[1] - p0[1]) * u - Math.sin(Math.PI * u) * 12;
      bird(ctx, x + fx, y, p1[0] >= p0[0] ? 1 : -1, 2 + (Math.floor(time * 12 + i) % 2), col);
    };
    if (!BIRDS.calm) {
      const te = time - BIRDS.flushed;
      if (te < 2) fly(perchOf(i, Math.floor((BIRDS.flushed + off) / P)), away(from), te / 2);
      continue;
    }
    const back = time - BIRDS.since - (2 + i * 1.8);
    if (back < 0) continue;
    if (back < F) { fly(away(from), from, back / F); continue; }
    if (t > P - F && from !== to) { fly(from, to, (t - (P - F)) / F); continue; }
    const face = hash(i, cyc * 3 + Math.floor(t / 3.1)) > 0.5 ? 1 : -1;
    const peck = Math.floor(t * 1.4 + i) % 6 === 0;
    bird(ctx, from[0] + fx, from[1], face, peck ? 1 : 0, col);
  }
};
const AIM = [{ p: 0, t: -1 }, { p: 0, t: -1 }];
const ballistaAim = (g, k, spot, gate, range, time, wa) => {
  const A = AIM[k], dt = time < A.t || A.t < 0 ? 0 : Math.min(0.2, time - A.t);
  A.t = time;
  // the engine's own line (castleCd.balAim: the bolt's world angle), seen from the west-facing bow as nose-up
  if (wa != null) {
    const want = Math.max(-0.42, Math.min(0.42, Math.atan2(-Math.sin(wa), -Math.cos(wa))));
    A.p += Math.max(-dt * 3, Math.min(dt * 3, want - A.p));
  } else if (dt === 0) A.p = 0;
  let ix = 0;
  for (let i = 1; i < PITCHES.length; i++) if (Math.abs(PITCHES[i] - A.p) < Math.abs(PITCHES[ix] - A.p)) ix = i;
  return ix;
};const worksOf = (ctx, g, spots, perches) => {
  const works = g.castle;
  if (!PTS.length) return;
  const [gx, gy] = PTS[PTS.length - 1];
  const time = g.time;
  const cd = g.castleCd || {};
  const guild = works && workTier(works, "masons"), bows = works && workTier(works, "archers");
  const SP = spots(gy), masonAt = [];   // no mason at his block up on the walls (owner, 2026-12-29: "we can drop the knife sharpening guy from the top he's unnecessary up there")
  drawIdleLife(ctx, g, gy, SP, perches);
  if (!works) return;
  // the masons first: farthest from the gate, and nothing stands in front of
  // them. Each works a block on a trestle in front of him, the trestle's
  // shadow down-right on the flags.
  for (let k = 0; k < masonAt.length; k++) {
    const [fx, y, dir] = masonAt[k], bx = dir > 0 ? fx + 6 : fx - 14;
    shadow(ctx, bx + 5.5, y + 2.5, 6.5, 1.6, 0.32);
    ctx.fillStyle = "#4a3424";
    ctx.fillRect(bx, y - 4, 1, 6); ctx.fillRect(bx + 8, y - 4, 1, 6); ctx.fillRect(bx + 3.5, y - 3, 1, 5);
    cylinder(ctx, bx - 1.5, y - 6, 12, 2.5, "#8a6a40", { r: 0.8, hi: 0.3, lo: 0.5 });
    cylinder(ctx, bx + 0.5, y - 12, 8, 6, "#8e887a", { r: 1.2, hi: 0.35, lo: 0.5 });
    ctx.fillStyle = "#d8d0c0"; ctx.fillRect(bx + 1, y - 12, 6, 1.2);
    // lay, draw the mortar along, lift, scoop from the hawk, carry, set
    // (each man on his own round)
    drawCrewPix(ctx, MASON, fx, y, dir, "work", loopFrame(MASON, "work", time, k));
  }
  if (bows) {
    const big = !!bows.pierce;
    const spots = SP.bow.slice(0, bows.count);
    const tms = time * 1000, fresh = newWallmen();
    for (let i = 0; i < spots.length; i++) {
      if (fresh) {
        const W = big ? WALLMEN.cross : WALLMEN.bow, ago = tms - (cd.loosed?.[i] ?? -1e9), on = ago < bows.rate * 1.35, nm = on ? shotClip(cd.aimDeg?.[i]) : "idle";
        shadow(ctx, spots[i][0], spots[i][1], 5.5, 1.5, 0.28); drawCrewPix(ctx, W, ...spots[i], -1, nm, on ? shotFrame(W, nm, bows.rate - ago, bows.rate) : loopFrame(W, "idle", time + (spots[i][1] % 7) * 0.3, i)); continue;
      }
      // A bowman who has loosed within the last beat or so is in the fight,
      // on the archer halls' cycle (folk-archer.js ARCHER_FRAMES), timed off
      // his own shot (engine: castleCd.loosed) and scaled to the works' rate:
      // loose, follow through, reach to the quiver, bring the arrow round,
      // set, draw, and hold at the anchor till his next turn. Otherwise he
      // stands at ease, bow down, breathing, now and then a hand to the
      // quiver — the wall is not firing at nothing.
      const since = tms - (cd.loosed?.[i] ?? -1e9);
      // the new bowman (pix/fig-bowman.js, the crown's crimson): his shot clip runs off his own
      // last loose, as the halls' crews run off theirs (crews.js shotFrame); an arrow nocked and
      // drawn waits at full draw for the next shot, then he stows it and stands at ease
      const clip = big ? "shootLong" : "shoot", base = big ? "wall|long" : "wall", rate = bows.rate;
      const dg = cd.aimDeg?.[i];
      const variant = since < rate * 1.35 && dg ? `${base}@${dg}` : base;
      let name = "idle", f;
      if (since < rate * 1.35) { name = clip; f = shotFrame(BOWMAN, clip, rate - since, rate); }
      else if (since < rate * 1.35 + BOWMAN.CLIPS.stow.ms) { name = "stow"; f = fracFrame(BOWMAN, "stow", (since - rate * 1.35) / BOWMAN.CLIPS.stow.ms); }
      else f = loopFrame(BOWMAN, "idle", time + (spots[i][1] % 7) * 0.3, i);
      shadow(ctx, spots[i][0], spots[i][1], 5.5, 1.5, 0.28); drawCrewPix(ctx, BOWMAN, ...spots[i], -1, name, f, { variant: name === clip ? variant : base });
    }
  }
  const bal = workTier(works, "ballista");
  if (bal) {
    // on the gate towers' open platforms, the north one first
    const spots = SP.ballista.slice(0, bal.twin ? 2 : 1);
    for (let k = 0; k < spots.length; k++) {
      const [x, y] = spots[k];
      const left = cd.ballista ?? 0;
      // the new ballista (pix/castle-ballista.js), turned to the target the engine will pick (the
      // most health in reach), its string drawn back by the winch between this tower's shots
      const pitch = ballistaAim(g, k, spots[k], [gx, gy], bal.range, time, cd.balAim?.[bal.twin ? k : 0]);
      const period = bal.rate / (bal.twin ? 2 : 1), mine = bal.twin ? (cd.bow ?? cd.shot ?? 0) === k : true;
      const since = left <= 0 ? 1e9 : mine ? period - left : 2 * period - left;
      const state = since < 140 ? 0 : Math.min(4, 1 + Math.floor(((since - 140) / Math.max(200, bal.rate * 0.7 - 140)) * 3.2));
      const sp = pixSprite(`cbal|${state}|${pitch}|${bal.burn ? 1 : 0}`, () => ballistaPix(state, pitch, !!bal.burn));
      stampPix(ctx, sp, x + (state === 0 && since < 70 ? 1 : 0), y, -1);
      if (bal.burn) glow(ctx, x - 7, y - 26, 3.5, "#ffa040", 0.5 + 0.3 * Math.sin(time * 9 + k));
    }
  }
  // (the Gate Guard's halberdiers hold the road in front of the gate: they are a band on the
  // field, engine/update.js syncGateGuard, drawn with the crowd; their sweeps are Hale's arcs)
  const wiz = workTier(works, "wizards");
  if (wiz) {
    // the Court Wizards on the tops of the wall's towers, facing the road: the Wizard Spire's
    // mage, his cast clip run off his own last cast (engine: castleCd.wizAt), the orb in his
    // staff's fork swelling as his next cast gathers; at ease (idle) once the wall has nothing to hit
    const spots = SP.wizard.slice(0, wiz.count);
    const tms = time * 1000, fresh = newWallmen(), rate = wiz.rate, lvl = wiz.chain ? 3 : 2;
    for (let k = 0; k < spots.length; k++) {
      const [x, y] = spots[k];
      const since = tms - (cd.wizAt?.[k] ?? -1e9);
      let clip = "idle", f, charge = 0.2;
      if (since < rate * 1.35) {
        charge = Math.min(1, since / rate);
        if (since < rate) { clip = "cast"; f = shotFrame(MAGE, "cast", rate - since, rate); }
        else { clip = "hold"; f = loopFrame(MAGE, "hold", time, k); }
      } else f = loopFrame(MAGE, "idle", time + k * 0.7, k);
      shadow(ctx, x, y + 1, 6, 1.6, 0.3);
      if (fresh) {
        const who = wiz.chain ? "archmage" : "court", W = WALLMEN[who], nm = since < rate * 1.35 ? "attack" : "idle", ff = nm === "attack" ? shotFrame(W, nm, rate - since, rate) : loopFrame(W, "idle", time + k * 0.7, k);
        drawCrewPix(ctx, W, x, y, -1, nm, ff); const [tx, ty] = staffTip(who, nm, ff, -1); glow(ctx, x + tx, y + ty, 5 + charge * 4, "#b08ad8", 0.12 + charge * 0.25); continue;
      }
      const rec = drawCrewPix(ctx, MAGE, x, y, -1, clip, f, { variant: `${lvl}|base`, fx: false });
      const [tx, ty] = markOf(rec, "tip", -1) || [0, 0];
      const ox = x + tx, oy = y + ty + (clip === "idle" ? Math.sin(time * 2.5 + k) * 0.8 : 0);
      const r = 2.2 + charge * 1.2, col = "#b08ad8";
      glow(ctx, ox, oy, r * (2 + charge), col, 0.3 + charge * 0.25);
      ball(ctx, ox, oy, r, r, col, { hi: 0.6, lo: 0.3 });
      ctx.fillStyle = "#fffaf0"; ctx.fillRect(ox - r * 0.45, oy - r * 0.5, 1, 1);
    }
  }
};
// ---- the ground at its foot ---- the setts where the road comes in, sunk into its dirt at the edges, and the grass growing up against the stone
const bakeUnder = (R, gy, nose, half, reach) => {
  const cv = document.createElement("canvas"); cv.width = R.cv.width; cv.height = R.cv.height; const c = cv.getContext("2d");
  const x1 = nose + 1, x0 = nose - reach;
  for (let y = (gy - half) * 2; y < (gy + half) * 2; y++) for (let x = Math.floor(x0 * 2); x < x1 * 2; x++) {
    const row = Math.floor(y / 1 / 9), st = Math.floor(x / 7), a = (x / 2 - x0) / reach, mid = Math.abs(y / 2 - gy) / half;
    if (rnd(st, row, 71) > a * 1.7 - mid * 0.35 + 0.05) continue;
    const [p, t] = TOPS.cobble({ seed: 5 }, x, y), q = PAL[Object.keys(PAL)[p / 8]][Math.max(1, t)]; c.fillStyle = `rgb(${q})`; c.fillRect(x - R.x0 * 2, Math.round(y - R.y0 * 2), 1, 1);
  }
  c.drawImage(R.shade, 0, 0); return cv;
};
const bakeTufts = (R, gy, half) => {
  const cv = document.createElement("canvas"); cv.width = R.cv.width; cv.height = R.cv.height; const c = cv.getContext("2d"), d = R.cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data, G = PAL.grass;
  for (let y = 4; y < cv.height; y++) {
    if (Math.abs(y / 2 + R.y0 - gy) < half + 3 || rnd(y, 3, 81) > 0.24) continue; let x = 0; while (x < cv.width && !d[(y * cv.width + x) * 4 + 3]) x++; if (x >= cv.width - 4) continue;
    { const wx = x / 2 + R.x0 - 3, wy = y / 2 + R.y0; if (inSea(wx, wy, 4) || onSand(wx, wy) || onSand(wx, wy - 6) || inRiver(wx, wy, 4)) continue; }   // none on the beach or over water
    const n = 2 + Math.floor(rnd(y, 4) * 4); for (let i = 0; i < n; i++) { const h = 2 + Math.floor(rnd(y, i, 5) * 5), ox = x - 2 + i * 2 - Math.floor(rnd(y, 9) * 3), t = [3, 4, 5, 6][Math.floor(rnd(y, i, 6) * 4)]; for (let j = 0; j < h; j++) { c.fillStyle = `rgb(${G[j < h - 2 ? Math.max(2, t - 1) : t]})`; c.fillRect(ox + (j > h - 2 ? (i % 2 ? 1 : -1) : 0), y - j, 1, 1); } }
  }
  return cv;
};

// A GATE FOES WALK THROUGH: info.pass = [polygon, ...] in board units: the opening (its floor, its dark, the inner walls) and whatever stands just NORTH of the road where a walker's head shows against it.
// Those castle pixels are lifted out of the castle (drawn after everyone) into the ground pass (drawn before everyone), so walkers show over them and pass UNDER the rest: the arch, the near tower.
const cutPass = (R, polys) => {
  const cv = document.createElement("canvas"); cv.width = R.cv.width; cv.height = R.cv.height; const c = cv.getContext("2d"), inside = (x, y, P) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) k = !k; } return k; };
  const sx = R.cv.width / R.w, sy = R.cv.height / R.h, m = R.cv.getContext("2d");
  for (const P of polys) { const X = P.map((q) => q[0]), Y = P.map((q) => q[1]), px0 = Math.max(0, Math.floor((Math.min(...X) - R.x0) * sx)), px1 = Math.min(cv.width, Math.ceil((Math.max(...X) - R.x0) * sx)), py0 = Math.max(0, Math.floor((Math.min(...Y) - R.y0) * sy)), py1 = Math.min(cv.height, Math.ceil((Math.max(...Y) - R.y0) * sy)); if (px1 <= px0 || py1 <= py0) continue;
    const a = m.getImageData(px0, py0, px1 - px0, py1 - py0), b = c.getImageData(px0, py0, px1 - px0, py1 - py0); for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) { const i = (y * a.width + x) * 4; if (!a.data[i + 3] || !inside(R.x0 + (px0 + x + 0.5) / sx, R.y0 + (py0 + y + 0.5) / sy, P)) continue; for (let k = 0; k < 4; k++) b.data[i + k] = a.data[i + k]; a.data[i + 3] = 0; }
    m.putImageData(a, px0, py0); c.putImageData(b, px0, py0); }
  return cv; };
// the masonry of the lifted part only (R.bare = the same castle drawn without its road strip; a castle gives it under a low sun): the ground's own dusk is laid over the ground pass and must not darken stone, so this goes on again just after it
const masonry = (pass, R) => { const cv = document.createElement("canvas"); cv.width = pass.width; cv.height = pass.height; const c = cv.getContext("2d"); c.drawImage(pass, 0, 0); c.globalCompositeOperation = "destination-in"; c.drawImage(R.bare, 0, 0); return cv; };
export const makeCastle = ({ build: own = null, plan, spots, nose = 737, half = 27, reach = 22, tufts = true }) => {
  let B = null; const keyOf = (gy, tier) => `${gy}|${tier}|${REALM.id}|${DAY.id}`;
  const build = (gy, tier, ya, yb) => { if (own) { const { R, info } = own(gy, tier, ya, yb); if (info.stamps) { const c = R.cv.getContext("2d"); c.save(); c.scale(2, 2); c.translate(-R.x0, -R.y0); info.stamps(c); c.restore(); } return { R, info }; } const S = scene(X0, ya, X1, yb), info = plan(S, { gy, tier, ya, yb }) || {}, R = S.render(); if (info.stamps) { const c = R.cv.getContext("2d"); c.save(); c.scale(2, 2); c.translate(-X0, -ya); info.stamps(c); c.restore(); } return { R, info }; };
  const bake = (gy, tier) => { const key = keyOf(gy, tier); if (!B || B.key !== key) { const t = performance.now(), { R, info } = build(gy, tier, TOP, BOT); B = { key, R, info, pass: info.pass ? cutPass(R, info.pass) : null, under: reach ? bakeUnder(R, gy, nose, half, reach) : R.shade, over: tufts ? bakeTufts(R, gy, half) : null }; if (B.pass && R.bare) B.stone = masonry(B.pass, R); B.ms = performance.now() - t; } return B; };
  const lay = (ctx, cv, R) => ctx.drawImage(cv, R.x0, R.y0, R.w, R.h);
  const gate = () => PTS[PTS.length - 1];
  return {
    drawCastleGround: (ctx, time, hpPct) => { if (!PTS.length) return; const b = bake(gate()[1], tierOf(hpPct)); lay(ctx, b.under, b.R); if (b.pass) lay(ctx, b.pass, b.R); globalThis.__castlePass = b.stone ? (k) => lay(k, b.stone, b.R) : null; },
    drawCastle: (ctx, time, hpPct) => {
      const [, gy] = gate(), tier = tierOf(hpPct), { R, info, over } = bake(gy, tier); lay(ctx, R.cv, R); if (over) lay(ctx, over, R);
      const dark = (REALM.light?.amount ?? 0) >= 0.15;
      if (tier < 3) for (const [x, y] of info.windows || []) glow(ctx, x, y, 4, "#ffd070", 0.5);
      (info.torches || []).forEach(([x, y], i) => torch(ctx, x, y, time, i, dark));
      (info.flags || []).forEach(([x, y, k], i) => drawFlag(ctx, x, y, k || "pennant", time, i * 1.7));
      if (tier < 2 && info.smoke) for (let i = 0; i < 3; i++) { const [sx, sy] = info.smoke, pr = (time * 0.32 + i / 3) % 1, a = (1 - pr) * Math.min(1, pr * 6) * 0.55, r = 1.8 + pr * 4.5; soft(ctx, sx - pr * 10 + Math.sin(time * 1.3 + i * 2) * 1.2, sy - 1 - pr * 22, r, r * 0.85, [[0, `rgba(214,210,210,${a})`], [0.55, `rgba(150,144,152,${a * 0.8})`], [1, "rgba(150,144,152,0)"]], -0.4, -0.45); }
      if (tier >= 2) for (const [bx, by] of info.burn || []) for (let i = 3; i >= 0; i--) { const prog = ((time * 14 + i * 10.5 + bx) % 42) / 42, a = Math.min(1, (1 - prog) * 1.6) * (tier > 2 ? 0.85 : 0.6), r = 3.5 + prog * 8; soft(ctx, bx + Math.sin(time * 2 + i * 3) * 2 - prog * 12, by - 5 - prog * 40, r, r * 0.85, [[0, `rgba(158,150,150,${a})`], [0.5, `rgba(96,88,92,${a})`], [0.95, `rgba(96,88,92,${a * 0.45})`], [1, "rgba(96,88,92,0)"]], -0.4, -0.45); }
      if (tier >= 3) for (const [bx, by] of info.burn || []) { glow(ctx, bx, by, 14, "#ff9040", 0.35); for (let i = 0; i < 3; i++) torchFlame(ctx, bx - 5 + i * 5, by + 4, 8 + (i % 2) * 4, 5, time, i * 1.3 + bx); }
    },
    drawCastleWorks: (ctx, g) => { worksOf(ctx, g, own ? () => B?.info?.spots || { bow: [], ballista: [], wizard: [], mason: [], sentry: null } : spots, B?.info?.perches || []); if (own && B?.R.front) lay(ctx, B.R.front, B.R); if (own && B?.info?.over) B.info.over(ctx, g.time); },
    bakeCastleRun: (ya, yb) => { if (!PTS.length) return null; const { R, info } = build(gate()[1], 0, ya, yb), cv = document.createElement("canvas"); cv.width = R.cv.width; cv.height = R.cv.height; const c = cv.getContext("2d"); c.drawImage(R.shade, 0, 0); c.drawImage(R.cv, 0, 0); return { cv, x0: R.x0, y0: R.y0, w: R.w, h: R.h }; },
    resetWorksBakes: () => {}, resetCastleBakes: () => { B = null; }, bakeMs: () => B?.ms,
    piece: () => {}, blockEdges: () => {}, finishStone: (cv) => cv,
  };
};
