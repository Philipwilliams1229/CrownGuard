// The hero tray concept round (art/briefs/hero-tray.md): what every option shares. Mock heroes and crews (the
// engine fields only one hero today), the lab's state switch, and the real art (icons, figures, the hammer).
// Options import from here and from /src only; they never edit src/.
import { useEffect, useState } from "react";
import { HEROES, HERO_ABILITIES, heroXpFor, militiaStats } from "/src/data/bands.js";
import EnemyIcon from "/src/ui/EnemyIcon.jsx";
import PixHammer from "/src/ui/PixHammer.jsx";
import { HammerIcon, SwordIcon, ArrowIcon, TargetIcon, HeartIcon, MagicIcon, ShieldIcon, PitchforkIcon, BoltIcon, FlagIcon, ValorIcon } from "/src/ui/hud/icons.jsx";
export { HEROES, HERO_ABILITIES, EnemyIcon, PixHammer, FlagIcon, ValorIcon };

// the abilities' icons, as the game draws them (CrownguardGame.jsx ABIL_ICON)
export const abilIcon = (id, size = 13) => ({ slam: <HammerIcon size={size} />, charge: <SwordIcon size={size} />, volley: <ArrowIcon size={size} />,
  heart: <TargetIcon size={size} />, sanctuary: <HeartIcon size={size} />, consecrate: <MagicIcon size={size} />, brace: <ShieldIcon size={size} />,
  levy: <PitchforkIcon size={size} />, storm: <BoltIcon size={size} />, thunder: <TargetIcon size={size} /> })[id] || null;

// The lab's state: { n: heroes on the field 1-5, state, masons: bool, sel: index of the hero being commanded }
// states: idle (all well, abilities ready) | fight (hurt, one ability cooling, militia recharging)
//   | dead (hero 1 down, coming back) | aim (hero 1 armed to move) | menu (hero 1's abilities open)
export const LAB = () => (typeof window !== "undefined" && window.__cgFootState) || { n: 1, state: "idle", masons: true, sel: 0 };
export const useLab = () => {
  const [st, set] = useState(LAB());
  useEffect(() => { const f = () => set({ ...LAB() }); window.addEventListener("cgfoot", f); return () => window.removeEventListener("cgfoot", f); }, []);
  return st;
};

const ORDER = ["aldric", "wren", "osric", "hale", "ysolde"];
// heroes shaped like the game's ui.hero (CrownguardGame.jsx HUD sync), one per slot
export const mockHeroes = ({ n = 1, state = "idle", sel = 0 } = {}) => ORDER.slice(0, Math.max(1, Math.min(5, n))).map((key, i) => {
  const h = HEROES[key], level = [7, 5, 9, 4, 6][i], next = heroXpFor(level);
  const fight = state === "fight" || state === "dead";
  const dead = state === "dead" && i === 0;
  const maxHp = 560 + level * 84;
  const hp = dead ? 0 : Math.round(maxHp * (fight ? [0.38, 0.72, 0.55, 0.9, 0.2][i] : 1));
  const abilities = (HERO_ABILITIES[key] || []).map((a, j) => {
    let s = "ready", sec = 0, frac = 0;
    if (level < a.unlock) s = "locked";
    else if (fight && j === 0) { s = "cooling"; sec = 9 + i * 3; frac = 0.5; }
    else if (dead) s = "down";
    return { id: a.id, name: a.name, aim: a.aim, unlock: a.unlock, state: s, sec, frac };
  });
  return { key, name: h.name, short: h.name.replace(/^(Sir|Brother|Captain) /, ""), rig: h.rig, icon: h.icon, level, xp: Math.round(next * [0.6, 0.3, 0.85, 0.1, 0.45][i]),
    next, dead, hp, maxHp, respawn: dead ? 11 : 0, back: dead ? 0.35 : 0, abilities,
    picked: (state === "aim" || state === "menu") && i === sel, aiming: state === "aim" && i === sel, menu: state === "menu" && i === sel };
});
// the crown's two crews: the militia horn and the Masons' barricade (a recharge of 0 = ready)
export const mockCrews = ({ state = "idle", masons = true } = {}) => {
  const fight = state === "fight" || state === "dead";
  return {
    militia: { label: "Militia", sec: fight ? 14 : 0, frac: fight ? 0.7 : 0, rig: militiaStats(null).rig || "farmer" },
    masons: masons ? { label: "Masons", sec: fight ? 38 : 0, frac: fight ? 0.63 : 0 } : null,
  };
};
// heroes' figures as the tray shows them (the real pix figure, or the emoji when there is none)
export const HeroFace = ({ hero, box = 34 }) => <EnemyIcon type={hero.rig} box={box} />;
