// The hero tray concept round (art/briefs/hero-tray.md): shoots herotray-lab.html (the real game with an option's
// foot) on a phone and an iPad in every state the round compares. Out: .shots/ht_<opt>_<size>_<case>.png (2x).
//   node scripts/herotray-render.mjs opt=a [only=phone|ipad] [cases=n2-idle,n3-fight]
import { createRequire } from "node:module";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const opt = q.opt || "today";
const { chromium } = (() => { for (const r of ["/opt/node22/lib/node_modules/", "/usr/lib/node_modules/", "/usr/local/lib/node_modules/"]) { try { return createRequire(r)("playwright"); } catch {} } throw new Error("no playwright"); })();
const ROOT = new URL("..", import.meta.url).pathname;
const CASES = {
  phone: ["n1-idle", "n2-idle", "n3-fight", "n4-idle", "n2-dead", "n2-aim", "n2-menu", "n1-idle-nomasons",
    // the owner (2026-12-11): every count with a hero raised and his abilities open
    "n1-menu", "n3-menu", "n4-menu", "n4-aim", "n5-idle", "n5-fight", "n5-menu", "n5-aim", "n5-dead"],
  ipad: ["n1-idle", "n3-fight", "n2-menu", "n1-menu", "n4-menu", "n5-idle", "n5-menu"],
};
const SIZES = { phone: [844, 390, true], ipad: [1180, 820, false] };
const want = q.cases ? new Set(q.cases.split(",")) : null;
const b = await chromium.launch();
for (const size of q.only ? [q.only] : ["phone", "ipad"]) {
  const [w, h, touch] = SIZES[size];
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: touch });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("pageerror:", e.message));
  p.on("console", (m) => { if (m.type() === "error") console.log("console.error:", m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:5173/herotray-lab.html?opt=${opt}&gold=3000`);
  await p.waitForFunction(() => window.__footReady, null, { timeout: 60000 });
  for (const c of CASES[size]) {
    if (want && !want.has(c)) continue;
    const [nn, state, extra] = c.split("-");
    await p.evaluate((s) => window.setFoot(s), { n: +nn.slice(1), state, masons: extra !== "nomasons", sel: 0 });
    await p.waitForTimeout(500);
    const file = `${ROOT}.shots/ht_${opt}_${size}_${c}.png`;
    await p.screenshot({ path: file });
    console.log(file);
  }
  await ctx.close();
}
await b.close();
