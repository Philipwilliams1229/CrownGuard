// ============ SAVE BACKUP ============
// The whole save, as one line of text the player can copy to another device
// (the Settings window's Progress tab). A save is every localStorage key the
// game owns: "crownguard.*" (campaign, profile, sandbox, sound, prefs, hero)
// and "cg-type". A new key under "crownguard." is carried with no change here.
//
// The code is HEAD + base64 of { game, v, at, keys: { key: raw string } }.
// Restoring replaces this device's save whole; the caller reloads the page,
// since every store reads its key once at load.

import { SLOTS } from "./saveSlots.js";
import { STAMP } from "../native/keep.js";

const HEAD = "CROWNGUARD-SAVE:";
const own = (k) => k.startsWith("crownguard.") || k === "cg-type";

// Restore and Erase are the player's word on what this device holds: stamped, so the iOS app's native copy can't come
// back over it at the next launch, even one that hasn't been read yet (native/keep.js; the stamp means nothing on the web).
const stamp = () => { try { localStorage.setItem(STAMP, String(Date.now())); } catch { /* no room for it: the save matters more */ } };

function ownKeys() {
  const out = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && own(k)) out.push(k);
  }
  return out;
}

const toB64 = (s) => { let bin = ""; for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b); return btoa(bin); };
const fromB64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)));

export function makeSaveCode() {
  const keys = {};
  for (const k of ownKeys()) keys[k] = localStorage.getItem(k);
  return HEAD + toB64(JSON.stringify({ game: "crownguard", v: 1, at: new Date().toISOString(), keys }));
}

// Read a pasted code: { at, keys } or throw an Error with a message fit to
// show the player. Forgiving about what comes with it: a share sheet's title
// or a note's text before it, words after it ("Sent from my iPhone"), invisible
// characters a phone's paste slips in, the code pasted twice, a changed case in
// the head, or the head left off.
export function readSaveCode(text) {
  const t = String(text || "").replace(/[\s\u200B-\u200D\u2060\uFEFF]+/g, "");
  if (!t) throw new Error("Paste a save code first.");
  const at = t.toUpperCase().indexOf(HEAD);
  const rest = at >= 0 ? t.slice(at + HEAD.length) : t;
  const next = rest.toUpperCase().indexOf("CROWNGUARD");   // a second copy's head
  const body = (next >= 0 ? rest.slice(0, next) : rest).match(/^[A-Za-z0-9+/]+=*/);
  let data;
  try {
    // words after a code are base64 letters too, so they decode as rubbish behind it: a code's JSON always ends with
    // the last key's text and two braces (`keys` is its last field), and is read to there. (One letter over a
    // multiple of four is never part of a code.)
    let b = body[0];
    if (b.length % 4 === 1) b = b.slice(0, -1);
    const s = fromB64(b), end = s.lastIndexOf('"}}');
    data = JSON.parse(end < 0 ? s : s.slice(0, end + 3));
  } catch {
    throw new Error(at >= 0 ? "That code is damaged: copy the whole of it and try again." : "That isn't a Crownguard save code.");
  }
  if (!data || data.game !== "crownguard" || !data.keys || typeof data.keys !== "object") throw new Error("That isn't a Crownguard save code.");
  const keys = {};
  for (const [k, v] of Object.entries(data.keys)) if (own(k) && typeof v === "string") keys[k] = v;
  if (!Object.keys(keys).length) throw new Error("That save code is empty.");
  return { at: data.at, keys };
}

// A code made before save files (no SLOTS in it) goes into the file in use
// and leaves the other two save files alone (data/saveSlots.js).
// If the device refuses a write half way (no room), everything that was here is put back, and the error goes on.
export function restoreSave(save) {
  const keepFiles = !(SLOTS in save.keys), old = {};
  for (const k of ownKeys()) old[k] = localStorage.getItem(k);
  const lay = (keys) => { for (const [k, v] of Object.entries(keys)) localStorage.setItem(k, v); };
  try {
    for (const k of ownKeys()) if (!(keepFiles && k === SLOTS)) localStorage.removeItem(k);
    lay(save.keys);
  } catch (err) {
    for (const k of ownKeys()) localStorage.removeItem(k);
    lay(old);
    throw err;
  }
  stamp();
}

// Everything the game remembers, gone: progress, stars, settings, all three save files.
export function eraseAll() {
  for (const k of ownKeys()) localStorage.removeItem(k);
  stamp();
}
