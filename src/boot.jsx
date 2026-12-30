import { Component } from "react";
import { createRoot } from "react-dom/client";
import CrownguardGame from "./CrownguardGame.jsx";
import TurnDevice from "./ui/TurnDevice.jsx";
import Muster, { hallsFor } from "./ui/Muster.jsx";
import { guardViewport } from "./ui/viewportGuard.js";
import { startCrashLog, noteCrash } from "./native/crashlog.js";
import { syncOffline } from "./native/offline.js";
import { loadHalls, hallsHere, HALL_URLS } from "./render/pix/newhalls/index.js";
import { loadPack, packsFor, tidyPacks, ALL_PACKS } from "./render/pix/sheetpacks.js";
import { askCity, CITY_URLS } from "./render/city/index.js";
import { loadProgress, currentLevel, levelById } from "./data/campaign.js";
import { loadCheckpoint } from "./data/checkpoint.js";

// Mount the game into the <div id="root"> in index.html (main.jsx imports
// this once the iOS app's save copy is back in place). The
// game is landscape-only: TurnDevice covers every screen while a touch
// screen is held upright. guardViewport keeps an iPad's taps on target.
// The crash recorder starts first (native/crashlog.js), and a screen that fails to
// draw shows a Reload button instead of a blank page (the error is logged).
startCrashLog();
guardViewport();
syncOffline();   // "Play offline" (native/offline.js): saves the game on this device, or removes the copy

class Shield extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err, info) { noteCrash("screen", err, { comp: String(info?.componentStack || "").split("\n").slice(0, 4).join("\n") }); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div style={{ position: "fixed", inset: 0, background: "#20242c", color: "#e8dcc0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, fontFamily: "system-ui, sans-serif", textAlign: "center", padding: 24 }}>
        <div style={{ fontSize: 18 }}>Crownguard hit a snag.</div>
        <div style={{ fontSize: 13, opacity: 0.7 }}>Your progress is saved. The error was noted (Settings, Progress).</div>
        <button onClick={() => location.reload()} style={{ fontSize: 16, padding: "10px 22px", background: "#c89a3a", color: "#20242c", border: 0, borderRadius: 6 }}>Reload Crownguard</button>
      </div>
    );
  }
}

const start = () => { try { createRoot(document.getElementById("root")).render(<><Shield><CrownguardGame /></Shield><TurnDevice /><Muster /></>); } catch (err) { noteCrash("boot", err); window.__cgBootFailed?.(); } };
// (the dev server and a VITE_REPRO build have it all in first: scripts start a level through window.__cg and look at it at once)
if (import.meta.env.DEV || import.meta.env.VITE_REPRO) Promise.all([loadHalls(), ...ALL_PACKS.map(loadPack)]).then(start);
else start();

// The title waits for no picture: the frames its own people and the menus' portraits need are in the game's code. The
// armies' and the towers' (render/pix/sheetpacks.js, newhalls/) come in behind it: first all that CONTINUE leads to, then the
// other armies one at a time (a file is a few milliseconds to unpack, and nothing on screen is touched by its landing). A
// battle tapped before its own are in waits for them (ui/Muster.jsx), so nothing here needs to have worked.
(async () => {
  const next = levelById(loadCheckpoint()?.levelId) || currentLevel(loadProgress()), army = next.chapter.faction;
  const all = await Promise.all([...packsFor(army).map(loadPack), loadHalls(hallsFor(army)), askCity(next.realm)]);
  await loadHalls();
  for (const p of ALL_PACKS) all.push(await loadPack(p));
  if (!all.includes(false) && hallsHere()) tidyPacks([...HALL_URLS, ...CITY_URLS]);
})().catch(() => { /* asked again at the next battle */ });
