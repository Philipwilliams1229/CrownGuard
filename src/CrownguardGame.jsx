// ============ CROWNGUARD — main component ============
// The thin React shell: it holds the mutable game state in a ref, runs the
// animation loop (update + draw each frame), mirrors a small snapshot into
// React state for the panels, handles mouse input, and renders the UI.

import { useRef, useEffect, useLayoutEffect, useState, useCallback, cloneElement } from "react";
// The hero tray concept round (2026-12-11, art/briefs/hero-tray.md): herotray-lab.html sets window.__cgFoot to an
// option's { Foot, Board, hideMenu } before the game loads; dev builds only, the real build never reads it.
const FOOT_LAB = import.meta.env.DEV && typeof window !== "undefined" ? window.__cgFoot || null : null;
import { W, H, RES, CASTLE_HP, RALLY_RANGE, ASSASSIN_RALLY_RANGE, BASE_SPEED } from "./data/constants.js";
import { REALMS, REALM, selectRealm } from "./data/maps.js";
import { noteCrash, heartbeat, quietBeat } from "./native/crashlog.js";
import { bakeStats } from "./render/pix/bake.js";
import { perfFrame, PERF } from "./render/perfmark.js";
import { TIDY } from "./audio/tidy.js";
import { canvasStats } from "./dev/canvaswatch.js";
import { RELEASED, release } from "./render/release.js";
import { prefs } from "./data/prefs.js";
import { sfx } from "./audio/sfx.js";
import SettingsPanel from "./ui/SettingsPanel.jsx";
import { music } from "./audio/music.js";
import { battleScore, menuScore } from "./audio/score.js";
import { onAway } from "./native/app.js";
import { FACTIONS, FACTION, selectFaction } from "./data/factions.js";
import { TOWERS } from "./data/towers.js";
import { ENEMIES } from "./data/enemies.js";
import { scriptedWaves, victoryWave, waveHpMult, waveSpec, setWaveWindow } from "./data/waves.js";
import { setLevelWeather } from "./engine/weather.js";
import { weatherFor } from "./data/weather-plan.js";
import { setDay, sunFor, DAY } from "./data/sun.js";
import WeatherForecast from "./ui/WeatherForecast.jsx";
import { SANDBOX, startSandbox, endSandbox, runHonest, tierOpen, hallOpen, loadSandbox } from "./data/sandbox.js";
import { CHAPTERS, loadProgress, markCleared, resetProgress, currentLevel, nextLevel, levelById, loadCastle, saveCastle, towerUnlocked, hallRank, unlocksFor, unlockLevel, bankTreasury, spendTreasury, firstWinGift, giftWords } from "./data/campaign.js";
import CastleWorksList from "./ui/CastleWorks.jsx";
import PixHammer from "./ui/PixHammer.jsx";
import HeroRail from "./ui/HeroRail.jsx";
import { CASTLE_WORKS, emptyWorks, worksBonusHp, worksValue, workTier } from "./data/castle.js";
import { MILITIA, militiaStats, militiaBlurb, HEROES, heroXpFor, HERO_MAX_LEVEL, heroAbilities } from "./data/bands.js";
import { PTS, onRoad, onRoadNear } from "./engine/path.js";
import { loadCheckpoint, saveCheckpoint, clearCheckpoint } from "./data/checkpoint.js";
import { readSlots, SLOTS } from "./data/saveSlots.js";
import { loadProfile, bankLevel, bankFreeRun, heroRecord, bankHeroStars, bankTowerXp, bankedTowerXp, starsFree, MAX_STARS } from "./data/profile.js";
import { tierGate, TIER_XP, HARM_XP } from "./data/towerxp.js";
import { getStats, aimModes, forcedAim, powderCrew } from "./engine/towers.js";
import { pickSolo } from "./engine/band.js";
import { syncBirds } from "./engine/muzzles.js";
// the hall members that may each take their own order: a River Watch's skiffs, a Falconry's birds
const crewOf = (t) => (t.kind === "riverwatch" || t.kind === "assassin" ? t.units || null : t.kind === "falconry" ? syncBirds(t, getStats(t)) : t.kind === "gunpowder" ? powderCrew(t) : null);
const CREW_NAME = { riverwatch: "Skiff", falconry: "Falcon", assassin: "Blade", gunpowder: "Crew" };
// a crew whose members are told apart by trade, not number: [short label, full name]
const CREW_LABELS = { gunpowder: [["Bombs", "The bombardier"], ["Musket", "The musketeer"]] };
import {
  towerNear, buildableAt, atHallCap, placeTower, upgradeTower, branchTower, ascendTower, sellTower, goldHome,
  startWave, restartWave, takeSnapshot, masterPlan, masterPlans, placeMasterTower, MASTER_MIN, buyCastleWork, raiseCastleWork, nextCastleWork, lowerAllWorks, callMilitia, placeBarricade, fieldHero, heroBand, heroBands, snapHeroes, heroAbilityState, fireHeroAbility, canSwapHero, swapHero,
} from "./engine/actions.js";
import { updateGame } from "./engine/update.js";
import { draw } from "./render/draw.js";
import { resetSky } from "./render/weatherfx.js";
import { dropFigures } from "./render/rigs.js";
import { coldBuilders } from "./render/builders.js";
import { dropStatus } from "./render/statusfx.js";
import { dropIce } from "./render/icestatue.js";
import { VIEW, setView } from "./render/view.js";
import { boardReady, dropBoard, prepareBoard, stepBoard } from "./render/ahead.js";
import { placeBoard, trayOf, viewAhead, viewOf } from "./ui/playcell.js";
import TowerPortrait from "./ui/TowerPortrait.jsx";
import EnemyIcon from "./ui/EnemyIcon.jsx";
import EnemyTooltip from "./ui/EnemyTooltip.jsx";
import useTap from "./ui/useTap.js";
import HomeScreen from "./ui/HomeScreen.jsx";
import { readyWin } from "./ui/worldMap.js";
import CampaignMap from "./ui/CampaignMap.jsx";
import WarRoom from "./ui/WarRoom.jsx";
import Lessons from "./ui/Lessons.jsx";
import FieldGuide, { describe } from "./ui/FieldGuide.jsx";
import { BookIcon, Star } from "./ui/Glyphs.jsx";
import { hasRig } from "./render/rigs.js";
import { useViewport, Fit } from "./ui/fit.jsx";
import "./ui/hud/hud.css";
import { GoldChip, LivesChip } from "./ui/hud/Chips.jsx";
import { Live, hud } from "./ui/hud/live.jsx";
import SandboxPanel from "./ui/SandboxPanel.jsx";
import SandboxSetup from "./ui/SandboxSetup.jsx";
import { levelDeltas, formDeltas, formStats } from "./ui/hud/towerText.js";
import { useArm } from "./ui/HeroTalents.jsx";
import { mustered } from "./ui/Muster.jsx";
import { TowerBanner, TargetsBar, UpgradeTree } from "./ui/TowerEdit.jsx";
import {
  CoinIcon, CastleIcon, SkullIcon, SwordIcon, BoltIcon, SnowIcon, FlameIcon, PlayIcon, PauseIcon, SpeedIcon, HammerIcon,
  LockIcon, CloseIcon, ChevronUp, ChevronDown, FlagIcon, InfoIcon, ArrowIcon, TargetIcon,
  HeartIcon, MagicIcon, ShieldIcon, PitchforkIcon, ValorIcon,
} from "./ui/hud/icons.jsx";

// Aggregate a wave's spawn list into { type, count, pay } entries, keeping the
// order each enemy type first appears (`pay`: the share of its bounty a head
// carries, averaged over the groups). Used by the next-wave preview.
function waveComposition(waveNum) {
  if (waveNum < 1) return [];
  const spec = waveSpec(waveNum);
  if (!spec) return [];
  const out = [];
  for (const grp of spec) {
    const [type, count, , pay = 1] = grp;
    // a landing party (zone IV, waves.js landingsOf) is its own chip, badged with a ship
    const sea = grp.landing != null;
    const found = out.find((c) => c.type === type && !!c.sea === sea);
    if (found) { found.pay = (found.pay * found.count + pay * count) / ((found.count + count) || 1); found.count += count; }
    else out.push(sea ? { type, count, pay, sea } : { type, count, pay });
  }
  return out;
}

// A battle on another level (or Free Play board and army) than the last: the last one's figures and the marks on them are
// handed back before the new board is drawn, or a session piles up chapter on chapter. The same level started over, a wave
// retried and the Endless March keep them: they would only be read again.
let figuresOf = null;
const freshFigures = (key) => { if (figuresOf !== key) { if (figuresOf) { dropStatus(); dropIce(); dropFigures(); coldBuilders(); } figuresOf = key; } };

// ---- a campaign battle kept between waves (data/checkpoint.js) ----
// g.ckLevel names the level a campaign battle is keeping; Free Play, the
// Endless March after a win and a battle already left keep nothing.
const checkpointOf = (g, snap) => ({ levelId: g.ckLevel, snap, run: g.run ? { ...g.run } : null });   // (the weather is in the snapshot: actions.js takeSnapshot)
// every frame: the horn's snapshot (the wave as it began) and the build phase
// after a cleared wave are written; a won or lost level forgets it
const tickCheckpoint = (g) => {
  if (!g.ckLevel) return;
  if (g.victory || g.phase === "won") { clearCheckpoint(); g.ckLevel = null; return; }
  if (g.phase === "lost") { if (g.ckSnap !== "lost") { clearCheckpoint(); g.ckSnap = "lost"; } return; }
  if (g.snapshot && g.ckSnap !== g.snapshot) { g.ckSnap = g.snapshot; saveCheckpoint(checkpointOf(g, g.snapshot)); }
  if (g.phase === "build" && g.wave > 0 && g.ckWave !== g.wave) { g.ckWave = g.wave; saveCheckpoint(checkpointOf(g, takeSnapshot(g))); }
};
// The game hidden (`leaving` false) or the battle left: between waves the
// battle is written as it stands now. Leaving banks the halls' XP up to the
// kept wave's start and no further (a wave cut short is played again, and
// earns again), so nothing is counted twice when it is picked back up.
const parkBattle = (g, leaving = true) => {
  if (!g?.ckLevel || g.victory || (g.phase !== "build" && g.phase !== "combat")) return;
  if (g.phase === "build" && g.wave > 0) saveCheckpoint(checkpointOf(g, takeSnapshot(g)));
  if (!leaving) return;
  const ck = loadCheckpoint();
  if (ck && ck.levelId === g.ckLevel && Object.keys(ck.snap.towerXp || {}).length) {
    bankTowerXp(ck.snap.towerXp);
    ck.snap.towerXp = {};
    saveCheckpoint(ck);
  }
  g.towerXp = {};
  if (g.snapshot) g.snapshot.towerXp = {};
  g.ckLevel = null;
};
// The castle of a campaign battle is the crown's, paid from the treasury, so a wave put back never rewinds it:
// the snapshot takes the works as they stand NOW, and the lives a thicker gate has added (or taken with it)
// since. In the snapshot itself, so every later retry of it agrees, and a second call changes nothing.
const crownWorks = (snap, scope) => {
  const works = { ...loadCastle(scope) };
  snap.lives = Math.max(1, snap.lives + worksBonusHp(works) - worksBonusHp(snap.castle || works));
  snap.castle = works;
};
// Put a kept battle back on a freshly started level: the retry-wave machinery
// (actions.js restartWave) lays out the snapshot; the castle is the crown's
// as it stands now, the hero wears the talents bought since.
const resumeBattle = (g, ck, scope) => {
  const snap = JSON.parse(JSON.stringify(ck.snap));
  for (const h of snapHeroes(snap)) h.talents = heroRecord(loadProfile(), h.key).talents;
  crownWorks(snap, scope);
  g.snapshot = snap;
  restartWave(g);
  if (ck.run) g.run = { ...g.run, ...ck.run };
  g.ckSnap = g.snapshot; g.ckWave = g.wave;
};

// The numbers of the HUD that move many times a second, handed to the pieces that show them (ui/hud/live.jsx): every
// frame, and as a new battle is laid out, so its first picture is already its own.
const showLive = (g) => {
  hud.gold.set(Math.floor(g.gold));
  hud.lives.set(g.lives);
  hud.count.set(g.phase === "build" && g.buildUntil != null ? Math.max(0, Math.ceil(g.buildUntil - g.time)) : null);
  // every hero on the field, for the hero rail (owner, 2026-12-11: option E), and the Masons' and the militia's recharge
  const heroes = heroBands(g).map((b) => {
    const v = b.units[0];
    // how far back to his feet a fallen hero is, 0..1, in 50 steps (his tile's shutter lifts with it)
    const back = v.state === "dead" && isFinite(v.respawnMax) && v.respawnMax > 0 ? Math.round(50 * Math.min(1, Math.max(0, 1 - v.respawn / v.respawnMax))) / 50 : 0;
    const abs = heroAbilities(b.hero).map((a) => ({ id: a.id, name: a.name, aim: a.aim, aimHint: a.aimHint, desc: a.desc, ...heroAbilityState(b, a) }));
    return { id: b.id, key: b.hero, name: b.name, level: b.level, xp: b.xp, next: heroXpFor(b.level), maxLevel: b.level >= HERO_MAX_LEVEL, dead: v.state === "dead", hp: Math.max(0, Math.round(v.hp)), maxHp: v.maxHp,
      respawn: v.state === "dead" ? Math.ceil(v.respawn / 1000) : 0, back, abilities: abs, canSwap: canSwapHero(g, b.id), swapping: !!g.heroSwap?.[b.id] };
  });
  const militiaSec = Math.ceil((g.militiaCd || 0) / 1000), masonSec = Math.ceil((g.masonCd || 0) / 1000);
  // in the steps the rail draws: its bars in whole percents (a recharge in fifty steps, about a pixel each), health with
  // the colour it turns at a half and a quarter (HeroRail.jsx hpCol), so the rail is drawn again when its picture changes
  // and not for every point of health
  const life = (h) => `${Math.round(100 * h.hp / h.maxHp)}${h.hp > h.maxHp * 0.5 ? "a" : h.hp > h.maxHp * 0.25 ? "b" : "c"}`;
  const key = heroes.map((h) => `${h.id}:${h.key}|${h.level}|${Math.round(100 * h.xp / Math.max(1, h.next))}|${h.dead ? h.respawn + "/" + h.back : life(h)}|${h.abilities.map((a) => a.state + (a.sec ? a.sec + "/" + Math.round(50 * a.frac) : "")).join(",")}|${h.canSwap ? 1 : 0}${h.swapping ? 2 : 0}`).join(";") + `|${militiaSec}|${masonSec}`;
  if (key !== hud.rail.v.key) hud.rail.set({ key, heroes, militiaSec, masonSec });
};

export default function Crownguard() {
  const canvasRef = useRef(null);
  const bufRef = useRef(null);
  const G = useRef(null);
  const [ui, setUi] = useState({ lives: 0, wave: 0, phase: "build", selected: null, buildMode: null, rallyFor: null, speed: 1, paused: false, result: null, canRestart: false, counting: false, zoomed: false, rush: false });
  const [menuOpen, setMenuOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);   // the pause menu's Settings window
  // the War Room (ui/WarRoom.jsx: castle, towers, heroes), laid over the title, the map or the victory card
  const [roomOpen, setRoomOpen] = useState(false);
  const [hoverEnemy, setHoverEnemy] = useState(null);
  const chipTap = useTap();
  // the incoming-wave chip folds down to a small arrow when the board needs the room
  const [infoOpen, setInfoOpen] = useState(false);
  const [castleOpen, setCastleOpen] = useState(false);
  // the hero's menu (move, abilities), and what a hero's win paid in valor
  const [talentsOpen, setTalentsOpen] = useState(false);
  // the menu folding away (by any road) calls off the hero's armed move (openHeroMenu)
  useEffect(() => {
    if (!talentsOpen && G.current?.rallyFor === "hero") G.current.rallyFor = null;
  }, [talentsOpen]);
  const [heroAward, setHeroAward] = useState(null);
  // Upgrades take two taps, for touch: the first arms a button (it turns gold,
  // lists what changes, and the map shows the new reach); the second buys.
  // A tap anywhere else, or three seconds, disarms it (useArm).
  const upArm = useArm(3000);
  // the form each armed button would buy, so the board can preview its reach
  const armForms = useRef({});
  useEffect(() => {
    const g = G.current;
    if (!g) return;
    const m = upArm.armed && /^up:(\d+):/.exec(upArm.armed);
    g.upPreview = m && armForms.current[upArm.armed] ? { id: Number(m[1]), form: armForms.current[upArm.armed] } : null;
  }, [upArm.armed]);
  const [armed, setArmed] = useState(null);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(null), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  const [banked, setBanked] = useState(0);   // gold carried home from the last won level
  const [leftBehind, setLeftBehind] = useState(0);   // ...and what its last wave's hall sales left on the field
  const [gift, setGift] = useState(0);       // the crown's gift for a first win of the first level (FIRST_WIN_GIFT)
  const [held, setHeld] = useState(false);   // a lesson holds the horn back until it is done (ui/Lessons.jsx)
  const [hush, setHush] = useState(false);   // a lesson with the hero in it: the top ribbon keeps quiet
  // which hero rides with the crown; chosen in the pause menu, kept in the browser
  const [heroKey, setHeroKey] = useState(() => { try { return HEROES[localStorage.getItem("crownguard.hero")] ? localStorage.getItem("crownguard.hero") : "aldric"; } catch { return "aldric"; } });
  const pickHero = (key) => { setHeroKey(key); try { localStorage.setItem("crownguard.hero", key); } catch { /* private mode */ } };
  // the heroes picked for a level that fields several (its window's `heroes`: a count, art/briefs/two-heroes.md):
  // the lead (heroKey) first, then the last band chosen (crownguard.heroes), then the rest in roster order
  const heroesFor = (n) => {
    let saved = []; try { saved = JSON.parse(localStorage.getItem("crownguard.heroes") || "[]"); } catch { /* none */ }
    return [heroKey, ...(Array.isArray(saved) ? saved : []), ...Object.keys(HEROES)].filter((k, i, a) => HEROES[k] && a.indexOf(k) === i).slice(0, n);
  };
  // a lieutenant's level (art/briefs/mini-bosses.md): the player's hero, and the chapter's fixed
  // companion riding alongside (if the player already leads with him, the next of the saved band)
  const heroesWith = ({ n = 2, with: w }) => {
    const keys = HEROES[w] && w !== heroKey ? [heroKey, w] : [heroKey];
    return [...keys, ...heroesFor(n + 1)].filter((k, i, a) => a.indexOf(k) === i).slice(0, n);
  };
  const saveHeroes = (keys) => { try { localStorage.setItem("crownguard.heroes", JSON.stringify(keys)); } catch { /* private mode */ } };
  // which castle the works belong to: a campaign chapter, or a free-play realm
  const castleScope = useRef(null);
  const [realmId, setRealmId] = useState(REALM.id);
  const [factionId, setFactionId] = useState(FACTION.id);
  const [realmOpen, setRealmOpen] = useState(false);
  // the Free Play sandbox's live panel, in battle
  const [sandboxPanel, setSandboxPanel] = useState(false);
  // where backing out of realm select should land you
  const [realmReturn, setRealmReturn] = useState("home");
  // "home" = title screen, "map" = the campaign continent, "game" = battlefield
  const [screen, setScreen] = useState("home");
  // "campaign" = one level of the war, "free" = pick-a-realm endless run
  const [mode, setMode] = useState("free");
  const [levelId, setLevelId] = useState(null);
  // set when a won level marches on: the map plays its travel and opens on the next card
  const [arrive, setArrive] = useState(null);
  const [progress, setProgress] = useState(loadProgress);
  const [profile, setProfile] = useState(loadProfile);
  // what the level just ended awarded: { rating, newStars, xp }
  const [award, setAward] = useState(null);
  // what each hall type learned in the battle just ended (bankLedger below)
  const [xpAward, setXpAward] = useState(null);
  // which master-menu final the player is reading about: {kind, branch, rank4, name, cost, desc, stats}
  const [masterInfo, setMasterInfo] = useState(null);
  // which upgrade card has its ⓘ open (its tale laid over the card)
  const [cardInfo, setCardInfo] = useState(null);
  useEffect(() => { setCardInfo(null); }, [ui.selected?.id]);
  // the tower edit menu's layers: the targets list or the ⓘ's upgrade tree
  // (only one at a time), and the tree step being read (null = the tower's own)
  const [towerLayer, setTowerLayer] = useState(null);
  const [treePick, setTreePick] = useState(null);
  // which of a River Watch's skiffs the targets list is giving orders to ("all", or her place in the fleet)
  const [targetWho, setTargetWho] = useState("all");
  useEffect(() => { setTowerLayer(null); setTreePick(null); setTargetWho("all"); }, [ui.selected?.id]);
  // the board lights the skiff being ordered (render/waterreach.js drawSkiffMarks)
  const skiffPick = ui.selected?.kind === "riverwatch" && towerLayer === "targets" && targetWho !== "all" ? targetWho : null;
  useEffect(() => { if (G.current) G.current.skiffPick = skiffPick; return () => { if (G.current) G.current.skiffPick = null; }; }, [skiffPick]);
  useEffect(() => { setTreePick(null); }, [ui.selected?.level, ui.selected?.branch, ui.selected?.rank4]);
  // the Field Guide opens on a given entry from the ⓘ's tree
  const [guideStart, setGuideStart] = useState(null);
  const level = levelId ? levelById(levelId) : null;
  // the title and the war council have their theme; the campaign map plays its
  // realm's (CampaignMap) and the battlefield picks its own each frame
  useEffect(() => { if (screen !== "game" && screen !== "map") music.play(menuScore(screen)); }, [screen]);
  // the main loop runs on every screen; only the battlefield's frames choose the music
  const screenRef = useRef(screen);
  screenRef.current = screen;
  // Free Play's setup screen covers the battle whole: nothing is painted under it (the title's first FREE PLAY
  // baked and ran a board nobody saw)
  const coverRef = useRef(false);
  coverRef.current = realmOpen || (roomOpen && ui.result === "won");   // (nor under the War Room on the victory card)
  const uiRef = useRef(ui);
  uiRef.current = ui;
  // The purse as this render finds it (the chip follows it by itself: ui/hud/live.jsx). `canPay` answers for a price and
  // keeps the nearest ones asked about on either side of the purse: the loop has the HUD drawn again when the purse
  // crosses one of the two, the only moment an answer on the screen changes.
  const asked = useRef({ lo: -Infinity, hi: Infinity });
  asked.current.lo = -Infinity; asked.current.hi = Infinity;
  const canPay = (price) => {
    const can = Math.floor(G.current?.gold || 0) >= price, a = asked.current;
    if (can) a.lo = Math.max(a.lo, price); else a.hi = Math.min(a.hi, price);
    return can;
  };

  // ---- the shape of the screen ----
  // Wide (a tablet on its side, a desktop): the board fills the left, a
  // column of controls stands at the right. Narrow: panels slide over the
  // board instead. The board itself is always sized to fit its cell at 3:2.
  const [wide, setWide] = useState(() => typeof window === "undefined" || window.innerWidth >= 900);
  const boardCellRef = useRef(null);
  // the canvas behind the map that paints the realm's landscape beyond it,
  // and the tower being dragged out of the tray
  const tileDrag = useRef(null);
  // when a tile was last tapped with a finger that slid (startTileDrag answers that tap itself, not the click after it)
  const slidAt = useRef(0);
  const slidTap = () => { const was = performance.now() - slidAt.current < 400; slidAt.current = 0; return was; };
  // the tower picture that follows a finger dragging it out of the tray,
  // and whether a phone's tray shows its locked halls
  const [dragGhost, setDragGhost] = useState(null);
  const ghostRef = useRef(null);
  // a hall a finger left where it can't stand stays there, red, waiting: the
  // kind parked (the ref, for the pointer handlers; the state, for the ribbon)
  const parkRef = useRef(null);
  const [parked, setParked] = useState(null);
  const [showLocked, setShowLocked] = useState(false);
  // the canvas's css size (w, h), and the visible box it's shown in (vw, vh)
  const [boardCss, setBoardCss] = useState({ w: 720, h: 480, vw: 720, vh: 480, x: 0, y: 0 });
  const boardCssRef = useRef(boardCss);
  boardCssRef.current = boardCss;
  // The screen, and the whole battle screen's box inside the safe area. When
  // the screen is wider than the 3:2 board (a phone on its side, a desktop),
  // the spare width becomes two RAILS beside the board that carry the HUD, so
  // nothing but the tower card ever covers the field. `s` is the size every
  // panel is drawn at (see ui/fit.jsx): 1 on an iPad, smaller on a phone.
  const vp = useViewport();
  const vpRef = useRef(vp);
  vpRef.current = vp;
  useEffect(() => {
    const onResize = () => {
      setWide(window.innerWidth >= 900);
    };
    onResize();
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => { window.removeEventListener("resize", onResize); window.removeEventListener("orientationchange", onResize); };
  }, []);
  // the phone held upright: the TURN YOUR DEVICE card covers everything (ui/TurnDevice.jsx)
  const upright = vp.touch && !vp.landscape;
  // (layout effects, both of these: the board's box and then the VIEW are set before the first frame is painted. As
  // plain effects they came a frame late, and a launch's first battle baked its whole ground twice, 1-2 s each)
  useLayoutEffect(() => {
    const el = boardCellRef.current;
    if (!el) return;
    const fit = () => {
      // nobody sees the board while the phone is upright: keep it as it was, or the ground, the land round it and the
      // light are all baked again for a tall screen and once more on the way back. (Read off the screen itself: this
      // can run before React has heard of the turn. Turned back, `upright` runs the effect again.)
      const vv = window.visualViewport;
      if (boardCssRef.current.cw && vpRef.current.touch && (vv?.width || window.innerWidth) <= (vv?.height || window.innerHeight)) return;
      const r = el.getBoundingClientRect();
      // The map comes first (ui/playcell.js). It runs under the notch strip and the home indicator too: in
      // landscape the camera cutout covers only a sliver mid-edge, and every
      // button and number keeps clear of both on its own (`inset`).
      setBoardCss(placeBoard(r.width, r.height));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, wide, upright]);

  // the world rect the battle canvas shows: the board and the land past it, as far as the play cell
  // runs (render/view.js; owner 2026-12-11: "extend the drawn map, but not the playable area")
  useLayoutEffect(() => { if (boardCss.cw) setView(viewOf(boardCss)); }, [boardCss]);

  // opts (the Free Play sandbox): { lives, wave, rush, hero: false, heroKey, heroLevel }
  const initGame = useCallback((startGold = 250, freeplay = true, castle = emptyWorks(), opts = {}) => {
    parkBattle(G.current);   // a campaign battle left unfinished is kept to pick up again (data/checkpoint.js)
    bankLedger(G.current);   // the battle being left behind banks what its halls learned
    music.forget();   // a new battle: its wave music starts from the top
    resetSky();       // ... and its clock from 0: nothing the last one's night, fog or storm left behind may show in it
    // eslint-disable-next-line react-hooks/exhaustive-deps
    // dev-server playtest knob: /?gold=5000 pads the war chest. Stripped from
    // production builds, so the shipped game can't be talked into it.
    const devGold = import.meta.env.DEV ? Math.max(0, Number(new URLSearchParams(window.location.search).get("gold")) || 0) : 0;
    const START_GOLD = startGold + devGold;
    G.current = {
      // tallies for the profile — banked when the level ends (`held`: how many of its waves are already banked,
      // so a wave retried, or marched on from, counts once; a Free Play run may start further in)
      run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0, held: opts.wave ?? 0 },
      // what each hall type learned this battle (data/towerxp.js); banked when it ends
      towerXp: {},
      gold: START_GOLD, lives: (opts.lives ?? CASTLE_HP) + worksBonusHp(castle), wave: opts.wave ?? 0, phase: "build",
      // the works built on this castle: they came with the crown (one castle
      // for every realm, data/campaign.js loadCastle), and stay
      castle: { ...castle },
      bands: [], militiaCd: 0,
      towers: [], enemies: [], projectiles: [], effects: [],
      spawnQueue: [], spawnTimer: 0, speed: 1, paused: false,
      selectedId: null, buildMode: null, hover: null, time: 0, shake: 0, snapshot: null,
      cam: { zoom: 1, x: 0, y: 0 }, buildUntil: null, victory: false, rush: !!opts.rush,
      // Master Builds: free play and the endless march only, and only once
      // the coffers have seen real money — masterSeen keeps it from blinking
      freeplay, masterBuild: false, masterSeen: false, masterPick: null,
      fixedHero: !!opts.fixedHero,   // the level names its hero (the intro's Wren): no "Change hero"
    };
    // the hero rides out and waits before the gate: level 1 on every new
    // map, with the talents bought on the Home Screen. What level he ends a
    // won map's scripted waves at is paid out as his stars (see below).
    if (opts.hero !== false) {
      const [gx, gy] = PTS[PTS.length - 1];
      // several heroes on some levels (opts.heroKeys, art/briefs/two-heroes.md): each a step further up the road,
      // never the same hero twice
      const keys = (opts.heroKeys || [opts.heroKey && HEROES[opts.heroKey] ? opts.heroKey : heroKey]).filter((k, i, a) => HEROES[k] && a.indexOf(k) === i);
      keys.forEach((hk, i) => fieldHero(G.current, hk, opts.heroLevel || 1, gx - 70 - 34 * i, gy + (gy > H / 2 ? -50 : 50), heroRecord(loadProfile(), hk).talents));
    }
    setHeroAward(null);
    setCastleOpen(false);
    setTalentsOpen(false);
    showLive(G.current);
    setUi({ lives: G.current.lives, maxLives: G.current.lives, wave: opts.wave ?? 0, phase: "build", selected: null, buildMode: null, speed: 1, paused: false, result: null, canRestart: false, counting: false, zoomed: false, rush: !!opts.rush });
  }, [heroKey]);

  // Swap the battlefield: rebuild road + scenery for the realm, then start a
  // fresh Free Play run on it — full fifteen waves, then the Endless March.
  // Ride out on a Free Play sandbox run: the settings from the setup screen
  // (ui/SandboxSetup.jsx) arm the engine through sandbox.js, then the run
  // starts on its realm with its purse, walls, wave, hero and pace.
  const startSandboxRun = (settings) => {
    if (!mustered("all", () => startSandboxRun(settings), settings.realm)) return;   // (its pictures are still coming in: ui/Muster.jsx)
    const sb = startSandbox(settings);
    dropBoard(); aheadFor.current = {};   // (one the campaign map left half made)
    setDay(sb.sun || "noon");   // Free Play: midday unless the run names a sun (data/sun.js)
    const id = sb.realm in REALMS ? sb.realm : "greenwood";
    selectRealm(id);
    setWaveWindow(null);
    setRealmId(id);
    setFactionId(sb.army === "all" ? "greenwood" : sb.army);
    setMode("free");
    setLevelId(null);
    castleScope.current = `free:${id}`;
    freshFigures(`free:${id}:${sb.army}`);
    // a realm may open its gates with a heavier purse — the Proving Field does
    initGame(Math.max(sb.gold, REALMS[id]?.startGold ?? 0), true, loadCastle(castleScope.current), {
      lives: sb.lives, wave: sb.startWave - 1, rush: sb.autoWaves,
      hero: sb.hero, heroKey: sb.heroKey, heroLevel: sb.heroLevel,
      ...(sb.heroMore?.length ? { heroKeys: [sb.heroKey && HEROES[sb.heroKey] ? sb.heroKey : heroKey, ...sb.heroMore] } : {}),
    });
    setRealmOpen(false);
    setMenuOpen(false);   // (the pause menu it was opened from, or one the game being left brought up behind it)
    setSandboxPanel(false);
    setScreen("game");
  };

  // the weather a level fights in and the sun that stands over it, [weather, sun]
  const skyOf = (lv) => {
    // dev-server knobs for shots (stripped from builds): ?wx=storm:1 | bloodmoon:1:whole | none, ?sun=golden
    const devQ = import.meta.env.DEV ? new URLSearchParams(window.location.search) : null;
    const devWx = devQ?.get("wx"), devSun = devQ?.get("sun");
    const lvWx = devWx ? (devWx === "none" ? null : (([kind, st, whole]) => ({ kind, strength: Number(st) || 1, ...(whole ? { whole: true } : {}) }))(devWx.split(":"))) : weatherFor(lv);
    return [lvWx, devSun || (lvWx?.kind === "bloodmoon" ? "noon" : sunFor(lv))];   // the level's fixed sun (data/sun.js); the blood moon brings its own sunset
  };
  // The board of the level whose card lies open on the map, painted while it is read: a few ms in a frame of the map's in
  // which nothing moves (render/ahead.js; CampaignMap calls this).
  const aheadFor = useRef({});
  const readyLevel = (lv) => {
    if (upright) return false;   // (the TURN YOUR DEVICE card covers the map, and a board for this shape would be painted again once turned)
    const a = aheadFor.current;
    if (a.lv !== lv || a.vp !== vp) { aheadFor.current = { lv, vp }; prepareBoard(lv.realm, skyOf(lv)[1], viewAhead(vp)); }
    return stepBoard(8);
  };

  // Ride out on one campaign level: its map, its army, its slice of the wave
  // script, and the war chest it starts you with.
  // `ck` (data/checkpoint.js) picks a battle left unfinished back up between
  // waves: its halls, purse, walls and hero as the wave found them.
  const startLevel = (lv, ck = null) => {
    if (!mustered(lv.chapter.faction, () => startLevel(lv, ck), lv.realm)) return;   // (its pictures are still coming in: ui/Muster.jsx)
    const [lvWx, sun] = skyOf(lv);
    if (!boardReady(lv.realm, sun)) selectRealm(lv.realm);   // (chosen already if the map had its board painted: as much of it as is done stands)
    dropBoard(); aheadFor.current = {};
    endSandbox(lv.chapter.faction);
    setWaveWindow(lv.window);
    setDay(sun);
    setLevelWeather(lvWx);   // the chapter's weather, by the level's place in it (data/weather-plan.js)
    setRealmId(lv.realm);
    setFactionId(lv.chapter.faction);
    setMode("campaign");
    setLevelId(lv.id);
    setAward(null);
    setXpAward(null);
    setArrive(null);
    castleScope.current = lv.chapter.id;
    freshFigures(lv.id);
    // several heroes on a level: its window's `heroes` (art/briefs/two-heroes.md; none yet), or a lab's window.__cgHeroes
    const want = lv.window?.heroes;
    const heroKeys = (import.meta.env.DEV && typeof window !== "undefined" && window.__cgHeroes)
      || (Array.isArray(want) ? want : want > 1 ? heroesFor(want) : want?.with ? heroesWith(want) : null);
    initGame(lv.gold, false, loadCastle(castleScope.current), heroKeys ? { heroKeys, fixedHero: !!lv.window.fixedHero } : {});
    const g = G.current;
    g.ckLevel = lv.id;
    g.noWatch = !towerUnlocked("riverwatch", loadProgress());   // no River Watch yet: its water is not made ready (render/draw.js)
    if (ck && ck.levelId === lv.id) { resumeBattle(g, ck, castleScope.current); showLive(g); }
    else {
      // A battle still kept is let go here (the level started over) or by this one's first horn (another level: there
      // is one record). An app closed mid-level left what its halls learned unbanked in it: bank that first, once.
      const old = loadCheckpoint();
      if (old) {
        const xp = old.snap.towerXp || {};
        if (Object.keys(xp).length) { bankTowerXp(xp); old.snap.towerXp = {}; }
        if (old.levelId === lv.id) clearCheckpoint(); else saveCheckpoint(old);
      }
    }
    setRealmOpen(false);
    setMenuOpen(false);
    setScreen("game");
  };
  // the battle the Continue button picks back up, if one was left unfinished
  // (only the title and the map ask: read off the disk and parsed, it has no business in a battle's renders)
  const kept = screen === "game" ? null : (() => { const ck = loadCheckpoint(); const lv = ck && levelById(ck.levelId); return lv ? { ck, lv, wave: ck.snap.wave + 1 } : null; })();

  // Start the level over from its first wave: a campaign level is ridden out
  // again as written; a Free Play run takes its setup settings again.
  const restartLevel = () => {
    if (mode === "campaign" && level) startLevel(level);
    else if (SANDBOX) startSandboxRun({ ...loadSandbox(), realm: SANDBOX.realm });
  };

  // Buy the next tier of a castle work. In the campaign the crown's
  // treasury pays and the work stands in every realm; in free play the
  // run's purse pays and it stays with the realm.
  const buyWork = (key) => {
    const g = G.current;
    if (!g) return;
    let got = null;
    if (mode === "campaign") {
      const next = nextCastleWork(g, key);
      if (!next) return;
      const p = spendTreasury(next.cost);
      if (!p) return;
      setProgress(p);
      got = raiseCastleWork(g, key);
    } else got = buyCastleWork(g, key);
    if (!got) return;
    sfx.play("evolve");
    if (castleScope.current) saveCastle(castleScope.current, g.castle);
  };

  // Every castle work refunded in battle, at the full price paid: to the treasury (campaign) or the
  // purse (Free Play)
  const refundAllWorks = () => {
    const g = G.current;
    if (!g) return;
    const sum = lowerAllWorks(g);
    if (!sum) return;
    if (mode === "campaign") setProgress(bankTreasury(sum)); else g.gold += sum;
    sfx.play("sell");
    if (castleScope.current) saveCastle(castleScope.current, g.castle);
  };

  // The wave put back as the horn found it (the pause menu's and the defeat card's buttons). A Free Play castle is
  // paid from the purse, which goes back with the wave, so the castle kept for the next runs goes back too;
  // the crown's never does (crownWorks).
  const retryWave = () => {
    const g = G.current;
    if (!g?.snapshot) return;
    if (mode === "campaign") crownWorks(g.snapshot, castleScope.current);
    restartWave(g);
    if (mode !== "campaign" && castleScope.current) saveCastle(castleScope.current, g.castle);
  };

  // A level won, the road on: back to the map, the camera travels to the next
  // site, and its start card is there again — hero, castle works, march.
  const marchOn = (nxt) => {
    const from = level;
    openMap();
    if (from && nxt) setArrive({ from: from.id, to: nxt.id, first: award ? !!award.first : true });   // (only a first win paints its country in)
  };
  // The experience the halls earned in a campaign battle goes into the
  // profile when the battle ends or is left (data/towerxp.js). The ledger is
  // emptied as it is banked, and so is the retry-wave snapshot's copy, so
  // nothing is counted twice. Returns { gained, opened } or null.
  const bankLedger = (g) => {
    if (!g || g.freeplay || SANDBOX || !g.towerXp || !Object.keys(g.towerXp).length) return null;
    const r = bankTowerXp(g.towerXp);
    g.towerXp = {};
    if (g.snapshot) g.snapshot.towerXp = {};
    return r;
  };
  // Leaving a battle for the map or the title ENDS it, as closing the app would (owner, 2026-11-27: the
  // battle used to be un-paused here and ran on behind the map). parkBattle has kept it: between waves as it
  // stands, mid-wave as that wave began. The left battle stays frozen (`g.left`, the main loop holds it
  // paused) until the next initGame replaces it; it may still show, still, behind Free Play's realm picker.
  const leaveBattle = () => {
    const g = G.current;
    parkBattle(g);
    bankLedger(g);
    if (g) { g.paused = true; g.left = true; }
  };
  const openMap = () => {
    leaveBattle();
    setArrive(null);
    setMenuOpen(false);
    setRealmOpen(false);
    setProgress(loadProgress());
    setScreen("map");
  };
  // dev only: the self-running slow-level test (dev/repro.js, ?repro) drives the game through these
  if (import.meta.env.DEV || import.meta.env.VITE_REPRO) window.__cg = { startLevel, startSandboxRun, marchOn, openMap, G, screen, startWave, placeTower, upgradeTower, buildableAt, levelById, PERF, TIDY, RELEASED, W, H, sfx };

  // The side menu IS the pause screen: opening it halts the battle, and every
  // way out of it (Resume, ✕, tapping the board) starts things moving again.
  const openMenu = () => {
    if (G.current) G.current.paused = true;
    setSettingsOpen(false);
    setMenuOpen(true);
  };
  const closeMenu = () => {
    if (G.current) G.current.paused = false;
    setSettingsOpen(false);
    setMenuOpen(false);
  };
  // Reading the guide holds the battle too — but if the pause menu is behind it,
  // that menu stays in charge of un-pausing.
  const openGuide = (start = null) => {
    if (G.current) G.current.paused = true;
    setGuideStart(start);
    setGuideOpen(true);
  };
  const closeGuide = () => {
    if (G.current && !menuOpen) G.current.paused = false;
    setGuideOpen(false);
  };
  // Leaving the game (another app, the home screen, a call, a hidden tab)
  // halts a battle under the pause menu, as the pause button does, so no one
  // comes back to a battle that ran on without them.
  const awayRef = useRef(null);
  awayRef.current = () => {
    const g = G.current;
    dropFingers();   // a finger down as the game goes may never be heard lifting
    // the game may be closed from here: halls bought since the wave was cleared are kept
    if (screen === "game") parkBattle(g, false);
    if (screen === "game" && g && !g.paused && g.phase !== "won" && g.phase !== "lost") openMenu();
  };
  useEffect(() => onAway(() => awayRef.current()), []);
  // ...and so does turning the phone upright: the card over the field says the war waits for it
  useEffect(() => { if (upright) awayRef.current(); }, [upright]);
  // Another tab may put a different save file in use (data/saveSlots.js). This one still holds the old file's profile
  // and battle, and would write them over the new one's, so it starts afresh: as it is come back to, or at once if both
  // windows stand side by side.
  useEffect(() => {
    const file = readSlots().active;
    const back = () => {
      if (document.hidden || readSlots().active === file) return;
      if (G.current) G.current.ckLevel = null;   // (a reload hides the page, and that would keep the battle: parkBattle)
      location.reload();
    };
    const swapped = (e) => { if (e.key === SLOTS) back(); };
    document.addEventListener("visibilitychange", back);
    window.addEventListener("storage", swapped);
    return () => { document.removeEventListener("visibilitychange", back); window.removeEventListener("storage", swapped); };
  }, []);
  const goHome = () => {
    leaveBattle();
    setMenuOpen(false);
    setRealmOpen(false);
    setScreen("home");
  };
  // Open realm select, remembering whether cancelling means "back to the
  // title screen" or "back to the battle already in progress". A battle is still
  // held by the pause menu it was opened from, which waits under it for the way back.
  const openRealmSelect = (from) => { setRealmReturn(from); setRealmOpen(true); };
  const closeRealmSelect = () => (realmReturn === "home" ? goHome() : setRealmOpen(false));

  // Only one panel at a time: selecting a tower folds the castle's card and the hero's menu.
  // (by the hall, not `ui.selected`, a new object at every setUi: it would run the whole component twice each time)
  useEffect(() => {
    if (ui.selected) { setCastleOpen(false); setTalentsOpen(false); }
  }, [ui.selected?.id]);

  // The moment a campaign level ends, bank it: all-time tallies either way,
  // and on a win the stars, the XP and the next stretch of road. g.run is
  // zeroed afterwards so retrying a lost wave can't count its kills twice.
  useEffect(() => {
    setRoomOpen(false);   // the War Room never carries over to the next battle's end
    if (!ui.result) return;
    // the hero's menu folds away with the battle, so a retried wave or the
    // Endless March doesn't open with it still showing
    setTalentsOpen(false);
    const g = G.current;
    // A won map pays the hero's level at the end of its scripted waves as
    // that hero's stars — once per win, never for the Endless March after.
    // It runs AFTER bankLevel / bankFreeRun (they save the profile they are
    // handed) and reads storage fresh, so neither overwrites the other. They are
    // handed a fresh one too, never React's `profile`: that is as old as the page,
    // and saving it took back what the battle (recordFavored) or another tab had written since.
    const payHero = () => {
      if (ui.result !== "won" || !g || g.heroPaid) return;
      // a sandbox run made easier than Classic pays no stars
      if (mode !== "campaign" && !runHonest()) return;
      // every hero on the field is paid as if he had fought alone (art/briefs/two-heroes.md)
      const hbs = heroBands(g);
      if (!hbs.length) return;
      g.heroPaid = true;
      const where = mode === "campaign" && levelId ? levelId : `free:${realmId}`;
      setHeroAward(hbs.map((hb) => ({ key: hb.hero, name: hb.name, ...bankHeroStars(hb.hero, where, hb.level) })));
      setProfile(loadProfile());
    };
    // of the waves held so far, the ones no earlier end of this battle has banked (a retry, the Endless March)
    const newlyHeld = (n) => Math.max(0, n - (g?.run?.held || 0));
    const emptyRun = (n) => { if (g) g.run = { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0, held: Math.max(n, g.run?.held || 0) }; };
    // a Free Play run has no level to rate, but its tallies still count
    if (mode !== "campaign" || !levelId) {
      const n = Math.max(0, ui.wave - (ui.result === "won" ? 0 : 1));
      if (runHonest()) setProfile({ ...bankFreeRun(loadProfile(), { waves: newlyHeld(n), run: g?.run }) });
      emptyRun(n);
      payHero();
      return;
    }
    const lv = levelById(levelId);
    if (!lv) return;
    const won = ui.result === "won";
    setXpAward(bankLedger(g));
    // a fall AFTER the level was already won is the Endless March ending,
    // not the level being lost — bank the extra waves like a free run's tail
    if (!won && g?.victory) {
      setProfile({ ...bankFreeRun(loadProfile(), { waves: newlyHeld(ui.wave - 1), run: g.run }) });
      emptyRun(ui.wave - 1);
      return;
    }
    // a replay of a level already held opens no new hall
    const first = won && !loadProgress().cleared[levelId];
    const waves = won ? lv.window.count : Math.max(0, ui.wave - 1);
    setAward({ ...bankLevel(loadProfile(), lv, {
      livesLeft: ui.lives, maxLives: CASTLE_HP,
      waves, held: newlyHeld(waves),   // (the XP is for the whole level, the tally only for what is new)
      run: g?.run, won,
    }), first });
    emptyRun(waves);
    setProfile(loadProfile());
    if (won) markCleared(levelId);
    if (first) readyWin(levelId, loadProgress());   // the map's painting of it, ahead of time
    payHero();
    // the gold left in the purse goes home to the crown's treasury
    // (the first win of the campaign's first level, and of the Goblin Warrens, brings a gift: CROWN_GIFTS, data/campaign.js)
    if (won && g) {
      const carried = goldHome(g);   // (not the gold of halls sold in the last wave)
      const bonus = firstWinGift(levelId, first);
      setBanked(carried); setLeftBehind(Math.max(0, Math.floor(g.gold) - carried)); setGift(bonus); setProgress(bankTreasury(carried + bonus));
    } else setGift(0);
    // (the result alone: Free Play picked on the title changes mode and level with the last battle's result still up,
    // and banked it a second time)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ui.result]);

  // ============ MAIN LOOP ============
  useEffect(() => {
    initGame();
    let raf, last = performance.now();
    // Pacing (2026-11-22, owner: the phone "got so hot"). The screen asks for a frame as often as it
    // refreshes, 120 times a second on a ProMotion iPhone; the game answers `prefs.fps` times (60, or
    // 30 with Power saver: Settings, Display). The engine takes the real time between the frames
    // it does run, so the game's speed never changes. A frame is DUE every 1000 / fps ms on a clock of
    // its own (`due`), so a rate the screen can't divide evenly still averages true. And the board is only REPAINTED when it can have changed:
    //   paused       g.time stands still, so the picture does too: 4 a second, at once on any touch
    //   nothing moving (no foes on the field, no shots, no logs, nothing touched for 1.5 s), build phase or wave: 30 a second at most
    const SAVER = 1000 / 30, SLACK = 3, STILL = 250, CALM_MS = 1500;
    let shown = 0, sig = "", stirred = 0, due = 0;
    const BEAT = 250;   // ms between two looks at what drifts by itself (hud.beat)
    let beatAt = 0, wasHeld = false;
    const rec = { form: null, st: null, n: 0, dps: 0, xp: 0 };   // the selected hall as last looked at
    // the frame counter (Settings, Display): frames painted in the last second, small and bright green
    // in the screen's upper right corner, only in a battle. Its own element, so no panel re-renders for it.
    const meter = document.createElement("div");
    meter.setAttribute("aria-hidden", "true");
    meter.style.cssText = "position:fixed;top:calc(var(--safe-top, 0px) + 2px);right:calc(env(safe-area-inset-right, 0px) + 3px);z-index:9999;pointer-events:none;font:700 9px/1 ui-monospace,Menlo,monospace;color:#5cff5c;text-shadow:0 0 2px #000,0 1px 0 #000;display:none";
    document.body.appendChild(meter);
    let painted = 0, meterAt = 0, meterOn = false;
    // where the time goes (render/perfmark.js), and a sample of it kept in the crash log once per battle, plus
    // one more if the battle runs under 20 frames a second for 5 s (owner, 2026-11-25: ~10 fps on the level
    // after a won one, on an iPhone only): Settings > Progress > Crash reports > Copy reads them off the phone
    let lastStep = 0, perfG = null, battleNo = 0, combatS = 0, slowS = 0, perfLogged = false, slowLogged = false, stillLogged = false;
    const perfSample = (kind, g, p) => noteCrash(kind, { message: `${p.fps} fps, ${p.js} ms of game code a frame (battle ${battleNo} since launch)` }, {
      perf: p, battleNo, realm: REALM.id, level: g.ckLevel || null, wave: g.wave, phase: g.phase,
      foes: g.enemies.length, halls: g.towers.length, effects: g.effects.length, shots: g.projectiles.length,
      bakeMB: Math.round(bakeStats().bytes / 1048576), domCanvases: document.getElementsByTagName("canvas").length,
      sun: DAY.id, weather: g.weather?.paint || null, fpsSetting: prefs.fps,
      screen: `${window.innerWidth}x${window.innerHeight}@${window.devicePixelRatio || 1}`,
      // what else is alive: the page's elements, sound nodes still plugged in (tidy.js), how long the page has run,
      // and (in a test build, dev/canvaswatch.js) every canvas made and still alive
      domNodes: document.getElementsByTagName("*").length, audioLeft: TIDY.made - TIDY.unplugged,
      audioSwept: TIDY.swept, audioState: sfx.state,
      upS: Math.round(performance.now() / 1000), standalone: !!window.navigator.standalone,
      canvases: window.__cgWatch ? canvasStats() : null, released: { n: RELEASED.n, mb: Math.round(RELEASED.mb) }, trees: (() => { const t = window.__cgTrees; return t ? { bakes: t.bakes, poses: t.poses, ghosts: t.ghosts, lazy: t.lazyN || 0, lazyWorst: Math.round(t.lazyWorst || 0), mb: Math.round((t.bytes || 0) / 1048576) } : null; })(),
    });

    const step = (now) => {
      raf = requestAnimationFrame(step);
      const g = G.current;
      if (!g) return;
      if (g.left) g.paused = true;   // a battle left for the map or the title never runs on (leaveBattle)
      const every = 1000 / (prefs.fps || 60);
      if (now < due - SLACK) return;
      const tStep = performance.now(), gap = lastStep ? now - lastStep : 0;
      lastStep = now;
      due = Math.max(due + every, now - every);
      // (a long frame is cut short so a hitch never leaps the battle forward: 70 ms, since 24 a second
      // on a 60 Hz screen has honest 50 ms frames and the old 50 ms cap would have run it slow)
      const dt = Math.min((now - last) / 1000, 0.07);
      last = now;
      // dev-server playtest handle: the live game object, for poking from the console
      if (import.meta.env.DEV) window.__g = g;

      // an engine fault must cost one tick, never the picture: log it once
      // per message and carry on drawing
      const tUpd = performance.now();
      // The engine tests a spike or a musket ball only where each tick leaves it, and a hall's clock drops what a tick
      // runs over, so one long tick (4x, or 2x with Power saver) flew shots over foes: a Bladewheel dealt half. Such a
      // frame is played in even steps of about a 2x tick, four at most so a struggling phone isn't handed more
      // than it can run. A change of phase ends the frame, so tickCheckpoint sees each one.
      const steps = g.paused ? 1 : Math.min(4, Math.max(1, Math.ceil((dt * g.speed * BASE_SPEED) / 0.034))), was = g.phase;
      // (a lesson in the middle of a wave holds the battle still: ui/Lessons.jsx)
      try { if (!(g.teachHold > performance.now())) for (let i = 0; i < steps && g.phase === was; i++) updateGame(g, dt / steps); }
      catch (err) { const k = String(err?.message); if (!step.seen?.has(k)) { (step.seen ||= new Set()).add(k); console.error("updateGame failed", err); noteCrash("update", err); } }
      const updMs = performance.now() - tUpd;
      try { tickCheckpoint(g); } catch (err) { console.error("checkpoint failed", err); }
      // a garrison sold mid-move takes its rally prompt with it
      const abAim = typeof g.rallyFor === "string" && g.rallyFor.startsWith("ab:");
      if (g.rallyFor != null && g.rallyFor !== "hero" && g.rallyFor !== "militia" && g.rallyFor !== "barricade" && !abAim && !g.towers.some((t) => t.id === g.rallyFor)) g.rallyFor = null;
      // (the Masons' aim goes if the guild is refunded meanwhile)
      if (g.rallyFor === "barricade" && !workTier(g.castle, "masons", g.castleRanks)) g.rallyFor = null;
      // an ability can't take aim, nor he take a post, while the hero is down
      if ((abAim || g.rallyFor === "hero") && heroBand(g)?.units[0].state === "dead") g.rallyFor = null;
      // a painter's fault must cost one frame's picture, never freeze the board for good
      // (anything the player does to the board changes one of these: then it is painted at once, at full pace)
      const hv = g.hover, up = g.upPreview;
      const k2 = `${g.selectedId}|${g.buildMode}|${hv ? `${hv[0] | 0},${hv[1] | 0}` : ""}|${g.cam.x}|${g.cam.y}|${g.cam.zoom}|${g.rallyFor}|${g.towers.length}|${g.phase}|${Math.floor(g.gold)}|${up ? up.id : ""}|${g.masterBuild ? 1 : 0}|${g.skiffPick ?? ""}|${g.paused ? 1 : 0}|${g.lives}|${canvasRef.current ? 1 : 0}|${VIEW.x0},${VIEW.y0},${VIEW.x1},${VIEW.y1}`;
      if (k2 !== sig) { sig = k2; stirred = now; }
      const calm = now - stirred > CALM_MS;
      // nothing on the move (owner, 2026-11-30: "drop to 30 when non movement"): no foe on the field, no shot
      // in the air, no log rolling, in a build phase OR a wave (its first foes still in the wood, a gap between
      // groups, the last one down): the picture is only torches, crews at rest and weather, so 30 a second
      // (and a lost battle: its foes still stand there, but nothing marches or fires any more)
      const still = g.phase === "lost" || (!g.enemies.length && !g.projectiles.length && !g.logs?.length);
      const wait = !calm ? 0 : g.paused ? STILL : still ? SAVER - SLACK : 0;
      const paint = !coverRef.current && now - shown >= wait;
      if (paint) shown = now;
      { const on = prefs.showFps && screenRef.current === "game" && !!canvasRef.current && !coverRef.current;
        if (on !== meterOn) { meterOn = on; meter.style.display = on ? "block" : "none"; painted = 0; meterAt = now; }
        if (on) { if (paint) painted++; if (now - meterAt >= 1000) { const pf = Math.round((painted * 1000) / (now - meterAt)), pn = (perfG === g) && lastPerf;
          // the frame rate, then (once a second's numbers are in) the ms of the game's own code a frame
          meter.textContent = pn ? `${pf} · ${pn.js} ms` : String(pf); painted = 0; meterAt = now; } } }
      const tDraw = performance.now();
      try {
        if (paint) {
          // a painter that threw left its clips and saved states on the canvas, and every later frame would paint
          // inside them: wiped here, not in the catch, so a fault on every frame still shows what was painted before it
          if (step.torn) { step.torn = false; const cv = canvasRef.current; if (cv) cv.width = cv.width; }
          draw(g, canvasRef.current, bufRef);
        }
      }
      catch (err) { step.torn = true; const k = "draw:" + String(err?.message); if (!step.seen?.has(k)) { (step.seen ||= new Set()).add(k); console.error("draw failed", err); noteCrash("draw", err); } }
      const drawMs = performance.now() - tDraw;
      // the crash recorder's heartbeat (native/crashlog.js): only while a battle is on screen
      if (screenRef.current === "game" && g.phase !== "lost") { const b = bakeStats(); heartbeat(now, { realm: REALM.id, faction: FACTION.id, wave: g.wave, phase: g.phase, bakeMB: Math.round(b.bytes / 1048576), clips: b.clips }); }
      else quietBeat();
      // (a battle already left has none: behind Free Play's setup it rang its victory or defeat again. A sandbox army's
      // own id is "sandbox"; its music is the chosen army's)
      if (screenRef.current === "game" && !g.left) music.play(battleScore(g, SANDBOX ? SANDBOX.army : FACTION.id));
      // the storm's rain, heard: loudness with the downpour, hushed under the pause menu
      { const w = g.weather, rain = screenRef.current === "game" && !g.left && w && w.paint === "storm" && g.phase !== "won" && g.phase !== "lost" ? w.k : 0;
        sfx.bed("rain", g.paused ? rain * 0.4 : rain); }

      // the numbers that move all the time go straight to the pieces that show them (ui/hud/live.jsx)...
      showLive(g);
      const beat = g.paused ? !wasHeld : now - beatAt >= BEAT;   // (once more as it pauses: what stands there while it is held is the last of it)
      wasHeld = g.paused;
      if (beat) { beatAt = now; hud.beat.set(hud.beat.v + 1); }
      // ...and a snapshot of the rest goes to React, for the whole HUD to be drawn again, only when something it shows has
      // changed. (What a render reads off `G.current` needs a word here, or a Live piece of its own, or it goes stale.)
      const u = uiRef.current;
      const sel = g.towers.find((t) => t.id === g.selectedId) || null;
      if (sel) {
        // its kills and its wages at once; on the beat what drifts: its damage a second (as the banner writes it), its
        // numbers (getStats hands out a new block when the weather or a band's tune moves them) and its kind's experience
        const form = `${sel.id}-${sel.level}${sel.branch || ""}${sel.rank4 || ""}`;   // (another hall, or this one built up: at once too)
        if (beat || rec.form !== form) {
          const st = getStats(sel);
          if (rec.st !== st) { rec.st = st; rec.n++; }
          rec.form = form; rec.dps = sel.formTime >= 1 ? (sel.formDmg || 0) / sel.formTime : 0; rec.xp = tierGate(sel.kind, 5, g).have;
        }
        const paid = Math.round(sel.paidTotal || 0), key = `${form}|${rec.n}|${paid}|${sel.kills || 0}|${rec.dps >= 100 ? Math.round(rec.dps) : rec.dps.toFixed(1)}`;
        if (key !== hud.hall.v.key) hud.hall.set({ key, dps: rec.dps });
        hud.step.set(`${form}|${rec.n}|${paid}|${rec.xp}`);
      } else rec.form = null;   // (its menu shut: opened again later, the same hall is looked at afresh and not on the next beat)
      // a River Watch's skiffs and a Falconry's birds may each hold their own order (aim)
      const crew = sel ? crewOf(sel) : null;
      const unitAims = crew ? crew.map((u) => u.aim || null) : null;
      const selKey = sel ? `${sel.id}-${sel.level}-${sel.branch}-${sel.rank4}-${sel.aim}-${unitAims ? unitAims.join(",") : ""}` : null;
      const canRestart = !!g.snapshot && (g.phase === "combat" || g.phase === "lost" || (g.phase === "build" && g.wave > 0));
      const counting = hud.count.v != null, zoomed = g.cam.zoom > 1;
      const rallyFor = g.rallyFor ?? null;
      // Master Builds surfaces once the coffers could cover a full build, and
      // stays surfaced for the rest of the run so it doesn't blink in and out
      if ((g.freeplay || g.victory) && g.gold >= MASTER_MIN) g.masterSeen = true;
      const masterShow = (g.freeplay || g.victory) && g.masterSeen && tierOpen(5);   // (every master plan is a final: none where the run caps the halls below)
      const pickKey = g.masterPick ? `${g.masterPick.kind}:${g.masterPick.branch}${g.masterPick.rank4 || ""}` : null;
      const castleKey = g.castle ? `${g.castle.archers}${g.castle.ballista}${g.castle.guards}${g.castle.masons}${g.castle.wizards || 0}${g.castle.militia || 0}${g.castleRanks ? "|" + Object.entries(g.castleRanks).map(([k, n]) => k + n).join() : ""}` : "";
      const heroPick = heroBand(g)?.id ?? null;   // the hero whose menu and orders are in hand
      const halls = g.towers.length;              // (a hall with a limit on the field: atHallCap)
      const crossed = hud.gold.v < asked.current.lo || hud.gold.v >= asked.current.hi;   // something on offer came in reach of the purse, or went out of it
      // (`box`: the sandbox's settings, a new object at every change of them: the wave's numbers follow)
      if (u.masterShow !== masterShow || u.masterOn !== !!g.masterBuild || u.masterPick !== pickKey || u.rallyFor !== rallyFor || crossed || u.halls !== halls || u.wave !== g.wave || u.phase !== g.phase || u.selKey !== selKey || u.buildMode !== g.buildMode || u.speed !== g.speed || u.paused !== g.paused || u.canRestart !== canRestart || u.counting !== counting || u.zoomed !== zoomed || u.rush !== g.rush || u.castleKey !== castleKey || u.heroPick !== heroPick || u.box !== SANDBOX) {
        setUi({
          heroPick, halls, box: SANDBOX,
          castleKey, castle: { ...(g.castle || emptyWorks()) }, castleRanks: { ...(g.castleRanks || {}) }, maxLives: (SANDBOX ? SANDBOX.lives : CASTLE_HP) + worksBonusHp(g.castle, g.castleRanks),
          lives: g.lives, wave: g.wave, phase: g.phase,   // (`lives`: as the battle ended, for its stars; the chip has its own)
          selected: sel ? { id: sel.id, kind: sel.kind, level: sel.level, branch: sel.branch, rank4: sel.rank4, invested: sel.invested, aim: sel.aim, unitAims } : null,
          selKey, buildMode: g.buildMode, rallyFor, speed: g.speed, paused: g.paused, canRestart, counting, zoomed, rush: g.rush,
          masterShow, masterOn: !!g.masterBuild,
          masterPick: pickKey, masterPickName: g.masterPick?.name || null,
          result: g.phase === "won" ? "won" : g.phase === "lost" ? "lost" : null,
        });
      }
      // this frame's timings (render/perfmark.js) and, in a battle, the crash log's samples
      // (a battle counts once it is on screen: the idle game made at launch is not one)
      if (g !== perfG && screenRef.current === "game" && !coverRef.current) { perfG = g; battleNo++; combatS = 0; slowS = 0; perfLogged = false; slowLogged = false; stillLogged = false; lastPerf = null; }
      const pn = perfFrame(now, { painted: paint, upd: updMs, draw: paint ? drawMs : 0, js: performance.now() - tStep, gap });
      if (pn) {
        lastPerf = pn;
        const live = perfG === g && screenRef.current === "game" && !coverRef.current && !g.paused && g.phase !== "won" && g.phase !== "lost";
        if (live && g.phase === "combat") combatS++;
        slowS = live && pn.fps < 20 ? slowS + 1 : 0;
        try {
          if (!perfLogged && combatS >= 15) { perfLogged = true; perfSample("perf", g, pn); }
          if (!slowLogged && slowS >= 5) { slowLogged = true; perfSample("slow", g, pn); }
          // and again if it is still under 20 frames a second 30 s on: did it pass (a level's opening bakes) or stay?
          if (!stillLogged && slowS >= 30) { stillLogged = true; perfSample("still-slow", g, pn); }
        } catch { /* the log is a nicety */ }
      }
    };
    let lastPerf = null;
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); meter.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- input ----
  const dragRef = useRef({ down: false, panned: false, sx: 0, sy: 0, cx: 0, cy: 0 });
  // A finger's placement that missed (owner, 2026-11-08): the hall stays on
  // the board where it was tried instead of vanishing, and a finger dragged
  // anywhere on the board nudges it from there (it never hides under the
  // finger); lifting builds it if the spot is clear, else it waits again.
  const park = (on) => {
    const g = G.current;
    parkRef.current = on && g?.buildMode ? g.buildMode : null;
    if (!parkRef.current && g) g.hover = null;
    setParked(parkRef.current);
  };
  // the parked hall goes when its placement ends (built, cancelled, another picked)
  useEffect(() => {
    if (parkRef.current && ui.buildMode !== parkRef.current) park(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ui.buildMode]);

  // The mouse wheel zooms toward the cursor. A native listener, because the
  // page must not scroll while the board is under the pointer.
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const onWheel = (ev) => {
      const g = G.current;
      if (!g) return;
      ev.preventDefault();
      const [px, py] = boardPx(ev.clientX, ev.clientY);
      const z0 = g.cam.zoom;
      const z = Math.min(3, Math.max(1, z0 * Math.exp(-ev.deltaY * 0.0022)));
      if (z === z0) return;
      const wx = g.cam.x + px / z0, wy = g.cam.y + py / z0;
      g.cam.zoom = z;
      g.cam.x = Math.min(Math.max(0, wx - px / z), W - W / z);
      g.cam.y = Math.min(Math.max(0, wy - py / z), H - H / z);
    };
    cv.addEventListener("wheel", onWheel, { passive: false });
    return () => cv.removeEventListener("wheel", onWheel);
    // the canvas is only mounted on the battle screen, so listen again each time it appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  // a point on the screen in the board's own screen units (0..W across the board at any zoom; the
  // canvas shows the whole VIEW, so a point beside the board reads below 0 or past W)
  const boardPx = (clientX, clientY) => {
    const cv = canvasRef.current;
    const rect = cv.getBoundingClientRect();
    return [VIEW.x0 + ((clientX - rect.left) / rect.width) * (VIEW.x1 - VIEW.x0), VIEW.y0 + ((clientY - rect.top) / rect.height) * (VIEW.y1 - VIEW.y0)];
  };
  const screenPos = (ev) => boardPx(ev.clientX, ev.clientY);
  const worldPos = (ev) => {
    const g = G.current;
    const [px, py] = screenPos(ev);
    if (!g) return [px, py];
    return [g.cam.x + px / g.cam.zoom, g.cam.y + py / g.cam.zoom];
  };
  // the same, or null past the board (no hover, no ghost out there)
  const boardPos = (ev) => { const p = worldPos(ev); return p[0] < 0 || p[0] > W || p[1] < 0 || p[1] > H ? null : p; };
  const clampCam = (g) => {
    const z = g.cam.zoom;
    g.cam.x = Math.min(Math.max(0, g.cam.x), W - W / z);
    g.cam.y = Math.min(Math.max(0, g.cam.y), H - H / z);
  };
  const setZoom = (nz) => {
    const g = G.current;
    if (!g) return;
    const z0 = g.cam.zoom;
    const z = Math.min(3, Math.max(1, nz));
    const wx = g.cam.x + (W / 2) / z0, wy = g.cam.y + (H / 2) / z0;
    g.cam.zoom = z;
    g.cam.x = wx - (W / 2) / z;
    g.cam.y = wy - (H / 2) / z;
    clampCam(g);
  };
  // Posting a rally flag: the garrison's panel steps aside so the whole circle
  // is reachable, and a click anywhere plants the flag — outside the circle it
  // slides to the nearest spot on the rim rather than missing.
  const postRally = (g, t, x, y) => {
    // a Log Roller is not mustering anyone: the flag is a BEARING, and it may
    // be planted anywhere, because the log will roll until it leaves the board
    if (t.kind === "catapult") {
      t.logAim = Math.atan2(y - t.y, x - t.x);
      t.rally = { x, y };
      g.effects.push({ type: "levelup", x, y, ttl: 500 });
      g.rallyFor = null;
      g.selectedId = null;       // the order is given: the card stays closed
      return;
    }
    const dx = x - t.x, dy = y - t.y;
    const d = Math.hypot(dx, dy);
    const reach = t.kind === "assassin" ? ASSASSIN_RALLY_RANGE : RALLY_RANGE;
    const k = d > reach ? reach / d : 1;
    // the flag goes on the road, as the hero does (owner, 2026-11-20): the
    // nearest spot of it in reach; a hall with no road in reach keeps the rim
    t.rally = (t.kind === "knight" && onRoadNear(x, y, t.x, t.y, reach)) || { x: t.x + dx * k, y: t.y + dy * k };
    g.effects.push({ type: "levelup", x: t.rally.x, y: t.rally.y, ttl: 500 });
    g.rallyFor = null;
    // the flag is planted: the tower's card stays closed rather than popping
    // back over the field (tap the tower again to reopen it)
    g.selectedId = null;
  };
  const handleTap = (x, y) => {
    const g = G.current;
    if (!g || g.phase === "won" || g.phase === "lost" || g.paused) return;
    // a tap on the land past the board (render/view.js) plays nothing: it folds the tray home, as before
    if (x < 0 || x > W || y < 0 || y > H) { trayHome(); return; }
    if (g.rallyFor === "hero") {
      const b = heroBand(g);
      // he goes only where the foe walks: a tap off the road sends him to
      // the nearest spot on it (owner, 2026-11-07)
      if (b) { const p = onRoad(x, y); b.rally = p; g.effects.push({ type: "levelup", x: p.x, y: p.y, ttl: 500 }); }
      // his menu stays open (owner, 2026-11-08): the next tap on the field
      // folds it away, as any field tap does, and so does his button
      g.rallyFor = null;
      return;
    }
    if (g.rallyFor === "militia") {
      if (callMilitia(g, x, y)) sfx.play("horn");
      g.rallyFor = null;
      return;
    }
    // the Masons' barricade: a tap off the road (or where none may stand) keeps it armed
    if (g.rallyFor === "barricade") {
      if (placeBarricade(g, x, y)) g.rallyFor = null;
      return;
    }
    // a hero ability taking aim: a Heartseeker tapped where no foe stands
    // keeps aiming, so the arrow is never wasted on bare ground
    if (typeof g.rallyFor === "string" && g.rallyFor.startsWith("ab:")) {
      const id = g.rallyFor.slice(3);
      if (fireHeroAbility(g, id, x, y)) g.rallyFor = null;
      else g.effects.push({ type: "poof", x, y, ttl: 300 });
      return;
    }
    if (g.rallyFor != null) {
      const t = g.towers.find((tt) => tt.id === g.rallyFor);
      // the King's Heralds: each tapped hall in earshot becomes one they play
      // for (the newest pushes out the oldest); a tap on no such hall stops choosing
      if (t && t.kind === "band") {
        const st = getStats(t), h = towerNear(g, x, y);
        if (h && h !== t && pickSolo(t, st, h, g.towers)) {
          g.effects.push({ type: "levelup", x: h.x, y: h.y, ttl: 500 });
          if ((t.solo || []).length >= st.picks && st.picks === 1) g.rallyFor = null;
        } else g.rallyFor = null;
        return;
      }
      if (t) postRally(g, t, x, y);
      else g.rallyFor = null;
      return;
    }
    if (g.buildMode) {
      if (g.teachSpot && Math.hypot(x - g.teachSpot.x, y - g.teachSpot.y) < 40) ({ x, y } = g.teachSpot);   // (a lesson's light: ui/Lessons.jsx)
      if (g.masterBuild && (g.freeplay || g.victory)) {
        const pick = g.masterPick && g.masterPick.kind === g.buildMode ? g.masterPick : null;
        placeMasterTower(g, g.buildMode, x, y, pick);
      } else placeTower(g, g.buildMode, x, y);
      if (!g.buildMode) g.masterPick = null;
      return;
    }
    // tapping the field outside a menu folds the hero's menu back into his button
    setTalentsOpen(false);
    const t = towerNear(g, x, y);
    if (t) { g.selectedId = t.id; return; }
    // tapping the hero himself opens his menu, as his button does: the
    // next tap on the field sends him there
    {
      const near = heroBands(g).map((b) => ({ b, u: b.units[0] })).filter(({ u }) => u && u.state !== "dead")
        .map((o) => ({ ...o, d: Math.hypot(x - o.u.x, y - (o.u.y - 6)) })).filter((o) => o.d < 16).sort((p, q) => p.d - q.d)[0];
      if (near) { openHeroMenu(near.b.id); return; }
    }
    // a tap on the field only closes a selected hall's menu: its rally flag
    // (or a Log Roller's aim) moves only after "Move Rally Flag" / "Aim the
    // Roll" is pressed (owner, 2026-11-25: soldiers kept being moved by accident)
    g.selectedId = null;
  };
  // ---- pointer input: mouse, pen and touch through one door ----
  // One finger taps and (when zoomed) pans; while a tower is being placed the
  // ghost rides the finger and the tower lands where it lifts. Two fingers
  // pinch to zoom about the point between them and drag to pan.
  const ptrs = useRef(new Map());
  const pinchRef = useRef(null);
  // Forget every finger. A finger still down when the board goes (the battle left, the app put away) is never heard
  // lifting, and one left in `ptrs` turned every later tap into half a pinch: a dead board until the next launch.
  // (a hall on its way out of the tray stays in hand, as a tapped one does: its picture would hang on the screen, and no menu scroll)
  const dropFingers = () => {
    ptrs.current.clear(); pinchRef.current = null; dragRef.current = { down: false, panned: false, sx: 0, sy: 0, cx: 0, cy: 0 };
    if (tileDrag.current) { tileDrag.current.off(); tileDrag.current = null; setDragGhost(null); }
  };
  // the board's canvas coming and going with the battle screen: as it goes it gives its pixels back (render/release.js)
  const boardRef = useCallback((el) => {
    if (!el) { release(canvasRef.current); dropFingers(); }
    canvasRef.current = el;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // a finger that has lifted leaves no hover behind it: after a pan or a pinch the next hall picked showed its ghost
  // where the finger had last been
  const dropHover = (ev) => { const g = G.current; if (g && ev.pointerType !== "mouse" && !g.buildMode) g.hover = null; };
  const clampCamTo = (g, z) => {
    g.cam.zoom = z;
    g.cam.x = Math.min(Math.max(0, g.cam.x), W - W / z);
    g.cam.y = Math.min(Math.max(0, g.cam.y), H - H / z);
  };
  const onCanvasDown = (ev) => {
    const g = G.current;
    if (!g) return;
    try { ev.currentTarget.setPointerCapture?.(ev.pointerId); } catch { /* a synthetic or already-lifted pointer */ }
    const [px, py] = screenPos(ev);
    ptrs.current.set(ev.pointerId, [px, py]);
    if (ptrs.current.size >= 2) {
      const [a, b] = [...ptrs.current.values()];
      pinchRef.current = {
        d0: Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1])),
        mid0: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        z0: g.cam.zoom, cx0: g.cam.x, cy0: g.cam.y,
      };
      dragRef.current.down = false;
      return;
    }
    // a hall is on its way out of the tray under another finger: this one is a stray, not a tap
    if (tileDrag.current?.mode === "drag" && !ev.isPrimary) { dragRef.current.down = false; return; }
    dragRef.current = { down: true, panned: false, sx: px, sy: py, cx: g.cam.x, cy: g.cam.y };
    // a parked hall: the finger nudges it from where it stands
    const nudge = g.buildMode && ev.pointerType !== "mouse" && parkRef.current === g.buildMode && g.hover;
    if (nudge) dragRef.current.nudge = { hx: g.hover[0], hy: g.hover[1], moved: false };
    else if (g.buildMode) g.hover = boardPos(ev);
  };
  const onCanvasMove = (ev) => {
    const g = G.current;
    if (!g) return;
    if (ptrs.current.has(ev.pointerId)) ptrs.current.set(ev.pointerId, screenPos(ev));
    const pinch = pinchRef.current;
    if (pinch && ptrs.current.size >= 2) {
      const [a, b] = [...ptrs.current.values()];
      const d = Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1]));
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const z = Math.min(3, Math.max(1, pinch.z0 * (d / pinch.d0)));
      // the world point that sat between the fingers stays between them
      const wx = pinch.cx0 + pinch.mid0[0] / pinch.z0, wy = pinch.cy0 + pinch.mid0[1] / pinch.z0;
      g.cam.x = wx - mid[0] / z;
      g.cam.y = wy - mid[1] / z;
      clampCamTo(g, z);
      return;
    }
    const d = dragRef.current;
    if (d.down && d.nudge && g.buildMode) {
      const [px, py] = screenPos(ev);
      if (d.nudge.moved || Math.hypot(px - d.sx, py - d.sy) > 6) d.nudge.moved = true;
      if (d.nudge.moved) {
        g.hover = [
          Math.min(W, Math.max(0, d.nudge.hx + (px - d.sx) / g.cam.zoom)),
          Math.min(H, Math.max(0, d.nudge.hy + (py - d.sy) / g.cam.zoom)),
        ];
      }
      return;
    }
    // a finger that is no tap (it came down while another carries a hall, or is left over from a pinch) leaves the ghost be
    if (ev.pointerType === "touch" && !d.down) return;
    g.hover = boardPos(ev);
    if (d.down && !g.buildMode && g.cam.zoom > 1) {
      const [px, py] = screenPos(ev);
      if (d.panned || Math.hypot(px - d.sx, py - d.sy) > 6) {
        d.panned = true;
        g.cam.x = d.cx - (px - d.sx) / g.cam.zoom;
        g.cam.y = d.cy - (py - d.sy) / g.cam.zoom;
        clampCam(g);
      }
    }
  };
  const onCanvasUp = (ev) => {
    const g = G.current;
    ptrs.current.delete(ev.pointerId);
    dropHover(ev);
    if (pinchRef.current) {
      // the pinch ends when the second finger lifts; neither lifting is a tap
      if (ptrs.current.size < 2) pinchRef.current = null;
      dragRef.current.down = false;
      return;
    }
    const d = dragRef.current;
    if (d.down && !d.panned && g) {
      // a nudged hall is built where it was nudged to; a plain tap, where tapped
      const [x, y] = d.nudge?.moved && g.hover ? g.hover : worldPos(ev);
      const placing = !!g.buildMode;
      handleTap(x, y);
      // a finger leaves no hover behind it (a mouse keeps its ghost), except
      // a hall that could not stand there: it waits on the spot
      if (ev.pointerType !== "mouse") {
        if (placing && g.buildMode) { g.hover = [x, y]; park(true); }
        else park(false);
      }
    }
    d.down = false;
    d.nudge = null;
  };
  const onCanvasCancel = (ev) => {
    ptrs.current.delete(ev.pointerId);
    dropHover(ev);
    if (ptrs.current.size < 2) pinchRef.current = null;
    dragRef.current.down = false;
    dragRef.current.nudge = null;
  };

  const sel = ui.selected;
  const selDef = sel ? TOWERS[sel.kind] : null;

  // enemy chips (icon in a socket + count + hover tooltip) shared by both
  // wave panels; panelKey keeps hover state independent when a type appears in both.
  const waveChips = (comp, panelKey, wave) => comp.map(({ type, count, pay, sea }) => {
    const hk = `${panelKey}:${type}${sea ? ":sea" : ""}`;
    const boss = ENEMIES[type].boss;
    return (
      <div key={hk}
        // a mouse opens it by hovering (and a click keeps it); a finger's tap
        // toggles it, once (useTap: no emulated hover, no echoing click)
        onPointerEnter={(e) => { if (e.pointerType === "mouse") setHoverEnemy(hk); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") setHoverEnemy((cur) => (cur === hk ? null : cur)); }}
        {...chipTap((e) => setHoverEnemy((cur) => (e.type === "click" ? hk : cur === hk ? null : hk)))}
        style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer" }}>
        {hoverEnemy === hk && <EnemyTooltip type={type} mult={waveHpMult(wave)} pay={pay} />}
        <span className="cg-well" style={{ width: boss ? 54 : 44, height: boss ? 54 : 44, display: "flex", alignItems: "center", justifyContent: "center", ...(boss ? { background: "#4a1e22" } : {}) }}>
          <EnemyIcon warm type={type} box={boss ? 44 : 32} />
          {sea && <svg width="16" height="13" viewBox="0 0 16 13" style={{ position: "absolute", top: -3, right: -5 }} aria-label="lands by sea">
            <rect x="0" y="0" width="16" height="13" fill="#1c3a52" stroke="#0e1620" strokeWidth="1" />
            <rect x="7" y="1" width="1" height="7" fill="#e8e0cc" /><rect x="4" y="2" width="7" height="4" fill="#e8e0cc" /><rect x="5" y="2" width="1" height="4" fill="#a8382c" /><rect x="8" y="2" width="1" height="4" fill="#a8382c" />
            <rect x="2" y="8" width="12" height="2" fill="#7a5634" /><rect x="3" y="10" width="10" height="1" fill="#4a3420" />
          </svg>}
        </span>
        <span className="cg-num" style={{ fontSize: 13, color: boss ? "#ff8a78" : "var(--cream)", textShadow: "1px 1px 0 var(--ink)" }}>×{count}</span>
      </div>
    );
  });

  // A castle work bought from the crown's treasury, on the map or the title screen.
  const buyTreasuryWork = (chapterId, key, next) => {
    const p = spendTreasury(next.cost);
    if (!p) return;
    const works = loadCastle(chapterId);
    works[key] = (works[key] || 0) + 1;
    saveCastle(chapterId, works);
    setProgress(loadProgress());
  };
  // ...and all refunded there: every work taken down, its full price back in the treasury
  const refundTreasuryAll = (chapterId) => {
    const works = loadCastle(chapterId), sum = worksValue(works);
    if (!sum) return;
    saveCastle(chapterId, { ...works, ...emptyWorks() });
    setProgress(bankTreasury(sum));
    sfx.play("sell");
  };

  // The War Room over the title or the map: castle works paid from the treasury.
  const treasuryRoom = roomOpen && (
    <WarRoom profile={profile} setProfile={setProfile} progress={progress} treasury={progress.treasury || 0}
      onBuyWork={(key, next) => buyTreasuryWork("crown", key, next)} onRefundAll={() => refundTreasuryAll("crown")}
      onClose={() => setRoomOpen(false)} />
  );

  // the halls a first win teaches (not one an older save already had: data/campaign.js, order 3)
  const newHalls = (id) => unlocksFor(id).filter((k) => !progress.halls?.includes(k));
  // The intro's lessons and the few further down the road (data/lessons.js), over the battle, the map and the War Room.
  const lessons = (
    <Lessons onLesson={({ block, hush }) => { setHeld(block); setHush(hush); }}
      look={() => {
        const g = G.current;
        if (!g || upright || menuOpen || guideOpen || settingsOpen || realmOpen || (screen === "game" && (mode !== "campaign" || (g.paused && ui.result == null) || ui.result === "lost"))) return null;
        const won = ui.result === "won" && !!award, works = won || screen === "map" ? loadCastle("crown") : {};   // (read off the disk: not ten times a second in a battle)
        return { g, eng: { heroBand, heroAbilityState, buildableAt }, lv: mode === "campaign" ? levelId : null, screen, won, drag: !!dragGhost, room: roomOpen, tab: roomOpen ? document.querySelector('[data-teach^="tab-"][aria-pressed="true"]')?.dataset.teach.slice(4) : null, stars: starsFree(profile), cleared: progress.cleared, treasury: progress.treasury || 0,
          works: Object.keys(emptyWorks()).reduce((n, k) => n + (works[k] || 0), 0), learned: won && award.first ? newHalls(levelId) : [], hallOpen: (k) => towerUnlocked(k, progress), menu: talentsOpen };
      }}
      toScreen={(x, y) => {
        const cv = canvasRef.current, g = G.current; if (!cv || !g) return null;
        const r = cv.getBoundingClientRect(), k = r.width / (VIEW.x1 - VIEW.x0), z = g.cam.zoom;
        return [r.left + ((x - g.cam.x) * z - VIEW.x0) * k, r.top + ((y - g.cam.y) * z - VIEW.y0) * k, k * z];
      }} />
  );

  // Title screen: the campaign goes through the map, Free Play through realm select.
  if (screen === "home") {
    return (
      <>
        <HomeScreen
          progress={progress}
          profile={profile}
          setProfile={setProfile}
          onContinue={() => (kept ? startLevel(kept.lv, kept.ck) : openMap())}
          resume={kept && { name: kept.lv.name, wave: kept.wave }}
          onFreePlay={() => { setMode("free"); setLevelId(null); openRealmSelect("home"); setScreen("game"); }}
          onWarRoom={() => setRoomOpen(true)}
          covered={roomOpen}
          onCampaignReset={setProgress}
        />
        {treasuryRoom}
      </>
    );
  }

  // The continent: where the campaign is chosen from and returned to.
  if (screen === "map") {
    return (
      <>
        <CampaignMap
          progress={progress}
          profile={profile}
          onStart={(lv) => startLevel(lv)}
          resume={kept && { levelId: kept.lv.id, wave: kept.wave }}
          onResume={() => kept && startLevel(kept.lv, kept.ck)}
          arrive={arrive}
          onBack={() => setScreen("home")}
          onWarRoom={() => setRoomOpen(true)}
          hushed={roomOpen}
          onQuiet={readyLevel}
        />
        {treasuryRoom}
        {lessons}
      </>
    );
  }

  // ---- the HUD ----
  // Bloons-style, the same on every screen: the map sits against a TRAY
  // down the right edge and never shrinks for chrome. The tray holds the
  // wave and pause at its head, the castle works, the towers (tap one then
  // the grass, or drag it straight onto the map), and the horn and speed at
  // its foot; selecting a tower, the castle, the hero's talents or the wave
  // turns the tray into that thing's panel, so no card ever covers the
  // field. On the map itself only small pieces float: lives and gold top
  // left, the hero, his talents and the militia bottom left. Whatever the
  // map doesn't cover is more of the realm's landscape (render/apron.js).
  // Everything is drawn at the screen's UI scale `s` (ui/fit.jsx). The skin
  // lives in ui/hud/hud.css.
  const masterOn = !!(ui.masterShow && ui.masterOn);
  const cls = (...c) => c.filter(Boolean).join(" ");
  const price = (n, can = true, size = 12) => (
    <span className={cls("cg-price", !can && "is-short")}><CoinIcon size={size} />{n}</span>
  );
  const s = vp.scale;
  const inset = vp.safe || { top: 0, right: 0, bottom: 0, left: 0 };
  // phones get the compact pieces
  const compact = vp.short;
  // the home bar sits in the middle of the bottom edge, so on a phone on its
  // side the corner pieces (wave bar, the tray's foot) run to the edge; only
  // things over the middle (the tower card) keep the full inset
  const cornerBot = compact && vp.landscape ? 0 : inset.bottom;
  const cropTop = Math.round((boardCss.vh - boardCss.h) / 2);
  // the battle canvas's place in the play cell: the VIEW the board's placement gives (render/view.js),
  // capped as setView caps it
  const viewCss = (() => {
    const k = boardCss.w / W, v = viewOf(boardCss), cap = (a) => Math.min(160, Math.max(0, a));
    const x0 = -cap(-v.x0), y0 = -cap(-v.y0), x1 = W + cap(v.x1 - W), y1 = H + cap(v.y1 - H);
    return { left: boardCss.x + x0 * k, top: boardCss.y + cropTop + y0 * k, width: (x1 - x0) * k, height: (y1 - y0) * k };
  })();
  const scaleAt = (origin) => (s === 1 ? {} : { transform: `scale(${s})`, transformOrigin: origin });
  // what the next tap will do, on a parchment ribbon across the top of the board
  const ribbon = (text, label, cancel) => (
    <div style={{
      // clear of the gold and the lives in the corner: beside them on a phone (they step in from the notch), else under their row
      position: "absolute", top: compact ? 8 : Math.max(8, inset.top + 56 * s - boardCss.y), left: "50%", zIndex: 22, pointerEvents: "none", width: "max-content",
      maxWidth: Math.min(boardCss.vw * 0.8, boardCss.vw - 2 * (compact ? Math.max(0, inset.left + 164 * s - boardCss.x) : 0)) / s,
      transform: `translateX(-50%) scale(${s})`, transformOrigin: "50% 0",
    }}>
      <div data-teach="ribbon" className="cg-ribbon cg-pop" style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 4px 4px 12px" }}>
        <span>{text}</span>
        <button className="cg-btn cg-btn--slate cg-x" aria-label={label} onClick={cancel} style={{ pointerEvents: "auto" }}><CloseIcon size={11} /></button>
      </div>
    </div>
  );
  const hero = hud.rail.v.heroes.find((h) => h.id === ui.heroPick);   // the one in hand (only his name and his abilities' words are read here)
  const cancelRally = () => { if (G.current) G.current.rallyFor = null; };
  // a small square close button that sits ON a card's upper-right corner,
  // outside the part that scrolls, so it never scrolls away
  // A card's ⓘ: a small mark in its top-right corner with a thumb-sized
  // hit area around it (`hit` css px at any UI scale, within `cap` design
  // px). It sits beside the card, never inside it, so it works on a card
  // that can't be afforded and never arms or picks the card.
  const infoCorner = (label, open, onToggle, hit = 40, cap = 56) => {
    const d = Math.round(Math.min(cap, Math.max(30, hit / s)));
    return (
      <button type="button" aria-label={label} aria-expanded={open} className="cg-info" style={{ width: d, height: d }}
        onClick={(e) => { e.stopPropagation(); onToggle(); }}>
        <span>{open ? <CloseIcon size={10} /> : <InfoIcon size={14} />}</span>
      </button>
    );
  };
  const cornerX = (label, onClick) => (
    <button aria-label={label} className="cg-btn cg-btn--slate cg-x cg-corner-x" onClick={onClick}><CloseIcon size={12} /></button>
  );
  // A card floating over the board, beside what it describes: `width`
  // design px wide at `left` (board px), as tall as its contents up to the
  // board's height, hung at height fraction `f` so it sits level with it.
  const CARD_M = 24 * s;
  // The board runs under the camera cutout and the home indicator, so the
  // card's margins grow to keep clear of them (inset is in screen px; the
  // board sits boardCss.x / .y into its cell).
  const cardTop = Math.max(CARD_M, inset.top - boardCss.y + 6 * s);
  const cardBot = Math.max(CARD_M, inset.bottom - ((boardCss.ch || 0) - boardCss.y - boardCss.vh) + 6 * s);
  const cardMinL = Math.max(6 * s, inset.left - boardCss.x + 6 * s);
  const floatCard = ({ id, left, width, f, origin, closeLabel, onClose, children }) => (
    <div key={id} style={{
      position: "absolute", left: Math.max(cardMinL, left), top: cardTop, width, height: (boardCss.vh - cardTop - cardBot) / s,
      transform: `scale(${s})`, transformOrigin: "0 0", zIndex: 25,
      display: "flex", flexDirection: "column", pointerEvents: "none",
    }}>
      <div style={{ flex: `${f} 1 0px` }} />
      <div className="cg-pop" style={{ position: "relative", flex: "0 1 auto", minHeight: 0, display: "flex", flexDirection: "column", pointerEvents: "auto", transformOrigin: origin }}>
        <div className="cg-frame cg-scroll" style={{ padding: 12, overflowY: "auto", overscrollBehavior: "contain", minHeight: 0, flex: "0 1 auto" }}>{children}</div>
        {cornerX(closeLabel, onClose)}
      </div>
      <div style={{ flex: `${1 - f} 1 0px` }} />
    </div>
  );
  // the sandbox decides which halls Free Play offers; the campaign, what's won
  const hallsInOrder = Object.entries(TOWERS).sort(([a], [b]) => hallRank(a) - hallRank(b));
  const hallAvail = (key) => (mode === "free" && SANDBOX ? hallOpen(key) : towerUnlocked(key, progress));
  // "12/18", or "∞" once the run is past its cap (or has none)
  const capOf = (n) => { const c = victoryWave(); return Number.isFinite(c) && n <= c ? c : "∞"; };
  const capNote = (
    <div className="cg-parch" style={{ padding: "7px 9px", fontSize: 10.5, lineHeight: 1.45, color: "#5a4630" }}>
      <div className="cg-label" style={{ marginBottom: 2, color: "#7a6446" }}>Capped in this sandbox</div>
      This run's settings stop halls at this tier.
    </div>
  );
  // 1x -> 2x -> 4x -> 0.5x (owner, 2026-11-18: a slow speed to watch a fight) -> 1x
  const cycleSpeed = () => { if (G.current) G.current.speed = { 1: 2, 2: 4, 4: 0.5 }[G.current.speed] ?? 1; };
  // one panel at a time in the tray: the tower grid is home
  const trayHome = () => { setSandboxPanel(false); setCastleOpen(false); setTalentsOpen(false); setInfoOpen(false); setArmed(null); setMasterInfo(null); if (G.current) G.current.selectedId = null; };
  const openCastle = () => {
    const was = castleOpen;
    trayHome();
    if (was) return;
    if (G.current) G.current.buildMode = null;
    setCastleOpen(true);
  };
  // The hero's menu and his move go together (owner, 2026-11-08): opening
  // it (his button, or a tap on him) arms the move, so the next tap on the
  // field sends him there; the menu folding away by any road disarms it.
  // An ability takes over the aim when it is picked. (The disarming effect
  // sits with the other hooks, above the screens' early returns.)
  const openHeroMenu = (id) => {
    const g = G.current;
    if (!g) return;
    if (id != null) g.heroPick = id;
    trayHome();
    g.buildMode = null;
    setTalentsOpen(true);
    g.rallyFor = heroBand(g)?.units[0].state === "dead" ? null : "hero";
  };
  const buildCols = 2;

  // -- the purse, the castle, the level --
  const purse = (
    <>
      <Live of={hud.gold}>{(n) => <GoldChip gold={mode === "free" && SANDBOX?.infiniteGold ? "∞" : n} />}</Live>
      <span data-teach="lives" style={{ display: "flex" }}><Live of={hud.lives}>{(n) => <LivesChip lives={n} max={ui.maxLives || CASTLE_HP} base={CASTLE_HP} />}</Live></span>
      {level && boardCss.vw > 760 && (
        <div className="cg-panel cg-chip" style={{ gap: 6 }}>
          <span className="cg-label">Ch. {level.chapter.numeral}</span>
          <span className="cg-display" style={{ fontSize: 12, color: "var(--cream)" }}>{level.name}</span>
        </div>
      )}
    </>
  );


  // -- the militia horn and the hero --
  // (owner, 2026-11-18: the hero, the Masons and the militia stand on the battlefield's bottom
  // right, beside the castle; the Masons and the horn are squares the size of the speed button)
  // the Masons and the militia share the row under the hero in the tray's foot, half each
  // (the Levy works change how many answer, for how long, and how soon again)
  const militiaSt = militiaStats(ui.castle, ui.castleRanks);
  // the Masons' barricade (owner, 2026-11-18: like the militia horn): tap, then tap the road, and a
  // row of spiked frames goes up there; the masons rest `cooldown` before the next (engine/actions.js
  // placeBarricade). Only while the Masons' Guild is built.
  const masonSt = ui.castle ? workTier(ui.castle, "masons", ui.castleRanks) : null;
  // -- the hero's menu fans out of his tile on the hero rail (opening it arms his move, see openHeroMenu: the next
  // tap on the field sends him there). Talents are bought in the War Room only, with the valor a won map pays --
  const ABIL_ICON = { slam: <HammerIcon size={13} />, charge: <SwordIcon size={13} />, volley: <ArrowIcon size={13} />, heart: <TargetIcon size={13} />,
    sanctuary: <HeartIcon size={13} />, consecrate: <MagicIcon size={13} />, brace: <ShieldIcon size={13} />, levy: <PitchforkIcon size={13} />,
    storm: <SnowIcon size={13} />, thunder: <FlameIcon size={13} /> };

  // -- the hero rail (owner, 2026-12-11, option E: src/ui/HeroRail.jsx): a tile per hero, then the Masons and the
  // militia, down the board's right edge; a hero's menu fans out of his tile --
  const heroRail = ui.result == null && (() => {
    const crewsOf = ({ masonSec, militiaSec }) => {
      const crews = [];
      if (masonSt) crews.push(["masons", { sec: masonSec, frac: (masonSec * 1000) / masonSt.cooldown, on: ui.rallyFor === "barricade",
        title: "The masons set a row of spiked barricades where you tap on the road" }]);
      if (!(mode === "free" && SANDBOX?.militia === false)) crews.push(["militia", { sec: militiaSec, frac: (militiaSec * 1000) / militiaSt.cooldown,
        on: ui.rallyFor === "militia", rig: militiaSt.rig || "farmer", icon: MILITIA.icon, title: militiaBlurb(militiaSt) }]);
      return crews;
    };
    const openId = talentsOpen ? ui.heroPick : null;
    const crewAim = (kind) => {
      const g = G.current; if (!g) return;
      const want = kind === "masons" ? "barricade" : "militia";
      g.rallyFor = g.rallyFor === want ? null : want; g.selectedId = null; g.buildMode = null; setCastleOpen(false); setTalentsOpen(false);
    };
    return (
      <Live of={hud.rail}>{(rail) => <HeroRail heroes={rail.heroes} open={openId} moving={ui.rallyFor === "hero" ? ui.heroPick : null} crews={crewsOf(rail)} board={boardCss} s={s}
        icons={(id, size) => ABIL_ICON[id] ? cloneElement(ABIL_ICON[id], { size }) : <BoltIcon size={size} />}
        onHero={(id) => {
          const g = G.current; if (!g) return;
          // his menu open: a second tap folds it (and the move) away; an ability of his taking aim: the tap calls it off
          if (talentsOpen && ui.heroPick === id) { g.rallyFor = null; trayHome(); return; }
          if (ui.heroPick === id && typeof g.rallyFor === "string" && g.rallyFor.startsWith("ab:")) { g.rallyFor = null; return; }
          openHeroMenu(id);
        }}
        onFire={(id, a) => {
          const g = G.current; if (!g || a.state !== "ready") return;
          g.heroPick = id;
          trayHome();
          if (a.aim === "none") { fireHeroAbility(g, a.id, undefined, undefined, id); return; }
          g.rallyFor = `ab:${a.id}`; g.selectedId = null; g.buildMode = null;
        }}
        onSwap={(id, key) => {
          const g = G.current; if (!g) return;
          if (!swapHero(g, key, heroRecord(loadProfile(), key).talents, id)) return;
          const out = hud.rail.v.heroes.map((h) => (h.id === id ? key : h.key));
          if (out.length <= 1) pickHero(key);          // one hero: he rides out at the next map too
          else { pickHero(out[0]); saveHeroes(out); }   // several: the band rides out together at the next such map
          trayHome();
        }}
        onCrew={crewAim} />}</Live>
    );
  })();

  // -- the tower panel: everything about the selected hall --
  const towerPanel = sel && selDef && (() => {
    const g = G.current;
    const t = g?.towers.find((x) => x.id === sel.id);
    if (!t) return null;
    const withT = (fn) => () => { const tt = G.current?.towers.find((x) => x.id === sel.id); if (tt) fn(tt); };
    // two taps to buy: arm with the first (preview), buy with the second
    const armId = (key) => `up:${sel.id}:${key}`;
    const buy2 = (key, form, fn) => {
      armForms.current[armId(key)] = form;
      return () => upArm.tap(armId(key), () => { withT(fn)(); if (G.current) G.current.upPreview = null; });
    };
    // `rows` pads it with blank lines so sibling cards stand the same height
    const deltaGrid = (deltas, rows = deltas.length) => (
      <span className="cg-dim" style={{ display: "grid", gridTemplateColumns: "auto auto", justifyContent: "start", columnGap: 10, rowGap: 1, fontSize: 10.5 }}>
        {deltas.map((d) => (
          <span key={d.label} style={{ display: "contents" }}>
            <span style={{ color: "#7a6446" }}>{d.label}</span>
            <span style={{ whiteSpace: "nowrap" }}>{d.from} <span style={{ color: d.better ? "#3f7a2a" : "#a8363c", fontWeight: "bold" }}>▸ {d.to}</span></span>
          </span>
        ))}
        {Array.from({ length: Math.max(0, rows - deltas.length) }, (_, i) => <span key={`pad${i}`} style={{ gridColumn: "1 / -1" }}>&nbsp;</span>)}
      </span>
    );
    // the armed button's call to action: a dark tag on the gold, easy to read.
    // It sits in a slot of fixed height that is there armed or not, and the
    // stats show on both taps, so arming only turns the card gold: nothing
    // moves under the thumb between the first tap and the second
    const confirmTag = () => (
      <span style={{ background: "var(--ink)", color: "var(--gold-lt)", fontFamily: "var(--display)", fontSize: 11, fontWeight: 700, letterSpacing: 1, lineHeight: "14px", padding: "1px 7px", textShadow: "none" }}>CONFIRM</span>
    );
    const slot = { display: "flex", alignItems: "center", height: 16 };
    // A hall's paths and finals are earned by using the hall (data/towerxp.js):
    // until then the card says how far along it is, and what is waiting
    const lockNote = (tier) => {
      const gate = tierGate(sel.kind, tier, g);
      const pct = Math.min(100, Math.round((gate.have / Math.max(1, gate.need)) * 100));
      const waiting = tier === 4 ? Object.values(selDef.branches) : Object.values(selDef.branches[sel.branch]?.rank4 || {});
      const how = sel.kind === "support" ? "every foe that falls near her" : sel.kind === "goldworks" ? "the wages it pays" : HARM_XP.has(sel.kind) ? "the harm it does" : "its kills";
      return (
        <div className="cg-parch" style={{ padding: "7px 9px", fontSize: 10.5, lineHeight: 1.45, color: "#5a4630" }}>
          <div className="cg-label" style={{ marginBottom: 2, color: "#7a6446" }}>Locked · {tier === 4 ? "paths" : "final forms"}</div>
          This hall learns them with use: <b>{gate.need} XP</b>, earned by {how} and every wave it stands through, on any map.
          <div style={{ height: 8, background: "#d9c8a0", border: "1px solid #7a6446", margin: "6px 0 3px" }}><div style={{ width: `${pct}%`, height: "100%", background: "#c8962e" }} /></div>
          <div className="cg-num" style={{ fontWeight: "bold", color: "var(--parch-ink)" }}>{gate.have} / {gate.need} XP</div>
          {waiting.length > 0 && <div style={{ marginTop: 5, color: "#7a6446" }}>Waiting: {waiting.map((w) => w.name).join(" · ")}</div>}
        </div>
      );
    };
    // what holds a tier back from being bought (the sandbox's cap, or experience)
    const holdFor = (tier) => (!tierOpen(tier) ? capNote : !tierGate(sel.kind, tier, g).open ? lockNote(tier) : null);
    // The path / final-form choices. Every card is the same size and stays
    // it: the grid's rows all match the tallest card (a long name may wrap),
    // the price sits under the picture, the tale (100 characters at most,
    // data/towers.js) on the face, and CONFIRM takes the tale's place when
    // armed. The stat changes live behind the ⓘ, laid over the card on a tap.
    const formChoices = (opts) => {
      // it fills its stage: when the card is taller than the choices need
      // (a long left column), the cards share the height instead of leaving
      // a gap above Sell
      return (
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ flex: 1, display: "grid", gridAutoRows: "1fr", gap: 7 }}>
            {opts.map((o) => {
              const id = armId(o.k), can = canPay(o.f.cost), armed = upArm.is(id), open = cardInfo === id;
              return (
                <div key={o.k} style={{ position: "relative" }}>
                  <button data-arm={id} className={cls("cg-btn", "cg-btn--parch", armed && "is-armed", !can && "is-poor")} disabled={!can}
                    style={{ width: "100%", height: "100%", padding: "6px 8px", gap: 8, alignItems: "stretch", justifyContent: "flex-start" }}
                    onClick={buy2(o.k, o.form, o.buy)}>
                    {/* the picture, with its price right under it */}
                    <span style={{ flexShrink: 0, alignSelf: "flex-start", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <span className="cg-dim" style={{ display: "flex", lineHeight: 0 }}><TowerPortrait kind={sel.kind} {...o.look} size={40} /></span>
                      {price(o.f.cost, can, 12)}
                    </span>
                    <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                      <span className="cg-display cg-dim" style={{ fontWeight: 700, fontSize: 12, lineHeight: 1.15, paddingRight: 16 }}>{o.f.name}</span>
                      {/* the tale (four lines at most, a net under the character
                          limit); armed, CONFIRM takes its place in the same cell */}
                      <span style={{ display: "grid" }}>
                        <span className="cg-dim" style={{ gridArea: "1 / 1", fontSize: 10, lineHeight: 1.35, color: "#5a4630", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 4, overflow: "hidden", visibility: armed ? "hidden" : undefined }}>{o.f.desc}</span>
                        {armed && <span style={{ gridArea: "1 / 1", alignSelf: "center", justifySelf: "start" }}>{confirmTag()}</span>}
                      </span>
                    </span>
                  </button>
                  {open && (
                    <div className="cg-info-pane cg-scroll" onClick={() => setCardInfo(null)}>
                      <div className="cg-display" style={{ fontWeight: 700, fontSize: 11, color: "var(--parch-ink)", marginBottom: 4 }}>{o.f.name}</div>
                      {o.deltas.length ? deltaGrid(o.deltas) : <span>No change to its numbers — see the tale.</span>}
                    </div>
                  )}
                  {infoCorner(`${o.f.name}: what changes`, open, () => setCardInfo(open ? null : id))}
                </div>
              );
            })}
          </div>
        </div>
      );
    };
    const branchDef = sel.branch ? selDef.branches[sel.branch] : null;
    // nothing left to buy: the card says what the final form does where the
    // upgrades used to be
    const maxed = !!sel.rank4 || (!!sel.branch && !branchDef?.rank4);
    // the next level: its name, its price, and exactly what it changes
    const levelCard = (L) => {
      const nxt = selDef.levels[L];
      const can = canPay(nxt.cost), armed = upArm.is(armId("level"));
      return (
        <button data-arm={armId("level")} data-teach="upgrade" className={cls("cg-btn", "cg-btn--parch", armed && "is-armed", !can && "is-poor")} disabled={!can}
          style={{ width: "100%", flex: 1, padding: "7px 10px 8px", flexDirection: "column", alignItems: "stretch", justifyContent: "space-between", gap: 10 }}
          onClick={buy2("level", { level: L + 1 }, (tt) => upgradeTower(G.current, tt))}>
          <span className="cg-dim" style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
            <span style={slot}>{armed ? confirmTag() : <span className="cg-label">Upgrade · Level {L + 1}</span>}</span>
            <span className="cg-display" style={{ fontSize: 13, fontWeight: 700 }}>{nxt.label}</span>
            {/* on a short screen the banner previews the numbers once the card is armed */}
            {!compact && deltaGrid(levelDeltas(t))}
          </span>
          <span style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", fontSize: 18 }}>{price(nxt.cost, can, 16)}</span>
        </button>
      );
    };
    // the finished card: its tale, then every stat the form has
    const doneBox = (f) => {
      const { rows, traits } = formStats(t);
      return (
        <div className="cg-parch" style={{ flex: 1, padding: "7px 9px", fontSize: 10.5, lineHeight: 1.45, color: "#5a4630" }}>
          <div className="cg-label" style={{ marginBottom: 3, color: "#7a6446" }}>Fully upgraded</div>
          {f.desc}
          {/* the banner already shows the first four; the rest of the numbers go here */}
          {rows.length > 4 && <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 12, rowGap: 1, marginTop: 8 }}>
            {rows.slice(4).map((r) => (
              <span key={r.label} style={{ display: "contents" }}>
                <span style={{ color: "#7a6446" }}>{r.label}</span>
                <b style={{ color: "var(--parch-ink)" }}>{r.value}</b>
              </span>
            ))}
          </div>}
          {traits.length > 0 && <div style={{ marginTop: 6, color: "#3f7a2a", fontWeight: "bold" }}>{traits.join(" · ")}</div>}
        </div>
      );
    };
    // what the next step may cost, asked of the purse here and not only as the step is drawn: that is a Live piece's
    // business, and it may sit out a render of this component (which starts the asking afresh)
    (maxed ? [] : sel.branch ? Object.values(branchDef.rank4) : sel.level >= 3 ? Object.values(selDef.branches) : [selDef.levels[sel.level]]).forEach((f) => canPay(f.cost));
    // the live step of this hall's road: its next level, the two paths, a path's two finals, or the finished form's tale
    const upgrade = () => {
      if (maxed) return doneBox(sel.rank4 ? branchDef.rank4[sel.rank4] : branchDef);
      if (sel.branch) return holdFor(5) || formChoices(Object.entries(branchDef.rank4).map(([rk, r4]) => ({
        k: `ascend:${rk}`, f: r4, form: { rank4: rk }, look: { branch: sel.branch, rank4: rk },
        deltas: formDeltas(t, { rank4: rk }), buy: (tt) => ascendTower(G.current, tt, rk),
      })));
      if (sel.level >= 3) return holdFor(4) || formChoices(Object.entries(selDef.branches).map(([bk, br]) => ({
        k: `branch:${bk}`, f: br, form: { branch: bk }, look: { branch: bk },
        deltas: formDeltas(t, { branch: bk }), buy: (tt) => branchTower(G.current, tt, bk),
      })));
      return tierOpen(sel.level + 1) ? levelCard(sel.level) : capNote;
    };
    // Everything the edit menu shows (ui/TowerEdit.jsx draws the pictures;
    // every action lives here): the banner, the targets bar, the live step of
    // the upgrade road, Sell, and the ⓘ's tree. The banner and the step are functions: the numbers in them move with the
    // fight, the weather, a band's tune and the hall's own XP, so each is drawn by a Live piece of its own (the tray, below).
    const stt = getStats(t);
    const modes = aimModes(t, stt);
    const forced = forcedAim(stt);
    // arming an upgrade previews the numbers it would change in the banner
    const armedForm = upArm.armed && upArm.armed.startsWith(`up:${sel.id}:`) ? armForms.current[upArm.armed] : null;
    const ftier = sel.rank4 ? 5 : sel.branch ? 4 : sel.level;
    const rallies = sel.kind === "knight" || (sel.kind === "catapult" && stt.roller);   // (the Covert has no flag: its reach is round the tent)
    const aimingFlag = ui.rallyFor === sel.id;
    const choosing = sel.kind === "band" && stt.picks > 0;   // the Heralds' halls, picked by tapping
    const layer = (which) => () => setTowerLayer((l) => (l === which ? null : which));
    const banner = ({ dps }) => {
      const stt = getStats(t), preview = armedForm ? Object.fromEntries(formDeltas(t, armedForm).map((d) => [d.label, String(d.to)])) : null;
      return <TowerBanner kind={sel.kind} name={(sel.rank4 ? branchDef.rank4[sel.rank4].name : sel.branch ? branchDef.name : selDef.levels[sel.level - 1]?.label || selDef.name) + (t.tune ? " ♪" : "")}
        branch={sel.branch} rank4={sel.rank4} pips={ftier} rows={formStats(t).rows} preview={preview}
        kills={t.kills || 0} dps={dps} paid={sel.kind === "goldworks" ? Math.round(t.paidTotal || 0) : null} compact={compact}
        dtype={[stt.dmg, stt.dps, stt.trapDmg, stt.colddps].some((v) => v > 0) ? (stt.dtype === "magic" ? "magic" : "phys") : null}
        infoNode={infoCorner(towerLayer === "info" ? "Close the upgrade tree" : "About this tower: its upgrade tree", towerLayer === "info", layer("info"), 40, 56)} />;
    };
    // a River Watch gives each skiff her own order, a Falconry each bird: the list gains a row of "All, 1, 2…"
    const fleet = CREW_NAME[sel.kind] && sel.unitAims && sel.unitAims.length > 1 ? sel.unitAims.map((a) => a || sel.aim || "first") : null;
    const who = fleet && targetWho !== "all" && targetWho < fleet.length ? targetWho : "all";
    const pickAim = (id) => {
      withT((tt) => {
        const crew = crewOf(tt) || [];
        if (fleet && who !== "all") { if (crew[who]) crew[who].aim = id; }
        else { tt.aim = id; crew.forEach((u) => { u.aim = null; }); }
      })();
      if (who === "all") setTowerLayer(null);   // a single boat's list stays open, so the next boat is one tap away
    };
    const targets = (modes.length > 0 || forced || rallies || choosing || sel.kind === "trapsmith") ? (
      <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
        {(modes.length > 0 || forced) && (
          <TargetsBar slim={compact} modes={modes} aim={sel.aim} forced={forced} open={towerLayer === "targets"} onToggle={layer("targets")}
            fleet={fleet} who={who} onWho={setTargetWho} onPick={pickAim} explain={sel.kind === "assassin"} crewName={CREW_NAME[sel.kind] || "Skiff"} crewLabels={CREW_LABELS[sel.kind]} />
        )}
        {rallies && (
          <button data-teach="rally" className={cls("cg-btn cg-btn--slate", aimingFlag && "is-on")} style={{ width: "100%" }}
            onClick={() => { setTowerLayer(null); if (G.current) G.current.rallyFor = aimingFlag ? null : sel.id; }}>
            <FlagIcon size={14} /> {sel.kind === "catapult" ? "Aim the Roll" : "Move Rally Flag"}
          </button>
        )}
        {choosing && (
          <button className={cls("cg-btn cg-btn--slate", aimingFlag && "is-on")} style={{ width: "100%" }}
            onClick={() => { setTowerLayer(null); if (G.current) G.current.rallyFor = aimingFlag ? null : sel.id; }}>
            <FlagIcon size={14} /> {stt.picks > 1 ? `Choose ${stt.picks} Halls` : "Choose the Hall"}
          </button>
        )}
        {sel.kind === "trapsmith" && (
          <div style={{ fontSize: 10, color: "var(--muted)", lineHeight: 1.45 }}>
            The smith arms the road himself — each finished charge is laid into the widest gap in his reach.
          </div>
        )}
      </div>
    ) : null;
    // selling takes two taps too: an accidental sale can't be undone
    // (on a short screen it is a slim plank beside the targets bar, to save a row)
    const sellBtn = (slim) => (
      <button data-arm={armId("sell")} className={cls("cg-btn cg-btn--red", upArm.is(armId("sell")) && "is-on")}
        style={{ flexShrink: 0, ...(slim ? { width: 72, flexDirection: "column", gap: 2, padding: "0 4px" } : { width: "100%", justifyContent: "space-between" }), ...(upArm.is(armId("sell")) ? { boxShadow: "inset 0 0 0 2px var(--gold)" } : {}) }}
        onClick={() => upArm.tap(armId("sell"), withT((tt) => sellTower(G.current, tt)))}>
        <span>{upArm.is(armId("sell")) ? (slim ? "Confirm" : "Confirm sale") : "Sell"}</span>{price(`+${Math.floor(sel.invested * (SANDBOX ? SANDBOX.sellRefund : 0.7))}`, true, slim ? 11 : 13)}
      </button>
    );
    const info = (
      <div className={cls("cg-layer cg-scroll", towerLayer === "info" && "is-open")} aria-hidden={towerLayer !== "info"}>
        <UpgradeTree id={sel.id} open={towerLayer === "info"} kind={sel.kind} def={selDef} cur={sel} picked={treePick} onPick={setTreePick}
          onGuide={() => openGuide({ tab: "towers", pick: sel.kind })} />
      </div>
    );
    return { banner, targets, upgrade, sell: sellBtn(compact), info };
  })();

  // -- a master-build final, read about before buying --
  const masterInfoPanel = !ui.buildMode && !sel && ui.masterShow && ui.masterOn && masterInfo && (() => {
    const { nums, traits } = describe(masterInfo.stats);
    return (<>
                  <div style={{ display: "flex", gap: 8, alignItems: "flex-start", paddingRight: 16 }}>
                    <span className="cg-well" style={{ padding: 2, display: "flex" }}><TowerPortrait kind={masterInfo.kind} branch={masterInfo.branch} rank4={masterInfo.rank4} size={40} /></span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="cg-display" style={{ fontWeight: 700, color: "var(--gold-lt)", fontSize: 13, textShadow: "1px 1px 0 var(--ink)" }}>{masterInfo.name}</div>
                      <div style={{ fontSize: 10, color: "var(--muted)", display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>{price(masterInfo.cost, canPay(masterInfo.cost), 10)} · {TOWERS[masterInfo.kind].name}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 10.5, marginTop: 8, lineHeight: 1.55 }}>{masterInfo.desc}</div>
                  <div style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 6, lineHeight: 1.6 }}>{nums.join(" · ")}</div>
                  {traits.length > 0 && <div style={{ fontSize: 10.5, color: "var(--green)", marginTop: 3, lineHeight: 1.55 }}>{traits.join(" · ")}</div>}
    </>);
  })();

  // -- the next wave: who's coming, and the rush switch --
  const nextWave = ui.phase === "build" ? ui.wave + 1 : ui.wave;
  const comp = nextWave >= 1 ? waveComposition(nextWave) : [];
  const fighting = ui.phase !== "build";
  const lead = [...comp].sort((a, b) => (ENEMIES[b.type].boss ? 1e6 : b.count) - (ENEMIES[a.type].boss ? 1e6 : a.count)).slice(0, 3);
  const wavePanel = infoOpen && (
    <>
      <div className="cg-label" style={{ marginBottom: 8 }}>Wave {nextWave} — {fighting ? "on the field" : ui.wave >= victoryWave() ? "next · endless" : "next"}</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 10 }}>
        {comp.length ? waveChips(comp, fighting ? "cur" : "next", nextWave) : <span style={{ fontSize: 11, color: "var(--muted)" }}>Nothing yet.</span>}
      </div>
      <WeatherForecast g={G.current} wave={nextWave} />
      <button
        title="Sound the horn the moment a wave is cleared, for the full early-start bonus every time"
        className={cls("cg-btn cg-btn--slate", ui.rush && "is-on")}
        style={{ width: "100%", justifyContent: "flex-start", gap: 8 }}
        onClick={() => { const g = G.current; if (g) g.rush = !g.rush; }}>
        <BoltIcon size={16} /><span>Rush</span>
        <span style={{ fontFamily: "var(--body)", fontWeight: "normal", fontSize: 10, textShadow: "none", color: "var(--muted)" }}>auto-horn</span>
        <span style={{ marginLeft: "auto", minWidth: 40, textAlign: "center", padding: "3px 6px", border: "2px solid var(--ink)", fontSize: 12, background: ui.rush ? "var(--gold)" : "var(--slate-dk)", color: ui.rush ? "var(--wood-deep)" : "var(--muted)", textShadow: "none" }}>{ui.rush ? "ON" : "OFF"}</span>
      </button>
    </>
  );

  // -- drag a tower from the tray straight onto the map (Bloons-style). A
  // tap on a tile just arms it. A drag that heads off sideways picks the
  // tower up: its picture rides above the finger, the ghost follows on the
  // map, and it's built where the finger lifts over the field. A drag that
  // runs up or down the tray scrolls the tray instead. Tiles take
  // touch-action: pan-y, so a finger scrolls the tray natively (smooth, with
  // momentum, on locked and too-dear tiles as well): the browser claims an
  // up-or-down drag and sends pointercancel, while a sideways one stays ours.
  // Only a mouse (no native drag-scroll) scrolls the list by hand. --
  const startTileDrag = (ev, kind, pick = null) => {
    const id = ev.pointerId, tile = ev.currentTarget, list = tile.closest(".cg-scroll");
    slidAt.current = 0;   // (a click that comes after this press is this press's own)
    // this very tile already in hand as the finger comes down (a tap on it puts it back)
    const g0 = G.current, held = g0?.buildMode === kind && (!pick || (g0.masterPick?.branch === pick.branch && g0.masterPick?.rank4 === pick.rank4));
    const off = () => {
      window.removeEventListener("touchmove", hold);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    tileDrag.current = { id, sx: ev.clientX, sy: ev.clientY, kind, pick, mode: null, list, top0: list ? list.scrollTop : 0, off };
    const toWorld = (e) => {
      const cv = canvasRef.current, g = G.current;
      if (!cv || !g) return null;
      const r = cv.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return null;
      const [px, py] = boardPx(e.clientX, e.clientY);
      const x = g.cam.x + px / g.cam.zoom, y = g.cam.y + py / g.cam.zoom;
      return x < 0 || x > W || y < 0 || y > H ? null : [x, y];   // the land past the board is only picture
    };
    const move = (e) => {
      const d = tileDrag.current, g = G.current;
      if (!d || e.pointerId !== d.id || !g) return;
      const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
      if (!d.mode && Math.hypot(dx, dy) > 8) {
        if (Math.abs(dy) > Math.abs(dx) * 1.3 && d.list) d.mode = "scroll";
        else {
          d.mode = "drag";
          g.buildMode = d.kind; g.masterPick = d.pick; g.selectedId = null; g.rallyFor = null;   // (an armed horn, barricade, flag or ability is called off, or it took the drop: handleTap)
          setTalentsOpen(false);   // a tower picked up folds the hero's menu away
          dragRef.current.down = false;   // a finger already resting on the board is no tap: lifting, it would buy the hall there
        }
      }
      if (d.mode === "scroll" && e.pointerType !== "touch") d.list.scrollTop = d.top0 - dy;
      if (d.mode === "drag") {
        g.hover = toWorld(e);
        // the picture is moved by hand once it is there: drawing the whole HUD again at every step of the finger is slow
        // just when it shows (until it is there, the state carries the finger's place)
        const pic = ghostRef.current;
        if (pic) { pic.style.left = `${e.clientX}px`; pic.style.top = `${e.clientY}px`; }
        else setDragGhost({ kind: d.kind, pick: d.pick, x: e.clientX, y: e.clientY });
      }
    };
    // once a tower is picked up, no late scroll may take the finger over
    const hold = (e) => { if (tileDrag.current?.mode === "drag" && e.cancelable) e.preventDefault(); };
    const up = (e) => {
      if (e.pointerId !== id) return;   // another finger lifting (the horn, the speed) builds nothing under itself
      const d = tileDrag.current;
      off();
      if (d && d.id !== id) return;   // a second tile was pressed meanwhile: the drag is that finger's now
      tileDrag.current = null;
      setDragGhost(null);
      if (!d || d.mode !== "drag" || e.type === "pointercancel") return;
      // a thumb that slid a little and lifted on the tile it pressed was only a tap: in hand, or put back. The browser
      // may still send its click, which would turn it round again (slidTap)
      if (tile.contains(document.elementFromPoint(e.clientX, e.clientY))) {
        if (held && G.current) { G.current.buildMode = null; G.current.masterPick = null; }
        slidAt.current = performance.now();
        return;
      }
      const at = toWorld(e);
      if (at) handleTap(at[0], at[1]);
      // dropped where it can't stand, it stays there (red) to be nudged;
      // dropped off the board, it waits in hand as a tapped tile does
      if (G.current && e.pointerType !== "mouse") {
        if (at && G.current.buildMode) { G.current.hover = at; park(true); }
        else park(false);
      }
    };
    window.addEventListener("touchmove", hold, { passive: false });
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const { freeRight, edge, TRAY_D } = trayOf(vp);   // (the bare strip at the screen's right edge, css px, and the tray's width, design px: ui/playcell.js)
  const roomy = TRAY_D >= 240;                // wide enough for full-size cards and one-line names
  const cornerR = freeRight ? 28 / s : 0;     // the head row's step in from the rounded top corner, design px
  const trayW = Math.round(TRAY_D * s) + edge;   // the scaled panel, plus the notch side
  const trayThree = mode === "free" && SANDBOX && ui.masterShow;   // Castle, Sandbox and Master share one row

  return (
    <div className="cg-hud" style={{
      // the whole screen: the map and its landscape fill it, the tray stands
      // at the right; everything keeps clear of the notch and home indicator
      position: "relative", height: "100%", background: REALMS[realmId].GRASS_DK || "#17111b", boxSizing: "border-box", overflow: "hidden",
    }}>
        {menuOpen && !realmOpen && (() => {
          // on a phone on its side the menu lies in two columns, so it fits at full size
          const two = vp.short && vp.landscape;
          const head = (
            <div style={{ textAlign: "center", marginBottom: 2 }}>
              <div className="cg-display" style={{ fontSize: 26, fontWeight: 700, letterSpacing: 3, color: "var(--gold)", textShadow: "2px 2px 0 var(--ink)" }}>PAUSED</div>
              <div style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 3 }}>
                {level && <span>Chapter {level.chapter.numeral} · </span>}
                <b style={{ color: REALMS[realmId].tagColor }}>{REALMS[realmId].name}</b> · Wave {ui.wave}/{capOf(ui.wave)}
              </div>
            </div>
          );
          const resume = (
            <button className="cg-btn cg-btn--gold" style={{ minHeight: 54, fontSize: 16, fontWeight: 700 }} onClick={closeMenu}>
              <PlayIcon size={15} /> Resume
            </button>
          );
          const opts = (
            <>
              <button className="cg-btn" onClick={() => openGuide()}><BookIcon size={16} /> Field Guide</button>
              <button className="cg-btn" onClick={() => setSettingsOpen(true)}>Settings</button>
            </>
          );
          const heroes = (
            <>
              <div className="cg-label" style={{ marginTop: two ? 0 : 4 }}>Hero</div>
              {/* a portrait tile per hero (five no longer fit as named planks), the chosen one named beneath */}
              <div style={{ display: "flex", gap: 6 }}>
                {Object.entries(HEROES).map(([key, h]) => (
                  <button key={key} title={h.blurb} aria-label={h.name} className={cls("cg-btn cg-btn--slate", heroKey === key && "is-on")}
                    style={{ flex: 1, minWidth: 0, minHeight: 48, padding: 2, justifyContent: "center" }}
                    onClick={() => pickHero(key)}>
                    {hasRig(h.rig) ? <EnemyIcon type={h.rig} box={30} /> : <span>{h.icon}</span>}
                  </button>
                ))}
              </div>
              {HEROES[heroKey] && (
                <div style={{ fontSize: 12, marginTop: 2 }}>
                  {HEROES[heroKey].name} <span style={{ fontFamily: "var(--body)", fontSize: 9.5, color: "var(--gold-lt)" }}>· riding with you (a change takes effect next level)</span>
                </div>
              )}
            </>
          );
          const leave = (
            <>
              {/* two taps, as the level's (owner, 2026-11-09): it throws the wave's fighting away */}
              <button data-arm="restart-wave" className={cls("cg-btn", upArm.is("restart-wave") && "is-on")} disabled={!ui.canRestart}
                onClick={() => upArm.tap("restart-wave", () => { retryWave(); closeMenu(); })}>
                {upArm.is("restart-wave") ? "Tap again to restart" : "Restart Wave"}
              </button>
              {/* the whole level from the first horn: two taps, since it throws the run away */}
              {(mode === "campaign" ? !!level : !!SANDBOX) && (
                <button data-arm="restart-level" className={cls("cg-btn", upArm.is("restart-level") && "is-on")}
                  onClick={() => upArm.tap("restart-level", () => { closeMenu(); restartLevel(); })}>
                  {upArm.is("restart-level") ? "Tap again to restart" : "Restart Level"}
                </button>
              )}
              {mode === "campaign" ? (
                <button className="cg-btn" onClick={openMap}>Campaign Map</button>
              ) : (
                <button className="cg-btn" onClick={() => openRealmSelect("game")}>Choose Realm...</button>
              )}
              <button className="cg-btn cg-btn--slate" onClick={goHome}>Main Menu</button>
            </>
          );
          const rule = <div style={{ height: 2, background: "var(--ink)", margin: "4px 0 2px", boxShadow: "0 1px 0 var(--slate-lt)" }} />;
          const col = { display: "flex", flexDirection: "column", gap: 9, minWidth: 0 };
          return (
            // a tap on the dark around the menu is Resume too
            <div onClick={closeMenu} style={{
              position: "fixed", inset: 0, zIndex: 50, background: "rgba(22,14,26,0.8)", boxSizing: "border-box",
              padding: "max(12px, var(--safe-top, 0px)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left))",
            }}>
              <Fit max={1} deps={[two]}>
                <div onClick={(e) => e.stopPropagation()} className="cg-frame cg-pop"
                  style={{ width: two ? 620 : 340, margin: "0 auto", padding: "16px 18px 18px", display: "grid", gridTemplateColumns: two ? "1fr 1fr" : "1fr", gap: two ? 18 : 9 }}>
                  {two ? (
                    <>
                      <div style={col}>{head}{resume}{opts}</div>
                      <div style={col}>{heroes}{rule}{leave}</div>
                    </>
                  ) : (
                    <div style={col}>{head}{resume}{opts}{heroes}{rule}{leave}</div>
                  )}
                </div>
              </Fit>
            </div>
          );
        })()}

        {guideOpen && <FieldGuide start={guideStart} run={SANDBOX} onClose={closeGuide} />}
        {/* the victory card's War Room: castle works bought through the battle's own castle
            (buyWork) so an Endless March after it fights with what was raised */}
        {roomOpen && ui.result === "won" && mode === "campaign" && (
          <WarRoom profile={profile} setProfile={setProfile} progress={progress} treasury={progress.treasury || 0}
            onBuyWork={(key) => buyWork(key)} onRefundAll={refundAllWorks} onClose={() => setRoomOpen(false)} />
        )}
        {/* over the pause menu, outside its <Fit> (a fixed box inside a transform pins to it) */}
        {menuOpen && settingsOpen && (
          <SettingsPanel inBattle onClose={() => setSettingsOpen(false)}
            // the save is wiped, replaced or started over: this battle must not be kept into the new one (parkBattle,
            // which leaving for the map runs, and so does the reload after a Restore or an Erase)
            onForget={() => { if (G.current) G.current.ckLevel = null; }}
            // a campaign started over leaves its battle for the map; Free Play plays on
            onCampaignReset={(p) => { setProgress(p); if (mode === "campaign") openMap(); }} />
        )}
      {dragGhost && (
        <div ref={ghostRef} aria-hidden="true" style={{ position: "fixed", left: dragGhost.x, top: dragGhost.y, zIndex: 200, pointerEvents: "none", transform: `translate(-50%, -115%) scale(${s})`, transformOrigin: "50% 100%", opacity: 0.92 }}>
          {/* the hall alone, no socket behind it, so the board shows round it */}
          <span style={{ display: "flex", filter: "drop-shadow(0 3px 2px rgba(0,0,0,0.45))" }}><TowerPortrait kind={dragGhost.kind} branch={dragGhost.pick?.branch} rank4={dragGhost.pick?.rank4} size={56} /></span>
        </div>
      )}

      {/* ---- the play area: the realm's landscape, the map against the tray ---- */}
      <div ref={boardCellRef} style={{ position: "absolute", left: 0, top: 0, bottom: 0, right: trayW, overflow: "hidden", background: REALMS[realmId].GRASS }}
        onPointerDown={(e) => { if (e.target === e.currentTarget) trayHome(); }}>
        {/* the battle: the board and the land past it, one canvas over the whole play cell (render/view.js) */}
        <canvas
          ref={boardRef}
          onPointerDown={onCanvasDown} onPointerMove={onCanvasMove} onPointerUp={onCanvasUp} onPointerCancel={onCanvasCancel}
          onPointerLeave={(ev) => { if (ev.pointerType === "mouse" && G.current) G.current.hover = null; }}
          onContextMenu={(ev) => ev.preventDefault()}
          style={{ position: "absolute", left: viewCss.left, top: viewCss.top, width: viewCss.width, height: viewCss.height, display: "block", cursor: ui.buildMode ? "copy" : ui.zoomed ? "grab" : "pointer", touchAction: "none", userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}
        />
        {FOOT_LAB?.Board && ui.result == null && <div style={{ position: "absolute", inset: 0, zIndex: 30, pointerEvents: "none" }}><FOOT_LAB.Board ui={ui} compact={compact} vp={vp} s={s} board={boardCss} /></div>}
        {/* the hero rail: every hero, the Masons and the militia, down the board's right edge on the screen's foot */}
        {!FOOT_LAB?.Board && ui.result == null && <div style={{ position: "absolute", inset: 0, zIndex: 30, pointerEvents: "none" }}>{heroRail}</div>}
        {/* the dark behind an end card: over the whole land, not only the board's box the card itself stands in */}
        {(ui.result === "won" || ui.result === "lost") && <div style={{ position: "absolute", inset: 0, background: "rgba(22,14,26,0.74)", zIndex: 45, pointerEvents: "none" }} />}
        <div className="cg-boardbox" style={{ position: "absolute", left: boardCss.x, top: boardCss.y, width: boardCss.vw, height: boardCss.vh, overflow: "hidden", pointerEvents: "none" }}>

          {/* top centre: what the next tap will do */}
          {ui.buildMode && ribbon(
            parked === ui.buildMode
              ? <>It can't stand there — drag on the board to slide <b>{(ui.masterOn && ui.masterPickName) || TOWERS[ui.buildMode].name}</b> to a clear spot, then lift.</>
              : <>Placing <b>{(ui.masterOn && ui.masterPickName) || TOWERS[ui.buildMode].name}</b> — tap the {TOWERS[ui.buildMode].water ? "water" : "grass"}{ui.buildMode === "knight" ? "; knights muster south of the hall" : ""}.</>,
            "Cancel placement", () => { if (G.current) G.current.buildMode = null; })}
          {ui.rallyFor === "hero" && !hush && ribbon(
            <><b>{hero?.name}</b> awaits your word — tap where on the road the hero should stand.</>, "Cancel hero move", cancelRally)}
          {ui.rallyFor === "barricade" && ribbon(
            <>The <b>masons</b> wait — tap the road where the barricade should stand (not on a bridge).</>, "Cancel barricade", cancelRally)}
          {ui.rallyFor === "militia" && ribbon(
            <>Sounding for the <b>militia</b> — tap where the farmers should stand.</>, "Cancel militia call", cancelRally)}
          {typeof ui.rallyFor === "string" && ui.rallyFor.startsWith("ab:") && (() => {
            const a = hero?.abilities.find((x) => `ab:${x.id}` === ui.rallyFor);
            return ribbon(a?.aim === "foe"
              ? <><b>{a.name}</b> — tap near a foe: {a.aimHint || "the biggest one there takes the arrow."}</>
              : <><b>{a?.name}</b> — tap the map where it should land.</>, "Cancel ability", cancelRally);
          })()}
          {ui.rallyFor != null && ui.rallyFor !== "hero" && ui.rallyFor !== "militia" && ui.rallyFor !== "barricade" && !(typeof ui.rallyFor === "string" && ui.rallyFor.startsWith("ab:")) && (G.current?.towers.find((tt) => tt.id === ui.rallyFor)?.kind === "band"
            ? ribbon(<>The <b>heralds</b> wait — tap the hall{(() => { const b = G.current?.towers.find((tt) => tt.id === ui.rallyFor); return b && getStats(b).picks > 1 ? "s" : ""; })()} in earshot they should play for.</>, "Done choosing", cancelRally)
            : ribbon(<>Posting the <b>rally flag</b> — tap where the knights should stand.</>, "Cancel rally move", cancelRally))}

            {/* the Free Play sandbox's live controls: its own card over the map */}
            {sandboxPanel && mode === "free" && SANDBOX && !sel && (
              <SandboxPanel game={() => G.current} onClose={() => setSandboxPanel(false)} s={s} />
            )}

            {/* the castle works: a wide card over the middle of the map, in columns so it doesn't scroll
                (the hero's menu opens in the tray, above his button) */}
            {castleOpen && !sel && (() => {
              const CW = Math.min(540, (boardCss.vw - 2 * CARD_M) / s);
              return floatCard({
                id: "castle", left: (boardCss.vw - CW * s) / 2, width: CW, f: 0.5, origin: "center",
                closeLabel: "Close castle works", onClose: trayHome,
                children: (
                  <>
                    <div className="cg-label" style={{ marginBottom: 6, paddingRight: 16, display: "flex", alignItems: "center", gap: 6 }}><CastleIcon size={16} /> Castle works</div>
                    <Live of={hud.gold}>{(purse) => <CastleWorksList
            works={ui.castle}
            ranks={mode === "campaign" ? null : ui.castleRanks}
            endless={mode !== "campaign"}
            purse={mode === "campaign" ? progress.treasury || 0 : purse}
            purseLabel={mode === "campaign" ? "THE CROWN'S TREASURY" : "THIS RUN'S PURSE"}
            note={mode === "campaign"
              ? `Built on the wall itself, paid from the treasury: the gold you carry home from every level you hold. What you raise here stands at every level, in every realm.`
              : "Built on the wall itself, paid from the purse. What you raise here stands for every Free Play run, in every realm — but the veteran ranks past a finished work are this run's alone."}
            onBuy={buyWork} onRefundAll={refundAllWorks} />}</Live>
                  </>
                ),
              });
            })()}

            {(ui.result === "won" || ui.result === "lost") && (() => {
              const campaign = mode === "campaign" && level;
              const nxt = campaign ? nextLevel(level.id) : null;
              const lastOfChapter = campaign && level.index === level.chapter.levels.length - 1;
              const won = ui.result === "won";
              const big = { minHeight: 48, fontSize: 13, padding: "0 16px" };
              // several heroes on a phone: a wider card with its rows side by side, or it shrinks past reading (0.4 of its size)
              const wide = compact && won && heroAward?.length > 1;
              return (
              <div style={{ position: "absolute", inset: 0, zIndex: 45, padding: "12px 12px 10px", boxSizing: "border-box" }}>
                <Fit max={1}>
                <div className="cg-frame cg-rise" style={{ width: wide ? 720 : 460, margin: "22px auto 0", padding: "0 20px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 11, textAlign: "center" }}>
                  <div className={cls("cg-banner", won ? "won" : "lost")} style={{ marginTop: -16, maxWidth: "100%" }}>
                    {!won ? "THE CASTLE HAS FALLEN"
                      : campaign ? (lastOfChapter ? `${level.chapter.name.toUpperCase()} IS FREE` : `${level.name.toUpperCase()} HELD`)
                      : "THE REALM STANDS"}
                  </div>

                  {/* stars won, and what they were worth */}
                  {campaign && won && award && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                      <div data-teach="stars" style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
                        {/* five stars in a shallow arch, the middle one biggest */}
                        {Array.from({ length: MAX_STARS }, (_, k) => k + 1).map((i) => {
                          const off = Math.abs(i - (MAX_STARS + 1) / 2);
                          return (
                            <span key={i} className="cg-star" style={{ animationDelay: `${0.25 + i * 0.18}s`, marginBottom: [12, 6, 0][off] }}>
                              <Star lit={i <= award.rating} size={[50, 42, 36][off]} />
                            </span>
                          );
                        })}
                      </div>
                      <div className="cg-num" style={{ fontSize: 12, lineHeight: 1.4, color: "var(--gold-lt)", textShadow: "1px 1px 0 var(--ink)" }}>
                        +{award.xp} XP
                        {award.newStars > 0
                          ? ` · +${award.newStars} star${award.newStars > 1 ? "s" : ""} earned`
                          : ""}
                      </div>
                      {award.newStars === 0 && <div style={{ fontSize: 10.5, color: "var(--muted)" }}>No new stars — you'd already done better here.</div>}
                    </div>
                  )}
                  {!won && <SkullIcon size={40} />}

                  <div style={wide ? { display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 9 } : { display: "contents" }}>
                  {/* the hero's level at the end of the waves, paid in their own valor */}
                  {won && heroAward && heroAward.map((heroAward) => (
                    <div key={heroAward.key} className="cg-well" style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", fontSize: 10.5, textAlign: "left", lineHeight: 1.4 }}>
                      {hasRig(HEROES[heroAward.key]?.rig) ? <EnemyIcon type={HEROES[heroAward.key].rig} box={26} /> : <Star size={20} lit />}
                      <span><b style={{ color: "var(--gold-lt)" }}>{heroAward.name}</b> finished at level <b className="cg-num">{heroAward.level}</b> · <b className="cg-num" style={{ fontSize: 14, color: "var(--gold-lt)", textShadow: "1px 1px 0 var(--ink)" }}>+{heroAward.paid}</b> <ValorIcon size={13} style={{ display: "inline-block", verticalAlign: "-2px" }} /> valor<br />
                        <span style={{ color: "var(--muted)" }}>{heroAward.prev ? (heroAward.level > heroAward.prev ? `a new best here (was ${heroAward.prev}) · ` : `best here is ${heroAward.prev}: a replay pays half · `) : "first win here · "}{heroAward.total} to spend in the War Room</span></span>
                    </div>
                  ))}

                  {campaign && won && (banked > 0 || leftBehind > 0) && (
                    <div data-teach="treasury" className="cg-well" style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", fontSize: 10.5, textAlign: "left", lineHeight: 1.4 }}>
                      <CoinIcon size={22} />
                      <span><b className="cg-num" style={{ fontSize: 15, color: "var(--gold-lt)", textShadow: "1px 1px 0 var(--ink)" }}>{banked.toLocaleString("en-US")}</b> gold to the treasury<br />
                        <span style={{ color: "var(--muted)" }}>{(progress.treasury || 0).toLocaleString("en-US")} banked</span>
                        {leftBehind > 0 && <><br /><span style={{ color: "var(--muted)" }}>{leftBehind.toLocaleString("en-US")} from halls sold in the last wave stayed behind</span></>}</span>
                    </div>
                  )}
                  {campaign && won && gift > 0 && (
                    <div className="cg-well" style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", fontSize: 10.5, textAlign: "left", lineHeight: 1.4 }}>
                      <CoinIcon size={22} />
                      <span><b className="cg-num" style={{ fontSize: 15, color: "var(--gold-lt)", textShadow: "1px 1px 0 var(--ink)" }}>+{gift.toLocaleString("en-US")}</b> gold, {giftWords(levelId).from}<br />
                        <span style={{ color: "var(--muted)" }}>{giftWords(levelId).note}</span></span>
                    </div>
                  )}
                  {/* what the halls learned in this battle (data/towerxp.js) */}
                  {campaign && xpAward && Object.keys(xpAward.gained).length > 0 && (
                    <div data-teach="hallxp" className="cg-well" style={{ display: "flex", flexDirection: "column", gap: 5, padding: "6px 10px", fontSize: 10.5, textAlign: "left", lineHeight: 1.35 }}>
                      <span className="cg-label" style={{ fontSize: 10 }}>Hall experience</span>
                      {Object.entries(xpAward.gained).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => {
                        const opened = xpAward.opened.filter((o) => o.kind === k).map((o) => (o.tier === 4 ? "Paths open!" : "Final forms open!"));
                        const have = bankedTowerXp(k);
                        const goal = have < TIER_XP[4] ? TIER_XP[4] : have < TIER_XP[5] ? TIER_XP[5] : 0;
                        return (
                          <div key={k} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <TowerPortrait kind={k} size={26} />
                            <span style={{ flex: 1, minWidth: 0 }}>
                              <b>{TOWERS[k].name}</b> <b className="cg-num" style={{ color: "var(--gold-lt)", textShadow: "1px 1px 0 var(--ink)" }}>+{n} XP</b>
                              <span style={{ color: "var(--muted)" }}> · {goal ? `${have} / ${goal}` : `${have}, fully learned`}</span>
                            </span>
                            {opened.length > 0 && <b style={{ color: "var(--green)", whiteSpace: "nowrap" }}>{opened.join(" ")}</b>}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  </div>
                  {campaign && won && award?.first && newHalls(level.id).length > 0 && (
                    <div className="cg-parch" style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 14px" }}>
                      {newHalls(level.id).map((k) => (
                        <div key={k} data-teach={`new-${k}`} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <TowerPortrait kind={k} size={44} />
                          <div style={{ textAlign: "left" }}>
                            <div className="cg-display" style={{ fontSize: 10, letterSpacing: 1, color: "#8a5a2a" }}>NEW HALL</div>
                            <div className="cg-display" style={{ fontSize: 13, fontWeight: 700 }}>{TOWERS[k].name}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {!(won && campaign && nxt && !lastOfChapter) && <div style={{ fontSize: 12, color: "var(--text)", opacity: 0.9, maxWidth: 380, lineHeight: 1.5 }}>
                    {!won
                      ? `You fell on wave ${ui.wave}. Retry the wave with your gold and towers restored, or take the level again from the start.`
                      : campaign
                        ? (nxt
                            ? (lastOfChapter
                                ? `The chapter is closed — but word of it travels. ${nxt.chapter.name} is stirring, and ${nxt.name} lies ahead. Or dig in here and see how long this ground can hold.`
                                : null)   // an ordinary win says nothing here: the buttons say it (owner, 2026-11-25)
                            : "The Iron throne is taken and the whole continent is yours. The war is won — unless you'd rather see how long you can hold it.")
                        : "The champion is down and the road is quiet... for now. Beyond the pass, the horde has no end — march on if you dare."}
                  </div>}
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                    {won && campaign && nxt && (
                      <button className="cg-btn cg-btn--gold" style={big} onClick={() => marchOn(nxt)}>
                        <PlayIcon size={13} /> March On — {nxt.name}
                      </button>
                    )}
                    {won && (
                      <button className={cls("cg-btn", !(campaign && nxt) && "cg-btn--gold")} style={big}
                        onClick={() => { const g = G.current; if (g) { g.phase = "build"; g.buildUntil = g.time + 30; } setAward(null); setXpAward(null); }}>
                        Endless March
                      </button>
                    )}
                    {!won && ui.canRestart && (
                      <button data-arm="retry-wave" className={cls("cg-btn cg-btn--gold", upArm.is("retry-wave") && "is-on")} style={big}
                        onClick={() => upArm.tap("retry-wave", retryWave)}>
                        {upArm.is("retry-wave") ? "Tap again to retry" : `Retry Wave ${ui.wave}`}
                      </button>
                    )}
                    {/* both take two taps (owner, 2026-11-09): a stray tap never throws the run away */}
                    {!won && campaign && (
                      <button data-arm="retry-level" className={cls("cg-btn", upArm.is("retry-level") && "is-on")} style={big}
                        onClick={() => upArm.tap("retry-level", () => startLevel(level))}>
                        {upArm.is("retry-level") ? "Tap again to restart" : "Restart Level"}
                      </button>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                    {campaign && won && (
                      <button data-teach="warroom" className="cg-btn cg-btn--slate" onClick={() => setRoomOpen(true)}>
                        <CastleIcon size={14} /> War Room
                      </button>
                    )}
                    {campaign
                      ? <button className="cg-btn cg-btn--slate" onClick={openMap}>Campaign Map</button>
                      : <button className="cg-btn cg-btn--slate" onClick={() => openRealmSelect("game")}>Choose Realm...</button>}
                    <button className="cg-btn cg-btn--slate" onClick={goHome}>Main Menu</button>
                  </div>
                </div>
                </Fit>
              </div>
              );
            })()}
        </div>

        {/* ---- on the map: the purse top left; the hero, his talents and the militia bottom left ---- */}
        <div style={{ position: "absolute", top: 8 + inset.top, left: 8 + inset.left, display: "flex", flexDirection: compact ? "column" : "row", alignItems: "flex-start", gap: 6, zIndex: 20, pointerEvents: "none", ...scaleAt("top left") }}>
          {purse}
          {ui.zoomed && <button title="Reset view" className="cg-btn cg-btn--slate" style={{ fontSize: 12, pointerEvents: "auto" }} onClick={() => setZoom(1)}>Reset view</button>}
        </div>
        {/* ---- bottom left: the horn, its arrow to the next wave's makeup and the rush switch, and the speed ---- */}
        {ui.result == null && (
          <div style={{ position: "absolute", left: 8 + inset.left, bottom: 8 + cornerBot, zIndex: 20, ...scaleAt("bottom left") }}>
            {infoOpen && (
              <div className="cg-frame cg-pop" style={{ position: "absolute", left: 0, bottom: "calc(100% + 8px)", padding: 12, minWidth: 230, maxWidth: 340, width: "max-content", transformOrigin: "bottom left" }}>
                {wavePanel}
              </div>
            )}
            <div style={{ display: "flex", alignItems: "stretch", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "stretch" }}>
                <button data-teach="horn" className={cls("cg-btn", fighting ? "cg-btn--slate" : "cg-btn--gold", !fighting && ui.counting && "cg-horn", held && !fighting && "is-off")} disabled={fighting || held}
                  style={{ minHeight: 54, padding: "0 10px 0 9px", gap: 8, ...(fighting ? { filter: "none", cursor: "default" } : {}) }}
                  aria-label={fighting ? `Wave ${ui.wave} on the field` : `Sound the horn: start wave ${ui.wave + 1}`}
                  onClick={() => startWave(G.current)}>
                  {fighting ? <SkullIcon size={18} /> : <PlayIcon size={18} />}
                  <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1 }}>
                    <span style={{ fontSize: 10, letterSpacing: 1.5 }}>WAVE</span>
                    <span className="cg-num" style={{ fontSize: 18, textShadow: fighting ? "2px 2px 0 var(--ink)" : "1px 1px 0 rgba(255,243,210,0.5)" }}>{nextWave}<span style={{ fontSize: 12, opacity: 0.75, marginLeft: 1 }}>/{capOf(nextWave)}</span></span>
                  </span>
                  {lead.length > 0 && (
                    <span style={{ display: "flex", gap: 3 }}>
                      {lead.map(({ type, count, sea }) => (
                        <span key={type + (sea ? ":sea" : "")} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                          <span className="cg-well" style={{ width: 30, height: 28, display: "flex", alignItems: "center", justifyContent: "center", background: ENEMIES[type].boss ? "#e8b0a0" : "var(--parch)", boxShadow: "inset 2px 2px 0 var(--parch-dk)" }}>
                            <EnemyIcon warm type={type} box={23} />
                          </span>
                          <span style={{ fontSize: 10, lineHeight: 1, marginTop: 1 }}>×{count}</span>
                        </span>
                      ))}
                    </span>
                  )}
                  <WeatherForecast g={G.current} wave={nextWave} compact />
                  {!fighting && ui.counting && <Live of={hud.count}>{(sec) => sec != null && (
                    <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", lineHeight: 1.1, paddingLeft: 2 }}>
                      <span className="cg-num" style={{ display: "flex", alignItems: "center", gap: 2, fontSize: 11, textShadow: "none" }}>+{Math.min(25, sec) /* what startWave pays (engine/actions.js) */}<CoinIcon size={11} /></span>
                      <span className="cg-num" style={{ fontSize: 9, opacity: 0.8, textShadow: "none" }}>{sec}s</span>
                    </span>
                  )}</Live>}
                </button>
                <button aria-label={infoOpen ? "Hide wave info" : "Show wave info and the rush switch"}
                  className={cls("cg-btn", fighting ? "cg-btn--slate" : "", infoOpen && "is-on")}
                  style={{ minWidth: 38, padding: 0, marginLeft: -2, minHeight: 54, flexDirection: "column", gap: 3 }}
                  onClick={() => { setInfoOpen((o) => !o); setTalentsOpen(false); }}>
                  {infoOpen ? <ChevronDown size={7} /> : <ChevronUp size={7} />}
                  {ui.rush && <BoltIcon size={11} />}
                </button>
              </div>
              <button title="Game speed" aria-label={`Game speed ${ui.speed}x`} className={cls("cg-btn", ui.speed !== 1 && "is-on")} style={{ minWidth: 54, minHeight: 54, flexDirection: "column", gap: 2, padding: "0 6px" }} onClick={cycleSpeed}>
                <SpeedIcon speed={ui.speed} size={16} /><span style={{ fontSize: 11 }}>{ui.speed}x</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ---- the tray ---- */}
      <div className="cg-drawer" style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: trayW, boxSizing: "border-box", paddingLeft: 0, paddingRight: edge, zIndex: 30 }}>
        <div style={{ position: "relative", height: "100%" }}>
          <div style={{
            position: "absolute", top: 0, left: 0, width: TRAY_D, height: `${100 / s}%`, boxSizing: "border-box",
            transform: s === 1 ? undefined : `scale(${s})`, transformOrigin: "0 0",
            // the oak rim down the tray's left edge is 10 css px wide
            display: "flex", flexDirection: "column", padding: `${6 + inset.top / s}px 6px ${6 + cornerBot / s}px ${10 / s + 4}px`, gap: 6,
          }}>
            {/* head: the wave count and the pause menu */}
            <div style={{ display: "flex", gap: 6, alignItems: "stretch", marginRight: cornerR }}>
              <div className="cg-panel" style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, padding: "0 8px", minHeight: 40 }}>
                <SkullIcon size={14} />
                <span className="cg-label" style={{ fontSize: 10, color: "var(--muted)" }}>Wave</span>
                <span className="cg-num" style={{ fontSize: 15, color: "var(--cream)" }}>{Math.max(ui.wave, 1)}<span style={{ fontSize: 11, opacity: 0.75 }}>/{capOf(ui.wave)}</span></span>
              </div>
              <button title="Pause and open the menu" aria-label="Pause and open the menu" className={cls("cg-btn", menuOpen && "is-on")} style={{ minWidth: 42, minHeight: 40, padding: 0 }} onClick={openMenu}>
                <PauseIcon size={15} />
              </button>
            </div>
            {/* the castle works, and Master Builds when the purse can afford them */}
            {/* (all three at once: the words alone, or CASTLE was cut and the pictures lay over the next button) */}
            {ui.result == null && !towerPanel && (
              <div style={{ display: "flex", gap: 6 }}>
                {/* (in the campaign the works are raised on the map, before a level — not in the battle) */}
                {mode !== "campaign" && (
                  <button aria-label="Open the castle works" title="Castle works: defences built on the wall itself, kept in every realm"
                    className={cls("cg-btn", castleOpen && "is-on")} style={{ flex: 1, minHeight: 40, fontSize: 12, gap: 6, ...(trayThree && { padding: 0 }) }} onClick={openCastle}>
                    {!trayThree && <CastleIcon size={18} />} Castle
                  </button>
                )}
                {mode === "free" && SANDBOX && (
                  <button aria-label="Open the sandbox controls" title="Sandbox: gold, walls, summon any foe, reshape the war ahead"
                    className={cls("cg-btn cg-btn--slate", sandboxPanel && "is-on")} style={{ minHeight: 40, padding: trayThree && !roomy ? "0 3px" : "0 8px", fontSize: 12, gap: 4 }}
                    onClick={() => { const was = sandboxPanel; trayHome(); if (!was) { if (G.current) G.current.buildMode = null; setSandboxPanel(true); } }}>
                    {!trayThree && <HammerIcon size={12} />} Sandbox
                  </button>
                )}
                {ui.masterShow && (
                  <button title="Master Builds: place any final form whole" className={cls("cg-btn cg-btn--slate", masterOn && "is-on")} style={{ minHeight: 40, padding: trayThree && !roomy ? "0 3px" : "0 8px", fontSize: 12, gap: 4 }}
                    onClick={() => { const gg = G.current; if (!gg) return; gg.masterBuild = !gg.masterBuild; gg.buildMode = null; gg.masterPick = null; setMasterInfo(null); trayHome(); }}>
                    {!trayThree && <BoltIcon size={12} />} Master
                  </button>
                )}
              </div>
            )}

            {/* a selected tower turns the tray into its edit menu: the banner,
                then one panel (targets bar, the upgrade on offer, Sell at the
                foot) with the ⓘ's tree and the targets list sliding over it */}
            {towerPanel && (
              <>
                <Live of={hud.hall}>{towerPanel.banner}</Live>
                <div className="cg-panel" style={{ flex: 1, minHeight: 0, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", gap: 8, padding: 8, background: "var(--slate-in)" }}>
                  {compact ? (
                    <div style={{ display: "flex", gap: 6, alignItems: "flex-start", flexShrink: 0 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>{towerPanel.targets}</div>{towerPanel.sell}
                    </div>
                  ) : towerPanel.targets}
                  <div className="cg-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column" }}><Live of={hud.step}>{towerPanel.upgrade}</Live></div>
                  {!compact && towerPanel.sell}
                  <div className={cls("cg-scrim", towerLayer === "targets" && "is-open")} onClick={() => setTowerLayer(null)} />
                  {towerPanel.info}
                </div>
              </>
            )}
            {!towerPanel && (
            <div className="cg-panel" style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "var(--slate-in)" }}>
              {masterInfoPanel && (
                <div className="cg-drawer-head" style={{ margin: 0, padding: "4px 4px 4px 10px" }}>
                  <span className="cg-label" style={{ flex: 1, whiteSpace: "normal" }}>Master build</span>
                  <button aria-label="Back to the towers" className="cg-btn cg-btn--slate cg-x" onClick={trayHome}><CloseIcon size={11} /></button>
                </div>
              )}
              <div className="cg-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: masterInfoPanel ? "8px 8px 10px" : 6 }}>
                {masterInfoPanel}
                {!masterInfoPanel && (
                  <>
          {masterOn ? (
                /* the master menu: each tower's every ascension, bought outright */
                hallsInOrder.filter(([key]) => hallAvail(key) && masterPlans(key).some((pl) => tierGate(key, pl.rank4 ? 5 : 4, G.current).open)).map(([key, def]) => (
                  <div key={key} style={{ marginBottom: 12 }}>
                    <div className="cg-label" style={{ fontSize: 11, margin: "2px 0 6px" }}>{def.name}</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
                      {masterPlans(key).filter((pl) => tierGate(key, pl.rank4 ? 5 : 4, G.current).open).map((plan) => {
                        const pk = `${key}:${plan.branch}${plan.rank4 || ""}`;
                        const can = canPay(plan.cost) && !atHallCap(G.current, key);
                        const active = ui.buildMode === key && ui.masterPick === pk;
                        return (
                          <div key={pk} style={{ position: "relative" }}>
                          <button title={def.branches[plan.branch].desc}
                            className={cls("cg-btn cg-btn--slate", active && "is-on", !can && "is-poor")}
                            style={{ width: "100%", flexDirection: "column", justifyContent: "flex-end", gap: 3, padding: "8px 4px 7px", minHeight: 100, touchAction: "pan-y" }}
                            onPointerDown={(e) => { if (can) startTileDrag(e, key, { kind: key, branch: plan.branch, rank4: plan.rank4, name: plan.name }); }}
                            onClick={() => {
                              const gg = G.current;
                              if (!gg || slidTap()) return;
                              gg.buildMode = active ? null : key;
                              gg.masterPick = active ? null : { kind: key, branch: plan.branch, rank4: plan.rank4, name: plan.name };
                              gg.selectedId = null; gg.rallyFor = null;
                              setTalentsOpen(false);
                            }}
                            disabled={!can}>
                            <span className="cg-dim"><TowerPortrait kind={key} branch={plan.branch} rank4={plan.rank4} size={42} /></span>
                            <span className="cg-dim" style={{ fontSize: 10, lineHeight: 1.2 }}>{plan.name}</span>
                            {price(plan.cost, can, 11)}
                          </button>
                          {/* its ⓘ beside the card, so it answers even when the card is too dear */}
                          {infoCorner(`About ${plan.name}`, false, () => {
                            const br = def.branches[plan.branch];
                            const stats = plan.rank4 ? br.rank4[plan.rank4].stats : br.stats;
                            setMasterInfo({ kind: key, ...plan, desc: plan.rank4 ? br.rank4[plan.rank4].desc : br.desc, stats });
                            setTalentsOpen(false);
                          }, 34, 46)}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${buildCols}, 1fr)`, gap: 7 }}>
              {/* the halls in the order they are learned, so none ever moves; in Free Play the ones left out go last */}
              {hallsInOrder.slice().sort(([a], [b]) => hallAvail(b) - hallAvail(a))
                .filter(([key]) => !compact || showLocked || hallAvail(key)).map(([key, def]) => {
                const open = hallAvail(key);
                const capped = open && atHallCap(G.current, key);
                const can = open && !capped && canPay(def.cost);
                const active = ui.buildMode === key;
                const need = open ? null : unlockLevel(key);
                // a hall the sandbox left out, rather than one still to be won
                const benched = !open && mode === "free" && !!SANDBOX;
                return (
                  <button key={key} data-teach={`tile-${key}`} title={open ? def.blurb : benched ? "Left out of this sandbox run." : `Locked — clear ${need?.name || "the campaign"} to learn this hall.`}
                    className={cls("cg-btn cg-btn--slate", active && "is-on", open && !can && "is-poor", !open && "is-off")}
                    style={{ width: "100%", flexDirection: "column", gap: 3, padding: "6px 3px 6px", minHeight: compact && !roomy ? 88 : 100, touchAction: "pan-y" }}
                    onPointerDown={(e) => { if (can) startTileDrag(e, key); }}
                    onClick={() => { const gg = G.current; if (!gg || slidTap()) return; gg.buildMode = active ? null : key; gg.masterPick = null; gg.selectedId = null; gg.rallyFor = null; setTalentsOpen(false); }}
                    disabled={!can}>
                    <span className="cg-well cg-dim" style={{ width: roomy && compact ? 74 : compact ? 56 : 60, height: roomy && compact ? 64 : compact ? 50 : 54, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <TowerPortrait kind={key} size={roomy && compact ? 60 : compact ? 48 : 50} />
                    </span>
                    <span className="cg-dim" style={{ fontSize: compact ? 11 : 10, lineHeight: 1.15 }}>{def.name}</span>
                    {capped
                      ? <span style={{ fontFamily: "var(--body)", fontWeight: "normal", fontSize: 10, textShadow: "none", color: "var(--muted)", lineHeight: 1.2 }}>{def.maxOnField} of {def.maxOnField} built</span>
                      : open
                      ? price(def.cost, can, 12)
                      : <span style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "var(--body)", fontWeight: "normal", fontSize: 9, textShadow: "none", color: "var(--muted)", lineHeight: 1.2 }}><LockIcon size={11} />{!compact && (benched ? "sandbox" : need ? need.short || need.name : "campaign")}</span>}
                  </button>
                );
              })}
              {compact && Object.keys(TOWERS).some((k) => !hallAvail(k)) && (
                <button className="cg-btn cg-btn--slate" style={{ width: "100%", minHeight: 44, fontSize: 11, gap: 5, gridColumn: "1 / -1" }} onClick={() => setShowLocked((o) => !o)}>
                  <LockIcon size={12} />{showLocked ? "Hide locked" : `${Object.keys(TOWERS).filter((k) => !hallAvail(k)).length} locked`}
                </button>
              )}
            </div>
          )}
                  </>
                )}
              </div>
            </div>
            )}

            {/* foot (owner, 2026-11-24, option A; it stood on the board's bottom right from 11-18 to
                11-24, where on a phone it covered the gate on maps whose road ends low): the hero on a
                row of his own, the Masons and the militia sharing the row under him, each half of it */}
            {/* the hero tray concept round (dev only, herotray-lab.html): an option's foot in place of today's */}
            {FOOT_LAB?.Foot && ui.result == null && <FOOT_LAB.Foot ui={ui} compact={compact} vp={vp} s={s} trayW={trayW} />}
          </div>
        </div>
      </div>

            {lessons}

            {/* Free Play's way in: the sandbox setup (presets, then any setting) */}
            {realmOpen && (
              <SandboxSetup initial={{ ...loadSandbox(), ...(SANDBOX ? { realm: SANDBOX.realm } : {}) }}
                onStart={startSandboxRun} onBack={closeRealmSelect} />
            )}
    </div>
  );
}
