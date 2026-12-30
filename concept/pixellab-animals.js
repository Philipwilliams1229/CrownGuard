// THE LITTLE ANIMALS ON THE PIXELLAB MAPS (concept only; art/maps/README.md). Owner, 2026-12-27: "the little animals ... I don't want to lose those.
// Like the little village set pieces that had chickens pecking around or the random deer that would come out of the woods and poke around."
// PixelLab's drawings and motion (art/maps/greenwood/round1/tries/animals: 16 frames of 64 px, the foot at 32, 56), the behaviour the game's own
// (render/overhaul/life.js): each has a home and a slow clock, runs from any foe that comes near and drifts back once it is quiet. Robins, butterflies,
// the squirrel, the owl and the fireflies are the game's own, kept as they are.
const D = "/art/maps/greenwood/round1/tries/animals/", NAMES = ["deer_graze", "deer_walk", "deer_run", "stag_graze", "stag_walk", "hen_peck", "hen_walk", "henb_peck", "rooster_crow", "chick_peck", "cat_tail", "rabbit_nibble", "rabbit_hop", "duck_paddle", "sheep_graze", "goat_graze", "pig_root", "fox_sniff",
  "farmer_hoe", "farmer_walk", "farmer_run", "wife_feed", "wife_walk", "wife_run", "child_play", "child_walk", "child_run", "dog_wag", "dog_run", "dog_bark", "hound_wag", "hound_run", "hound_bark"];
const RIGHT = new Set(["deer", "hen", "henb", "rooster", "chick", "rabbit", "fox", "farmer", "wife", "child", "hound"]);   // which way PixelLab drew them; the rest look left
const MS = { graze: 3600, peck: 1500, crow: 2400, tail: 2600, nibble: 2000, paddle: 2600, root: 2400, sniff: 3000, hoe: 2800, feed: 3000, play: 2200, wag: 2600, bark: 1700, walk: 1100, run: 620, hop: 640 };
const IDLE = { deer: "graze", stag: "graze", hen: "peck", henb: "peck", rooster: "crow", chick: "peck", cat: "tail", rabbit: "nibble", duck: "paddle", sheep: "graze", goat: "graze", pig: "root", fox: "sniff", farmer: "hoe", wife: "feed", child: "play", dog: "wag", hound: "wag" };
// a run starts from standing: leave those frames out of the loop
const LOOP = { deer_run: [1, 8], farmer_run: [3, 13], wife_run: [2, 14], child_run: [3, 13], hound_run: [2, 14] };
// VILLAGERS AND THEIR DOGS (owner: "get some doggies in there too. And some village people no? They would also run and hide when the goblins come"): they run in at the
// cottage door and come out again once it has been quiet; a dog barks at the goblins first, then follows its people in
const HIDES = new Set(["farmer", "wife", "child", "dog", "hound"]), SCARE = { farmer: 74, wife: 80, child: 84, dog: 66, hound: 66 }, BARK = 98;
const GO = { farmer: ["walk", 11, "run", 46], wife: ["walk", 10, "run", 43], child: ["walk", 14, "run", 45], dog: ["run", 24, "run", 66], hound: ["run", 24, "run", 66], deer: ["walk", 13, "run", 78], stag: ["walk", 12, "walk", 34], hen: ["walk", 7, "walk", 30], henb: ["peck", 6, "peck", 26], rooster: ["crow", 0, "crow", 0], chick: ["peck", 7, "peck", 26], rabbit: ["hop", 22, "hop", 60] };
const h = (a, b, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
// the yards: [animal, x, y] in board units (foot), round the cottages concept/pixellab-map.js sets down
const YARDS = {
  greenwood: [["hen", 650, 84], ["hen", 636, 92], ["henb", 660, 96], ["rooster", 628, 80], ["chick", 645, 99], ["chick", 652, 101], ["cat", 692, 64], ["goat", 606, 60], ["pig", 612, 90], ["farmer", 598, 30], ["wife", 664, 86], ["hound", 684, 96]],
  millrace: [["hen", 588, 90], ["hen", 574, 98], ["henb", 602, 96], ["rooster", 564, 112], ["chick", 583, 103], ["chick", 591, 105], ["cat", 612, 78], ["sheep", 652, 82], ["sheep", 676, 82], ["sheep", 690, 100], ["farmer", 704, 56], ["wife", 606, 97], ["child", 624, 118], ["dog", 640, 122]],
  gullwick: [["hen", 700, 228], ["henb", 684, 236], ["rooster", 712, 238], ["chick", 694, 242], ["cat", 708, 210], ["goat", 676, 74], ["goat", 700, 74], ["wife", 706, 224], ["child", 662, 210], ["hound", 656, 226]],
  wolfrun: [],
};
const DUCKS = { millrace: 3, wolfrun: 3 };
export async function animals(o, G) {   // G: { clear(x, y, m), edges: [[x, y, dx, dy]], lone: [[x, y]], water: (x, y) -> how far inside a river }
  const S = {}; await Promise.all(NAMES.map(async (n) => { const i = new Image(); i.src = D + n + ".png"; await i.decode(); const c = document.createElement("canvas"); c.width = 1024; c.height = 64; c.getContext("2d").drawImage(i, 0, 0); S[n] = c; }));
  const door = G.door;   // [x, y, the cottage's foot, its middle]
  // the way in: round the side of the house if they stand behind it, to the step before the door, in at the door (never through the walls)
  const way = (x, y) => { const f = door[2] + 7, out = [[door[0], f], [door[0], door[1]]]; if (y < f - 6) { const sx = door[3] + (x < door[3] ? -62 : 62); if (Math.abs(x - door[3]) < 60) out.unshift([sx, Math.min(y, f - 6)]); out.unshift([sx, f]); if (Math.abs(x - door[3]) < 60) [out[0], out[1]] = [out[1], out[0]]; } return out; };
  const all = [], add = (k, x, y, e = {}) => all.push({ k, hx: x, hy: y, x, y, face: h(x, y) < 0.5 ? 1 : -1, s: h(x, y, 5), st: "home", tx: x, ty: y, ...e });
  for (const [k, x, y] of YARDS[o.realm] || []) add(k, x, y, { yard: 1 });
  // deer: one doe and one stag, each stepping out of the trees now and then to graze at the edge, and going back in
  const E = G.edges.filter(([x, y]) => G.clear(x, y, 26)); for (const [k, f] of [["deer", 0.3], ["stag", 0.72], ["deer", 0.42]]) { const e = E[Math.floor(f * E.length)]; if (e && !all.some((a) => a.wood && Math.hypot(a.hx - e[0], a.hy - e[1]) < 34)) add(k, e[0] - Math.sign(e[2] || 0) * 20, e[1] - Math.sign(e[3] || 0) * 12, { wood: [e[0] + e[2] * 1.7, e[1] + e[3] * 1.7] }); }
  let n = 0; for (const [x, y] of G.lone) { if (n >= 3) break; for (const [dx, dy] of [[22, 6], [-22, 7], [12, 13]]) if (G.clear(x + dx, y + dy, 14)) { add("rabbit", x + dx, y + dy); n++; break; } }
  let d = 0; for (let t = 0; t < 900 && d < (DUCKS[o.realm] || 0); t++) { const x = 60 + h(t, 3) * 640, y = 40 + h(t, 7) * 480; if (G.water(x, y) && (d === 0 || all.some((a) => a.k === "duck" && Math.hypot(a.hx - x, a.hy - y) < 26 && Math.hypot(a.hx - x, a.hy - y) > 11))) { add("duck", x, y); d++; } }
  const near = (g, x, y) => { let b = 1e9; for (const e of g.enemies || []) if (!e.dead && e.hp > 0) b = Math.min(b, Math.hypot(e.x - x, e.y - y)); return b; };
  const step = (a, g, t) => {
    if (HIDES.has(a.k) && door) {
      const pet = a.k === "dog" || a.k === "hound";
      if (!a.tick2 || t - a.tick2 > 0.3 || t < a.tick2) {
        a.tick2 = t; const r = Math.min(near(g, a.hx, a.hy), a.st === "in" ? 1e9 : near(g, a.x, a.y)); a.scared = r < SCARE[a.k];
        const alarm = all.some((b) => b.scared && HIDES.has(b.k));   // one sees them, the whole house runs
        if (r < BARK || alarm) { if (t - (a.fled ?? -99) > 3) a.alarmT = t; a.fled = t; }
        a.bark = pet && (a.st === "home" || a.st === "back") && r < BARK + 14;
        if (a.bark) { const e = g.enemies.filter((q) => !q.dead).reduce((p, q) => (Math.hypot(q.x - a.x, q.y - a.y) < Math.hypot(p.x - a.x, p.y - a.y) ? q : p)); a.face = e.x > a.x ? 1 : -1; }
        if (alarm && (a.st === "home" || a.st === "back") && (!pet || t - a.alarmT > 2.2)) { a.st = "hide"; a.route = way(a.x, a.y); [a.tx, a.ty] = a.route.shift(); a.bark = false; }
        else if (a.st === "in" && t - a.fled > 7 + a.s * 4) { a.st = "back"; a.route = way(a.hx, a.hy).reverse(); a.route.shift(); a.route.push([a.hx, a.hy]); [a.tx, a.ty] = a.route.shift(); }
      }
      if (a.st === "in") { a.last = t; return; }
      if ((a.st === "hide" || a.st === "back") && Math.hypot(a.tx - a.x, a.ty - a.y) < 1.2) { if (a.route && a.route.length) [a.tx, a.ty] = a.route.shift(); else if (a.st === "hide") { a.st = "in"; a.last = t; return; } }
      a.tick = a.st === "home" ? a.tick : t;
    }
    const dt = Math.min(0.1, Math.max(0, t - (a.last ?? t))); a.last = t; const go = GO[a.k];
    if (!a.tick || t - a.tick > 0.5 || t < a.tick) {
      a.tick = t; const r = near(g, a.x, a.y); if (r < 58 && !(door && HIDES.has(a.k))) { a.fled = t; if (go && a.st !== "run") { a.st = "run"; const e = g.enemies.reduce((p, q) => (Math.hypot(q.x - a.x, q.y - a.y) < Math.hypot(p.x - a.x, p.y - a.y) ? q : p)); const L = Math.hypot(a.x - e.x, a.y - e.y) || 1; [a.tx, a.ty] = a.wood || [a.hx + (a.x - e.x) / L * (a.yard ? 16 : 34), a.hy + (a.y - e.y) / L * (a.yard ? 8 : 22)]; } }
      else if (a.st === "run" && t - a.fled > 14) { a.st = "back"; a.tx = a.hx; a.ty = a.hy; }
      else if (a.wood && a.st !== "run") {   // the wood's rhythm: 34 s out, 10 s in among the trees
        const c = (t + a.s * 44) % 44, out = c < 34; [a.tx, a.ty] = out ? [a.hx + (h(Math.floor((t + a.s * 44) / 11), a.s) - 0.5) * 26, a.hy + (h(Math.floor((t + a.s * 44) / 11), a.s, 2) - 0.5) * 12] : a.wood; }
      else if (go && go[1] && a.st !== "run") { const q = Math.floor((t + a.s * 13) / (HIDES.has(a.k) ? 11 : a.k === "rabbit" ? 9 : 6.5)), R = a.k === "rabbit" ? 15 : a.k === "dog" || a.k === "hound" ? 20 : 11; a.tx = a.hx + (h(q, a.s) - 0.5) * 2 * R; a.ty = a.hy + (h(q, a.s, 1) - 0.5) * R; }   // a hen or a rabbit wanders a few steps and pecks again
    }
    const dx = a.tx - a.x, dy = a.ty - a.y, L = Math.hypot(dx, dy), v = go ? go[a.st === "run" || a.st === "hide" ? 3 : 1] : 0; a.mv = v > 0 && L > 0.6 && !(a.bark && a.st !== "hide"); if (a.mv) { const s = Math.min(L, v * dt); a.x += dx / L * s; a.y += dy / L * s; if (Math.abs(dx) > 1.2) a.face = dx > 0 ? 1 : -1; a.goT = (a.goT || 0) + dt * 1000; a.idleT = t; } else if (a.st === "back") a.st = "home";
  };
  const pic = (a, t) => {
    if (a.mv) { const c = GO[a.k][a.st === "run" || a.st === "hide" ? 2 : 0], n = `${a.k}_${c}`, [f0, fn] = LOOP[n] || [0, 16]; return [n, f0 + Math.floor((a.goT / MS[c]) * 16) % fn]; }
    if (a.bark) return [`${a.k}_bark`, Math.floor(((t * 1000 + a.s * 900) / MS.bark) * 16) % 16];
    const c = IDLE[a.k], ms = MS[c], P = ms + (c === "peck" ? 500 : c === "crow" ? 7000 : c === "tail" ? 2600 : 900) * (0.6 + a.s), q = ((t - (a.idleT || 0)) * 1000 + a.s * P * (a.idleT ? 0 : 1)) % P; return [`${a.k}_${c}`, q < ms ? Math.floor((q / ms) * 16) : 0];
  };
  const put = (ctx, a, t) => { const [n, f] = pic(a, t), fl = (a.face > 0) !== RIGHT.has(a.k), X = Math.round(a.x * 2), Y = Math.round(a.y * 2); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.scale(0.5, 0.5);
    if (a.k !== "duck") { const w = { deer: 26, stag: 20, sheep: 24, goat: 22, pig: 24, fox: 22, farmer: 22, wife: 18, child: 14, dog: 20, hound: 20 }[a.k] || (a.k === "chick" ? 8 : 13); ctx.fillStyle = "rgba(14,70,34,.34)"; ctx.fillRect(X - (w >> 1) + 1, Y - 1, w, 2); ctx.fillRect(X - (w >> 1) + 3, Y + 1, w - 4, 1); }
    if (door && (a.st === "hide" || a.st === "back") && Math.abs(a.x - door[0]) < 3) ctx.globalAlpha *= Math.min(1, Math.max(0.25, Math.ceil(Math.abs(a.y - door[1]) / 1.6) / 4));   // in at the door, out at the door
    ctx.translate(X, Y); if (fl) ctx.scale(-1, 1); ctx.drawImage(S[n], f * 64, 0, 64, 64, -32, -56, 64, 64); ctx.restore(); };
  return { all, list(list, g) { const t = g.time || 0; for (const a of all) { step(a, g, t); if (a.st === "in") continue; if ((g.towers || []).some((w) => Math.abs(w.x - a.x) < 20 && a.y > w.y - 16 && a.y < w.y + 10)) continue; list.push({ y: door && Math.abs(a.x - door[0]) < 40 && a.y > door[1] - 4 && a.y < door[2] + 1 && (a.st === "hide" || a.st === "back") && Math.abs(a.x - door[0]) < 3 ? door[2] + 0.5 : a.y, fn: () => put(ctx_, a, t) }); } }, use(c) { ctx_ = c; } };
}
let ctx_ = null;
