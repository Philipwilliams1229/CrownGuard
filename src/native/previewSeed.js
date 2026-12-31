// A PREVIEW build's starting save. Only a build made with VITE_PREVIEW_SEED=1 loads this file (main.jsx); the real game
// never does. It asks at EVERY launch where to begin (owner, 2026-12-31: having won, there was no way back to the wave
// being tested): "Keep playing" leaves the save file in use alone, any other choice empties that file (never the other
// two, nor the settings) and writes that save: nothing for the Greenwood, else what an ordinary simulated player owns on arriving
// there (gold, castle works, stars, hall experience; preview-saves.json, from scripts/player/campaign.mjs --end). With
// three save files the owner can keep three chapters going at once. Plain keys, no game imports: the stores read theirs at load.
import saves from "./preview-saves.json";
import { inFile } from "../data/saveSlots.js";
const CHAPTERS = [["king", "Meet the Goblin King", "Greenwood 15, his wave next, army built"], ["warrens", "The Goblin Warrens", "Greenwood 15, from wave 1"], ["greenwood", "Greenwood Vale", "a brand-new game"], ["rime", "The Rimewater", "the Greenwood behind you"], ["rimelate", "The Rimewater, at Frostmere", "level 11: the Tusker here, the Harpooner next"], ["hollow", "The Hollowfen", "two chapters behind you"], ["iron", "The Iron Marches", "three chapters behind you"]];
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
export const seedPreview = () => new Promise((done) => {
  try { void localStorage.length; } catch { return done(); }      // no storage in this frame: start fresh
  const kept = !!(Object.keys(read("crownguard.campaign.v1")?.cleared || {}).length || read("crownguard.checkpoint.v1"));
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;z-index:99999;background:#20242c;color:#f0e6cc;font:18px/1.3 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px;box-sizing:border-box;overflow-y:auto";
  box.innerHTML = '<div style="font-weight:700;margin-top:auto">Preview: where do you want to begin?</div>';
  const grid = document.createElement("div"); grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;width:100%;max-width:760px;margin:0 auto"; box.append(grid);
  for (const [id, name, sub] of kept ? [["keep", "Keep playing", "your game, just as you left it"], ...CHAPTERS] : CHAPTERS) {
    const b = document.createElement("button"); b.type = "button"; b.dataset.chapter = id;
    b.style.cssText = "padding:12px;border:2px solid #b8923e;border-radius:6px;background:#2f3542;color:inherit;font:inherit;cursor:pointer";
    b.innerHTML = `<b>${name}</b><br><small>${sub}</small>`;
    b.onclick = () => {
      if (id !== "keep") try {
        for (const k of Object.keys(localStorage)) if (inFile(k)) localStorage.removeItem(k);
        for (const [k, v] of Object.entries(saves[id] || {})) localStorage.setItem(k, v);
      } catch { /* full or blocked: a new game */ }
      box.remove(); done();
    };
    grid.append(b);
  }
  const foot = document.createElement("small"); foot.textContent = kept ? "Any choice but Keep playing starts this save file over. The question comes back each time you open the preview." : "This question comes back each time you open the preview, so you can start a fight again."; foot.style.opacity = 0.7; foot.style.marginBottom = "auto"; box.append(foot);
  document.getElementById("root")?.append(document.createElement("i"));   // (index.html reloads a page whose root is still empty after 15 s)
  document.body.append(box);
});
