// A page of the heroes' and followers' game frames, every clip PLAYING, BEFORE | NOW, from the generated data
// (src/render/pix/newheroes/<name>.js) as the game draws it. Made for the old-style tinted lines (2026-12-14).
//   node scripts/hero-lines-page.mjs before=<dir of old newheroes modules> out=<dir>/index.html [title=...]
import zlib from "node:zlib"; import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const q = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return [a.slice(0, i), a.slice(i + 1)]; }));
const ALPHA = JSON.parse(fs.readFileSync(ROOT + "/src/render/pix/sheetfig.js", "utf8").match(/const ALPHA = ("[^"]*")/)[1]);
const FIGS = [["aldric", "Sir Aldric"], ["wren", "Wren"], ["osric", "Brother Osric"], ["hale", "Captain Hale"], ["ysolde", "Ysolde"],
  ["squire", "Aldric's squire"], ["archer", "Wren's archer"], ["templar", "Osric's templar"], ["watchman", "Hale's watchman"], ["apprentice", "Ysolde's apprentice"]];
const NAMES = { idle: "Standing", walk: "Walking sideways", front: "Walking toward us", back: "Walking away", attack: "Attacking", shoot: "Shooting", thrust: "Thrusting", cast: "Casting",
  slam: "Shield Slam", charge: "Valiant Charge", volley: "Arrow Volley", heart: "Heartseeker", sanctuary: "Sanctuary", consecrate: "Consecrate", sweep: "Halberd Sweep",
  spin: "Whirlwind", levy: "Sound the Levy", storm: "Chain Storm", thunder: "Thunderclap" };
const png = (W, H, buf) => {
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([len, td, crc]); };
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; buf.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const stripOf = (d, name) => {
  const c = d.clips[name], frs = c.frames || c.fi.map((i) => d.uf[i]), n = frs.length, W = c.w, H = c.h, buf = Buffer.alloc(W * n * H * 4);
  frs.forEach((s, fi) => { let p = 0; for (let i = 0; i < s.length;) { const ch = s[i++]; let k = 0; while (i < s.length && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) k = k * 10 + s.charCodeAt(i++) - 48; k = k || 1;
    if (ch !== ".") { const col = hex(d.pal[ALPHA.indexOf(ch)]); for (let j = 0; j < k; j++) { const x = (p + j) % W, y = Math.floor((p + j) / W), o = (y * W * n + fi * W + x) * 4; buf[o] = col[0]; buf[o + 1] = col[1]; buf[o + 2] = col[2]; buf[o + 3] = 255; } } p += k; } });
  return { src: "data:image/png;base64," + png(W * n, H, buf).toString("base64"), w: W, h: H, n, ms: c.ms };
};
const data = [];
for (const [k, label] of FIGS) {
  const now = (await import(`${ROOT}/src/render/pix/newheroes/${k}.js?${Date.now()}`)).default;
  const old = (await import(`${q.before}/${k}.js`)).default;
  data.push({ k, label, clips: Object.keys(now.clips).map((cn) => ({ name: cn, before: old.clips[cn] ? stripOf(old, cn) : null, now: stripOf(now, cn) })) });
}
const title = q.title || "Crownguard: the heroes with the old-style lines";
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="claude:search" content="Crownguard heroes and followers, every animation playing, dark navy line before and the old style's tinted lines now">
<style>
:root{--bg:#1d2027;--panel:#272b34;--line:#3a3f4b;--ink:#ece6d6;--dim:#a8a291;--gold:#d8ac40}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:1320px;margin:0 auto;padding:clamp(16px,3vw,36px) max(16px,env(safe-area-inset-left,0px));display:flex;flex-direction:column;gap:28px}
h1{font-size:clamp(24px,3.4vw,34px);line-height:1.15;margin:0;text-wrap:balance}h2{font-size:22px;margin:0}p{margin:0;max-width:75ch;color:var(--dim)}
nav{display:flex;flex-wrap:wrap;gap:8px}nav a{color:var(--ink);text-decoration:none;border:1px solid var(--line);border-radius:6px;padding:6px 10px;font-size:14px;background:var(--panel)}
.fig{display:flex;flex-direction:column;gap:12px;scroll-margin-top:12px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:10px 12px;display:flex;flex-direction:column;gap:8px}
.card b{font-size:14px}.pair{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}.one{display:flex;flex-direction:column;gap:4px;align-items:center}
.one span{font-size:12px;color:var(--dim)}canvas{image-rendering:pixelated;background:#82b256;border-radius:3px;max-width:100%}
.now span{color:var(--gold)}
</style></head><body><div class="wrap">
<header style="display:flex;flex-direction:column;gap:10px"><div style="color:var(--dim);font-size:14px">Crownguard: the five heroes and their followers</div>
<h1>Every animation, with the old style's lines</h1>
<p>The left of each pair is the game as it was this morning (one dark navy line round everything); the right, marked NOW, is what the game draws now: each border pixel a darker shade of the part it touches, a touch lighter on the sunny edge, with no red cast (steel gets a neutral line, Osric's brown a dark umber, Hale's blue a deep blue, Ysolde's violet an indigo). Eyes and lashes stay dark, and Sir Aldric's visor slit is black. Everything plays at full speed; the small picture under each is game size.</p>
<nav>${data.map((f) => `<a href="#${f.k}">${f.label}</a>`).join("")}</nav></header>
${data.map((f) => `<section class="fig" id="${f.k}"><h2>${f.label}</h2><div class="grid">${f.clips.map((c, i) => `<div class="card"><b>${NAMES[c.name] || c.name}</b><div class="pair">${c.before ? `<div class="one"><canvas data-f="${f.k}" data-c="${i}" data-w="before"></canvas><canvas data-f="${f.k}" data-c="${i}" data-w="before" data-z="1"></canvas><span>before</span></div>` : ""}<div class="one now"><canvas data-f="${f.k}" data-c="${i}" data-w="now"></canvas><canvas data-f="${f.k}" data-c="${i}" data-w="now" data-z="1"></canvas><span>NOW</span></div></div></div>`).join("")}</div></section>`).join("")}
</div><script>
const DATA=${JSON.stringify(Object.fromEntries(data.map((f) => [f.k, f.clips])))};
const imgs=new Map(),cvs=[...document.querySelectorAll("canvas")];
const hs=Math.max(...Object.values(DATA).flat().map(c=>c.now.h));
for(const cv of cvs){const c=DATA[cv.dataset.f][+cv.dataset.c],s=c[cv.dataset.w];const z=cv.dataset.z?1:Math.max(2,Math.min(4,Math.floor(260/Math.max(s.w,1))));cv.width=s.w*z;cv.height=s.h*z;cv._s=s;cv._z=z;
 if(!imgs.has(s.src)){const im=new Image();im.src=s.src;imgs.set(s.src,im);}cv._im=imgs.get(s.src);}
function tick(t){for(const cv of cvs){const s=cv._s,im=cv._im;if(!im.complete)continue;const f=Math.floor(t/s.ms*s.n)%s.n,g=cv.getContext("2d");g.imageSmoothingEnabled=false;g.clearRect(0,0,cv.width,cv.height);g.drawImage(im,f*s.w,0,s.w,s.h,0,0,s.w*cv._z,s.h*cv._z);}requestAnimationFrame(tick);}
requestAnimationFrame(tick);
</script></body></html>`;
fs.mkdirSync(q.out.replace(/\/[^/]*$/, ""), { recursive: true });
fs.writeFileSync(q.out, html);
console.log(q.out, (html.length / 1048576).toFixed(1) + " MB");
