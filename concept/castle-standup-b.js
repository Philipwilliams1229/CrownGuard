// Castle, stood up: option B, round drum towers (brief art/briefs/castle-standup.md).
// Everything is sculpted into one art-pixel buffer (0.5 board unit a pixel) and laid over the band.
// Camera as the halls: a height z is drawn z UP the board, tops are squashed, we see SOUTH faces.
import { drawCastleGround } from "/src/render/castle.js";

const X0 = 700, AW = (840 - X0) * 2, AH = 560 * 2;
const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const STONE = ["#d6cebb", "#bfb7a3", "#aca494", "#8c8576", "#6e6859"];     // lit .. deep (castle stone #aca494)
const FLAG = ["#c9c1ae", "#b4ac98", "#a29a8a", "#837c6d", "#686253"];      // walk / floor (top faces)
const ROOF = ["#d4747e", "#bd5f6b", "#a8505c", "#85404b", "#62303a"];     // slate-red tile (#a8505c)
const INK = hexRGB("#3a3440");
const hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

export const note = "B: round drum towers, tall shafts, squashed battlemented tops, some with conical tile roofs; the wall a low plain strip; the gate a barbican porch with a lit arch frame and portcullis.";

export function paint(ctx, info) {
  const { gy, time } = info;
  // ---- ground: repaint the castle's own ground over today's castle, then grass under the whole band
  ctx.save();
  ctx.fillStyle = "#5f9a2e"; ctx.fillRect(738, 0, 102, 560);
  try { drawCastleGround(ctx, time, 1); } catch (e) { /* fall back to flat grass */ }
  ctx.restore();

  // ---- the buffer
  const rgba = new Uint8ClampedArray(AW * AH * 4), ids = new Int16Array(AW * AH);
  let cur = 0;
  const idx = (ax, ay) => ay * AW + ax;
  const set = (ax, ay, hex, a = 255) => {
    if (ax < 0 || ay < 0 || ax >= AW || ay >= AH) return;
    const i = idx(ax, ay), [r, g, b] = typeof hex === "string" ? hexRGB(hex) : hex;
    rgba[i * 4] = r; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = b; rgba[i * 4 + 3] = a; ids[i] = cur;
  };
  const A = (v) => Math.round(v * 2);
  const rect = (x0, y0, x1, y1, hex) => { for (let ay = A(y0); ay < A(y1); ay++) for (let ax = A(x0 - X0); ax < A(x1 - X0); ax++) set(ax, ay, hex); };
  const bx = (ax) => X0 + (ax + 0.5) / 2, by = (ay) => (ay + 0.5) / 2;

  // ---- masonry tone: base ramp index plus courses and joints
  const mason = (base, hh, s, seed) => {                  // hh height units above the base, s arc/length coordinate (units)
    const course = Math.floor(hh * 2 / 3), cp = Math.floor(hh * 2) % 3;
    let t = base;
    if (cp === 0) t += 1;                                  // mortar line under each course
    else {
      const off = (course % 2) * 3.5, bw = 7;
      const k = Math.floor((s * 2 + off) / bw), joint = Math.floor(s * 2 + off) % bw === 0;
      if (joint) t += 1;
      else { const h = hash(k + seed * 7, course); if (h < 0.1) t -= 1; else if (h > 0.9) t += 1; }
    }
    return Math.max(0, Math.min(4, t));
  };
  const toneU = (u, y01) => {                              // light from the upper left
    const k = u + 0.12 * y01;
    return k < -0.6 ? 0 : k < -0.12 ? 1 : k < 0.28 ? 2 : k < 0.62 ? 3 : 4;
  };

  // ---- the curtain wall: a low plain strip, its top face a walk, a merlon line on the west edge
  const WALL_H = 22, GATE_H = 32;
  const wallX0 = 738, wallX1 = 790;
  const ground = (y) => y;
  const wall = () => {
    cur++;
    // west face sliver (the lit batter) and the top face
    for (let ay = 0; ay < AH; ay++) {
      const y = by(ay);
      for (let ax = A(wallX0 - X0); ax < A(wallX1 - X0); ax++) {
        const x = bx(ax), u = (x - wallX0) / (wallX1 - wallX0);
        if (x < wallX0 + 3) { set(ax, ay, STONE[hash(ay >> 2, 3) < 0.15 ? 2 : 1]); continue; }  // west face sliver, lit
        // top face flags
        const fx = Math.floor((x - wallX0) * 2 / 7), fy = Math.floor(y * 2 / 5);
        const edge = ((x - wallX0) * 2) % 7 < 1 || (y * 2) % 5 < 1;
        let t = edge ? 2 : (hash(fx, fy) < 0.12 ? 3 : 1);
        if (x > wallX1 - 4) t = 3;                          // east parapet's inner face
        if (x < wallX0 + 3 + 4 && x >= wallX0 + 3) t = 2;
        set(ax, ay, FLAG[t]);
      }
    }
    // west merlons (their south faces catch the eye): 4 long, 4 gap
    for (let y = 0; y < 560; y += 8) {
      rect(wallX0 + 3, y, wallX0 + 8, y + 2.5, STONE[0]);              // top cap
      rect(wallX0 + 3, y + 2.5, wallX0 + 8, y + 4, STONE[2]);          // south face
      rect(wallX0 + 3, y + 3.5, wallX0 + 8, y + 4, STONE[3]);
      rect(wallX0 + 8, y + 1, wallX0 + 9, y + 4.5, STONE[4]);          // its shadow, east
    }
    // east edge parapet line
    rect(wallX1 - 2, 0, wallX1, 560, STONE[1]); rect(wallX1 - 0.5, 0, wallX1, 560, STONE[3]);
  };

  // ---- the courtyard east of the wall
  const courtyard = () => {
    cur++;
    for (let ay = 0; ay < AH; ay++) for (let ax = A(wallX1 - X0); ax < AW; ax++) {
      const x = bx(ax), y = by(ay);
      const fx = Math.floor(x * 2 / 8), fy = Math.floor(y * 2 / 6);
      const edge = (x * 2) % 8 < 1 || (y * 2) % 6 < 1;
      let t = edge ? 3 : (hash(fx, fy) < 0.2 ? 3 : 2);
      if (x < wallX1 + 5) t = Math.min(4, t + 1);          // the wall's shadow falls east
      set(ax, ay, FLAG[t]);
    }
    // a few tile-roofed halls and a low inner wall, so the yard reads as a yard
    for (const [by0, bh] of [[40, 70], [190, 60], [330, 78], [470, 62]]) {
      cur++;
      const x0 = 806, x1 = 836, wallH = 14;
      for (let ay = A(by0 - 18); ay < A(by0 + bh); ay++) for (let ax = A(x0 - X0); ax < A(x1 - X0); ax++) {
        const x = bx(ax), y = by(ay), yb = by0 + bh, yRoofEnd = yb - wallH;
        if (y < yRoofEnd) {
          const f = (y - (by0 - 18)) / (yRoofEnd - (by0 - 18)); let t = f < 0.5 ? 1 : 3;
          if (Math.floor(y * 2) % 4 === 0) t = Math.min(4, t + 1); else if (hash(Math.floor(x * 2 / 4), Math.floor(y * 2 / 4)) < 0.1) t = Math.max(0, t - 1);
          if (Math.abs(f - 0.5) < 0.03) t = 0;
          set(ax, ay, ROOF[t]);
        } else {
          let t = mason(x < x0 + 2 ? 1 : 2, yb - y, x, 9); set(ax, ay, STONE[t]);
          if (Math.abs(x - (x0 + 11)) < 1.5 && y > yb - 9) set(ax, ay, "#ffd070");
        }
      }
    }
  };

  // ---- a drum tower
  const drumTower = (cx, foot, R, Ht, o = {}) => {
    cur++;
    const rt = R * 0.5, rb = R * 0.55, cy = foot - Ht, seed = Math.round(foot);
    const slits = o.slits || [];
    const lo = Math.floor((cx - R - 2 - X0) * 2), hi = Math.ceil((cx + R + 2 - X0) * 2);
    for (let ax = lo; ax <= hi; ax++) {
      const x = bx(ax), u = (x - cx) / R;
      if (Math.abs(u) > 1) continue;
      const s = Math.sqrt(1 - u * u), phi = Math.asin(u), arc = phi * R;
      const yb = foot + rb * s, ytop = cy + rt * s;
      const merlon = ((arc + 50) % 4.4) < 2.6;
      const roofed = !!o.roof;
      for (let ay = A(cy - rt - 6); ay < A(yb + 1); ay++) {
        const y = by(ay);
        if (!roofed) {
          // back parapet inner face (south-facing: mid tone) with crenels
          if (y >= cy - rt * s - 4 && y < cy - rt * s && merlon) { set(ax, ay, STONE[y < cy - rt * s - 3 ? 0 : Math.abs(u) > 0.7 ? 3 : 2]); continue; }
          // floor
          if (y >= cy - rt * s && y < cy + rt * s - (merlon ? 4 : 0) + 0.001 && y < ytop + 0.001 && !(merlon && y >= ytop - 4)) {
            const edgeBack = y < cy - rt * s + 1.2;
            set(ax, ay, FLAG[edgeBack ? 3 : (hash(Math.floor(x * 2 / 5), Math.floor(y * 2 / 4)) < 0.15 ? 2 : (u < 0.35 ? 1 : 2))]);
            continue;
          }
        } else if (y >= cy - rt * s && y < ytop) { /* under the roof: nothing, roof covers it */ continue; }
        // shaft
        const shaftTop = roofed ? ytop : (merlon ? ytop - 4 : ytop);
        if (y < shaftTop || y >= yb) continue;
        const hh = yb - y;                                  // height above the base at this column
        let t = toneU(u, hh / Ht);
        t = mason(t, hh, arc, seed);
        // merlon cap
        if (!roofed && merlon && y < ytop - 4 + 1.2 && y >= ytop - 4) t = Math.min(t, 0);
        // corbel band under the deck: darker, with a lit lip
        const dTop = y - ytop;
        if (dTop >= 0 && dTop < 1) t = Math.min(4, Math.max(0, t - 1) + (merlon ? 0 : 0));
        if (dTop >= 1.5 && dTop < 3.5) t = Math.min(4, t + 1);
        // string course ring
        for (const hs of (o.strings || [])) { const d = hh - hs; if (d >= 0 && d < 1.2) t = Math.max(0, t - 1); else if (d >= 1.2 && d < 2.4) t = Math.min(4, t + 2); }
        // plinth + ground AO
        if (hh < 3) t = Math.min(4, t + 1);
        if (hh < 1) t = 4;
        set(ax, ay, STONE[t]);
      }
      // slits and windows
      for (const w of slits) {
        const wu = Math.sin(w.phi);
        if (Math.abs(u - wu) < 0.5 / R * 1.01 && Math.abs(wu) < 0.85) {
          const hy = foot + rb * Math.sqrt(1 - wu * wu) - w.h;
          if (w.kind === "win") {
            for (let k = 0; k < 8; k++) set(ax, A(hy) - k, k === 7 ? STONE[0] : (w.lit ? "#ffd070" : "#3a3430"));
            set(ax - 1, A(hy) - 8, STONE[4]); set(ax + 1, A(hy) - 8, STONE[4]);
            if (Math.abs(wu) < 0.7) { set(ax + 1, A(hy) - 4, w.lit ? "#f8a040" : "#2c2824"); }
          } else for (let k = 0; k < 6; k++) set(ax, A(hy) - k, k === 0 ? STONE[0] : "#2a2630");
        }
      }
    }
    // hung banner on the shaft front (gate towers)
    if (o.banner) {
      const bxu = cx - 2.5, ytop0 = foot - Ht + rt + 6;
      rect(bxu, ytop0, bxu + 5, ytop0 + 15, "#3c58a8"); rect(bxu, ytop0, bxu + 5, ytop0 + 1, "#d8b34a");
      rect(bxu + 2, ytop0 + 3, bxu + 3, ytop0 + 9, "#d8b34a");
      for (let k = 0; k < 5; k++) rect(bxu + k, ytop0 + 15 - (k === 2 ? -1 : k % 2 ? 0 : 0), bxu + k + 1, ytop0 + 15 + (k === 2 ? 1.5 : 0.5) , "#3c58a8");
    }
    // conical tile roof
    if (o.roof) {
      cur++;
      const Rr = R + 2, apexY = cy - o.roof, eaveY = cy + 1;
      const ra = Rr * 0.45;
      for (let ax = Math.floor((cx - Rr - X0) * 2); ax <= Math.ceil((cx + Rr - X0) * 2); ax++) {
        const x = bx(ax), u = (x - cx) / Rr; if (Math.abs(u) > 1) continue;
        const s = Math.sqrt(1 - u * u), eaveFront = eaveY + ra * s;
        for (let ay = A(apexY); ay < A(eaveFront); ay++) {
          const y = by(ay);
          const frac = Math.min(1, (y - apexY) / (eaveY - apexY));
          const hw = Rr * frac; if (Math.abs(x - cx) > hw + 0.01 && y <= eaveY) continue;
          let t = u < -0.55 ? 0 : u < -0.1 ? 1 : u < 0.4 ? 2 : u < 0.75 ? 3 : 4;
          const course = Math.floor((y - apexY) * 2 / 3.5), cp = Math.floor((y - apexY) * 2) % 3.5;
          const sl = Math.floor((x - cx) * 2 / (3 + frac * 3) + (course % 2) * 0.5);
          if (Math.floor((y - apexY) * 2) % 4 === 0) t = Math.min(4, t + 1);
          else if (hash(sl, course) < 0.12) t = Math.max(0, t - 1);
          if (y > eaveFront - 1.5) t = Math.min(4, t + 1);              // eave edge in shade
          set(ax, ay, ROOF[t]);
        }
      }
      // finial pole
      rect(cx - 0.25, apexY - 9, cx + 0.25, apexY + 1, "#d8b34a");
      o._flag = [cx, apexY - 9];
    }
    return o;
  };

  // ---- the gate: a low gate block between the two gate towers, a porch whose arch faces the road
  const gateBlock = () => {
    cur++;
    const yN = gy - 40, yS = gy + 40;
    // top face (footprint lifted GATE_H) and south face
    for (let ay = A(yN - GATE_H); ay < A(yS); ay++) for (let ax = A(wallX0 - X0); ax < A(wallX1 - X0); ax++) {
      const x = bx(ax), y = by(ay);
      const topEnd = yS - GATE_H;
      if (y < topEnd) {
        const edge = ((x - wallX0) * 2) % 7 < 1 || (y * 2) % 5 < 1;
        let t = edge ? 2 : (hash(Math.floor(x * 2 / 7), Math.floor(y * 2 / 5)) < 0.12 ? 3 : 1);
        set(ax, ay, FLAG[t]);
      } else if (y >= topEnd) {
        // south face (mid tone, lit toward the west)
        const hh = yS - y, u = (x - wallX0) / (wallX1 - wallX0);
        let t = u < 0.12 ? 1 : 2;
        t = mason(t, hh, x, 5);
        if (hh > GATE_H - 3) t = Math.min(4, t + 1);
        set(ax, ay, STONE[t]);
      }
    }
    // west merlons on the gate block's top
    for (let y = yN - GATE_H; y < yS - GATE_H - 2; y += 8) {
      rect(wallX0, y, wallX0 + 5, y + 2.5, STONE[0]); rect(wallX0, y + 2.5, wallX0 + 5, y + 4, STONE[2]); rect(wallX0 + 5, y + 1, wallX0 + 6, y + 4.5, STONE[4]);
    }
    // slits and a lit window in the gate block's south face, a banner
    for (const wx of [762, 774, 784]) { rect(wx, gy + 18, wx + 0.5, gy + 22, "#2a2630"); }
    rect(768, gy + 8, 770, gy + 12, "#ffd070");
    // the portal: a lit stone arch frame on the porch's west front, dark passage, portcullis, torches
    const pw0 = 726, pw1 = 742;                              // porch face spans these x
    const py0 = gy - 27, py1 = gy + 27;
    cur++;
    rect(pw0 - 1, py0 - 3, pw1 + 1, py1 + 1, STONE[1]);                    // the frame mass
    for (let ay = A(py0 - 3); ay < A(py1 + 1); ay++) for (let ax = A(pw0 - 1 - X0); ax < A(pw1 + 1 - X0); ax++) {
      const x = bx(ax), y = by(ay), hh = py1 + 1 - y;
      let t = x < pw0 + 1.5 ? 0 : x > pw1 - 1.5 ? 3 : 1; t = mason(t, hh, y, 11);
      set(ax, ay, STONE[t]);
    }
    // the arch opening (a pointed shape in the frame): dark passage
    for (let ay = A(py0 + 1); ay < A(py1 - 1); ay++) for (let ax = A(pw0 + 2 - X0); ax < A(pw1 - 2 - X0); ax++) {
      const x = bx(ax), y = by(ay), v = Math.abs(y - gy) / 25;
      const capped = v > 0.72 ? (1 - (v - 0.72) / 0.28) : 1;
      if (Math.abs(x - (pw0 + pw1) / 2) > 5.6 * Math.max(0.2, capped)) continue;
      let c = "#17141c";
      const bar = Math.floor((y - gy) * 2) % 4 === 0 || Math.floor((x - pw0) * 2) % 3 === 0;
      if (bar) c = "#4a4650";
      set(ax, ay, c);
    }
    // voussoir ring on the arch (lit blocks round the opening)
    for (let k = 0; k < 18; k++) { const y = gy - 26 + k * 3; rect(pw0 + 1.5, y, pw0 + 2, y + 1.6, STONE[0]); rect(pw1 - 2, y, pw1 - 1.5, y + 1.6, STONE[4]); }
    // torches either side (little flames drawn live below)
  };

  // ---- order: courtyard, wall, gate block, then towers north -> south
  courtyard(); wall(); gateBlock();
  const feet = [...info.drums.map((f) => ({ f, gate: false })), { f: gy + info.GATE_TOWER_N, gate: true }, { f: gy + info.GATE_TOWER_S, gate: true }].sort((a, b) => a.f - b.f);
  const rank = [...feet].sort((a, b) => Math.abs(a.f - gy) - Math.abs(b.f - gy)).filter((d) => !d.gate);
  const flags = [], decks = [];
  feet.forEach((d, i) => {
    const gate = d.gate;
    const R = gate ? 15 : 14, cx = gate ? 757 : 755;
    const roofed = !gate && rank.indexOf(d) % 2 === 1;
    const Ht = gate ? 84 : roofed ? 56 : 72;
    const slits = [];
    const nW = gate ? 4 : 3;
    for (let k = 0; k < nW; k++) slits.push({ h: 14 + k * 17 + (i % 2) * 4, phi: -0.55 + 0.5 * (k % 3) + (i % 3) * 0.12, kind: k % 2 === 1 ? "win" : "slit", lit: (i + k) % 2 === 0 });
    const o = drumTower(cx, d.f, R, Ht, { slits, strings: [Ht * 0.42, Ht - 6], banner: gate, roof: roofed ? 30 : 0 });
    if (o._flag) flags.push(o._flag);
    decks.push({ foot: d.f, cx, deckY: d.f - Ht, gate, roofed, Ht });
  });

  // ---- outline: one tinted pixel on the back side of every edge
  const out = new Uint8ClampedArray(rgba);
  for (let ay = 0; ay < AH; ay++) for (let ax = 0; ax < AW; ax++) {
    const i = idx(ax, ay); if (!rgba[i * 4 + 3]) continue;
    let edge = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = ax + dx, ny = ay + dy; if (nx < 0 || ny < 0 || nx >= AW || ny >= AH) continue;
      const j = idx(nx, ny);
      if (!rgba[j * 4 + 3] || ids[j] > ids[i]) { edge = true; break; }
    }
    if (edge) for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.round(rgba[i * 4 + c] * 0.45 + INK[c] * 0.55 * 0.9);
  }

  // ---- ground shadows (sun upper left: they fall right and down), under the buffer
  ctx.save();
  ctx.fillStyle = "rgba(24,36,16,0.30)";
  for (const d of decks) {
    ctx.beginPath(); ctx.ellipse(d.cx + 9, d.foot + 4, 13, 6.5, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "rgba(24,36,16,0.22)"; ctx.fillRect(wallX0 - 1, 0, 1, 560);
  ctx.restore();

  // ---- blit
  const cv = document.createElement("canvas"); cv.width = AW; cv.height = AH;
  cv.getContext("2d").putImageData(new ImageData(out, AW, AH), 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, X0, 0, AW / 2, AH / 2);
  ctx.fillStyle = "rgba(28,30,48,0.22)";
  for (const d of decks) {
    ctx.beginPath(); ctx.moveTo(d.cx - 3, d.foot - 2); ctx.lineTo(d.cx + 13, d.foot - 2); ctx.lineTo(d.cx + 13 + 30, d.foot + 13); ctx.lineTo(d.cx + 14, d.foot + 15); ctx.closePath(); ctx.fill();
  }
  // live bits: torches at the portal, roof pennants
  for (const sy of [gy - 28, gy + 28]) {
    const fl = 1.5 + Math.sin(time * 14 + sy) * 0.4;
    ctx.fillStyle = "#ff9a30"; ctx.fillRect(724.5, sy - 3, 1.5, 1.5 * fl);
    ctx.fillStyle = "#ffe080"; ctx.fillRect(724.75, sy - 2.5, 0.5, 1);
    ctx.fillStyle = "#5a3a20"; ctx.fillRect(724.5, sy - 1.5, 1.5, 3);
  }
  for (const [fx, fy] of flags) {
    for (let k = 0; k < 8; k++) { ctx.fillStyle = k < 2 ? "#e8c860" : "#3c58a8"; ctx.fillRect(fx + 0.5 + k * 0.5, fy + 0.5 + Math.sin(time * 5 + k * 0.6) * 0.5 + k * 0.1, 0.5, 2.5 - k * 0.2); }
  }
  ctx.restore();
  // crew standing places, logged for the report
  paint.crews = {
    wallBowmen: "x 778 on the walk strip, y between towers (info.wallSlots)",
    ballistae: decks.filter((d) => d.gate).map((d) => [d.cx, Math.round(d.deckY + 2)]),
    wizards: decks.filter((d) => !d.gate && !d.roofed).map((d) => [d.cx, Math.round(d.deckY + 2)]),
    guards: "on the road before the portal, x ~700-725",
  };
}
