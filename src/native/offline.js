// ============ PLAY OFFLINE ============
// Settings > Display > "Play offline" (owner, 2026-12-21: a flight; OFF for everyone unless they turn it on).
// On the web, turning it on registers a service worker (sw.js, written by vite.config.js's `offlineWorker` at
// build time with the list of every file the build made). It saves the whole game on this device, so the page
// opens with no internet. Online, the page still comes from the network first, so a push is seen as before
// (native/fresh.js); each new build saves itself again in the background. Turning it off unregisters the worker
// and deletes its copy. The iOS app carries its own files and the dev server has no build: neither offers it.
// On an iPhone the home-screen app and Safari keep separate copies: turn it on where you play.
import { native } from "./app.js";
import { prefs, onPrefs } from "../data/prefs.js";

const PREFIX = "cg-offline-";
const DONE = "__cg_offline_complete__";
// (in a page shut in a frame, even asking for the store's name throws, and the game would never start)
const storeHere = () => { try { return typeof caches !== "undefined"; } catch { return false; } };
export const offlineSupported = () =>
  !native && !import.meta.env.DEV && typeof navigator !== "undefined" && "serviceWorker" in navigator &&
  typeof window !== "undefined" && window.isSecureContext && storeHere();

let failed = false;   // the last save attempt failed (offline when it was turned on)
const listeners = new Set();
const tell = () => { for (const fn of listeners) fn(); };
export const onOffline = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

async function turnOn() {
  failed = false; tell();
  try {
    const reg = await navigator.serviceWorker.register("./sw.js");
    const sw = reg.installing || reg.waiting;
    if (sw) sw.addEventListener("statechange", () => { if (sw.state === "redundant") failed = !reg.active; tell(); });
    reg.update().catch(() => {});
    // a worker still installed from before (turned off and on in one session) never installs again: ask it to save
    const ready = await navigator.serviceWorker.ready;
    ready.active?.postMessage("cg-fill");
  } catch { failed = true; }
  tell();
}

async function turnOff() {
  failed = false;
  // only this game's own worker (the origin may hold other projects' workers)
  try { const r = await navigator.serviceWorker.getRegistration("./"); if (r) await r.unregister(); } catch { /* fine */ }
  try { for (const k of await caches.keys()) if (k.startsWith(PREFIX)) await caches.delete(k); } catch { /* fine */ }
  tell();
}

// at launch (boot.jsx) and whenever the switch moves
export function syncOffline() {
  if (!offlineSupported()) return;
  if (prefs.offline) turnOn(); else turnOff();
}
let was = prefs.offline;
onPrefs((p) => { if (p.offline !== was) { was = p.offline; syncOffline(); } });

// "unsupported" | "off" | "saving" | "ready" | "failed": "ready" = a whole build is saved on the device
// (any build: a page kept from before a push may be older than the copy its new worker saved)
export async function offlineStatus() {
  if (!offlineSupported()) return "unsupported";
  if (!prefs.offline) return "off";
  try {
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && await (await caches.open(k)).match(DONE)) return "ready";
  } catch { /* fall through */ }
  return failed ? "failed" : "saving";
}
