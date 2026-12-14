// Read the owner's drawings back (drawable.mjs): render each picture's strokes and pins over the REAL
// picture and print them in map units. Look at the renders before acting on a drawing.
//   NODE_PATH=$(npm root -g) node <skill>/scripts/draw-readback.cjs docs=<drawings.json> pics=<pics.json> [out=.shots/drawn]
// docs: the `drawings` collection as JSON (an array of documents, or of { id, data } rows as ArtifactData lists them).
// pics: what the page builder wrote beside the page: { "<pic id>": { file: "<png path>", rect: [x0, y0, x1, y1] } }
//       (rect in map units; omit it for a picture that is not a map window).
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return [a.slice(0, i), a.slice(i + 1)]; }));
const OUT = path.resolve(arg.out || path.join(process.cwd(), ".shots/drawn")); fs.mkdirSync(OUT, { recursive: true });
// docs may also be the DIRECTORY ArtifactData saved the collection into (out_dir/drawings): every *.json in it is read;
// prefix=<p> keeps only pictures whose id starts with it (one round's pictures).
const PICS = JSON.parse(fs.readFileSync(arg.pics, "utf8"));
const rows = fs.statSync(arg.docs).isDirectory()
  ? fs.readdirSync(arg.docs).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(fs.readFileSync(path.join(arg.docs, f), "utf8")))
  : JSON.parse(fs.readFileSync(arg.docs, "utf8"));
const docs = (Array.isArray(rows) ? rows : rows.docs || rows.documents || []).map((r) => r.data || r).filter((d) => d && d.pic && (!arg.prefix || d.pic.startsWith(arg.prefix)));
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const d of docs) {
    const pic = PICS[d.pic]; if (!pic) { console.log(`${d.pic}: no such picture in pics.json`); continue; }
    const strokes = d.strokes || [], pins = d.pins || [], R = pic.rect;
    const mu = (x, y) => R ? [Math.round(R[0] + x * (R[2] - R[0])), Math.round(R[1] + y * (R[3] - R[1]))] : [x, y];
    console.log(`\n=== ${d.pic} (sent ${d.at || "?"})${R ? `  map rect ${R.join(",")}` : ""}`);
    if (d.note) console.log(`note: ${d.note}`);
    if (!fs.existsSync(path.resolve(pic.file))) { console.log(`(picture file missing: ${pic.file}; strokes printed above only)`); }
    strokes.forEach((s, i) => {
      let x0 = 1, y0 = 1, x1 = 0, y1 = 0; for (let k = 0; k < s.p.length; k += 2) { x0 = Math.min(x0, s.p[k]); x1 = Math.max(x1, s.p[k]); y0 = Math.min(y0, s.p[k + 1]); y1 = Math.max(y1, s.p[k + 1]); }
      const n = s.p.length / 2, a = mu(s.p[0], s.p[1]), z = mu(s.p[s.p.length - 2], s.p[s.p.length - 1]);
      console.log(`stroke ${i + 1} ${s.c} w${s.w} ${n} pts: from ${a} to ${z}, box ${mu(x0, y0)} .. ${mu(x1, y1)}${Math.hypot(s.p[0] - s.p[s.p.length - 2], s.p[1] - s.p[s.p.length - 1]) < 0.03 && n > 8 ? " (closed: a ring round something)" : ""}`);
    });
    for (const pn of pins) console.log(`pin ${pn.n} at ${mu(pn.x, pn.y)}: ${pn.t || "(no text)"}`);
    const src = "data:image/png;base64," + fs.readFileSync(path.resolve(pic.file)).toString("base64");
    const png = await p.evaluate(async ([src, strokes, pins]) => {
      const im = new Image(); im.src = src; await im.decode();
      const W = Math.min(1600, im.naturalWidth), H = Math.round(W * im.naturalHeight / im.naturalWidth), c = document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, W, H); g.lineCap = g.lineJoin = "round"; const k = W / 700;
      for (const s of strokes) for (const pass of [0, 1]) {
        g.strokeStyle = pass ? s.c : (s.c === "#111111" ? "#fff" : "#000"); g.lineWidth = (pass ? s.w * 3 : s.w * 3 + 2.5) * k; g.globalAlpha = pass ? 1 : 0.55;
        g.beginPath(); g.moveTo(s.p[0] * W, s.p[1] * H); for (let i = 2; i < s.p.length; i += 2) g.lineTo(s.p[i] * W, s.p[i + 1] * H); if (s.p.length === 2) g.lineTo(s.p[0] * W + 0.01, s.p[1] * H); g.stroke();
      }
      g.globalAlpha = 1;
      for (const pn of pins) { const x = pn.x * W, y = pn.y * H; g.beginPath(); g.arc(x, y, 12 * k, 0, 6.2832); g.fillStyle = "#e5302a"; g.fill(); g.lineWidth = 2.5 * k; g.strokeStyle = "#fff"; g.stroke(); g.fillStyle = "#fff"; g.font = `700 ${Math.round(13 * k)}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(pn.n), x, y); }
      return c.toDataURL("image/png").slice(22);
    }, [src, strokes, pins]);
    const f = path.join(OUT, `drawn_${d.pic}.png`); fs.writeFileSync(f, Buffer.from(png, "base64")); console.log(`-> ${f}`);
  }
  await b.close();
})();
