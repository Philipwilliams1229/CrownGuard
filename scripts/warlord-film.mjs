// The Troll Warlord's lab as a film: node scripts/warlord-film.mjs out=<file.mp4> secs=14 q="head=across&tough=1..." (warlord-lab.html film=1)
import { createRequire } from "node:module"; import fs from "node:fs"; import { execFileSync } from "node:child_process";
const { chromium } = createRequire(import.meta.url)("playwright"), a = Object.fromEntries(process.argv.slice(2).map((s) => { const i = s.indexOf("="); return [s.slice(0, i), s.slice(i + 1)]; })), dir = a.out + ".frames";
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(), p = await b.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message));
await p.goto(`http://127.0.0.1:${process.env.PORT || 5173}/warlord-lab.html?film=1&${a.q || ""}`); await p.waitForFunction(() => document.title === "READY", null, { timeout: 50000 });
for (let i = 0; i < (+a.secs || 14) * 30; i++) fs.writeFileSync(`${dir}/${String(i).padStart(4, "0")}.png`, Buffer.from((await p.evaluate(() => window.film(2))).split(",")[1], "base64"));
await b.close(); execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", `${dir}/%04d.png`, "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", a.out]); fs.rmSync(dir, { recursive: true, force: true }); console.log(a.out);
