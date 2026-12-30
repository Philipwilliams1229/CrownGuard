// The iPhone home-screen app that opens one status bar short (owner, 2026-12-30: a dead strip along the bottom on
// every other launch, 62 of the screen's 402 px: the height of the status bar the phone has when held UPRIGHT).
//
// iOS sizes a home-screen app's page before it has settled which way the phone is turned, and with the see-through
// status bar it can leave the upright bar's height off a page lying on its side (the WebKit bug 301108 family; the
// iPad's strip in index.html is the same fault, but there on every launch). Nothing can be drawn in the strip: only
// iOS can grow the page, and it does when the page itself is as tall as the glass and not clipped. That is index.html's
// `html.cg-tall`. It can't simply stay on: on a phone that opened right it pushed the whole HUD down a status bar's
// height (2026-10-01). So: measure, put it on only while the page is short, and if iOS then claims a status bar along
// the top of a phone on its side (there is none), try once without it.
//
// Started by main.jsx, before the game is fetched, so the title is usually laid out once, at the right size. What it
// did goes in localStorage `cg-screen`, which the crash report carries (native/crashlog.js).
// `node scripts/screen-test.mjs` plays each case on a made-up iPhone; only a real one can say what iOS answers.

const LOG = "cg-screen", KEEP = 6;
const EVERY = 200, WATCH = 5000;   // ms: how often it looks, and for how long after a launch, a turn or a return
const TRIES = 3;                   // how many times a launch the rule is tried when iOS does not answer it
const GIVE = 3000;                 // ms iOS is given to answer (0.4 - 0.9 s where others have measured it)

const root = () => document.documentElement;
const phone = () => window.navigator.standalone === true && Math.min(screen.width, screen.height) < 600;   // (`standalone` is iOS's own; a Safari tab says false)
const onSide = () => window.innerWidth > window.innerHeight;
// px the page is short of the glass; 0 when it fits, or when this is no launch fault (a keyboard, half a turn).
// iOS keeps screen.width / height as the phone stands upright, whichever way it is held.
const missing = () => {
  const a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height);
  if (Math.abs(window.innerWidth - (onSide() ? b : a)) > 2) return 0;
  const d = (onSide() ? a : b) - window.innerHeight;
  return d >= 12 && d <= 90 ? d : 0;
};
let probe = null;
const topPad = () => {
  if (!probe) {
    probe = document.createElement("div");
    probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top)";
    document.body.appendChild(probe);
  }
  return parseFloat(getComputedStyle(probe).paddingTop) || 0;
};

let row = null;
const note = (what) => {
  try {
    const list = (JSON.parse(localStorage.getItem(LOG) || "null") || []).filter((r) => r.at !== row?.at);
    if (!row) row = { at: new Date().toISOString(), kind: "short-screen", steps: [] };
    if (row.steps.length < 12) row.steps.push({ ms: Math.round(performance.now()), what, page: `${window.innerWidth}x${window.innerHeight}`, glass: `${screen.width}x${screen.height}`, top: topPad() });
    localStorage.setItem(LOG, JSON.stringify([...list, row].slice(-KEEP)));
  } catch { /* full or blocked: only the note is lost */ }
};

export function fillGlass() {
  if (!phone()) return;
  let tall = false, since = 0, was = 0, tries = 0, letGo = false, until = 0, timer = 0;
  const set = (on) => { tall = on; since = performance.now(); root().classList.toggle("cg-tall", on); };
  const look = () => {
    const now = performance.now(), gap = missing(), again = gap && gap === was;   // (short on two looks running: not half a turn)
    was = gap;
    if (!tall && again && tries < TRIES) { note("short"); tries++; set(true); until = Math.max(until, now + GIVE + 1000); }
    else if (tall && again && now - since > GIVE) { note("no answer"); set(false); }
    else if (tall && !gap && since) {
      // iOS grew the page. Let its new sizes settle, then see that it brought no status bar with it
      if (now - since < 600) { until = Math.max(until, now + 1000); }
      else {
        since = 0; tries = 0; note("filled");
        if (onSide() && topPad() > 0 && !letGo) { letGo = true; note("bar on top: without the rule"); set(false); until = now + 2000; }
      }
    }
    timer = now < until ? setTimeout(look, EVERY) : 0;
  };
  const watch = () => { until = performance.now() + WATCH; if (!timer) look(); };
  for (const ev of ["resize", "orientationchange", "pageshow"]) window.addEventListener(ev, watch);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) watch(); });
  watch();
}
