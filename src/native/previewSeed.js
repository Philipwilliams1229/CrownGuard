// A PREVIEW build's starting save. Only a build made with VITE_PREVIEW_SEED=1 loads this file (main.jsx); the real game
// never does. Whenever the save file in use is empty (the first launch, or a NEW GAME in Save Files) it asks which chapter
// to begin at and writes that save: nothing for the Greenwood, else what an ordinary simulated player owns on arriving
// there (gold, castle works, stars, hall experience; preview-saves.json, from scripts/player/campaign.mjs --end). With
// three save files the owner can keep three chapters going at once. Plain keys, no game imports: the stores read theirs at load.
import saves from "./preview-saves.json";
const CHAPTERS = [["king", "Meet the Goblin King", "Greenwood 15, his wave next, army built"], ["warrens", "The Goblin Warrens", "Greenwood 15, from wave 1"], ["greenwood", "Greenwood Vale", "a brand-new game"], ["rime", "The Rimewater", "the Greenwood behind you"], ["rimelate", "The Rimewater, at Frostmere", "level 11: the Tusker here, the Harpooner next"], ["hollow", "The Hollowfen", "two chapters behind you"], ["iron", "The Iron Marches", "three chapters behind you"]];
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
export const seedPreview = () => new Promise((done) => {
  try {
    const camp = read("crownguard.campaign.v1");
    if (Object.keys(camp?.cleared || {}).length || read("crownguard.checkpoint.v1")) return done();
  } catch { return done(); }      // no storage in this frame: start fresh
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;z-index:99999;background:#20242c;color:#f0e6cc;font:18px/1.3 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px;box-sizing:border-box;overflow-y:auto";
  box.innerHTML = '<div style="font-weight:700;margin-top:auto">Preview: where do you want to begin?</div>';
  const grid = document.createElement("div"); grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;width:100%;max-width:760px;margin:0 auto"; box.append(grid);
  for (const [id, name, sub] of CHAPTERS) {
    const b = document.createElement("button"); b.type = "button"; b.dataset.chapter = id;
    b.style.cssText = "padding:12px;border:2px solid #b8923e;border-radius:6px;background:#2f3542;color:inherit;font:inherit;cursor:pointer";
    b.innerHTML = `<b>${name}</b><br><small>${sub}</small>`;
    b.onclick = () => {
      try { for (const [k, v] of Object.entries(saves[id] || {})) localStorage.setItem(k, v); } catch { /* full or blocked: a new game */ }
      box.remove(); done();
    };
    grid.append(b);
  }
  const foot = document.createElement("small"); foot.textContent = "Save Files on the title screen holds three games: a new one asks this again."; foot.style.opacity = 0.7; foot.style.marginBottom = "auto"; box.append(foot);
  document.getElementById("root")?.append(document.createElement("i"));   // (index.html reloads a page whose root is still empty after 15 s)
  document.body.append(box);
});
