// ============ TOWERS ============
// Every tower's cost, per-level stats, and its permanent evolution branches.
// Prices (owner, 2026-12-22: "some upgrades are cheaper than the base tower, and that feels wrong"): level 2 costs
// 1.2 x the hall, level 3 1.8 x, rounded to 5 (they were 0.6-1.1 x and 1.2-1.9 x). Judge a change with scripts/player.
// Path and final-form desc: 100 characters at most — the upgrade card shows it whole.

export const TOWERS = {
  archer: {
    name: "Archer Tower", cost: 100, dtype: "phys", proj: "arrow",
    blurb: "Quick arrows. Each recruit on the platform looses their own shaft.",
    levels: [
      { dmg: 17, rate: 750, range: 98 },
      { dmg: 30, rate: 700, range: 105, cost: 120, label: "Twin Archers" },
      { dmg: 45, rate: 650, range: 112, cost: 180, label: "Archer Trio" },   // (three arrows of 15: the engine no longer rounds 46 down to it)
    ],
    branches: {
      a: {
        name: "Ranger Company", cost: 375, stats: { dmg: 15, rate: 155, range: 90 }, desc: "Rangers loose a blinding storm of arrows in relay. Melts swarms; struggles vs. heavy armor.",
        rank4: {
          a: { name: "Briar Rangers", cost: 870, stats: { dmg: 15, rate: 150, range: 98, poison: 9, poisonDur: 2600, poisonCap: 36 }, desc: "Venom-dipped arrows: every hit stacks a poison that gnaws through armor and regeneration alike." },
          b: { name: "Hawkeye Conclave", cost: 870, stats: { dmg: 17, rate: 160, range: 109, chain: 1, chainRange: 95 }, desc: "Impossible shots — every arrow ricochets off its mark into a second foe nearby." },
        },
      },
      b: {
        name: "Master Longbowman", cost: 375, stats: { dmg: 240, rate: 2100, range: 180, pierce: true }, desc: "One legendary archer. Slow, colossal shots that pierce any armor, from across the map.",
        rank4: {
          a: { name: "Ballista", cost: 915, stats: { dmg: 620, rate: 3600, range: 900, pierce: true, bolt: true, targeting: "strongest" }, desc: "A colossal siege bow. Slow, screaming bolts that hunt the MIGHTIEST enemy — anywhere on the field." },
          b: { name: "Dragonslayer", cost: 915, stats: { dmg: 265, rate: 2000, range: 195, pierce: true, crit: 3, critMult: 3 }, desc: "Forged to fell wyrms: every THIRD shot is a devastating triple-damage heartseeker." },
        },
      },
    },
  },
  knight: {
    name: "Knight Garrison", cost: 80, dtype: "phys", proj: "units",
    blurb: "A knight marches out to hold an enemy in melee. Upgrades add more swords.",
    levels: [
      { dmg: 16, rate: 800, range: 52, hp: 110, count: 1 },
      { dmg: 21, rate: 760, range: 56, hp: 150, count: 2, cost: 95, label: "Second Sword" },
      { dmg: 28, rate: 720, range: 60, hp: 200, count: 3, cost: 150, label: "Shield Brothers" },
    ],
    branches: {
      a: {
        name: "Paladin Order", cost: 415, stats: { dmg: 36, rate: 800, range: 60, hp: 280, count: 3, magic: true, stun: 0.25, stunDur: 900, heal: 7 }, desc: "Three radiant paladins: MAGIC blows that ignore armor, a chance to stun, and wounds that mend.",
        rank4: {
          a: { name: "Grand Champion", cost: 1020, stats: { dmg: 110, rate: 900, range: 64, hp: 950, count: 1, magic: true, stun: 0.35, stunDur: 1100, heal: 18, giant: true }, desc: "The three paladins kneel and ONE colossal champion rises: a living fortress, a hammer like a star." },
          b: { name: "Radiant Basilica", cost: 1020, stats: { dmg: 44, rate: 780, range: 64, hp: 340, count: 3, magic: true, stun: 0.25, stunDur: 900, heal: 10, sear: 14 }, desc: "Holy ground follows the paladins' boots — enemies near them smolder in sacred light." },
        },
      },
      b: {
        name: "Knights Errant", cost: 415, stats: { dmg: 38, rate: 640, range: 60, hp: 180, count: 4 }, desc: "FOUR plate knights in green and iron. Lighter than paladins, but they swing fast and in number.",
        rank4: {
          a: { name: "Lancer Order", cost: 1020, stats: { dmg: 46, rate: 600, range: 98, hp: 210, count: 4, unitSpeed: 150, respawnMs: 4000, rider: true }, desc: "Knights on armoured destriers: faster than anything on the road, and quick back in the saddle." },
          // two knights hold the line, two crossbowmen loose from behind them
          // at ANYTHING in reach, fliers included (engine: bows / bow* stats)
          b: { name: "Crossbow Company", cost: 1020, stats: { dmg: 48, rate: 640, range: 60, hp: 230, count: 4, bows: 2, bowHp: 120, bowDmg: 38, bowRate: 800, bowRange: 125 }, desc: "Two knights hold the road; two crossbowmen shoot over their shoulders, fliers included." },
        },
      },
    },
  },
  wizard: {
    name: "Wizard Spire", cost: 140, dtype: "magic", proj: "orb",
    blurb: "Arcane blasts splash in an area — strongest at the blast's heart — and ignore armor.",
    levels: [
      { dmg: 20, rate: 1300, range: 90, splash: 28 },
      { dmg: 34, rate: 1250, range: 96, splash: 30, cost: 170, label: "Adept Circle" },
      { dmg: 52, rate: 1200, range: 102, splash: 33, cost: 250, label: "High Sorcery" },
    ],
    branches: {
      a: {
        name: "Pyromancer", cost: 455, stats: { dmg: 46, rate: 1200, range: 105, splash: 31, burn: 8, burnDur: 2600 }, desc: "Fireballs that set everything in the blast ablaze — burning damage over time.",
        rank4: {
          // every 5th fireball (poolEvery) leaves the road burning behind it
          a: { name: "Inferno Throne", cost: 975, stats: { dmg: 80, rate: 1250, range: 109, splash: 32, burn: 9, burnDur: 2600, poolEvery: 5, poolKind: "fire", poolDps: 24, poolDur: 3500, poolR: 36 }, desc: "Fireballs from a throne of flame — every FIFTH is a firestorm that leaves the road burning." },
          // a held gout of flame, not shots: dmg is per SECOND to everything
          // inside the cone (update.js breathe); fire it close to the road
          b: { name: "Dragonbreath", cost: 975, stats: { dmg: 60, range: 69, breath: true, cone: 0.42, burn: 13, burnDur: 1500 }, desc: "A flamethrower: a cone of dragonfire scorching EVERYTHING in it. Short reach — build it by the road." },
        },
      },
      b: {
        name: "Stormcaller", cost: 455, stats: { dmg: 58, rate: 1300, range: 112, arc: 4, arcRange: 95, arcFall: 0.75 }, desc: "Lightning lashes the frontrunner and arcs down the line — no armor, no escape.",
        rank4: {
          a: { name: "Tempest Court", cost: 975, stats: { dmg: 64, rate: 1200, range: 120, arc: 6, arcRange: 110, arcFall: 0.85 }, desc: "The storm dances: each bolt strikes SIX foes in turn, scouring entire columns of the horde." },
          b: { name: "Thunder Sovereign", cost: 975, stats: { dmg: 145, rate: 1400, range: 124, arc: 3, arcRange: 95, arcFall: 0.75, zapStun: 0.3, zapStunDur: 700 }, desc: "Heaven's own hammer: fewer, crueler bolts that can lock victims rigid with shock." },
        },
      },
    },
  },
  catapult: {
    name: "Catapult", cost: 120, dtype: "phys", proj: "rock",
    // stones and logs never touch a flier — save the Comet Sling (hitsAir)
    groundOnly: true,
    blurb: "Lobs boulders in a high arc — heavy splash at long range, but blind up close and to anything that flies. At level three it chooses: keep throwing things UP, or start rolling them ALONG.",
    levels: [
      { dmg: 36, rate: 3250, range: 142, minRange: 52, splash: 44 },
      { dmg: 58, rate: 3125, range: 154, minRange: 52, splash: 48, cost: 145, label: "Reinforced Arm" },
      { dmg: 84, rate: 3000, range: 165, minRange: 52, splash: 53, cost: 215, label: "Master Engineers" },
    ],
    // TREBUCHET LINE 2026-11-30 (owner: "much longer reload, like half. Theres like no tradeoff for his
    // huge range. lets widen his dead zone too"): every reload x2 (4200/4400/4200 -> 8400/8800/8400 ms)
    // and the blind circle 75 -> 110 on the Trebuchet, Earthshaker and Comet Sling.
    // Then the Trebuchet's own stone 200 -> 260 and its blast 66 -> 73 (owner: "bring it up to 90, but ... a
    // bit weaker" than level 3): bench x3 crowd 68 -> 93 (level 3: 101).
    branches: {
      a: {
        name: "Trebuchet", cost: 440, stats: { dmg: 260, rate: 8400, range: 255, minRange: 110, splash: 73 }, desc: "One colossal counterweighted arm: boulders across half the field — but its blind circle grows.",
        rank4: {
          a: { name: "Earthshaker", cost: 1020, stats: { dmg: 260, rate: 8800, range: 262, minRange: 110, splash: 79, slow: 0.3, slowDur: 1600 }, desc: "Boulders that crack the very road — survivors stagger through the rubble, slowed." },
          b: { name: "Comet Sling", cost: 1020, stats: { dmg: 230, rate: 8400, range: 315, minRange: 110, splash: 60, burn: 9, burnDur: 2400, targeting: "strongest", hitsAir: true }, desc: "Burning stones flung at the MIGHTIEST foe in its vast reach — even fliers, as no other catapult can." },
        },
      },
      b: {
        name: "The Log Roller", cost: 440, stats: { logDmg: 110, rate: 5200, range: 999, minRange: 0, logSpeed: 118, logWidth: 22, logDrag: 0.03, splash: 0, roller: true }, desc: "Stops throwing, starts ROLLING: a log down a bearing YOU choose, slowing per foe until it stops.",
        rank4: {
          a: { name: "The Iron Drum", cost: 1020, stats: { logDmg: 190, rate: 5000, range: 999, minRange: 0, logSpeed: 126, logWidth: 28, logDrag: 0.015, splash: 0, roller: true, logStun: 900, logSlow: 0.4, logSlowDur: 2000 }, desc: "An iron-banded drum: heavier, wider, and what survives it is left stunned and staggering." },
          b: { name: "The Powder Keg Run", cost: 1020, stats: { logDmg: 135, rate: 4800, range: 999, minRange: 0, logSpeed: 132, logWidth: 24, logDrag: 0.05, splash: 0, roller: true, logBurn: 10, logBurnDur: 3000, logBlast: 48, logBlastDmg: 220 }, desc: "A powder-packed log: it burns all it grinds past, and goes up where it stops or leaves the road." },
        },
      },
    },
  },
  spiker: {
    name: "Bladewheel", cost: 110, dtype: "phys", proj: "spike",
    // a narrow hall on a post (its ground art keeps inside kitB FOOT_NARROW);
    // where it may stand follows its footing (engine/footing.js), so it fits
    // the tight inside of a bend
    roadClear: 42,
    // spikes and flame rings skim the road: nothing that flies is touched
    groundOnly: true,
    blurb: "A spinning wheel that flings spikes in EVERY direction. Blind beyond arm's reach, and to anything that flies — deadly on corners and doubled-back road.",
    levels: [
      { dmg: 10, rate: 900, range: 53, spikes: 6 },
      { dmg: 14, rate: 820, range: 57, spikes: 8, cost: 130, label: "Whetted Steel" },
      { dmg: 21, rate: 740, range: 61, spikes: 10, spikePierce: 2, cost: 200, label: "Twin Rims" },
    ],
    branches: {
      a: {
        name: "Razor Gale", cost: 415, stats: { dmg: 12, rate: 300, range: 65, spikes: 10, spikePierce: 2 }, desc: "The wheel screams — a near-constant storm of steel shreds everything that hugs it.",
        rank4: {
          a: { name: "Steel Tempest", cost: 975, stats: { dmg: 14, rate: 240, range: 70, spikes: 12, spikePierce: 2 }, desc: "Spikes forged to skewer: twelve to a volley, each running through its first foe into a second." },
          b: { name: "Hamstringer", cost: 975, stats: { dmg: 13, rate: 260, range: 69, spikes: 10, spikePierce: 3, slow: 0.35, slowDur: 1500 }, desc: "Barbed spikes lodge in legs and paws — everything struck hobbles away slowed." },
        },
      },
      b: {
        name: "Brazier Wheel", cost: 415, stats: { dmg: 34, rate: 1300, range: 65, nova: true, magic: true, scorchHaunts: true, burn: 7, burnDur: 2400 }, desc: "The rim is set alight: rings of flame, not spikes, scorch all in reach. MAGIC — ignores armor.",
        rank4: {
          a: { name: "Solar Crown", cost: 975, stats: { dmg: 61, rate: 1250, range: 74, nova: true, magic: true, scorchHaunts: true, burn: 11, burnDur: 2800 }, desc: "A captive shard of the sun. Wider, hotter rings that leave deep burns." },
          b: { name: "Wildheart Pyre", cost: 975, stats: { dmg: 42, rate: 1250, range: 69, nova: true, magic: true, scorchHaunts: true, burn: 10, burnDur: 2800, burnSpread: true }, desc: "Its fire is ALIVE: flames set by the rings leap hungrily from foe to foe." },
        },
      },
    },
  },
  goldworks: {
    name: "Gold Works", cost: 120, dtype: "magic", proj: "none",
    blurb: "Mints gold instead of arrows: a payout every wave it stands. Greed early, or guns early — you can't have both.",
    levels: [
      { income: 10, range: 0, rate: 0 },
      { income: 25, range: 0, rate: 0, cost: 145, label: "Second Furnace" },
      { income: 50, range: 0, rate: 0, cost: 215, label: "Master Minters" },
    ],
    branches: {
      a: {
        name: "Royal Mint", cost: 415, stats: { income: 62, compound: 2, range: 0, rate: 0 }, desc: "Compounding wealth: its payout grows every wave it survives. Plant it early; let time do the sums.",
        rank4: {
          a: { name: "Dragon's Hoard", cost: 975, stats: { income: 82, compound: 3, hoard: true, range: 0, rate: 0 }, desc: "Doubled payouts — but a wave where the castle bleeds pays NOTHING. Greed with a heartbeat." },
          b: { name: "Philosopher's Stone", cost: 975, stats: { income: 77, compound: 3, range: 0, rate: 0 }, desc: "Lead into gold into more gold: the richest SURE wage on the board, compounding every wave." },
        },
      },
      b: {
        name: "Transmuter", cost: 415, stats: { dmg: 34, rate: 1300, range: 98, magic: true, bountyAura: 0.25, auraRange: 90 }, desc: "The alchemist takes the field: MAGIC acid vials, and an aura where every kill pays a quarter more.",
        rank4: {
          a: { name: "Midas Cannon", cost: 1020, stats: { dmg: 40, rate: 1250, range: 101, magic: true, midas: 12, bountyAura: 0.25, auraRange: 90 }, desc: "Every 12th shot turns a lesser foe to solid gold — killed outright, and worth triple." },
          b: { name: "Lead to Gold", cost: 1020, stats: { dmg: 36, rate: 1300, range: 98, magic: true, bountyAura: 0.3, auraRange: 98, shredAura: 0.25 }, desc: "The aura transmutes armor itself: everything inside it wears a quarter less plate." },
        },
      },
    },
  },
  trapsmith: {
    // 2026-11-08 (owner): the levels and the Caltrop Field lay SPIKE STRIPS
    // that stay down and strike each foe that walks over them once, until
    // `trapHits` foes have been struck; the jaws, the Guillotine and the bombs
    // stay one-shot blasts. `maxCharges` is both his stock and the most of his
    // traps that may lie on the road at once; `layCount` traps go down a throw.
    // Jaws (`trapCatches`: Springworks, Guillotine Gate) bite and hold one foe
    // at a time for `root` ms, then re-set, until they have made that many catches.
    name: "Trapsmith", cost: 110, dtype: "phys", proj: "trap",
    blurb: "Arms the ROAD itself. Spike strips that stay down and stab every foe who walks over them, until worn out.",
    levels: [
      { trapDmg: 14, trapHits: 5, maxCharges: 10, chargeEvery: 2600, range: 112, slow: 0.3, slowDur: 1400, rate: 0, trapKind: "spike" },
      { trapDmg: 18, trapHits: 10, maxCharges: 10, chargeEvery: 2200, range: 124, slow: 0.32, slowDur: 1500, rate: 0, cost: 130, label: "Sharper Springs", trapKind: "spike" },
      { trapDmg: 24, trapHits: 10, maxCharges: 15, chargeEvery: 1900, range: 135, slow: 0.35, slowDur: 1600, rate: 0, cost: 200, label: "Double Stockpile", trapKind: "spike" },
    ],
    branches: {
      a: {
        name: "Springworks", cost: 415, stats: { trapDmg: 110, trapCatches: 3, root: 2000, maxCharges: 10, chargeEvery: 1900, range: 146, rate: 0, trapKind: "jaws" }, desc: "Bear-iron jaws that bite and HOLD a foe 2 s, then spring open and re-set: three catches each.",
        rank4: {
          a: { name: "Guillotine Gate", cost: 975, stats: { trapDmg: 130, trapCatches: 3, root: 3000, execute: 0.2, maxCharges: 10, chargeEvery: 1700, range: 150, rate: 0, trapKind: "jaws" }, desc: "Jaws hold 3 s, three catches each; a catch left under a fifth of its health spends the jaw to die." },
          b: { name: "Caltrop Field", cost: 975, stats: { trapDmg: 12, trapHits: 12, layCount: 3, maxCharges: 30, chargeEvery: 1500, range: 150, slow: 0.55, slowDur: 2200, rate: 0, trapKind: "caltrop" }, desc: "Caltrops thrown three at a time: each prick is light, but it drags the column to a crawl." },
        },
      },
      b: {
        name: "Blastworks", cost: 415, stats: { trapDmg: 190, splash: 58, maxCharges: 6, chargeEvery: 2400, range: 146, rate: 0, trapKind: "mine" }, desc: "Pressure mines: one big blast each, tearing through everything packed round the foe who steps on it.",
        rank4: {
          a: { name: "Minefield Doctrine", cost: 975, stats: { trapDmg: 240, splash: 64, maxCharges: 7, chargeEvery: 2300, autoSeed: 3, range: 154, rate: 0, trapKind: "mine" }, desc: "Through the horn: mines seed THEMSELVES onto the road as each wave begins, on top of those laid." },
          b: { name: "The Aerostat Yard", cost: 975, stats: { trapDmg: 270, splash: 72, maxCharges: 7, chargeEvery: 2200, range: 154, stunAll: 700, rate: 0, trapKind: "mine", balloon: 2 }, desc: "Every SECOND charge rises: a balloon bomb that answers only to FLIERS. Its blasts stun survivors." },
        },
      },
    },
  },
  falconry: {
    name: "Falconry", cost: 130, dtype: "phys", proj: "talon",
    blurb: "A falcon a level, each on its own orders: double talons against fliers, and every strike MARKS its prey to take more from all your towers. A bird hunts the foe it marked anywhere on the field until it falls.",
    levels: [
      { dmg: 26, rate: 1400, range: 112, airMult: 2, mark: 0.2, markDur: 2500 },
      { dmg: 42, rate: 1350, range: 120, airMult: 2, mark: 0.2, markDur: 2500, cost: 155, label: "Second Falcon" },
      { dmg: 62, rate: 1300, range: 128, airMult: 2, mark: 0.25, markDur: 3000, cost: 235, label: "Third Falcon" },
    ],
    branches: {
      a: {
        name: "Royal Aviary", cost: 440, stats: { dmg: 66, rate: 750, range: 131, airMult: 2.2, mark: 0.25, markDur: 3000, diveStun: 0.18, diveStunDur: 500 }, desc: "A whole mews of hunting birds: near-constant dives that can knock foes senseless.",
        rank4: {
          a: { name: "Skyknight", cost: 1005, stats: { range: 154, rate: 0, skyknight: true, eagleHp: 1500, eagleDmg: 96, eagleRate: 620, eagleRespawn: 11000, groundDmg: 80, groundRate: 950 }, desc: "A war-eagle that duels and HOLDS the worst flier; with the sky clear, it swoops on troops below." },
          b: { name: "Storm Falcons", cost: 1005, stats: { dmg: 76, rate: 700, range: 135, airMult: 2.4, mark: 0.25, markDur: 3000, diveStun: 0.25, diveStunDur: 600, chain: 1, chainRange: 90 }, desc: "Dives that crack like weather — each strike ricochets to a second victim." },
        },
      },
      b: {
        name: "Warhawk Court", cost: 440, stats: { dmg: 55, rate: 1250, range: 135, airMult: 2, mark: 0.3, markDur: 3200, markShred: 0.3 }, desc: "The marks turn surgical: marked foes also shed a third of their armor — your arrows bite again.",
        rank4: {
          a: { name: "Kingsight", cost: 1005, stats: { dmg: 87, rate: 1000, range: 150, airMult: 2, mark: 0.3, markDur: 3200, markShred: 0.3, kingsight: true }, desc: "The court's eye never closes: the mightiest foe on the field is ALWAYS marked, everywhere, forever." },
          b: { name: "Talon Rain", cost: 1005, stats: { dmg: 55, rate: 1250, range: 142, airMult: 2.2, mark: 0.3, markDur: 3200, markShred: 0.3, shots: 3 }, desc: "The mews dives three times as often, and every bird hunts and marks a victim of its own." },
        },
      },
    },
  },
  gunpowder: {
    name: "Powder Works", cost: 145, dtype: "phys", proj: "shell",
    blurb: "TWO MEN, TWO WEAPONS, ALWAYS. A bombardier lobs powder charges that burst into flying iron, while beside him a musketeer takes one slow, heavy shot at something further out. Every path makes them a better pair.",
    // The bombardier's charge lands ON its mark — a tight blast (dmg) that
    // hurts that foe alone — and bursts into `frags` shards of `fragDmg`
    // each, flying `fragReach` round it and striking the first foe in their
    // path (owner, 2026-09-29: "shrapnel radiates out ... upgrades bring
    // more shrapnel"). All of it physical: a shield pip swallows a shard.
    levels: [
      { dmg: 44, rate: 2400, range: 69, frags: 4, fragDmg: 26, fragReach: 40, mDmg: 58, mRate: 2900, mRange: 126, count: 2 },
      { dmg: 70, rate: 2300, range: 75, frags: 5, fragDmg: 38, fragReach: 42, mDmg: 92, mRate: 2800, mRange: 135, count: 2, cost: 175, label: "Better Powder" },
      { dmg: 100, rate: 2200, range: 81, frags: 7, fragDmg: 50, fragReach: 44, mDmg: 138, mRate: 2700, mRange: 144, count: 2, cost: 260, label: "The Powder Works" },
    ],
    // Neither path picks one man over the other: both weapons grow on both,
    // and each path is a way of working together. The Bombard Yard's charges
    // and every shard they throw CRACK armor (brittle: +crack physical damage
    // taken for crackDur) and the musketeer shoots the cracked first; the
    // Long Muskets' musketeer SPOTS for the bombardier, whose charges follow
    // his mark out to the musket's reach (engine/update.js, "the Powder Works").
    // BALANCE 2026-11-30 (owner: "too strong", took the lead's cut): on every path and final the
    // shards x0.6 and the musket x0.7 (levels 1-3 untouched). Bench (x3 hp) finals crowd / armor were
    // 364-483 / 257-420 against other halls' finals ~150-270 / 65-230.
    // Then the finals trimmed to the top of the others (owner: "Trim Powder first"): Grand Battery charge
    // 130 -> 100, 32 -> 18 shards of 24, burn 12 -> 6; Dragon's Breath 14 -> 11 shards of 26, burns 12 -> 5 / 6;
    // Sharpshooters charge 180 -> 130, 10 -> 8 shards, musket 180; Grapeshot 12 -> 10 shards, balls 105.
    // THE FLAK CREW replaced Dragon's Breath (owner, 2026-11-30: "something different than dragons breath";
    // the Wizard Spire has a "Dragonbreath" too). `flak`: the bombardier throws at a flier in reach first, his
    // charge bursts in the air and its shards strike ONLY fliers (engine/update.js burstCharge / fragVictim);
    // with none flying he waits (since 2026-12-03, owner: no ground throws; he mans a mortar on the ground); an air burst hits `flakMult` x4 harder (charge and
    // shards). The musketeer shoots fliers first. No fire. Bench (x3 hp, seeds 2) crowd / armor / iron / air:
    // 234 / 152 / 23 / 185 (Grand Battery 277 / 199 / 31 / 42; Storm Falcons air 209, Tempest Court 195).
    branches: {
      a: {
        name: "The Bombard Yard", cost: 455, stats: { dmg: 130, rate: 2100, range: 90, frags: 12, fragDmg: 34, fragReach: 50, burn: 9, burnDur: 2400, crack: 0.25, crackDur: 2600, mDmg: 158, mRate: 2600, mRange: 153, count: 2 }, desc: "Charges and every shard they throw crack armor open, and the musketeer shoots into the cracks.",
        rank4: {
          a: { name: "The Grand Battery", cost: 1020, stats: { dmg: 100, rate: 2000, range: 98, frags: 18, fragDmg: 24, fragReach: 56, burn: 6, burnDur: 2800, crack: 0.3, crackDur: 3000, mDmg: 203, mRate: 2500, mRange: 158, count: 2 }, desc: "One great charge a throw and a storm of iron out of it, cracking all it strikes for the musket." },
          b: { name: "The Flak Crew", cost: 1020, stats: { dmg: 85, rate: 2000, range: 120, frags: 14, fragDmg: 23, fragReach: 60, flak: true, flakMult: 4, crack: 0.25, crackDur: 2600, mDmg: 183, mRate: 2500, mRange: 165, count: 2 }, desc: "A sky mortar bursts shells among FLIERS only; the musket shoots fliers first." },
        },
      },
      b: {
        name: "The Long Muskets", cost: 455, stats: { dmg: 150, rate: 2150, range: 84, frags: 9, fragDmg: 34, fragReach: 48, mDmg: 178, mRate: 2600, mRange: 188, mPierce: true, spot: true, count: 2 }, desc: "The musketeer spots for the bombardier: every charge follows the musket's mark, out to its reach.",
        rank4: {
          a: { name: "The Sharpshooters", cost: 1020, stats: { dmg: 130, rate: 2100, range: 87, frags: 8, fragDmg: 36, fragReach: 50, mDmg: 180, mRate: 2500, mRange: 218, mPierce: true, mCrit: 3, spot: true, count: 2 }, desc: "One held breath: every THIRD musket shot lands triple, and the bombardier's charge follows it in." },
          b: { name: "The Grapeshot Crew", cost: 1020, stats: { dmg: 150, rate: 2100, range: 87, frags: 10, fragDmg: 32, fragReach: 50, mDmg: 105, mRate: 2400, mRange: 180, mPierce: true, mShots: 4, mSpread: 0.26, spot: true, count: 2 }, desc: "FOUR heavy balls to a shot, in a spreading fan, and the bombardier's charges follow the fan in." },
        },
      },
    },
  },
  riverwatch: {
    name: "River Watch", cost: 130, dtype: "phys", proj: "harpoon", water: true,
    blurb: "A DOCK — the only hall that stands on the water, and only at its edge: moor it on the bank of a river, pond or mere. Its skiffs row a third of the board's width of water, carrying muskets to stretches of bank no tower can reach, and at fliers overhead.",
    levels: [
      { dmg: 30, rate: 950, range: 103, hitsAir: true, hp: 130, count: 1, rowSpeed: 74 },
      { dmg: 40, rate: 900, range: 111, hitsAir: true, hp: 165, count: 2, rowSpeed: 78, cost: 155, label: "Second Skiff" },
      { dmg: 56, rate: 860, range: 120, hitsAir: true, hp: 210, count: 2, rowSpeed: 82, cost: 235, label: "The River Watch" },
    ],
    branches: {
      a: {
        name: "Harbour Patrol", cost: 455, stats: { dmg: 64, rate: 620, range: 128, hitsAir: true, hp: 250, count: 3, rowSpeed: 96 }, desc: "THREE swift skiffs that row faster and fire far faster than any watchman's boat.",
        rank4: {
          a: { name: "The Crown Navy", cost: 1005, stats: { dmg: 70, rate: 600, range: 136, hitsAir: true, hp: 290, count: 4, rowSpeed: 104 }, desc: "FOUR skiffs under an admiral's pennant — the river belongs to the crown, and its banks know it." },
          b: { name: "Harpooners", cost: 1005, stats: { dmg: 96, rate: 700, range: 141, hitsAir: true, hp: 270, count: 3, rowSpeed: 96, pierce: true, slow: 0.35, slowDur: 1600 }, desc: "Harpoon guns: barbed iron on a line punches through any armor and drags what it hits to a crawl." },
        },
      },
      b: {
        name: "Fireship Wharf", cost: 455, stats: { dmg: 52, rate: 1250, range: 123, hitsAir: true, hp: 230, count: 2, rowSpeed: 76, splash: 54, burn: 8, burnDur: 2400 }, desc: "Hot shot packed in pitch: slower shots, but each one bursts in flame across the bank.",
        rank4: {
          a: { name: "The Hellburner", cost: 1005, stats: { dmg: 64, rate: 1350, range: 132, hitsAir: true, hp: 260, count: 2, rowSpeed: 76, splash: 64, burn: 10, burnDur: 2600, poolDps: 11, poolDur: 2200, poolR: 26 }, desc: "A hull packed with powder and pitch: every pot leaves the shore burning behind it." },
          b: { name: "The Chain Boom", cost: 1005, stats: { dmg: 54, rate: 1250, range: 136, hitsAir: true, hp: 300, count: 3, rowSpeed: 80, splash: 52, burn: 7, burnDur: 2000, stun: 0.2, stunDur: 800 }, desc: "A chain slung between the skiffs and a shot that rings it — what the boom catches stands stunned." },
        },
      },
    },
  },
  assassin: {
    name: "Assassin's Covert", cost: 140, dtype: "phys", proj: "shadow",
    maxOnField: 2,   // (owner, 2026-12-17: "Limited number of assassins coverts on the field. Maybe just 2"; buildableAt reads it)
    blurb: "Sends BLADES out from the tent, as far as its reach. They hold no ground — the column walks right past them — their knives slip under shields, and they kill by standing order: healers, bell-ringers, banner-lords, whoever you name.",
    levels: [
      { dmg: 53, rate: 1391, range: 90, hp: 70, count: 1, unitSpeed: 118, preyMult: 1.5 },
      { dmg: 60, rate: 1357, range: 98, hp: 90, count: 2, unitSpeed: 122, preyMult: 1.5, cost: 170, label: "Second Blade" },
      { dmg: 87, rate: 1322, range: 105, hp: 115, count: 2, unitSpeed: 126, preyMult: 1.75, cost: 250, label: "Master of the Order" },
    ],
    branches: {
      a: {
        name: "The Silent Court", cost: 470, stats: { dmg: 138, rate: 1287, range: 110, hp: 150, count: 2, unitSpeed: 128, preyMult: 2, pierce: true, cull: 0.18 }, desc: "Two blades afield: they pierce armor, strike support foes TWICE as hard, and finish the nearly-dead.",
        rank4: {
          a: { name: "Kingslayer", cost: 1050, stats: { dmg: 172, rate: 1287, range: 115, hp: 175, count: 2, unitSpeed: 132, preyMult: 2.2, pierce: true, cull: 0.22, preyAnywhere: true }, desc: "No healer, herald or bell-ringer is safe ANYWHERE — the Court's knives cross the map for them." },
          b: { name: "The Open Contract", cost: 1050, stats: { dmg: 120, rate: 1217, range: 115, hp: 175, count: 3, unitSpeed: 132, preyMult: 1.4, pierce: true, cull: 0.2, silence: 3000, openContract: true }, desc: "Three blades for ANY name: first, last, strongest, weakest. They block nothing; the cut silences." },
        },
      },
      b: {
        name: "Nightshade Guild", cost: 470, stats: { dmg: 71, rate: 1217, range: 109, hp: 130, count: 3, unitSpeed: 130, preyMult: 1.75, venom: 26, venomDur: 3200 }, desc: "THREE envenomed guildsmen in the grass. The wound is only the start — the poison does the rest.",
        rank4: {
          a: { name: "Widow's Kiss", cost: 1050, stats: { dmg: 106, rate: 1043, range: 118, hp: 170, count: 3, unitSpeed: 134, preyMult: 2, venom: 58, venomDur: 3600, venomNoHeal: true }, desc: "A venom no chant can outsing: while it burns, the victim CANNOT BE HEALED by anything that prays." },
          b: { name: "Plague Bearer", cost: 1050, stats: { dmg: 97, rate: 1043, range: 118, hp: 170, count: 3, unitSpeed: 134, preyMult: 2, venom: 40, venomDur: 3200, spores: 36, sporeR: 50, sporeDur: 2600 }, desc: "Whoever dies with the venom in them BURSTS into a spore-cloud that sickens the column behind." },
        },
      },
    },
  },
  sunforge: {
    name: "Sunforge", cost: 150, dtype: "magic", proj: "beam",
    blurb: "A captive shard of sun that holds ONE foe in its beam — and the longer it holds, the hotter it burns. Melts champions; ignores crowds.",
    levels: [
      { dps: 26, range: 75, rampMax: 3, rampTime: 3500, rate: 0 },
      { dps: 42, range: 81, rampMax: 3, rampTime: 3200, rate: 0, cost: 180, label: "Focused Array" },
      { dps: 62, range: 87, rampMax: 3.5, rampTime: 3000, rate: 0, cost: 270, label: "Perfect Facets" },
    ],
    branches: {
      a: {
        name: "Solar Lance", cost: 455, stats: { dps: 85, range: 93, rampMax: 4, rampTime: 2800, igniteBurn: 14, igniteDur: 2000, rate: 0 }, desc: "Hotter, faster, crueler — and at full focus the beam sets its victim alight.",
        rank4: {
          a: { name: "Noon Eternal", cost: 1020, stats: { dps: 40, range: 99, rampMax: 4, rampTime: 2600, igniteBurn: 15, igniteDur: 2200, split: 4, rate: 0 }, desc: "Four beams, each holding a foe of its own and building its own focus; each ignites at full focus." },
          b: { name: "Sun Spear", cost: 1020, stats: { dps: 85, range: 98, rampMax: 6, rampTime: 3000, igniteBurn: 15, igniteDur: 2200, rate: 0 }, desc: "No ceiling worth the name: the ramp climbs to SIX times, if you have the patience to hold it." },
        },
      },
      b: {
        name: "Moon Prism", cost: 455, stats: { dps: 70, range: 93, rampMax: 3.5, rampTime: 2800, beamSlow: 0.3, rate: 0 }, desc: "Cold light: the held foe wades against it, slowed the whole while.",
        rank4: {
          a: { name: "Gravity Well", cost: 1020, stats: { dps: 74, range: 99, rampMax: 3.5, rampTime: 2600, beamSlow: 0.35, wellRoot: true, rate: 0 }, desc: "At full focus the beam becomes a fist: the victim STOPS, pinned in the light. Yes — even him." },
          b: { name: "Eclipse", cost: 1020, stats: { dps: 66, range: 98, rampMax: 3.5, rampTime: 2800, beamSlow: 0.3, beams: 2, rate: 0 }, desc: "Two beams, sun and shadow — a second foe held at half focus." },
        },
      },
    },
  },
  support: {
    name: "Warden Mage", cost: 110, dtype: "magic", proj: "aura",
    roadClear: 42,   // a narrow hall, as the Bladewheel (owner, 2026-11-07): its ground art
    // Reworked 2026-12-30 (owner: "the main function should be the freeze, and the slow can be added up one of the trees"):
    // a ring of frost every `novaEvery` ms stops every foe in it for `novaFreeze`; soldiers' blows land half again as hard on a
    // frozen foe; nothing in the air is touched (engine/slow.js, which has every rule of the freeze). `slow` is the Rimecaller line's alone.
    // (her skill tree lifts `slow` AND the freeze by up to 45% each, so they multiply: Absolute Zero's old 0.45 was 65% in play, 2027-01-02)
    // `novaR` = the freeze's own reach where the aura is wider (the Lifebinder's mending light); `pulse` = the share of a
    // soldier's health each ring gives back; `shatter` = a foe killed while frozen bursts (update.js runShatters).
    blurb: "A frost-touched mage on an altar: her rings of ice freeze every foe on the ground near her, easy prey for your soldiers.",
    levels: [
      { nova: 8, novaFreeze: 1000, novaEvery: 6000, range: 75, rate: 0 },
      { nova: 12, novaFreeze: 1500, novaEvery: 6000, range: 82, rate: 0, cost: 130, label: "Deepening Chill" },
      { nova: 16, novaFreeze: 2000, novaEvery: 6000, range: 90, rate: 0, cost: 200, label: "Heart of Winter" },
    ],
    branches: {
      a: {
        name: "Rimecaller", cost: 405, stats: { nova: 20, novaFreeze: 2200, novaEvery: 6000, slow: 0.2, range: 90 }, desc: "The cold lingers: foes near her stay slowed between freezes.",
        rank4: {
          a: { name: "Absolute Zero", cost: 915, stats: { nova: 24, novaFreeze: 2200, novaEvery: 6000, slow: 0.25, colddps: 6, range: 94 }, desc: "The cold itself kills: foes near her slow down and lose health." },
          b: { name: "Permafrost Heart", cost: 915, stats: { nova: 20, novaFreeze: 2600, novaEvery: 6000, slow: 0.2, range: 94, brittle: 0.35, brittleDur: 4000, shatter: { r: 38, share: 0.15 } }, desc: "Longest freeze. Frozen foes turn brittle, and SHATTER if slain." },
        },
      },
      b: {
        name: "Lifebinder", cost: 405, stats: { nova: 16, novaFreeze: 2000, novaEvery: 6000, novaR: 90, heal: 24, pulse: 0.1, range: 101 }, desc: "Soldiers near her mend, and each freeze heals them a burst.",
        rank4: {
          a: { name: "Guardian's Grace", cost: 915, stats: { nova: 16, novaFreeze: 2000, novaEvery: 6000, novaR: 90, heal: 26, pulse: 0.1, range: 109, shield: true }, desc: "Soldiers near her carry a ward: it stops one blow, then reforms." },
          b: { name: "High Cathedral", cost: 915, stats: { nova: 16, novaFreeze: 2000, novaEvery: 6000, novaR: 90, heal: 30, pulse: 0.1, range: 112, mend: 1 }, desc: "Each wave you clear, the cathedral restores 1 castle HP." },
        },
      },
    },
  },
  band: {
    // The King's Band (owner, 2026-11-18): never fights; plays for the halls round it.
    // The rules are engine/band.js; the design art/briefs/kings-band.md.
    name: "King's Band", cost: 140, dtype: null, proj: "none",
    blurb: "The King's musicians never draw a blade: every hall in earshot works faster to the beat.",
    levels: [
      { tempo: 0.1, range: 60, rate: 0 },
      { tempo: 0.14, range: 66, rate: 0, cost: 170, label: "Fife and Drum" },
      { tempo: 0.18, range: 72, rate: 0, cost: 250, label: "Full Company" },
    ],
    branches: {
      a: {
        name: "The Drum Corps", cost: 455, stats: { tempo: 0.22, reach: 0.08, range: 95, rate: 0 }, desc: "Massed drums carry far: every hall in a wide ring shoots faster and reaches a little further.",
        rank4: {
          a: { name: "The Royal Tattoo", cost: 1020, stats: { tempo: 0.28, reach: 0.12, range: 110, buff: 0.2, rate: 0 }, desc: "The whole line marches to it: faster shots, longer reach, and soldiers in earshot strike harder." },
          b: { name: "Thunder Drums", cost: 1020, stats: { tempo: 0.22, reach: 0.08, swell: 0.15, range: 100, roll: { every: 12000, dur: 3000, tempo: 0.5 }, rate: 0 }, desc: "Every 12 s a drum roll: halls in the ring fire half again as fast for 3 s. Blasts spread wider." },
        },
      },
      b: {
        name: "The King's Heralds", cost: 455, stats: { picks: 2, might: 0.2, reach: 0.15, range: 70, rate: 0 }, desc: "Trumpets for TWO halls you choose: each hits a fifth harder and sees much further.",
        rank4: {
          a: { name: "The Royal Fanfare", cost: 1020, stats: { picks: 1, might: 0.45, reach: 0.25, tempo: 0.15, range: 80, rate: 0 }, desc: "All for ONE hall you choose: it strikes far harder, faster and further. Make it your best." },
          b: { name: "The War Horn", cost: 1020, stats: { picks: 2, might: 0.2, reach: 0.15, range: 70, horn: { every: 15000, r: 110, slow: 0.4, slowMs: 2000, amp: 0.2, ampMs: 4000 }, rate: 0 }, desc: "Every 15 s the horn sounds: foes in earshot stagger, slowed, and take a fifth more from every blow." },
        },
      },
    },
  },
};
