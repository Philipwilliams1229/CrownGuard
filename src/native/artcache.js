// ============ PICTURES KEPT ACROSS PUSHES ============
// The armies' and the towers' pictures (render/pix/sheetpacks.js, newhalls/) are most of the game's bytes and few pushes
// touch them. Their names carry a hash of what is in them, so one once fetched is right for ever; but a browser keeps a
// file 10 minutes (GitHub Pages' word), then asks again, and the server's stamp on it may be new with every push though
// the file is not. So they are kept here, in the browser's own Cache Storage, and only a changed one comes down again.
//   getArt(url, read)   the file, read by `read(blob)` (a rejected read is a bad file: never kept, fetched afresh);
//                       a third word true: past the browser's own cache too (a second try)
//   tidyArt(urls)       once all are in: forget what this build does not use
// Nothing here is needed to play: no storage, or one that does not answer, and the file simply comes from the network. The
// iOS app holds its files, and a page under "Play offline" gets them from that copy (offline.js): neither keeps a second.
// (Asking for either store by name throws in a page shut in a frame, as a private preview is: hence the try.)
import { native } from "./app.js";
const NAME = "cg-art";
const nap = (ms, v) => new Promise((ok) => setTimeout(() => ok(v), ms));
const store = () => { try { return native || import.meta.env?.DEV || typeof caches === "undefined" ? null : caches; } catch { return null; } };
const offline = () => { try { return !!navigator.serviceWorker?.controller; } catch { return false; } };
const soon = (job, ms = 2000) => Promise.race([Promise.resolve().then(job), nap(ms)]).catch(() => undefined);   // (some WebKit storage calls never answered)
let box = null;
const open = () => (store() && !offline() ? (box ||= soon(() => store().open(NAME))) : null);

// the whole file, or an error: a line that goes QUIET for half a minute is dead, a slow one is only slow
const fetchBlob = async (url, afresh) => {
  const ctl = new AbortController();
  let quiet = 0;
  const heard = () => { clearTimeout(quiet); quiet = setTimeout(() => ctl.abort(), 30000); };
  heard();
  try {
    const r = await fetch(url, { signal: ctl.signal, priority: "low", ...(afresh ? { cache: "reload" } : {}) });   // (the map's tiles, if it is opened meanwhile, come first)
    if (!r.ok) throw Object.assign(new Error(`${r.status} ${url}`), { gone: r.status === 404 });
    if (!r.body?.getReader) return await r.blob();
    const parts = [], rd = r.body.getReader();
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); heard(); }
    return new Blob(parts, { type: r.headers.get("content-type") || "" });
  } finally { clearTimeout(quiet); }
};

export const getArt = async (url, read, afresh = false) => {
  const c = await open(), held = c && await soon(() => c.match(url));
  if (held) { try { return await read(await held.blob()); } catch { soon(() => c.delete(url)); } }
  const blob = await fetchBlob(url, afresh), out = await read(blob);
  if (c) soon(() => c.put(url, new Response(blob)));   // (a full phone: not kept, and no harm)
  return out;
};
export const tidyArt = async (urls) => {
  if (store() && offline()) return void soon(() => store().delete(NAME));
  const c = await open(), want = new Set(urls.map((u) => new URL(u, location.href).href));
  for (const q of (c && await soon(() => c.keys())) || []) if (!want.has(q.url)) soon(() => c.delete(q));
};
