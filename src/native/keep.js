// ============ SAVES ON A PHONE ============
// The game keeps everything in localStorage and reads it synchronously all
// over (campaign, profile, castle, settings: data/backup.js lists them). In
// the iOS app that storage lives in the web view's data, which iOS may clear
// when the phone runs low on space. So the app keeps a COPY of all of it in
// native Preferences (UserDefaults on iOS: never cleared, and in the phone's
// iCloud backup), refreshed a second after every change and whenever the
// player leaves the app, and puts it back at launch if the web view's
// storage was wiped.
//
// A wipe is told from "the player erased everything" by a stamp key: set at
// the first launch, never removed by the game, taken by a wipe with the rest.
// At launch: stamp there -> localStorage is the truth (the copy follows it);
// no stamp but a copy -> the copy is put back. Settings' Erase and Restore
// remove keys one by one, set the stamp themselves (data/backup.js) and reload:
// what the player chose stands, and nothing erased comes back.
//
// "No copy" is only ever what the store ANSWERED. Until it has (a phone low on
// space, the very one iOS wipes, can be slow or fail at a cold start), nothing
// is stamped and the copy is never written: a blank game must not replace the
// only good save. The launch waits READ_WAIT and goes on; the reading goes on
// behind it, and a copy that comes late is put back over the blank session and
// the page loaded again. If it never comes, the next launch asks again.
//
// The web build never keeps a copy (keepSaves returns at once). main.jsx
// waits for keepSaves before it imports the game, since every store reads
// its key once, when its module loads.

import { native, onAway } from "./app.js";

export const STAMP = "cg-keep";              // not "crownguard.*": a save code never carries it
const BEAT = "cg-beat";                      // the battle's heartbeat (crashlog.js), written every 10 s: no part of a save, so never
                                             // copied (each one sent the whole save again) nor put back (an old one reads as a crash)
const COPY = "crownguard.copy";              // the Preferences key (its own store, not localStorage)
const WAIT = 1000;                           // ms after a change before the copy is refreshed
const READ_WAIT = 3000;                      // ms the launch waits for the copy at most
const nap = (ms) => new Promise((r) => setTimeout(r, ms));

const allOf = (ls) => {
  const keys = {};
  for (let i = 0; i < ls.length; i++) {
    const k = ls.key(i);
    if (k != null && k !== STAMP && k !== BEAT) keys[k] = ls.getItem(k);
  }
  return keys;
};

// The whole mechanism, on any Storage and any async { get, set } store, so a
// test can drive it (scripts/keep-test.mjs). Resolves once the save is in
// localStorage; returns { flush, stop }. again(): load the page again (a copy that came late is in place).
export async function startKeeping(store, ls, away = () => () => {}, again = () => {}) {
  const proto = Object.getPrototypeOf(ls);
  const set = proto.setItem, remove = proto.removeItem, clear = proto.clear;
  let owed = false;                          // the store has not answered yet: its copy is not ours to write
  let shut = false;                          // a late copy is in place: nothing this session writes may touch it
  // the answer, taken: true if a save was put back. With no stamp, whatever lies here is a blank session's.
  const settle = (raw) => {
    let keys = null;
    try { keys = JSON.parse(raw)?.keys; } catch { /* a bad copy is no copy */ }
    const save = Object.entries(keys && typeof keys === "object" ? keys : {}).filter(([k, v]) => typeof v === "string" && k !== BEAT);
    if (save.length) for (const k of [...Object.keys(allOf(ls)), BEAT]) remove.call(ls, k);
    for (const [k, v] of save) set.call(ls, k, v);
    set.call(ls, STAMP, String(Date.now()));
    return save.length > 0;
  };
  if (ls.getItem(STAMP) == null) {
    // (a failed read is asked again: three times quickly, then every 1.5 s; one with no answer after 5 s too, in case
    // the ask itself was lost. 24 asks in all, and the first to answer counts, however late)
    const read = async () => {
      const asked = [];
      while (asked.length < 24) {
        asked.push(Promise.resolve().then(() => store.get()).then((raw) => ({ raw })));
        const got = await Promise.race([Promise.any(asked), nap(5000)]).catch(() => nap(asked.length < 4 ? 200 : 1500));
        if (got) return got;
      }
      return Promise.any(asked);
    };
    const answer = read();
    const got = await Promise.race([answer.catch(() => null), nap(READ_WAIT)]);
    if (got) settle(got.raw);
    else {
      owed = true;
      // (stamped meanwhile: the player restored a code or erased everything, and that is the save now)
      answer.then(({ raw }) => { if (ls.getItem(STAMP) == null && settle(raw)) { shut = true; again(); } else { owed = false; flush(); } })
        .catch(() => { /* no answer this session */ });
    }
  }

  let last = null, timer = 0;
  const flush = () => {
    clearTimeout(timer);
    timer = 0;
    if (owed) return Promise.resolve();
    const body = JSON.stringify({ v: 1, keys: allOf(ls) });
    if (body === last) return Promise.resolve();
    last = body;
    return Promise.resolve().then(() => store.set(body)).catch(() => { last = null; });
  };
  const soon = () => { if (!timer) timer = setTimeout(flush, WAIT); };

  // every write the game makes goes through these three
  const closed = (s) => shut && s === ls;
  proto.setItem = function (k, v) { if (closed(this)) return; set.call(this, k, v); if (this === ls && k !== BEAT) soon(); };
  proto.removeItem = function (k) { if (closed(this)) return; remove.call(this, k); if (this === ls && k !== BEAT) soon(); };
  proto.clear = function () { if (closed(this)) return; clear.call(this); if (this === ls) { if (!owed) set.call(ls, STAMP, String(Date.now())); soon(); } };
  const undoAway = away(flush);

  flush();
  return {
    flush,
    stop() {
      clearTimeout(timer);
      undoAway();
      proto.setItem = set;
      proto.removeItem = remove;
      proto.clear = clear;
    },
  };
}

export async function keepSaves() {
  if (!native) return;
  try {
    const { Preferences } = await import("@capacitor/preferences");
    const store = {
      get: () => Preferences.get({ key: COPY }).then((r) => r.value),
      set: (value) => Preferences.set({ key: COPY, value }),
    };
    await startKeeping(store, window.localStorage, onAway, () => location.reload());
  } catch (e) {
    console.warn("keepSaves: the save copy is off", e);   // the game still runs on localStorage
  }
}
