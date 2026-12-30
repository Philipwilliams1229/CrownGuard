import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1180, height: 820 } })).newPage();
await p.goto("http://127.0.0.1:5173/", { waitUntil: "load" }); await p.waitForFunction(() => window.__cg, null, { timeout: 40000 });
await p.evaluate(() => window.__cg.startLevel(window.__cg.levelById("gw1"))); await p.waitForFunction(() => window.__cg.G.current?.phase, null, { timeout: 30000 }); await p.waitForTimeout(6000);
const r = await p.evaluate(() => { const c = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0]; return [c.width, c.height, c.toDataURL()]; });
console.log(r[0], r[1]); fs.writeFileSync(process.argv[2], Buffer.from(r[2].split(",")[1], "base64")); await b.close();
