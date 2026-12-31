// ============ FIELD GUIDE ============
// A compendium: browse every tower and every foe as a grid of
// sprites, tap one to read it in full. The tower entries lay out the whole
// evolution tree — three levels, two paths, and each path's two final
// ascensions.

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { TOWERS } from "../data/towers.js";
import { ENEMIES, RISE_ONLY_IN_MOON, RAISE_MOST } from "../data/enemies.js";
import { FACTIONS } from "../data/factions.js";
import { LEVELS } from "../data/campaign.js";
import { DEFAULTS } from "../data/sandbox.js";
import { BUILD_TIME, CASTLE_HP, RESPAWN_MS } from "../data/constants.js";
import { btn, title, FONT } from "./theme.js";
import TowerPortrait from "./TowerPortrait.jsx";
import EnemyIcon from "./EnemyIcon.jsx";
import { useViewport } from "./fit.jsx";

// ---- turning a raw stat block into plain English ----

// Numbers worth spelling out, in reading order. Each gets the value and the whole stat block, since the same key
// can mean another thing on another hall (a trap's slow is no aura, a flamethrower's damage is by the second).
const nth = (n) => `${n}${["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || "th"}`;
const NUMBERS = [
  ["count", (v, s) => (s.mDmg ? `a crew of ${v}` : `${v} on the field`)],
  ["dmg", (v, s) => `${v} damage${s.breath ? "/s" : ""}`],
  ["rate", (v) => `${(1000 / v).toFixed(2)} attacks/s`],
  ["hp", (v) => `${v} health each`],
  ["range", (v) => (v >= 900 ? "reaches the whole map" : `${v} range`)],
  // (the Crossbow Company: the last two of its `count` are bowmen, with numbers of their own)
  ["bows", (v, s) => `${v} of them crossbowmen: ${s.bowDmg} damage, ${(1000 / s.bowRate).toFixed(2)} shots/s, ${s.bowHp} health, ${s.bowRange} range`],
  ["minRange", (v) => `blind within ${v}`],
  ["splash", (v) => `${v} splash`],
  ["frags", (v) => `each charge bursts into ${v} shards`],
  ["fragDmg", (v) => `${v} damage a shard`],
  ["fragReach", (v) => `shards fly ${v}`],
  ["shots", (v) => `dives ${v} times as often`],   // (Talon Rain alone has it)
  ["spikes", (v) => `${v} spikes per spin`],
  ["slow", (v, s) => (s.slowDur ? `slows what it hits ${Math.round(v * 100)}%` : `${Math.round(v * 100)}% slow aura`)],
  ["heal", (v) => `mends ${v}/s`],
  ["burn", (v) => `${v}/s burn`],
  ["poison", (v) => `${v}/s poison per stack`],
  ["colddps", (v) => `${v} cold damage/s`],
  ["poolDps", (v) => `${v} burning-ground damage/s`],
  ["poolEvery", (v) => `every ${nth(v)} blast leaves the ground burning`],
  ["sear", (v) => `${v} searing damage/s`],
  ["arc", (v) => `each bolt strikes ${v} foes`],   // (the first one counts: `arc` 6 is five leaps)
  ["chain", (v) => `ricochets to ${v} more`],
  ["novaFreeze", (v, s) => `freezes every foe on the ground near her for ${(v / 1000).toFixed(1)}s, every ${(s.novaEvery / 1000).toFixed(0)}s; fliers never freeze; soldiers hit the frozen half again as hard`],
  ["novaR", (v) => `her freeze reaches ${v}`],
  ["nova", (v) => `${v} frost damage`],
  ["pulse", (v) => `each freeze heals soldiers ${Math.round(v * 100)}%`],
  ["income", (v) => `pays ${v}g per wave held`],
  ["compound", (v) => `payout grows +${v} each wave`],
  ["bountyAura", (v) => `kills nearby pay +${Math.round(v * 100)}%`],
  ["maxCharges", (v) => `up to ${v} traps on the road`],
  ["trapHits", (v) => `each strip stabs ${v} foes before it wears out`],
  ["layCount", (v) => `throws ${v} at a time`],
  ["trapCatches", (v) => `each jaw holds ${v} foes in turn, then wears out`],
  ["trapDmg", (v) => `${v} trap damage`],
  ["airMult", (v) => `×${v} vs fliers`],
  ["mark", (v) => `marks prey +${Math.round(v * 100)}% from all towers`],
  ["dps", (v) => `${v}/s beam`],
  ["rampMax", (v) => `focus ramps to ×${v}`],
  ["beams", (v) => `${v} beams`],
  ["split", (v) => `${v} beams, each on its own foe with its own focus`],
  ["eagleHp", (v) => `war-eagle: ${v} health`],
  ["eagleDmg", (v) => `${v} eagle talon damage`],
  ["eagleRate", (v) => `eagle strikes ${(1000 / v).toFixed(2)}/s`],
  ["groundDmg", (v) => `swoops on foot troops for ${v} when the sky is clear`],
  ["groundRate", (v) => `swoops ${(1000 / v).toFixed(2)}/s`],
  ["autoSeed", (v) => `self-seeds ${v} mines as the horn blows`],
  ["mDmg", (v) => `musket: ${v} damage`],
  ["mRate", (v) => `musket fires ${(1000 / v).toFixed(2)}/s`],
  ["mRange", (v) => `musket reaches ${v}`],
  ["mShots", (v) => `${v} balls in a fan`],
  ["trapKind", (v) => `lays ${v === "spike" ? "road spikes" : v === "jaws" ? "bear-iron jaws" : v === "caltrop" ? "caltrop beds" : "pressure mines"}`],
  ["preyMult", (v) => `×${v} vs healers, raisers and support`],   // (engine/towers.js isPrey: whatever the order, never the shooters)
  ["venom", (v) => `${v}/s venom`],
  ["silence", (v) => `silences for ${(v / 1000).toFixed(0)}s`],
  ["spores", (v) => `${v}/s spore cloud`],
];

// Flags that change how a tower behaves, phrased as short traits.
const TRAITS = [
  ["magic", "magic damage — ignores armor"],
  ["pierce", "pierces armor"],
  ["stun", "can stun"],
  ["zapStun", "shocks can stun"],
  ["crit", (s) => `every ${nth(s.crit)} shot lands ×${s.critMult}`],
  ["frenzy", "attacks quicken as it fights"],
  ["lifesteal", "heals from damage dealt"],
  ["shield", "wards soldiers against one blow"],
  ["mend", "restores 1 castle HP per wave — even past full, to 100"],
  ["brittle", "leaves the frozen brittle — more physical damage taken, for a while after they thaw"],
  ["burnSpread", "fire leaps between foes"],
  ["breath", "a flamethrower — its damage is PER SECOND to everything in the cone"],
  ["frag", "bursts into shrapnel"],
  ["frags", (s) => (s.flak ? "a sky mortar fused to burst in the air: its shells and shards strike fliers only; the musket shoots fliers first" : "bombs hit the ground only; the musket hits fliers")],   // (the Powder Works)
  ["spikePierce", "spikes skewer through"],
  ["rider", "mounted — very fast"],
  ["giant", "one colossal champion"],
  ["bolt", "screaming siege bolt"],
  ["shatter", (s) => `a foe killed while frozen shatters: ${Math.round(s.shatter.share * 100)}% of its health to those beside it`],
  ["targeting", "always hunts the mightiest foe"],
  ["hoard", "pays double — or nothing if the castle bled"],
  ["shredAura", "aura strips armor"],
  ["midas", (s) => `every ${nth(s.midas)} shot turns a lesser foe to gold`],
  ["root", "traps hold lesser foes fast"],
  ["execute", "finishes the nearly-dead outright"],
  ["caltrops", "sprung traps leave slowing ground"],
  ["stunAll", "the blast stuns everything it touches"],
  ["hitsAir", "reaches fliers"],
  ["markShred", "marks also strip armor"],
  ["diveStun", "dives can stun"],
  ["kingsight", "the mightiest foe is always marked"],
  ["wellRoot", "at full focus the beam pins its victim"],
  ["igniteBurn", "at full focus the beam ignites"],
  ["beamSlow", "the held foe is slowed"],
  ["beamSplash", "at full focus the light spills over"],
  ["skyknight", "a rider on a war-eagle HOLDS one flier at a time — even dragons"],
  ["balloon", (s) => `every ${nth(s.balloon)} charge RISES — a tethered bomb that answers only to fliers`],
  ["cull", "finishes the nearly-dead outright"],
  ["preyAnywhere", "the named class is hunted ANYWHERE on the field"],
  ["venomNoHeal", "the envenomed cannot be healed"],
  ["openContract", "takes ANY foe, on ordinary standing orders"],
  // (no line for `mPierce`: the ball carries it but its blow, engine/update.js pierceStrike, never uses it: plate stops a musket ball like any arrow)
  ["mCrit", (s) => `every ${nth(s.mCrit)} musket ball lands triple`],
  ["fragBurn", "red-hot shards set what they strike alight"],
  ["crack", "cracks the armor of all it strikes, and its marksman picks the cracked first"],
  ["spot", "its marksman spots: the thrown charges follow his mark"],
];

const SOMETIMES = new Set(["rate", "mRate", "eagleRate", "groundRate", "range", "minRange", "splash", "nova"]);
export function describe(s) {
  // a pace, reach or blast of 0 marks a hall that has none (the Gold Works, the traps, the beams, the Log
  // Roller): no "Infinity attacks/s" or "0 range" for it. And `nova` is a number on the Warden Mage but a plain
  // `true` on the Brazier Wheel, whose ring hits for its `dmg` (true > 0 in JavaScript, so ask what it is)
  const real = (k) => !SOMETIMES.has(k) || (typeof s[k] === "number" && s[k] > 0);
  const nums = NUMBERS.filter(([k]) => s[k] != null && real(k)).map(([k, f]) => f(s[k], s));
  const traits = TRAITS.filter(([k]) => s[k]).map(([, t]) => (typeof t === "function" ? t(s) : t));
  return { nums, traits };
}

// ---- shared bits of chrome ----

const StatLine = ({ stats }) => {
  const { nums, traits } = describe(stats);
  return (
    <div style={{ fontSize: 10.5, lineHeight: 1.6, marginTop: 3 }}>
      <div style={{ opacity: 0.85 }}>{nums.join(" · ")}</div>
      {traits.length > 0 && <div style={{ color: "#a8d88c", marginTop: 2 }}>{traits.join(" · ")}</div>}
    </div>
  );
};

const card = {
  background: "#2c313c", border: "2px solid #10131a", padding: 10,
  boxShadow: "inset 0 0 0 2px #454c5a",
};

const Heading = ({ children }) => (
  <div style={{ fontSize: 10, letterSpacing: 2, color: "#d8b34a", margin: "16px 0 8px" }}>{children}</div>
);

// ---- tower detail: the full evolution tree ----

function TowerDetail({ kind }) {
  const def = TOWERS[kind];
  return (
    <div>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <TowerPortrait kind={kind} size={56} />
        <div>
          <div style={{ fontWeight: "bold", color: "#e8d47a", fontSize: 15 }}>{def.name}</div>
          <div style={{ fontSize: 11, opacity: 0.6 }}>
            {def.cost}g to raise · {def.dtype === "magic" ? "magic damage" : def.dtype ? "physical damage" : "never fights"}
          </div>
          <div style={{ fontSize: 11, opacity: 0.9, marginTop: 6, lineHeight: 1.55 }}>{def.blurb}</div>
        </div>
      </div>

      <Heading>LEVELS 1–3 — BUILD IT UP</Heading>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 8, alignItems: "start" }}>
        {def.levels.map((lv, i) => (
          <div key={i} style={card}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
              <span style={{ fontWeight: "bold", fontSize: 12 }}>
                Lv {i + 1}{lv.label ? ` — ${lv.label}` : ""}
              </span>
              <span style={{ color: "#e8d47a", fontSize: 11 }}>{lv.cost ? `${lv.cost}g` : "included"}</span>
            </div>
            <StatLine stats={lv} />
          </div>
        ))}
      </div>

      <Heading>AT LEVEL 3 — CHOOSE ONE PATH, FOREVER</Heading>
      {/* the two paths sit side by side so they read as a straight comparison,
          and fall back to stacked when the screen is too narrow for two */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 10, alignItems: "start" }}>
        {Object.entries(def.branches).map(([bk, br]) => (
          <div key={bk}>
            <div style={{ ...card, borderTop: "4px solid #7a6a3c" }}>
              <div style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
                <TowerPortrait kind={kind} branch={bk} size={42} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: "bold", fontSize: 12.5, color: "#e8d47a" }}>
                    {br.name} <span style={{ fontWeight: "normal" }}>— {br.cost}g</span>
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.85, marginTop: 3, lineHeight: 1.5 }}>{br.desc}</div>
                  <StatLine stats={br.stats} />
                </div>
              </div>
            </div>

            {br.rank4 && (
              <div style={{ marginLeft: 10, marginTop: 6, borderLeft: "2px solid #454c5a", paddingLeft: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ fontSize: 9, letterSpacing: 2, opacity: 0.55 }}>THEN ASCEND — ONE OF:</div>
                {Object.entries(br.rank4).map(([rk, r4]) => (
                  <div key={rk} style={card}>
                    <div style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
                      <TowerPortrait kind={kind} branch={bk} rank4={rk} size={38} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: "bold", fontSize: 12, color: "#e8d47a" }}>
                          {r4.name} <span style={{ fontWeight: "normal" }}>— {r4.cost}g</span>
                        </div>
                        <div style={{ fontSize: 10.5, opacity: 0.85, marginTop: 3, lineHeight: 1.5 }}>{r4.desc}</div>
                        <StatLine stats={r4.stats} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- enemy detail ----

const Row = ({ label, children }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 11.5, padding: "3px 0" }}>
    <span style={{ opacity: 0.6 }}>{label}</span>
    <span style={{ fontWeight: "bold" }}>{children}</span>
  </div>
);

function EnemyDetail({ type }) {
  const e = ENEMIES[type];
  return (
    <div>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <EnemyIcon type={type} box={56} />
        <div>
          <div style={{ fontWeight: "bold", color: e.boss ? "#e07a72" : "#e8d47a", fontSize: 15 }}>
            {e.name}{e.boss ? " · BOSS" : ""}
          </div>
          <div style={{ fontSize: 11, opacity: 0.6 }}>Worth {e.bounty}g</div>
        </div>
      </div>

      <div style={{ ...card, marginTop: 12 }}>
        <Row label="Health">{e.hp}</Row>
        <Row label="Speed">{e.speed}</Row>
        <Row label="Armor">{e.armor > 0 ? `${Math.round(e.armor * 100)}% physical` : "none"}</Row>
        {e.mres > 0 ? <Row label="Magic resist">{Math.round(e.mres * 100)}%</Row> : e.mres < 0 ? <Row label="Weak to magic">+{Math.round(-e.mres * 100)}%</Row> : null}
        {e.fireBane > 1 ? <Row label="Weak to fire">+{Math.round((e.fireBane - 1) * 100)}%</Row> : null}
        {e.frostProof ? <Row label="Cold-hardy">a freeze holds a third as long; no chill slows it</Row> : null}
        {e.trapBane ? <Row label="Weak to traps">through armor, +{Math.round((e.trapBane - 1) * 100)}%</Row> : null}
        {e.guard ? <Row label="Shield">swallows {e.guard} physical blow{e.guard > 1 ? "s" : ""}; magic and fire can't pass it</Row> : null}
        {e.regen ? <Row label="Regeneration">{e.regen}/s</Row> : null}
        {e.immSlow || e.immStun ? (
          <Row label="Immune to">{[e.immSlow && "slows", e.immStun && "stuns"].filter(Boolean).join(" & ")}</Row>
        ) : null}
        {e.trample ? <Row label="Tramples">{e.trample} blocker{e.trample > 1 ? "s" : ""}</Row> : null}
        {e.flying ? <Row label="Flying">{e.haunts ? "but knights can hold it" : "knights can't block"}</Row> : null}
        {e.crush ? <Row label="Vs. knights">{e.crushDmg ? `tramples for ${e.crushDmg}, throws aside` : "crushes them"}</Row> : e.atk > 0 ? <Row label="Vs. knights">{e.atk} damage</Row> : null}
        {e.haul ? <Row label="Harpoon">drags a soldier {e.haul.pull} toward him, who lets go of whoever he held</Row> : null}
        {e.blubber ? <Row label="Blubber">blasts and shards do {Math.round(e.blubber * 100)}% unless aimed at it</Row> : null}
        {e.faint ? <Row label="Hard to see">halls spot it at {Math.round(e.faint * 100)}% of their reach</Row> : null}
        {e.airline ? <Row label="Its way in">straight to the gate, off the road</Row> : null}
        {e.rangedAtk ? <Row label="Shoots knights">{e.rangedAtk} at {e.rangedRange} range</Row> : null}
        {e.heal ? <Row label="Heals warband">{e.heal} per chant</Row> : null}
        {e.healPct ? <Row label="Heals allies">{Math.round(e.healPct * 100)}% of their health every {(e.healEvery / 1000).toFixed(1)}s, within {e.healRange}</Row> : null}
        {e.wardHits ? <Row label="Wards allies">{e.wardStep ? `+${e.wardStep} shield every ${(e.wardEvery / 1000).toFixed(1)}s, up to ${e.wardHits}, within ${e.wardRange}` : <>{e.wardHits} blow{e.wardHits > 1 ? "s" : ""} each, within {e.wardRange} / {(e.wardEvery / 1000).toFixed(1)}s</>}</Row> : null}
        {e.bannerRange ? <Row label="Banner">+{Math.round(e.bannerSpeed * 100)}% speed{e.bannerArmor ? `, +${Math.round(e.bannerArmor * 100)}% armor` : ""}</Row> : null}
        {e.rouse ? <Row label="Horn">every goblin on the field: +{Math.round(e.rouse.speed * 100)}% speed, +{Math.round(e.rouse.dmg * 100)}% damage for {e.rouse.ms / 1000}s</Row> : null}
        {e.horn ? <Row label="Horn">calls {e.horn.party.map(([t, n]) => `${n} ${ENEMIES[t].name}${n > 1 ? "s" : ""}`).join(", ").replace(/Wolfs/, "Wolves")}, running fast to catch him up / {e.horn.every.map((v) => v / 1000).join(", then ")}s as he weakens. Soldiers near him are dazed {e.horn.daze.ms / 1000}s</Row> : null}
        {e.dazeRest ? <Row label="Dazed">at most once every {e.dazeRest.ms / 1000}s</Row> : null}
        {e.spear ? <Row label="Spear">after the axe, {e.spear.dmg} to the man in front and the man behind him</Row> : null}
        {e.kick ? <Row label="Kick">{e.kick.dmg} to every man close to him, and throws them back up the road into his horde / {e.kick.every / 1000}s</Row> : null}
        {e.axe ? <Row label="Throws his axe">{e.axe.dmg} to a hero or bowman within {e.axe.range} / {e.axe.every / 1000}s</Row> : null}
        {e.king ? <Row label="On death">every foe on the field runs away</Row> : null}
        {e.summonEvery && e.summonType ? <Row label="Summons">{e.summonCount} {ENEMIES[e.summonType]?.name || e.summonType}{e.summonCount > 1 && e.summonType !== "skeleton" ? "s" : ""} / {(e.summonEvery / 1000).toFixed(1)}s</Row> : null}
        {e.splitInto ? <Row label="On death">{ENEMIES[e.splitInto[0]]?.boss ? "the rider fights on, afoot" : <>{e.splitChance === 0.5 ? "half the time, " : ""}{e.splitDrop ? "drops" : "splits into"} {e.splitInto[1] > 1 ? `${e.splitInto[1]} ` : "its "}{ENEMIES[e.splitInto[0]]?.name || e.splitInto[0]}{e.splitInto[1] > 1 ? "s" : ""}</>}</Row> : null}
        {e.raiseEvery ? <Row label="Raises">up to {RAISE_MOST} of the fallen / {(e.raiseEvery / 1000).toFixed(1)}s, at full health; they drop when it dies</Row> : null}
        {e.reassemble ? <Row label="On death">{RISE_ONLY_IN_MOON ? "under a blood moon, " : ""}gets back up once at {Math.round(e.reassemble * 100)}% health, unless magic or holy</Row> : null}
        {e.setRange ? <Row label="Sets bones">Risen felled within {e.setRange} get back up once at any hour ({Math.round(e.setMoon * 100)}% health under a blood moon), unless magic or holy</Row> : null}
        {e.lob ? <Row label="Lobs bombs">silences a hall within {e.lob.range} for {(e.lob.shock / 1000).toFixed(1)}s / {(e.lob.every / 1000).toFixed(0)}s</Row> : null}
        {e.wailEvery ? <Row label="Wails">soldiers within {e.wailRange} let go and back away {(e.wailCow / 1000).toFixed(1)}s / {(e.wailEvery / 1000).toFixed(0)}s; holy men stand fast</Row> : null}
        {e.slam ? <Row label="Ground slam">{e.slam.dmg} to soldiers within {e.slam.r}, {e.slam.downMax ? "stunned until he is past them" : `knocked flat ${(e.slam.down / 1000).toFixed(1)}s`} / {(e.slam.every / 1000).toFixed(0)}s</Row> : null}
        {e.hurl ? <Row label={e.hurl.fx === "dive" ? "Dives on halls" : "Hurls at halls"}>stuns {e.hurl.splash ? "every hall it lands among" : "one"} {(e.hurl.shock / 1000).toFixed(1)}s, within {e.hurl.range} / {(e.hurl.every / 1000).toFixed(0)}s</Row> : null}
        {e.drain ? <Row label="Life drain">heals {Math.round(e.drain * 100)}% of the harm its blows do</Row> : null}
        {e.raisesOnKill ? <Row label="Its kills">rise as {e.raisesAs ? `a ${ENEMIES[e.raisesAs]?.name || e.raisesAs}` : "another of its kind"}</Row> : null}
        {e.deathBurst ? <Row label="On death">bursts — {e.deathBurst.dmg} dmg to soldiers within {e.deathBurst.r}{e.deathBurst.dps ? " + plague ground" : ""}</Row> : null}
        <Row label="Castle damage">{e.castleDmg}</Row>
      </div>

      {e.note && (
        <div style={{ fontSize: 11.5, lineHeight: 1.65, marginTop: 12, fontStyle: "italic", opacity: 0.9 }}>
          {e.note}
        </div>
      )}
    </div>
  );
}

// ---- the rules that aren't about any one unit ----
// (the numbers are the game's own; the armies in the order the campaign meets them. `run`: the settings of the Free Play
// run being fought, null in a campaign battle and on the title, where the last run's are still lying in SANDBOX)

const PCT = (x) => `${Math.round(x * 100)}%`;
const RUNS = LEVELS.map((l) => l.window?.count).filter(Boolean);

function Basics({ run }) {
  return (
    <div style={{ fontSize: 11.5, lineHeight: 1.7 }}>
      <Heading>THE CASTLE</Heading>
      Your castle has <b>{run ? run.lives : CASTLE_HP} HP</b>, carried between waves. Anything that reaches it takes a bite — small things cost 1, bruisers 2 to 4, and a siege ram or a faction's champion 5. It cracks, smokes, and burns as it weakens.

      <Heading>WAVES</Heading>
      A campaign level sends <b>{Math.min(...RUNS)} to {Math.max(...RUNS)} waves</b>, and they open with proper grunt floods, so build for volume early. After each wave the next <b>auto-starts in {run ? run.buildTime : BUILD_TIME} seconds</b> — sound the horn early and you pocket bonus gold for every second you skip. <b>Rush</b> does that automatically, every time.<br /><br />
      Hold them all to win the level; then march on, or stay for the <b>Endless March</b>: ever-larger warbands, and foes that only grow stronger. In <b>Free Play</b> an army marches its {FACTIONS.greenwood.waves.length} waves, then the Endless March, its champion returning every {nth(DEFAULTS.bossEvery)} wave.

      <Heading>THE FOUR ARMIES</Heading>
      <b>The Greenwood Horde</b> is numbers and teeth: swarms, fast wolves, bats over your blockers, and shamans mending whoever walks near them. <b>The Rime Clans</b> come by road and by sea: thralls in floods, mailed huscarls, wolf-riders, seers who sing your halls into ice, and longships that beach behind your towers. Frost won't slow them, but fire bites deeper. <b>The Hollow Court</b> is the dead in floods — wraiths that only magic can hurt (of the knights, only the Paladin's) and that raise whoever they kill as another wraith, crowned barrow wights behind three shields that drink the life of what they strike, ghasts that burst over your line, necromancers who call the fallen back to their feet, and gravecallers who hide in the flood and whose bells raise ten more at a time. <b>The Iron Kingdom</b> is discipline: shields only steel can break, crossbows and gryphons, chaplains who mend the column, battle-mages who march inside the column, siege rams that wall off the whole road. Each army wants a different castle: read the wave preview, and build against what's actually coming.

      <Heading>BUILDING</Heading>
      Towers reach <b>Lv 3</b>, then <b>evolve down one of two paths</b> — and each path can <b>ascend once more</b> into a final form. Both choices are permanent, so read them before you spend.<br /><br />
      Selling returns <b>{PCT((run || DEFAULTS).sellRefund)}</b> of everything you put in.

      <Heading>KNIGHTS</Heading>
      Knights march out and each pin <i>one</i> enemy in melee — the rest push past. Fallen knights respawn in {RESPAWN_MS / 1000} seconds. They muster on the nearest stretch of road; select the hall, press Move Rally Flag, then tap where on the road they should stand.

      <Heading>STANDING ORDERS</Heading>
      Select any shooting tower and it shows a <b>TARGETS</b> row. <b>First</b> takes whoever is closest to your castle — the default. <b>Last</b> hits the tail of the column, <b>Strong</b> the healthiest foe, <b>Weak</b> the one nearest death. Towers that splash also get <b>Most</b>, which aims wherever the blast will catch the biggest crowd.<br /><br />
      Orders are free and can be changed mid-battle. A few evolutions — the Ballista and the Comet Sling — are sworn to the mightiest foe and can't be re-pointed.

      <Heading>DAMAGE TYPES</Heading>
      <b>Physical</b> damage is reduced by armor — Ironclads shrug off {PCT(ENEMIES.armored.armor)} of it. <b>Magic</b> damage ignores armor entirely, but Goblin Shamans resist {PCT(ENEMIES.shaman.mres)} of it. Bring both.

      <Heading>THE VIEW</Heading>
      Pinch to zoom, or turn the mouse wheel, then drag the map to pan around. <b>Reset view</b> brings the whole board back.
    </div>
  );
}

// ---- the guide itself ----
// Phones get the whole screen; bigger screens get a framed box over a dimmed
// backdrop, and a tap on the backdrop closes it. Either way the header (title,
// tabs or Back, and the X) is pinned and only the entries below it scroll.
// It's portalled to <body> so a scaled (transformed) parent screen can't pull
// its position: fixed off the viewport.

const TABS = [
  { id: "towers", label: "TOWERS" },
  { id: "enemies", label: "FOES" },
  { id: "basics", label: "BASICS" },
];

// the notch sits on a side when the phone lies down; keep clear of it
const safe = (side, min) => `max(${min}px, ${side === "top" ? "var(--safe-top, 0px)" : `env(safe-area-inset-${side})`})`;

export default function FieldGuide({ onClose, start = null, run = null }) {
  const [tab, setTab] = useState(start?.tab || "towers");
  const [pick, setPick] = useState(start?.pick ?? null); // the entry being read, if any
  const vp = useViewport();
  const scroller = useRef(null);

  const full = vp.short || vp.narrow;   // a phone: use every pixel
  const oneRow = vp.short;              // a phone on its side: title, tabs and X share one row

  const open = (t, id) => { setTab(t); setPick(id); };
  const back = () => setPick(null);

  // a new page of the guide starts at its top
  useEffect(() => { if (scroller.current) scroller.current.scrollTop = 0; }, [tab, pick]);

  // Escape closes (or steps back out of an entry first)
  useEffect(() => {
    const on = (e) => { if (e.key === "Escape") { if (pick) setPick(null); else onClose(); } };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [pick, onClose]);

  // A sprite-and-name tile — the whole grid is built from these.
  const tile = (key, label, icon, onClick) => (
    <button key={key} onClick={onClick}
      style={{
        ...btn, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end",
        gap: 6, padding: full ? "8px 4px" : "12px 6px", textAlign: "center", minHeight: full ? 72 : 86,
      }}>
      {icon}
      <span style={{ fontSize: 10.5, lineHeight: 1.3 }}>{label}</span>
    </button>
  );

  const grid = { display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${vp.narrow ? 84 : 96}px, 1fr))`, gap: 8 };

  const closeBtn = (
    <button aria-label="Close field guide" onClick={onClose}
      style={{ ...btn, width: 44, height: 44, minHeight: 44, padding: 0, fontSize: 16, textAlign: "center", flexShrink: 0 }}>✕</button>
  );
  const heading = <div style={{ ...title(oneRow ? 13 : 15), whiteSpace: "nowrap" }}>FIELD GUIDE</div>;
  // while reading an entry, the tabs give way to Back and the entry's name
  const pickName = pick && (tab === "towers" ? TOWERS[pick]?.name : ENEMIES[pick]?.name);
  const tabRow = pick ? (
    <>
      <button onClick={back} style={{ ...btn, padding: "8px 14px", fontSize: 12, minHeight: 44, flexShrink: 0 }}>◀ Back</button>
      <span style={{ alignSelf: "center", fontSize: 11, opacity: 0.6, letterSpacing: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {tab === "towers" ? "TOWERS" : "FOES"} › {pickName}
      </span>
    </>
  ) : (
    TABS.map((t) => (
      <button key={t.id} onClick={() => setTab(t.id)}
        style={{
          ...btn, flex: 1, textAlign: "center", padding: "9px 6px", fontSize: 11, letterSpacing: 1, minHeight: 44,
          ...(tab === t.id ? { background: "#5a4f2c", boxShadow: "inset -2px -2px 0 #3a3420, inset 2px 2px 0 #8a7746" } : {}),
        }}>
        {t.label}
      </button>
    ))
  );

  const padX = full ? 12 : 16;
  const box = (
    <div role="dialog" aria-label="Field guide" style={{
      display: "flex", flexDirection: "column", boxSizing: "border-box", overflow: "hidden",
      ...(full
        ? { position: "absolute", inset: 0, background: "#1d2029" }
        : {
          position: "relative", width: "min(780px, 100%)", height: "min(880px, 100%)",
          background: "#1d2029", border: "3px solid #10131a",
          boxShadow: "inset 0 0 0 2px #454c5a, 0 10px 40px rgba(0,0,0,0.55)",
        }),
    }}>
      {/* the pinned header: title, tabs or Back, and the X — never scrolls */}
      <div style={{
        flexShrink: 0,
        paddingTop: full ? safe("top", oneRow ? 8 : 12) : 14,
        paddingLeft: full ? safe("left", padX) : padX, paddingRight: full ? safe("right", padX) : padX,
        paddingBottom: oneRow ? 8 : 10, borderBottom: "2px solid #10131a",
      }}>
        {oneRow ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {heading}
            <div style={{ flex: 1, display: "flex", gap: 6 }}>{tabRow}</div>
            {closeBtn}
          </div>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              {heading}
              {closeBtn}
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 10 }}>{tabRow}</div>
          </>
        )}
      </div>

      {/* the scrolling body */}
      <div ref={scroller} style={{
        flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", touchAction: "pan-y", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch",
        paddingTop: 12, paddingBottom: full ? safe("bottom", 14) : 14,
        paddingLeft: full ? safe("left", padX) : padX, paddingRight: full ? safe("right", padX) : padX,
      }}>
        <div style={{ maxWidth: full ? "none" : 720, margin: "0 auto" }}>
          {pick && tab === "towers" && <TowerDetail kind={pick} />}
          {pick && tab === "enemies" && <EnemyDetail type={pick} />}

          {!pick && tab === "towers" && (
            <div style={grid}>
              {Object.entries(TOWERS).map(([k, def]) =>
                tile(k, def.name, <TowerPortrait kind={k} size={44} />, () => open("towers", k)))}
            </div>
          )}

          {!pick && tab === "enemies" && Object.values(FACTIONS).map((f, i) => (
            <div key={f.id}>
              <div style={i === 0 ? { marginTop: -16 } : null}><Heading>{f.name.toUpperCase()}</Heading></div>
              <div style={grid}>
                {[...f.types, ...Object.keys(ENEMIES).filter((k) => (ENEMIES[k].lieutenant || ENEMIES[k].written) && ENEMIES[k].faction === f.id && !f.types.includes(k))].map((k) =>
                  tile(k, ENEMIES[k].name, <EnemyIcon type={k} box={44} />, () => open("enemies", k)))}
              </div>
            </div>
          ))}

          {!pick && tab === "basics" && <div style={{ marginTop: -16 }}><Basics run={run} /></div>}

          {!pick && tab !== "basics" && (
            <div style={{ fontSize: 10, opacity: 0.5, textAlign: "center", marginTop: 14 }}>
              Tap any {tab === "towers" ? "tower" : "foe"} to read it in full.
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const layer = (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, zIndex: 70, fontFamily: FONT, color: "#e8e0c8",
        // (a phone's box covers the veil whole: blurring what stands behind it was work nobody saw, every frame)
        ...(full ? null : { background: "rgba(22,25,32,0.82)", backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }),
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: full ? 0 : 24, boxSizing: "border-box",
      }}>
      {box}
    </div>
  );

  return typeof document === "undefined" ? layer : createPortal(layer, document.body);
}
