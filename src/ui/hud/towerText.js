// ============ TOWER CARD WORDING ============
// What the tower card says about a hall: its working numbers as short tags,
// and — for the next level — exactly which numbers move and by how much.
// Everything reads through getStats, so the permanent skill-tree perks show
// in the card the same way they act on the board.

import { getStats } from "../../engine/towers.js";
import { ICED_BLOW } from "../../engine/slow.js";

// perks leave stats fractional on purpose — round for the panel
const rounded = (t) => {
  const st = { ...getStats(t) };
  for (const k of ["dmg", "hp", "range", "splash", "heal", "colddps", "fragDmg", "fragReach", "bowDmg", "bowHp", "bowRange"]) if (typeof st[k] === "number") st[k] = Math.round(st[k]);
  return st;
};

// The card's own copy of the numbers (getStats hands out the hall's kept block: never write to that one). A Gold Works
// pays its wage AND what it has compounded (`mintBonus`, update.js clearWave; it survives an upgrade), so that is its
// Pay. The Hoard's doubling is left to its description: it is only paid for a wave that never hurt the castle.
const cardStats = (t) => {
  const st = { ...getStats(t) };
  if (t.kind === "goldworks" && st.income > 0) st.income += t.mintBonus || 0;
  return st;
};

// The hall's working numbers, one short phrase per tag.
export function towerTags(t) {
  const st = rounded(t);
  const s = (n) => perSec(n);
  let line;
  if (t.kind === "knight") line = st.bows
    ? `${(st.count || 1) - st.bows} knights · ${st.dmg} dmg · ${s(st.rate)} · ${st.hp} hp · ${st.bows} crossbows · ${st.bowDmg} dmg · ${s(st.bowRate)} · ${st.bowRange} rng · shoot fliers`
    : `${st.count || 1} knight${(st.count || 1) > 1 ? "s" : ""} · ${st.dmg} dmg · ${s(st.rate)} · ${st.hp} hp${st.magic ? " · magic" : ""}${st.heal ? " · self-heal" : ""}${st.sear ? " · searing ground" : ""}${st.frenzy ? " · frenzy + lifesteal" : ""}${st.rider ? " · mounted" : ""}`;
  else if (t.kind === "support") line = `freezes ground foes near her ${(st.novaFreeze / 1000).toFixed(1)}s, every ${(st.novaEvery / 1000).toFixed(1)}s · soldiers hit the frozen +${Math.round((ICED_BLOW - 1) * 100)}% · ${Math.round(st.novaR || st.range)} range${st.slow ? ` · ${Math.round(st.slow * 100)}% slow aura` : ""}${st.shatter ? " · the frozen dead shatter" : ""}${st.colddps ? ` · ${st.colddps} cold dps` : ""}${st.brittle ? ` · the frozen turn brittle: +${Math.round(st.brittle * 100)}% physical` : ""}${st.heal ? ` · mends soldiers ${st.heal}/s${st.pulse ? `, ${Math.round(st.pulse * 100)}% each freeze` : ""}` : ""}${st.shield ? " · wards soldiers" : ""}${st.mend ? " · +1 castle HP per wave" : ""}`;
  else if (t.kind === "gunpowder") line = `bombard ${Math.round(st.dmg)} dmg · ${st.frags} × ${st.fragDmg} shrapnel · ${st.range} rng · ${st.flak ? "fliers only" : "ground only"}${st.burn ? " · burning" : ""}${st.fragBurn ? " · red-hot shards" : ""}${st.burnSpread ? " · fire spreads" : ""}${st.crack ? " · charges and shards crack armor" : ""} · musket ${Math.round(st.mDmg)} dmg · ${s(st.mRate)} · ${st.mRange} rng${st.mPierce ? " · pierces" : ""}${st.mCrit ? " · every 3rd triples" : ""}${st.mShots > 1 ? ` · ${st.mShots}-ball fan` : ""}${st.mBurn ? " · hot shot burns" : ""}${st.crack ? " · shoots the cracked first" : ""}${st.spot ? " · spots for the bombs" : ""}`;
  else if (t.kind === "riverwatch") line = `${st.count || 1} skiff${(st.count || 1) > 1 ? "s" : ""} · ${Math.round(st.dmg)} dmg · ${s(st.rate)} · ${st.range} rng${st.splash ? ` · ${st.splash} splash` : ""}${st.burn ? " · burning pitch" : ""}${st.pierce ? " · pierces armor" : ""}${st.slow ? " · harpoons drag" : ""}${st.stun ? " · the boom stuns" : ""} · rows the river`;
  else if (t.kind === "assassin") line = `${st.count || 1} blade${(st.count || 1) > 1 ? "s" : ""} · ${Math.round(st.dmg)} dmg · ×${st.preyMult} vs support · ${s(st.rate)} · ${st.hp} hp each${st.pierce ? " · pierces armor" : ""}${st.cull ? " · culls the weak" : ""}${st.silence ? " · silences" : ""}${st.venom ? ` · ${st.venom}/s venom` : ""}${st.venomNoHeal ? " · unhealable venom" : ""}${st.spores ? " · spore clouds" : ""} · slips under shields · never blocks`;
  else if (t.kind === "trapsmith") line = `${Math.round(st.trapDmg)} ${st.trapHits ? `a stab, ${st.trapHits} foes a ${st.layCount > 1 ? "caltrop" : "strip"}` : st.trapCatches ? `a bite, holds ${(st.root / 1000).toFixed(0)}s, ${st.trapCatches} catches a jaw` : "a blast"} · up to ${st.maxCharges} on the road${st.layCount > 1 ? `, ${st.layCount} a throw` : ""}, one per ${(st.chargeEvery / 1000).toFixed(1)}s · ${st.range} rng${st.slow ? ` · slows ${Math.round(st.slow * 100)}%` : ""}${st.root ? " · jaws hold fast" : ""}${st.execute ? " · finishes the weak" : ""}${st.burn ? " · burning mines" : ""}${st.stunAll ? " · stunning blasts" : ""}${st.autoSeed ? " · reseeds each wave" : ""}`;
  else if (t.kind === "goldworks") line = `pays ${Math.round(st.income + (t.mintBonus || 0))}g a wave${st.compound ? ` · grows +${st.compound} each wave` : ""}${st.hoard ? " · hoard doubles or withholds" : ""}${st.mend ? " · mends the castle" : ""}${st.bountyAura ? ` · kills nearby pay +${Math.round(st.bountyAura * 100)}%` : ""}${st.shredAura ? " · aura strips armor" : ""}${st.midas ? " · midas shots" : ""} · paid ${Math.round(t.paidTotal || 0)}g so far`;
  else if (t.kind === "sunforge") line = `${Math.round(st.dps)}/s beam, ramps ×${st.rampMax} · ${st.range} rng${st.beams > 1 ? ` · ${st.beams} beams` : ""}${st.split > 1 ? ` · ${st.split} beams, each its own foe` : ""}${st.igniteBurn ? " · ignites at full focus" : ""}${st.beamSplash ? " · spills over at focus" : ""}${st.wellRoot ? " · pins its victim" : ""}${st.beamSlow ? " · slows the held" : ""}`;
  else if (t.kind === "band") line = `${st.picks ? `plays for ${st.picks} hall${st.picks > 1 ? "s" : ""} you pick` : "plays for every hall in earshot"} · ${st.range} earshot${st.tempo ? ` · +${Math.round(st.tempo * 100)}% tempo` : ""}${st.might ? ` · +${Math.round(st.might * 100)}% damage` : ""}${st.reach ? ` · +${Math.round(st.reach * 100)}% reach` : ""}${st.swell ? ` · +${Math.round(st.swell * 100)}% blasts` : ""}${st.buff ? " · soldiers strike harder" : ""}${st.roll ? " · drum rolls" : ""}${st.horn ? " · war horn staggers foes" : ""} · never fights`;
  else if (st.breath) line = `${st.dmg}/s flamethrower · hits all in its cone · ${st.range} rng${st.burn ? " · burning" : ""} · magic`;
  else line = `${st.dmg} dmg${st.shots ? ` ×${st.shots} ${t.kind === "falconry" ? "dives" : "stones"}` : ""}${st.spikes ? ` ×${st.spikes} spikes` : ""} · ${s(st.rate)} · ${st.range} rng${st.nova ? " · flame ring hits all in reach" : ""}${st.spikePierce > 1 ? " · spikes skewer through" : ""}${st.arc ? ` · chains ×${st.arc}` : ""}${st.zapStun ? " · shocks can stun" : ""}${st.minRange ? ` · blind under ${st.minRange}` : ""}${st.splash ? ` · ${st.splash} splash` : ""}${st.poolDps ? (st.poolEvery ? ` · every ${st.poolEvery}th leaves fire` : " · burning ground") : ""}${st.burnSpread ? " · fire spreads" : ""}${st.frag ? " · shrapnel bursts" : ""}${st.pierce ? " · pierces armor" : ""}${st.dtype === "magic" ? " · magic" : ""}`;
  return line.split("·").map((x) => x.trim()).filter(Boolean);
}

const sec = (v) => `${(v / 1000).toFixed(1)}s`;
// a hall's pace is stored as the ms between its shots; the card shows it as
// shots (or blows) a second, so bigger reads better (owner, 2026-09-29)
export const perSec = (ms) => `${(1000 / ms).toFixed(2)}/s`;
const pct = (v) => `${Math.round(v * 100)}%`;
// The numbers an upgrade can move, in reading order. `lower` marks a stat
// whose stored value is better when smaller (the ms between shots, shown as
// a rate a second; a recharge time). A fifth entry names a second stat the
// row also shows (fmt gets the whole stat block): the row moves when either
// does, and reads better when the product grows (a missing second stat
// counts as 1: one musket ball).
const DELTAS = [
  // the King's Band: what it gives the halls it plays for (engine/band.js)
  ["picks", "Plays for", (v) => `${v} hall${v > 1 ? "s" : ""}`],
  ["tempo", "Tempo given", (v) => `+${Math.round(v * 100)}%`],
  ["might", "Damage given", (v) => `+${Math.round(v * 100)}%`],
  ["reach", "Reach given", (v) => `+${Math.round(v * 100)}%`],
  ["swell", "Blasts given", (v) => `+${Math.round(v * 100)}%`],
  ["count", "Swords", (v) => v],
  ["dmg", "Damage", (v, st) => (st.breath ? `${Math.round(v)}/s` : Math.round(v))],   // (Dragonbreath burns by the second)
  ["trapDmg", "Trap dmg", (v) => Math.round(v)],
  ["dps", "Beam", (v) => `${Math.round(v)}/s`],
  // the Warden Mage's ring of ice
  ["novaFreeze", "Freeze", sec],
  ["novaEvery", "Every", sec, true],
  ["rate", "Fire rate", perSec, true],
  ["range", "Range", (v) => (v >= 900 ? "whole map" : Math.round(v))],
  ["nova", "Frost", (v) => (v === true ? "yes" : `${Math.round(v)} dmg`)],   // (`true` on the Brazier Wheel, whose ring hits for its `dmg`: `has` leaves it out)
  ["hp", "Health", (v) => Math.round(v)],
  // the Crossbow Company's two crossbowmen (they shoot fliers too)
  ["bows", "Crossbowmen", (v, st) => `${v} of the ${st.count}`],
  ["bowDmg", "Bolt", (v) => Math.round(v)],
  ["bowRate", "Bolt rate", perSec, true],
  ["bowRange", "Bolt range", (v) => Math.round(v)],
  ["bowHp", "Bowmen health", (v) => Math.round(v)],
  ["splash", "Splash", (v) => Math.round(v)],
  // the Powder Works' charge: how many shards it throws, and what each one hits for
  ["frags", "Shrapnel", (v, st) => `${v} × ${Math.round(st.fragDmg || 0)}`, false, "fragDmg"],
  ["fragReach", "Shard reach", (v) => Math.round(v)],
  // the Flak Crew: its air bursts (charge and shards) hit fliers this much harder
  ["flakMult", "Vs fliers", (v) => `×${v}`],
  // Dragon's Breath: the shards set what they strike alight (a mechanic, so it shows in the ⓘ too)
  ["fragBurn", "Shards", () => "red-hot"],
  ["shots", "Stones", (v) => v],
  ["spikes", "Spikes", (v) => v],
  ["slow", "Slow", (v) => `${Math.round(v * 100)}%`],
  ["shatter", "Shatter", (v) => `${Math.round(v.share * 100)}% of its health`],
  ["brittle", "Brittle", (v) => `+${Math.round(v * 100)}% physical`],
  ["colddps", "Cold", (v) => `${Math.round(v)}/s`],
  ["heal", "Mending", (v) => `${Math.round(v)}/s`],
  ["pulse", "Each freeze", (v) => `heals ${Math.round(v * 100)}%`],
  ["income", "Pay", (v) => `${Math.round(v)}g`],
  ["compound", "Each wave", (v) => `+${v}g`],
  ["bountyAura", "Kill bounty", (v) => `+${Math.round(v * 100)}%`],
  ["maxCharges", "Traps", (v) => v],
  ["trapHits", "Hits each", (v) => v],
  ["layCount", "Per throw", (v) => v],
  ["trapCatches", "Catches", (v) => v],
  ["chargeEvery", "Recharge", sec, true],
  // a Grapeshot fan reads "4 × 170", weighed as the whole fan
  ["mDmg", "Musket", (v, st) => (st.mShots > 1 ? `${st.mShots} × ${Math.round(v)}` : Math.round(v)), false, "mShots"],
  ["mRate", "Musket rate", perSec, true],
  ["preyMult", "Vs support", (v) => `×${v}`],
  // the damage mechanics: what hurts beyond the hit itself, and how often
  ["poison", "Poison", (v) => `+${Math.round(v)}/s a hit`],
  ["poisonCap", "Poison max", (v) => `${Math.round(v)}/s`],
  ["poisonDur", "Poison time", sec],
  ["venom", "Venom", (v) => `${Math.round(v)}/s`],
  ["venomDur", "Venom time", sec],
  ["burn", "Burn", (v) => `${Math.round(v)}/s`],
  ["burnDur", "Burn time", sec],
  ["poolDps", "Fire pool", (v) => `${Math.round(v)}/s`],
  ["igniteBurn", "Ignite", (v) => `${Math.round(v)}/s`],
  ["logDmg", "Log", (v) => Math.round(v)],
  ["logDrag", "Momentum", (v) => `-${+(v * 100).toFixed(1)}% a foe`, true],
  ["logBurn", "Log burn", (v) => `${Math.round(v)}/s`],
  ["logBlastDmg", "Log blast", (v) => Math.round(v)],
  ["logStun", "Log stun", sec],
  ["logSlow", "Log slow", pct],
  ["eagleDmg", "Eagle", (v) => Math.round(v)],
  ["eagleRate", "Eagle rate", perSec, true],
  ["groundDmg", "Swoop", (v) => Math.round(v)],
  ["groundRate", "Swoop rate", perSec, true],
  ["crit", "Crit", (v) => `1 in ${v}`, true],
  ["critMult", "Crit dmg", (v) => `×${v}`],
  ["mCrit", "Musket crit", (v) => `1 in ${v} ×3`, true],
  ["mBurn", "Hot shot", (v) => `${Math.round(v)}/s`],
  ["crack", "Cracked armor", (v) => `+${Math.round(v * 100)}% dmg`],
  ["crackDur", "Crack time", sec],
  ["chain", "Ricochets", (v) => v],
  ["arc", "Chains", (v) => v],
  ["spikePierce", "Pierces", (v) => v],
  ["beams", "Beams", (v) => v],
  ["split", "Beams", (v) => v],
  ["rampMax", "Focus", (v) => `×${v}`],
  ["airMult", "Vs fliers", (v) => `×${v}`],
  ["stun", "Stun", pct],
  ["zapStun", "Shock stun", pct],
  ["cull", "Culls under", pct],
  ["execute", "Finishes under", pct],
  ["lifesteal", "Lifesteal", pct],
  ["buff", "Soldiers strike", (v) => `+${Math.round(v * 100)}%`],
  ["roll", "Drum roll", (v) => `+${Math.round(v.tempo * 100)}% for ${v.dur / 1000}s, every ${v.every / 1000}s`],
  ["horn", "War horn", (v) => `every ${v.every / 1000}s: slow ${Math.round(v.slow * 100)}%, +${Math.round(v.amp * 100)}% harm`],
];

// a stat is there when it has a value (0 and false mean the form lacks it)
const has = (v) => v != null && v !== 0 && v !== false && v !== true;
// what `count` counts, hall by hall
const COUNT_LABEL = { knight: "Knights", assassin: "Blades", riverwatch: "Skiffs", gunpowder: "Crew" };
// the Powder Works' `dmg` is the charge's own blow on its mark (its shards are their own row)
const DMG_LABEL = { gunpowder: "Charge" };
// halls whose people strike rather than shoot
const RATE_LABEL = { knight: "Attack rate", assassin: "Attack rate" };
const labelFor = (k, label, kind) => (k === "range" && kind === "band" ? "Earshot" : k === "count" ? COUNT_LABEL[kind] || label : k === "rate" ? RATE_LABEL[kind] || label : k === "dmg" ? DMG_LABEL[kind] || label : k === "shots" && kind === "falconry" ? "Dives" : label);

// Everything a form has, for the finished card: [{ label, value }] in the
// DELTAS order, then its traits as words.
export function formStats(t) {
  const st = cardStats(t);
  const rows = [];
  for (const [k, label, fmt] of DELTAS) {
    if (!has(st[k])) continue;
    rows.push({ label: labelFor(k, label, t.kind), value: String(fmt(st[k], st)) });
  }
  if (t.kind === "goldworks") rows.push({ label: "Paid so far", value: `${Math.round(t.paidTotal || 0)}g` });
  const traits = [];
  if (st.dtype === "magic" && has(st.dmg || st.dps)) traits.push("magic");
  if (st.pierce) traits.push("pierces armor");
  if (st.groundOnly) traits.push("ground only");
  if (st.airMult || st.hitsAir) traits.push("hits fliers");
  if (st.bows) traits.push("crossbows hit fliers");
  // the Powder Works: the bombs never touch a flier (the charge and every
  // shard pass under them, update.js), the musket shoots anything
  if (t.kind === "gunpowder") traits.push(st.flak ? "mortar hits fliers only" : "bombs hit the ground only", st.flak ? "musket shoots fliers first" : "musket hits fliers");
  // the Warden Mage (engine/slow.js)
  if (st.novaFreeze) traits.push(st.slow ? "fliers never freeze, only slow" : "fliers never freeze", `soldiers hit the frozen +${Math.round((ICED_BLOW - 1) * 100)}%`);
  if (st.novaR && st.novaR < st.range) traits.push(`freezes within ${Math.round(st.novaR)}`);
  if (st.shield) traits.push("wards soldiers against one blow");
  if (st.mend && t.kind === "support") traits.push("+1 castle HP a wave");
  if (st.rider) traits.push("mounted");
  if (st.spot) traits.push("musket spots for the bombs");
  return { rows, traits };
}

// What buying the next level changes: [{ label, from, to, better }].
export function levelDeltas(t) {
  return formDeltas(t, { level: t.level + 1 });
}
// What changes if tower `t` becomes `form` ({ level, branch, rank4 } — any of
// them): the stats that move, each from ▸ to, marked better or worse.
export function formDeltas(t, form) {
  const a = cardStats(t), b = cardStats({ ...t, ...form });
  const out = [];
  // a mechanic the form gains shows as "— ▸ 9/s", one it loses as "70 ▸ —"
  for (const [k, label, fmt, lower, k2] of DELTAS) {
    const av = a[k], bv = b[k];
    if ((!has(av) && !has(bv)) || (av === bv && (!k2 || a[k2] === b[k2]))) continue;
    const from = has(av) ? fmt(av, a) : "—", to = has(bv) ? fmt(bv, b) : "—";
    if (String(from) === String(to)) continue;
    const va = k2 ? av * (a[k2] || 1) : av, vb = k2 ? bv * (b[k2] || 1) : bv;
    out.push({ label: labelFor(k, label, t.kind), from, to, better: !has(av) ? true : !has(bv) ? false : lower ? vb < va : vb > va });
  }
  return out;
}
