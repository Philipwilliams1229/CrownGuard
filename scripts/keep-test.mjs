// Checks src/native/keep.js, the iOS app's save copy, on a fake localStorage
// and a fake native store: a fresh install, a wipe put back, an erase that
// stays erased, clear(), a store that never answers, one that answers late
// or fails first (its copy must live through that), and a save restored or
// erased before it has answered.
//   node scripts/keep-test.mjs
import { startKeeping, STAMP } from "../src/native/keep.js";
import { restoreSave, eraseAll } from "../src/data/backup.js";

class Store {
  constructor() { this.m = new Map(); }
  get length() { return this.m.size; }
  key(i) { return [...this.m.keys()][i] ?? null; }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.m.set(k, String(v)); }
  removeItem(k) { this.m.delete(k); }
  clear() { this.m.clear(); }
}
const native = () => {
  const n = { value: null, get: async () => n.value, set: async (v) => { n.value = v; } };
  return n;
};
const copyOf = (n) => (n.value ? JSON.parse(n.value).keys : null);
let fails = 0;
const check = (what, ok) => { console.log(`${ok ? "ok  " : "FAIL"} ${what}`); if (!ok) fails++; };

// a fresh install
let ls = new Store(), n = native();
let k = await startKeeping(n, ls);
check("fresh: stamp set", ls.getItem(STAMP) != null);
await k.flush();
check("fresh: empty copy kept", JSON.stringify(copyOf(n)) === "{}");

// the game saves
ls.setItem("crownguard.campaign", "{\"won\":3}");
ls.setItem("cg-type", "tidy3");
await k.flush();
check("save: copy follows", copyOf(n)["crownguard.campaign"] === "{\"won\":3}" && copyOf(n)["cg-type"] === "tidy3");
check("save: stamp not in the copy", !(STAMP in copyOf(n)));
k.stop();

// iOS wipes the web view's storage; the app launches again
ls = new Store();
k = await startKeeping(n, ls);
check("wipe: save put back", ls.getItem("crownguard.campaign") === "{\"won\":3}" && ls.getItem("cg-type") === "tidy3");
check("wipe: stamp set again", ls.getItem(STAMP) != null);
k.stop();

// the player erases everything; the page reloads before the copy catches up
ls.removeItem("crownguard.campaign");
ls.removeItem("cg-type");
const before = n.value;
k = await startKeeping(n, ls);
check("erase: nothing comes back", ls.getItem("crownguard.campaign") == null && ls.getItem("cg-type") == null);
await k.flush();
check("erase: copy follows", before !== n.value && JSON.stringify(copyOf(n)) === "{}");

// clear() keeps the stamp
ls.setItem("crownguard.x", "1");
ls.clear();
check("clear: stamp stays", ls.getItem(STAMP) != null);
await k.flush();
check("clear: copy empty", JSON.stringify(copyOf(n)) === "{}");
k.stop();

// writes after stop() are not watched
ls.setItem("crownguard.y", "2");
check("stop: hooks gone", Object.getPrototypeOf(ls).setItem === Store.prototype.setItem);

// a native store that never answers still lets the game launch
const t0 = Date.now();
const hang = { get: () => new Promise(() => {}), set: () => new Promise(() => {}) };
k = await startKeeping(hang, new Store());
check(`hang: launch goes on (${Date.now() - t0} ms)`, Date.now() - t0 < 4000);
k.stop();

// a wiped phone whose native store is slow or fails at launch: the good copy is never written over by the blank game,
// and it is put back as soon as it answers (this session if it can, else at the next launch)
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const FULL = JSON.stringify({ v: 1, keys: { "crownguard.campaign": "FULL", "crownguard.profile": "FULLP" } });
const whole = (o) => o && o["crownguard.campaign"] === "FULL" && o["crownguard.profile"] === "FULLP";
const lsOf = (s) => Object.fromEntries([...s.m].filter(([key]) => key !== STAMP));
const slow = (get) => { const st = { value: FULL, set: async (v) => { st.value = v; } }; let i = 0; st.get = () => get(i++, st); return st; };

n = slow((i, st) => (i < 2 ? Promise.reject(new Error("busy")) : Promise.resolve(st.value))); ls = new Store();
k = await startKeeping(n, ls); await k.flush();
check("fails twice, then answers: save put back before the game starts", whole(lsOf(ls)) && whole(copyOf(n)));
k.stop();

let again = 0;
n = slow((i, st) => new Promise((r) => setTimeout(() => r(st.value), 3600))); ls = new Store();
k = await startKeeping(n, ls, undefined, () => { again++; });
ls.setItem("crownguard.profile", "BLANK"); ls.setItem("crownguard.checkpoint", "BLANK");   // what the blank game writes
await k.flush();
check("answers late: the copy is left alone meanwhile", whole(copyOf(n)) && ls.getItem(STAMP) == null && !again);
await nap(800);
check("answers late: save put back, page loaded again once", whole(lsOf(ls)) && !("crownguard.checkpoint" in lsOf(ls)) && ls.getItem(STAMP) != null && again === 1);
ls.setItem("crownguard.profile", "BLANK"); ls.removeItem("crownguard.campaign"); await k.flush();   // the blank game, on its way out
check("answers late: the leaving game can't write over it", whole(lsOf(ls)) && whole(copyOf(n)));
k.stop();

n = slow((i) => (i < 1 ? new Promise(() => {}) : Promise.resolve(null))); ls = new Store();
k = await startKeeping(n, ls);
ls.setItem("crownguard.profile", "BLANK"); await k.flush(); k.stop();
check("no answer all session: the copy is left alone", whole(copyOf(n)) && ls.getItem(STAMP) == null);
n.get = async () => n.value;
k = await startKeeping(n, ls); await k.flush();
check("no answer all session: the next launch puts the save back over the blank one", whole(lsOf(ls)) && whole(copyOf(n)));
k.stop();

// a save code restored, or everything erased, before the copy has answered: the player's choice stands at the next launch
for (const [what, act, want] of [["restore", () => restoreSave({ keys: { "crownguard.campaign": "CODE" } }), "CODE"], ["erase", () => eraseAll(), null]]) {
  n = slow(() => new Promise(() => {})); ls = globalThis.localStorage = new Store();
  k = await startKeeping(n, ls);
  ls.setItem("crownguard.profile", "BLANK"); act(); await k.flush(); k.stop();
  n.get = async () => n.value;
  k = await startKeeping(n, ls); await k.flush(); k.stop();
  check(`${what} before the copy answers: it stands`, ls.getItem("crownguard.campaign") === want && (copyOf(n)["crownguard.campaign"] ?? null) === want && ls.getItem("crownguard.profile") == null);
}

n = slow((i, st) => (i < 1 ? new Promise(() => {}) : Promise.resolve(st.value))); ls = new Store(); again = 0;
k = await startKeeping(n, ls, undefined, () => { again++; }); await nap(2500);
check("the first ask is lost: asked again, save put back", whole(lsOf(ls)) && whole(copyOf(n)) && again === 1);
k.stop();

n = slow(() => new Promise((r) => setTimeout(() => r(null), 3300))); n.value = null; ls = new Store(); again = 0;
k = await startKeeping(n, ls, undefined, () => { again++; });
ls.setItem("crownguard.campaign", "NEW"); await nap(500); await k.flush();
check("a fresh install that answers late: kept from then on, no reload", copyOf(n)?.["crownguard.campaign"] === "NEW" && ls.getItem("crownguard.campaign") === "NEW" && ls.getItem(STAMP) != null && !again);
k.stop();

// the battle's heartbeat (crashlog.js, every 10 s) is no part of the save: no copy for it, none in the copy, none put back
let sets = 0;
n = { value: JSON.stringify({ v: 1, keys: { "crownguard.campaign": "FULL", "cg-beat": "OLD", "cg-crash": "LOG" } }), get: async () => n.value, set: async (v) => { sets++; n.value = v; } }; ls = new Store();
k = await startKeeping(n, ls); await nap(20);
check("heartbeat: an old one is not put back, the crash log is", ls.getItem("cg-beat") == null && ls.getItem("cg-crash") === "LOG" && ls.getItem("crownguard.campaign") === "FULL");
sets = 0;
ls.setItem("cg-beat", "1"); ls.setItem("cg-beat", "2"); ls.removeItem("cg-beat"); await nap(1300);
check("heartbeat: beating writes no copy", sets === 0);
ls.setItem("cg-beat", "3"); ls.setItem("crownguard.campaign", "MORE"); await nap(1300);
check("heartbeat: a real change is copied once, without it", sets === 1 && copyOf(n)["crownguard.campaign"] === "MORE" && !("cg-beat" in copyOf(n)));
k.stop();

console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
