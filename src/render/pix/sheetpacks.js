// ============ THE FIGURES' FRAMES, IN PACKS ============
// A ready-drawn figure's data (./newheroes, ./newfoes, ./newunits) is a little about each clip and a great many frames:
// 6 MB of the game's script, and the title waited for all of it. In a BUILD scripts/lib/sheet-packs.mjs leaves in the
// code only that little, the frames the title draws, and each figure's standing frame (so every portrait and icon in every
// menu is there from the start), and moves the rest into a JSON file an army, fetched behind the title (boot.jsx) and poured
// into the holes it left (sheetdata.js). The dev server, the labs and Node use the data modules whole: PACKS is null there
// and everything below answers "here". scripts/packs-test.mjs checks that no frame and no foe is lost.
// A battle opens only once what it wears is in (ui/Muster.jsx).
import { PACKS } from "./packlist.js";
import { pour } from "./sheetdata.js";
import { getArt, tidyArt } from "../../native/artcache.js";
const ASKED = {}, HERE = new Set(), WITHOUT = new Set(), ears = new Set();
export const packHere = (name) => !PACKS || !PACKS[name] || HERE.has(name);
export const ALL_PACKS = PACKS ? Object.keys(PACKS) : [];
// Free Play may send, or summon, anyone ("all"); a campaign level its own army (scripts/packs-test.mjs holds the waves to it)
export const packsFor = (army) => (PACKS && PACKS[army] ? ["crown", army] : ALL_PACKS);

// true once the pack is in, false when it would not come (asked for three times); the next call asks afresh.
// (A push takes the last build's files away: `packGone`, so whoever waits knows that only a new page will do.)
let gone = false;
export const packGone = () => gone;
export const loadPack = (name) => {
  if (packHere(name)) return Promise.resolve(true);
  return (ASKED[name] ||= (async () => {
    for (let i = 0; i < 3; i++) {
      if (i) await new Promise((ok) => setTimeout(ok, 700 * i));
      try { pour(await getArt(PACKS[name], async (b) => JSON.parse(await b.text()), i > 0)); HERE.add(name); if (WITHOUT.delete(name)) tell(); return true; } catch (e) { gone ||= !!e.gone; console.warn("sheets:", name, String(e)); }
    }
    return false;
  })().finally(() => { delete ASKED[name]; }));
};
export const tidyPacks = (more = []) => tidyArt([...Object.values(PACKS || {}), ...more]);

// a battle that must go on without a pack: its figures wear their old look (pixrigs.js) until it does come
export const packLost = (name) => WITHOUT.has(name);
export const goWithout = (names) => { let n = 0; for (const p of names) if (!packHere(p) && !WITHOUT.has(p)) { WITHOUT.add(p); n++; } if (n) tell(); };
export const onPackLost = (fn) => { ears.add(fn); };
const tell = () => { for (const fn of ears) fn(); };
