// The Troll Warlord's lab, several runs side by side: node scripts/warlord-shot.mjs "tag=a&skip=60" "tag=b&head=up" ...  -> .shots/warlord_<tag>.png
import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch();
await Promise.all(process.argv.slice(2).map(async (q) => { const p = await b.newPage(); let bad; const fail = new Promise((r) => (bad = r)); p.on("pageerror", (e) => { console.log(q, "ERR", e.message); bad(); }); p.on("console", (m) => m.type() === "error" && console.log(q, m.text()));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 5173}/warlord-lab.html?${q}`); await Promise.race([fail, p.waitForFunction(() => document.title === "DONE", null, { timeout: 55000 }).catch(() => console.log(q, "timeout"))]); }));
await b.close(); console.log("ok");
