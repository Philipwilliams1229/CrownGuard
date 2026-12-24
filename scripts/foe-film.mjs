// A foe's crowd fighting a garrison as a film (foefilm-lab.html): node scripts/foe-film.mjs foe=thrall n=8 secs=6 out=<file.mp4>
import { createRequire } from "node:module"; import fs from "node:fs"; import { execFileSync } from "node:child_process";
const { chromium } = createRequire(import.meta.url)("playwright");
const a = Object.fromEntries(process.argv.slice(2).map((s) => s.split("="))), out = a.out || ".shots/film.mp4", secs = +(a.secs || 6), dir = out + ".frames";
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(), p = await b.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message));
const qs = new URLSearchParams(Object.fromEntries(Object.entries(a).filter(([k]) => !["out", "secs"].includes(k))));
await p.goto(`http://127.0.0.1:${process.env.PORT || 5173}/foefilm-lab.html?${qs}`); await p.waitForFunction(() => document.title === "READY", null, { timeout: 120000 });
console.log(JSON.stringify(await p.evaluate(() => window.info())));
for (let i = 0; i < secs * 30; i++) fs.writeFileSync(`${dir}/${String(i).padStart(4, "0")}.png`, Buffer.from((await p.evaluate(() => window.film(2))).split(",")[1], "base64"));
await b.close();
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", `${dir}/%04d.png`, "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", out]); console.log(out);
