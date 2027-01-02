// ============ YSOLDE the Stormcaller ============
// A ranged MAGIC hero: her bolts chain between foes, hurt wraiths and glance
// off shield pips (magic). Fragile; never blocks (foes that reach her stop
// and fight her, as with Wren). Engine: engine/heroes/ysolde.js (her shot is
// the `shoot` hook); look: render/heroes/ysolde.js; figure: rigs-crown.js
// "heroStorm". Numbers provisional (owner's playtest).
import { abilityLine } from "./kit.js";

export default {
  key: "ysolde",
  hero: {
    name: "Ysolde", title: "the Stormcaller", rig: "heroStorm", icon: "",
    blurb: "A storm-mage of the high passes. Her lightning leaps from foe to foe, her cold slows a crowd to a crawl and her fire burns it down — but steel shields shrug off all three.",
    // Her bolt: `dmg` magic to the mark, then `chain` leaps within
    // `chainRange`, each `chainFall` of the last (engine/heroes/ysolde.js).
    // Sims (2026-10-02, --endure, seeds 1-2, best post of 0.35/0.5/0.65):
    // level with Wren in the Greenwood, a little better in the Hollow (she
    // hits wraiths), a little worse in the Iron Marches — alone on a warded
    // column her bolts glance off (bench: ~6-14 dps to Wren's ~21-43) and
    // she lives on what the halls strip bare.
    // Half as often, two leaps more (owner, 2027-01-02: "almost looks silly how much she pops up and down"; 950 ms and one leap before);
    // a leap keeps 0.8 of the last blow (0.6 before), or the two new ones gave back almost nothing.
    base: { hp: 200, dmg: 26, rate: 1900, range: 140, unitSpeed: 110, respawnMs: 10000, ranged: true, magic: true, chain: 3, chainRange: 60, chainFall: 0.8 },
    perLevel: { hp: 24, dmg: 5 },
  },
  abilities: [
    // FROST AURA (id `storm` kept so saved talents hold; until 2027-01-02 the Freeze Blast, four seconds frozen solid.
    // Owner: "replaced by like a 10 second 50% slow aura instead"): one cold blow as it bursts out, then for `dur` ms
    // every foe within `r` of her, wherever she walks, marches `slow` slower and strikes and shoots `numb` slower: bosses, fliers, the Rime Clans and the
    // slow-proof too. A standing blue shield keeps it out. It never adds to another slow: the stronger one rules.
    { id: "storm", name: "Frost Aura", aim: "none", unlock: 1, cd: 20000, icon: "storm",
      desc: "Bitter cold bursts out round her and goes where she goes: for ten seconds every foe near her walks and strikes at half speed, bosses too. Blue shields keep it out.",
      base: { dmg: 30, r: 78, dur: 10000, slow: 0.5, numb: 0.5 }, perLevel: { dmg: 5 } },
    // SUNFALL (id `thunder` kept; owner, same day: "spirit bomb style fire attack with a charge up then looses where
    // the player points ... leaves a pool of lava ... Big fiyah damage"): `delay` ms of growing a fireball over her
    // raised staff, then it flies to the spot at `speed`; its blast strikes everything within `r` as the wave reaches
    // it, fliers too, then lava lies there `poolDur` ms at `poolDps` a second. Fire: fireBane, and the rain douses the lava.
    { id: "thunder", name: "Sunfall", aim: "ground", unlock: 5, cd: 40000, icon: "thunder",
      desc: "She raises her staff and grows a great ball of fire over it, then hurls it where you tapped: huge fire damage, and a pool of lava left burning.",
      base: { dmg: 170, r: 62, delay: 1500, speed: 380, poolR: 46, poolDps: 36, poolDur: 5000 }, perLevel: { dmg: 20, poolDps: 2.5 } },
  ],
  talents: [
    { id: "ward", name: "Storm Ward", desc: "+10% health a rank.", apply: (st, r) => { st.hp = Math.round(st.hp * (1 + 0.1 * r)); } },
    { id: "charge", name: "Static", desc: "+8% damage a rank.", apply: (st, r) => { st.dmg = st.dmg * (1 + 0.08 * r); } },
    { id: "quick", name: "Quickening", desc: "Casts 5% faster a rank.", apply: (st, r) => { st.rate = Math.round(st.rate * (1 - 0.05 * r)); } },
    { id: "arc", name: "Forked Bolt", desc: "Her bolt leaps to one more foe at ranks 2 and 4.", apply: (st, r) => { st.chain += (r >= 2 ? 1 : 0) + (r >= 4 ? 1 : 0); } },
    { id: "far", name: "Far Sight", desc: "+7% range a rank.", apply: (st, r) => { st.range = Math.round(st.range * (1 + 0.07 * r)); } },
    abilityLine("storm", "Frost Aura", "the cold lasts 0.5s longer", (a, r) => { a.dur += 500 * r; }),
    abilityLine("thunder", "Sunfall", "a wider blast and hotter lava", (a, r) => { a.r += 4 * r; a.poolR += 3 * r; a.poolDps *= 1 + 0.12 * r; }),
  ],
  // her retinue (owner, 2026-12-12): two apprentices of the Wizard Spire (its level-1 mage, the orb over
  // his open palm) join at levels 10 and 15 and cast the Spire's plain purple orb (magic: it glances off
  // shield pips as hers does). About Wren's archers' damage a second, a little shorter reach, frailer.
  retinue: { name: "Apprentice", rig: "apprentice", at: [10, 15], joins: "an apprentice of the Spire takes his place beside her!",
    st: { hp: 150, dmg: 34, rate: 1100, range: 140, unitSpeed: 110, respawnMs: 9000, ranged: true, magic: true } },
};
