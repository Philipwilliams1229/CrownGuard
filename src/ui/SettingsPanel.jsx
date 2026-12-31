// ============ SETTINGS ============
// The SETTINGS window (the title screen's, and the pause menu's): a row of
// tabs over one panel, and Done. A new tab is one more entry in TABS (an id,
// a name, what it shows, and `needsReset: true` if it needs the
// onCampaignReset handler). It sits outside any <Fit> (a fixed modal inside a transform would
// pin to it).
//   Sound     SoundPanel (audio/settings.js)
//   Display   screen shake, floating numbers (data/prefs.js)
//   Progress  back up / restore the save as a code (data/backup.js), start
//             the campaign over, erase everything. A restore or an erase
//             reloads the page; from the pause menu (inBattle) that ends the
//             battle, and the panel says so.
import { useState, useReducer, useEffect, useRef } from "react";
import SoundPanel from "./SoundPanel.jsx";
import { prefs, setPrefs, onPrefs } from "../data/prefs.js";
import { makeSaveCode, readSaveCode, restoreSave, eraseAll } from "../data/backup.js";
import { resetProgress } from "../data/campaign.js";
import { replayLessons } from "../data/lessons.js";
import { crashReport, crashCount, clearCrashes } from "../native/crashlog.js";
import { offlineStatus, onOffline } from "../native/offline.js";
import "./hud/hud.css";
import "./hud/sandbox.css";

const cls = (...a) => a.filter(Boolean).join(" ");
const note = { fontFamily: "var(--body)", fontSize: 11, lineHeight: 1.4, color: "var(--muted)", textShadow: "none" };
const say = { ...note, color: "var(--text)" };
const intoView = (e) => e?.scrollIntoView({ block: "nearest" });   // (one function for good: a new one each render would scroll again each render)

// a switch: one plank that reads its state, with a line under it
function Switch({ label, on, onFlip, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <button className={cls("cg-btn", on && "is-on")} style={{ minHeight: 44 }} onClick={onFlip}>
        {label}: {on ? "On" : "Off"}
      </button>
      <div style={note}>{children}</div>
    </div>
  );
}

// "Play offline" (native/offline.js): only on the web build; the iOS app always plays offline
const OFFLINE_SAY = {
  off: "Keeps a copy of the game on this device, so it opens with no internet (on a plane, say). Turn it on while you're online.",
  saving: "Saving the game on this device... keep it open and online for a moment.",
  ready: "Ready: the game is saved on this device and opens without internet. Online, you still get the newest version.",
  failed: "Couldn't save the game: connect to the internet, then turn this off and on again.",
};
function OfflineSwitch() {
  const [st, setSt] = useState(null);
  useEffect(() => {
    let live = true, timer = 0;
    const look = () => offlineStatus().then((s) => {
      if (!live) return;
      setSt(s);
      clearTimeout(timer);
      if (s === "saving") timer = setTimeout(look, 800);
    });
    look();
    const a = onPrefs(look), b = onOffline(look);
    return () => { live = false; clearTimeout(timer); a(); b(); };
  }, []);
  if (!st || st === "unsupported") return null;
  return (
    <Switch label="Play offline" on={prefs.offline} onFlip={() => setPrefs({ offline: !prefs.offline })}>
      <span style={st === "ready" ? { color: "#7fd07f" } : st === "failed" ? { color: "#e08a6a" } : undefined}>{OFFLINE_SAY[st]}</span>
    </Switch>
  );
}

// The intro's lessons once more (data/lessons.js): they wait for the next time The Vale Road is ridden out on.
function ReplayLessons() {
  const [set, done] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <button className="cg-btn" disabled={set} onClick={() => { replayLessons(); done(true); }}>{set ? "Ready to replay" : "Replay lessons"}</button>
      <div style={note}>Sir Aldric explains the game again the next time you start The Vale Road (Greenwood 1).</div>
    </div>
  );
}

function DisplayPanel() {
  const [, bump] = useReducer((n) => n + 1, 0);
  useEffect(() => onPrefs(bump), []);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Switch label="Screen shake" on={prefs.shake} onFlip={() => setPrefs({ shake: !prefs.shake })}>
        The battlefield shakes on big hits, and the castle's count shakes when a foe gets through.
      </Switch>
      <Switch label="Floating numbers" on={prefs.floats} onFlip={() => setPrefs({ floats: !prefs.floats })}>
        The gold that pops up from a kill, the damage a foe does at the wall, and the sums beside your gold and castle.
      </Switch>
      <Switch label="New heroes" on={prefs.newHeroes !== false} onFlip={() => setPrefs({ newHeroes: prefs.newHeroes === false })}>
        The five heroes in their new hand-drawn style. Turn it off to see them as they were.
      </Switch>
      <Switch label="New towers" on={prefs.newHalls !== false} onFlip={() => setPrefs({ newHalls: prefs.newHalls === false })}>
        Every tower and its crew, and the castle's guards, militia, archers and wizards, in the new style. Turn it off to see them as they were.
      </Switch>
      <Switch label="Lighting effects" on={prefs.spellLight} onFlip={() => setPrefs({ spellLight: !prefs.spellLight })}>
        Spell and fire glows, lamps, the time of day's colour and shadows, and the Blood Moon's night. Turn it off if this device runs hot or slow: the board is lit plainly.
      </Switch>
      <Switch label="Weather effects" on={prefs.weatherFx} onFlip={() => setPrefs({ weatherFx: !prefs.weatherFx })}>
        The storm's rain and wet roads, the fog and the blizzard's snow. Turn it off for lighter, cheaper weather if this device runs hot. What the weather does to play stays the same.
      </Switch>
      <Switch label="Power saver" on={prefs.fps === 30} onFlip={() => setPrefs({ fps: prefs.fps === 30 ? 60 : 30 })}>
        The battle is drawn 30 times a second instead of 60. The game plays at the same speed; the device runs cooler and the battery lasts longer.
      </Switch>
      <Switch label="Frame counter" on={prefs.showFps} onFlip={() => setPrefs({ showFps: !prefs.showFps })}>
        A small green number in the upper right corner of a battle: how many frames were drawn in the last second.
      </Switch>
      <ReplayLessons />
      <OfflineSwitch />
    </div>
  );
}

// Two taps for anything that can't be undone: the first arms the button
// (it turns gold and says so), the second does it. Disarms itself after a while.
function useArm() {
  const [armed, setArmed] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const tap = (id, act) => {
    clearTimeout(timer.current);
    if (armed === id) { setArmed(null); act(); return; }
    setArmed(id);
    timer.current = setTimeout(() => setArmed(null), 5000);
  };
  return { is: (id) => armed === id, tap, clear: () => setArmed(null) };
}

const when = (iso) => {
  const d = new Date(iso);
  return isNaN(d) ? "an earlier date" : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

function ProgressPanel({ onCampaignReset, onForget, inBattle }) {
  const arm = useArm();
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState("");
  const [paste, setPaste] = useState("");
  const [msg, setMsg] = useState(null);   // { text, bad }
  const [crashes, setCrashes] = useState(() => crashCount());
  const [noted, setNoted] = useState(() => !!crashReport());   // anything to copy: a healthy battle's frame rates are too
  const [crashText, setCrashText] = useState("");
  const [crashMsg, setCrashMsg] = useState("");   // "Copied!" (or how to copy it by hand), fades after a moment
  const crashTimer = useRef(0);
  useEffect(() => () => clearTimeout(crashTimer.current), []);
  const box = { width: "100%", boxSizing: "border-box", resize: "none", padding: "6px 8px", fontFamily: "var(--body)", fontSize: 11,
    color: "var(--text)", background: "var(--slate-dk)", border: "2px solid var(--ink)", userSelect: "text", WebkitUserSelect: "text" };

  const copy = async () => {
    const c = makeSaveCode();
    setCode(c);
    try { await navigator.clipboard.writeText(c); setCopied("Copied. Paste it into Notes or a message to keep it, or to move it."); }
    catch { setCopied("Select the code below and copy it."); }
  };
  const share = async () => {
    const c = code || makeSaveCode();
    setCode(c);
    try { await navigator.share({ text: c }); } catch { /* closed the sheet: fine */ }  // no title: Notes and Messages paste it ahead of the code
  };
  const restore = () => {
    let save;
    try { save = readSaveCode(paste); } catch (e) { arm.clear(); setMsg({ text: e.message, bad: true }); return; }
    if (!arm.is("restore")) setMsg({ text: `A save from ${when(save.at)}. Tap Restore again to replace everything on this device with it.` });
    arm.tap("restore", () => {
      try { restoreSave(save); } catch { setMsg({ text: "This device wouldn't store the save (private browsing?).", bad: true }); return; }
      onForget?.();
      location.reload();
    });
  };
  const copyCrash = async () => {
    const r = crashReport();
    setCrashText(r);
    let ok = true;
    try { await navigator.clipboard.writeText(r); } catch { ok = false; /* the box below shows it */ }
    setCrashMsg(ok ? "Copied!" : "Select the report below and copy it.");
    clearTimeout(crashTimer.current);
    crashTimer.current = setTimeout(() => setCrashMsg(""), 2500);
  };
  const head = (t) => <div className="cg-label" style={{ marginTop: 2 }}>{t}</div>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {inBattle && <div style={{ ...say, color: "var(--gold-lt)" }}>Restore, Start over and Erase end this battle.</div>}
      {head("Back up")}
      <div style={note}>Your progress is kept on this device only. A save code carries all of it (all three save files and the settings) to another device.</div>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="cg-btn" style={{ flex: 1, minHeight: 44 }} onClick={copy}>Copy save code</button>
        {typeof navigator !== "undefined" && navigator.share && <button className="cg-btn" style={{ flex: 1, minHeight: 44 }} onClick={share}>Share…</button>}
      </div>
      {copied && <div style={say}>{copied}</div>}
      {code && <textarea readOnly rows={3} value={code} style={box} onFocus={(e) => e.target.select()} aria-label="Your save code" />}

      {head("Restore")}
      <textarea rows={3} value={paste} placeholder="Paste a save code here" style={box} aria-label="Paste a save code"
        spellCheck={false} autoCorrect="off" autoCapitalize="off" autoComplete="off"
        onChange={(e) => { setPaste(e.target.value); setMsg(null); arm.clear(); }} />
      <button className={cls("cg-btn", arm.is("restore") && "cg-btn--gold")} style={{ minHeight: 44 }} disabled={!paste.trim()} onClick={restore}>
        {arm.is("restore") ? "Tap again to restore" : "Restore"}
      </button>
      {/* (brought into view: on a phone it is under the panel's foot, and a bad code seemed to do nothing) */}
      {msg && <div key={msg.text} ref={intoView} style={{ ...say, color: msg.bad ? "#ff8a78" : "var(--text)" }}>{msg.text}</div>}

      {head("Crash reports")}
      <div style={note}>{crashes ? `${crashes} problem${crashes > 1 ? "s" : ""} noted on this device. Copy the report and send it to the developer.` : "No problems noted on this device."}</div>
      {noted && <div style={{ display: "flex", gap: 8 }}>
        <button className="cg-btn" style={{ flex: 1, minHeight: 44 }} onClick={copyCrash}>Copy crash report</button>
        <button className="cg-btn cg-btn--slate" style={{ flex: 1, minHeight: 44 }} onClick={() => { clearCrashes(); setCrashes(0); setNoted(false); setCrashText(""); }}>Clear</button>
      </div>}
      {crashMsg && <div style={{ display: "flex", justifyContent: "center" }}>
        <div className="cg-pop" role="status" style={{ ...say, fontSize: 13, fontWeight: 700, color: "var(--ink)", background: "var(--gold)",
          border: "2px solid var(--ink)", padding: "4px 14px", textShadow: "none" }}>{crashMsg}</div>
      </div>}
      {crashText && <textarea readOnly rows={4} value={crashText} style={box} onFocus={(e) => e.target.select()} aria-label="Crash report" />}

      {head("Start over")}
      <button className={cls("cg-btn", arm.is("campaign") && "cg-btn--gold")} style={{ minHeight: 44 }}
        onClick={() => arm.tap("campaign", () => { onForget?.(); onCampaignReset(resetProgress()); setMsg({ text: "The campaign starts fresh. Your stars and heroes are kept." }); })}>
        {arm.is("campaign") ? "Tap again to start over" : "Start the campaign over"}
      </button>
      <div style={note}>Forgets this save file’s levels held, castle works and treasury. Its stars, xp and heroes stay. The other save files are untouched.</div>
      <button className={cls("cg-btn cg-btn--slate", arm.is("erase") && "cg-btn--gold")} style={{ minHeight: 44 }}
        onClick={() => arm.tap("erase", () => { eraseAll(); onForget?.(); location.reload(); })}>
        {arm.is("erase") ? "Tap again to erase it all" : "Erase everything"}
      </button>
      <div style={note}>Everything this device remembers: all three save files and the settings. Copy a save code first if you may want it back.</div>
    </div>
  );
}

const TABS = [
  { id: "sound", name: "Sound", Body: SoundPanel },
  { id: "display", name: "Display", Body: DisplayPanel },
  { id: "progress", name: "Progress", Body: ProgressPanel, needsReset: true },
];

// onCampaignReset(progress): the fresh progress after "Start the campaign
// over", handed back so the screen can redraw (the pause menu leaves for the
// map). Without it there is no Progress tab. inBattle: opened from the pause menu.
// onForget(): the battle behind the menu lets go of its kept record, before the save it would land in is replaced.
export default function SettingsPanel({ onClose, onCampaignReset, onForget, inBattle = false }) {
  const tabs = TABS.filter((t) => !t.needsReset || onCampaignReset);
  const [tab, setTab] = useState(tabs[0].id);
  const { Body } = tabs.find((t) => t.id === tab);
  return (
    <div onClick={onClose} className="cg-hud" style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(22,14,26,0.8)", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box",
      padding: "max(12px, var(--safe-top, 0px)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left))" }}>
      <div onClick={(e) => e.stopPropagation()} className="cg-frame cg-pop" style={{ width: 380, maxWidth: "100%", maxHeight: "100%", boxSizing: "border-box", padding: "16px 18px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="cg-display" style={{ fontSize: 22, fontWeight: 700, letterSpacing: 3, color: "var(--gold)", textAlign: "center", textShadow: "2px 2px 0 var(--ink)" }}>SETTINGS</div>
        <div className="sbs-tabs" role="tablist" style={{ flexShrink: 0 }}>
          {tabs.map((t) => (
            <button type="button" key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
              className={cls("cg-btn cg-btn--slate sbs-tab", tab === t.id && "is-on")} style={{ minHeight: 44 }}>
              {t.name}
            </button>
          ))}
        </div>
        {/* only the tab's own panel scrolls; the title, the tabs and Done stay put */}
        <div className="cg-panel" role="tabpanel" style={{ padding: 12, flex: "1 1 auto", minHeight: 0, overflowY: "auto", overflowX: "hidden", touchAction: "pan-y", scrollbarWidth: "thin" }}>
          <Body onCampaignReset={onCampaignReset} onForget={onForget} inBattle={inBattle} />
        </div>
        <button className="cg-btn cg-btn--gold" style={{ minHeight: 44, flexShrink: 0 }} onClick={onClose}>Done</button>
      </div>
    </div>
  );
}
