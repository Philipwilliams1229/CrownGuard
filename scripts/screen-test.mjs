// SCREEN TEST: the iPhone home-screen app that opens one status bar short (src/ui/fullGlass.js), on a made-up iPhone.
//
//   node scripts/screen-test.mjs [shots=<dir>]     the dev server on 5173, or CG_DEV=http://127.0.0.1:5208 (a built copy too)
//
// Chromium has no such fault, so this plays iOS's part: a page 340 px tall on a glass of 402, which grows `ms` after the page turns
// tall (html.cg-tall), or never does, or grows and then claims a status bar along the top. It proves what the GAME does about each; that
// iOS really answers so was measured on an iPad mini (public/vp.html) and by others on iPhones, not here.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";

const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split(/=(.*)/s).slice(0, 2)));
const BASE = (process.env.CG_DEV || "http://127.0.0.1:5173").replace(/\/$/, "");
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
if (arg.shots) mkdirSync(arg.shots, { recursive: true });

const GLASS = 402, SHORT = 340;
const CASES = [
  { name: "short, iOS answers", short: true, ms: 600, page: GLASS, tall: true },
  { name: "short, iOS never answers", short: true, ms: 0, page: SHORT, tall: false },
  { name: "short, then a bar on top that goes without the rule", short: true, ms: 500, bar: true, page: GLASS, tall: false },
  { name: "short, a bar on top, short again without the rule", short: true, ms: 500, bar: true, relapse: true, page: GLASS, tall: true },
  { name: "short, a bar on top that never goes", short: true, ms: 500, bar: true, stuck: true, page: GLASS, tall: false },
  { name: "opened right", short: false, page: GLASS, tall: false, quiet: true },
  { name: "a Safari tab", short: true, tab: true, ms: 500, page: SHORT, tall: false, quiet: true },
];
const browser = await chromium.launch();
let bad = 0;
const play = async (c, i) => {
  const ctx = await browser.newContext({ viewport: { width: 874, height: c.short ? SHORT : GLASS }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  const bar = (top) => cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, left: 62, right: 62, bottom: 20 } });
  await bar(0);
  let sets = 0;
  await page.exposeFunction("__ios", async (tall) => {
    sets++;
    if (!c.ms) return;
    await new Promise((r) => setTimeout(r, c.ms));
    if (tall) { if (c.bar) await bar(62); await page.setViewportSize({ width: 874, height: GLASS }); }
    else { if (!c.stuck) await bar(0); if (c.relapse) await page.setViewportSize({ width: 874, height: SHORT }); }
  });
  await page.addInitScript((tab) => {
    Object.defineProperty(screen, "width", { get: () => 402 }); Object.defineProperty(screen, "height", { get: () => 874 });
    if (!tab) Object.defineProperty(navigator, "standalone", { get: () => true });
    let was = false;
    new MutationObserver(() => { const t = document.documentElement?.classList.contains("cg-tall"); if (t !== was) { was = t; window.__ios(t); } }).observe(document, { subtree: true, attributes: true, attributeFilter: ["class"] });
  }, !!c.tab);
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForFunction(() => /FREE PLAY/i.test(document.body.innerText), null, { timeout: 60000 });
  await page.waitForTimeout(c.ms === 0 && c.short ? 16000 : 6500);
  const got = await page.evaluate(() => ({ page: innerHeight, pad: (() => { const d = document.createElement("i"); d.style.cssText = "position:fixed;padding-top:var(--safe-top)"; document.body.append(d); const v = getComputedStyle(d).paddingTop; d.remove(); return v; })(), root: Math.round(document.getElementById("root").getBoundingClientRect().height), tall: document.documentElement.classList.contains("cg-tall"), scroll: scrollY, log: JSON.parse(localStorage.getItem("cg-screen") || "[]") }));
  const ok = got.page === c.page && got.root === c.page && got.tall === c.tall && got.pad === "0px" && !got.scroll && !errs.length && (c.quiet ? !got.log.length && !sets : got.log.length === 1);
  if (!ok) bad++;
  console.log(`${ok ? "ok   " : "FAULT"} ${c.name}: page ${got.page}, root ${got.root}, rule ${got.tall ? "on" : "off"}, switched ${sets}x, top kept clear ${got.pad}  [${got.log.flatMap((r) => r.steps.map((s) => `${s.what} ${s.page} top ${s.top}`)).join(" | ")}] ${errs.join(" ")}`);
  if (arg.shots) await page.screenshot({ path: `${arg.shots}/screen_${i}.png` });
  await ctx.close();
};
// three at a time (each in a context of its own), the longest first: about half a minute in all
const queue = [...CASES.entries()].sort((a, b) => !!a[1].ms - !!b[1].ms);
await Promise.all([0, 1, 2].map(async () => { for (let q; (q = queue.shift());) await play(q[1], q[0]); }));
await browser.close();
process.exit(bad ? 1 : 0);
