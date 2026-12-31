import { createRequire } from "module"; import fs from "fs"; const { chromium } = createRequire("/home/user/CrownGuard/")("playwright");
const b = await chromium.launch(); const p = await b.newPage(); p.on("pageerror", e => console.log("ERR", e.message));
await p.goto("http://127.0.0.1:5177/works-lab.html?works=ballista:1&frames=1&tag=btx"); await p.waitForFunction(() => /saved/i.test(document.querySelector("#status")?.textContent || ""), null, { timeout: 60000 });
const url = await p.evaluate(async () => {
  const m = await import("/src/render/pix/newunits/castleballista.js");
  const RATE = 6600, N = 66, W = 54, H = 44, cv = document.createElement("canvas"); cv.width = W * 2 * 9; cv.height = H * 2 * N; const c = cv.getContext("2d"); c.imageSmoothingEnabled = false;
  for (let f = 0; f < N; f++) for (let k = 0; k < 9; k++) { c.setTransform(2, 0, 0, 2, k * W * 2, f * H * 2); m.drawGateBallista(c, [28, 38], k / 3 | 0, ["level", "up", "down"][k % 3], f * 100, RATE, f * 0.1); }
  return cv.toDataURL("image/png");
});
fs.writeFileSync("film.png", Buffer.from(url.slice(22), "base64")); await b.close();
