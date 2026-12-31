// ============ ENEMIES ============
// Base stats for every foe in the game, grouped by the faction that fields
// them. Which of these actually march is decided by the chosen faction in
// factions.js; this file is just the bestiary. Wave HP scaling is applied on
// top at spawn time.
//
// Recurring flags:
//   armor / mres   fraction of physical / magic damage shrugged off
//   guard          physical blows swallowed whole, one per point (the blue pips);
//                  while any stand, magic, burns and poison do nothing
//   immSlow        slows and chills do nothing
//   immStun        stuns and freezes do nothing
//   trample        melee blocks it can smash through before being held
//   crush          no one holds it: a knight (militia, squire, gate guard) who
//                  steps in front of it is trampled for `crushDmg` (or killed, with
//                  none) and knocked aside, and it rolls on; the hero keeps clear
//   heroCrush      a hero it tramples loses this share of his max health instead
//   flying         knights cannot block it at all
//   ranged*        it shoots your knights from outside their reach
//   ward*          it hands out `guard` to nearby allies (wardFx: its look)
//   healPct        a healer: every `healEvery` ms mends allies within `healRange`
//                  by healPct of their max health (capped at `healCap` x sqrt(wave mult))
//   packRange      it marches at the pace of the soldiers within this reach,
//                  so it stays embedded in its company instead of drifting
//   roadBlock      a wall across the whole road (all three lanes): nothing
//                  behind it can pass while it lives. Value = its half-length
//   mounted        horses ride round a siege ram (the wall never holds them)
//   escort         [type, base, perWave, gap] groups always sent in its wake
//   single         only one of its kind may be on the road at a time
//   holyOnly       physical damage passes through it — only magic hurts it
//                  (less `mres`): wizards, fire, the Paladin tree's blows
//   raisesOnKill   a knight it kills rises again as one of its kind
//   firstWave      not fielded before this wave of a campaign level; `standIn` (x2)
//                  takes its place until then (the answer to it — a Paladin hall —
//                  takes gold to reach)
//   summonAhead    its summoned foes rise in front of it, not behind
//   swarms         bunches up: stops beside any friendly soldier within this reach
//                  and claws at it, however many are already on him
//   haunts         flies, but knights can still reach out and fight it
//   banner*        it buffs the speed and armor of everything around it
//   rouse          {ms, speed, dmg, types} — each call (summon*) sets these types running and hitting harder, the whole
//                  board over, for ms (while the caller lives and is not silenced)
//   summon*        it conjures fresh enemies onto the road as it walks (summonFirst: ms to
//                  its first toll — 0 = the instant it spawns; default a beat in)
//   splitInto      [type, count] — cut it down and it comes apart into these
//                  (splitDrop: they fall from where it flew, where it died;
//                  deathSkin: the rig its death crumbles in; splitChance: the
//                  odds it happens at all, default always — a leak or a raised
//                  body never splits one that has a chance)
//   summonAtStart  its summoned foes stream out of the wood at the start of the
//                  road, not around it (the Warchief's horn)
//   summonHalt     [before, after] ms — it stands still round each call
//   deathBurst     {r, dmg, dps?, dur?} — dies violently: hurts knights in r
//                  (as the burst reaches them); dps > 0 also leaves plague ground

// The Risen get back up ONLY under the blood moon (owner, 2026-11-21: "skeletons no longer
// resurrect, except during the blood moon"). false = the old rule: every Risen felled by a
// physical blow gets back up once, any time (engine/actions.js dealDamage).
export const RISE_ONLY_IN_MOON = true;
// The most of the fallen a necromancer calls back at once (engine/update.js moveFoes; the Field Guide prints it).
export const RAISE_MOST = 5;

// Fire on the Rime Clans (owner, 2026-12-23: "make fire stronger", having brought fire halls to the Rimewater because it
// ought to beat ice; 1.5 for an hour, then "lets do 25"): their `fireBane`, x this on every burn and fire blow (engine/update.js `scorch` has what counts).
const FIRE_BANE = 1.25;
export const ENEMIES = {
  // ---- THE GREENWOOD HORDE ----
  goblin: {
    faction: "greenwood", hp: 48, speed: 82, bounty: 6, armor: 0, size: 15,
    name: "Goblin Raider", atk: 10, atkRate: 800, castleDmg: 1,
    // a raiding party is a mix: hooded cutpurses who run ahead, and
    // bare-eared footpads who keep the pace. Picked per spawn.
    variants: [
      { sprite: "goblin", speedMul: 1.15 },
      { sprite: "goblinBare", speedMul: 1 },
    ],
    note: "Fragile foot-thieves, dangerous only in a party — and a party is what they travel in. The hooded ones run ahead.",
  },
  wolf: { faction: "greenwood", hp: 37, speed: 145, bounty: 6, armor: 0, size: 15, name: "Dire Wolf", atk: 12, atkRate: 650, castleDmg: 1, note: "Extremely fast. Slows and stuns bring it to heel." },
  orc: { faction: "greenwood", hp: 175, speed: 46.5, bounty: 10, armor: 0, size: 18, name: "Orc", atk: 22, atkRate: 900, castleDmg: 2, note: "A heavy bruiser with a big pool of health." },
  armored: { faction: "greenwood", hp: 185, speed: 35, bounty: 14, armor: 0.42, size: 17, name: "Ironclad", atk: 36, atkRate: 900, castleDmg: 2, note: "Nearly half of all physical damage bounces off — magic ignores its armor." },
  troll: { faction: "greenwood", hp: 430, speed: 35, bounty: 26, armor: 0.15, size: 21, name: "Troll", atk: 57, atkRate: 1100, castleDmg: 3, note: "A mountain of hide that hits knights hard. Burst it down before it reaches them." },
  shaman: { faction: "greenwood", hp: 165, speed: 60, bounty: 16, armor: 0, mres: 0.6, size: 16, name: "Goblin Shaman", atk: 8, atkRate: 1000, castleDmg: 2, healPct: 0.1, healCap: 48, healEvery: 3400, healRange: 95, packRange: 95, note: "Rune-warded — most magic fizzles against him. His chant mends every foe walking near him, the big ones most, so he keeps to the trolls and ironclads. Silence the healer first." },
  // The horde's one shooter (owner, 2026-12-22): the crossbowman's rules, far weaker; he keeps to the pace of the
  // slow bodies he hides behind (packRange). `written`: only in the campaign's hand-written waves, not Free Play's roster.
  slinger: { faction: "greenwood", written: true, hp: 40, speed: 78, bounty: 6, armor: 0, size: 15, name: "Goblin Slinger", atk: 6, atkRate: 1000, castleDmg: 1, rangedAtk: 7, rangedRange: 80, rangedRate: 1600, packRange: 95, note: "Walks behind the trolls and ironclads and pelts your soldiers from out of sword reach. A stone is little, thirty are not. Almost anything that reaches him kills him." },
  // (owner, 2026-11-27: no more standOff 100 (he stood back and dragged a
  // wave out); he raises the nearest dead within NECRO_REACH, update.js, and
  // soldiers drop him for a free risen, runMelee `freeRisen`. He comes out
  // spread along his wave, waves.js raisersLast, and keeps its pace, packRange)
  bat: {
    faction: "greenwood", hp: 12, speed: 135, bounty: 4, armor: 0, size: 12,
    name: "Fell Bat", flying: true, atk: 0, atkRate: 0, castleDmg: 1,
    note: "A shrieking scrap of wing and teeth. It flies clean over your knights — but almost anything that hits it, ends it.",
  },
  boarrider: {
    faction: "greenwood", hp: 140, speed: 108, bounty: 13, armor: 0.1, trapBane: 1.5, size: 19,
    name: "Boar Rider", atk: 20, atkRate: 800, castleDmg: 2, trample: 1,
    // half the time the lancer leaps clear as the boar goes down and marches on
    // as a goblin (owner, 2026-10-03); the other half he falls with it
    splitInto: ["goblin", 1], splitDrop: true, splitChance: 0.5, deathSkin: "boarMount",
    note: "A goblin lancer on an angry boar. The charge flattens the first knight who steps up and thunders on — only the second blocker holds it. Fell the boar and the lancer, one time in two, leaps clear and marches on as a goblin.",
  },
  hobgoblin: {
    faction: "greenwood", hp: 330, speed: 64, bounty: 32, armor: 0.2, size: 20,
    name: "Hobgoblin Warchief", atk: 30, atkRate: 900, castleDmg: 3,
    // his horn rouses every goblin on the board, wherever it stands: quicker feet and harder blows for a few seconds,
    // no armor, never himself, and over at once if he falls or is silenced (owner, 2026-12-30; it was a standing aura)
    rouse: { ms: 8000, speed: 0.25, dmg: 0.5, types: ["goblin", "slinger"] },
    // he never marches alone (waves.js partyOf);
    // every 20 s his horn calls 25 more goblins out of the wood at the start of
    // the road (owner, 2026-10-03). Silence or kill him to stop the horn.
    // (he slows for a slow company but never hurries for a fast one: his goblins run on past him; owner, 2026-12-30)
    packRange: 110, paceMax: 1,
    summonEvery: 20000, summonFirst: 12000, summonType: "goblin", summonCount: 25, summonAtStart: true,
    // he always stops for it (owner, 2026-12-24: "always be stopped when he does it cause he plants the banner first"):
    // ms before the call and after it, his horn clip's own window (pixrigs.js casts)
    summonHalt: [956, 744],
    note: "The big one with the totem stick. He marches in the thick of a goblin party. Every twenty seconds he stops to blow his horn: twenty-five more goblins come out of the wood, and for eight seconds every goblin on the field runs faster and hits harder. Kill him and the frenzy dies with him.",
  },
  // MOTHBALLED, not retired: the raft goblin is built, drawn and working —
  // it simply isn't fielded. To bring it back, add ["rafter", 5, 900] to a
  // greenwood wave in factions.js and/or { type: "rafter", cost: 2.4, gap: 620 }
  // to that faction's endless roster. The `swims` engine seam it rides on is
  // shared with the player's river craft and stays live either way.
  rafter: {
    faction: "greenwood", hp: 96, speed: 94, bounty: 9, armor: 0, size: 17,
    name: "Raft Goblin", atk: 10, atkRate: 900, castleDmg: 2, swims: true,
    note: "Where there is a river, they take it — paddling past your whole line to climb out at the bridge. No sword reaches them on the water; only shot does. Where there is no river, they simply run.",
  },
  dragon: { faction: "greenwood", hp: 3800, speed: 34, bounty: 120, armor: 0.3, size: 27, name: "DRAGON", boss: true, flying: true, atk: 0, atkRate: 0, castleDmg: 5, note: "Boss. Flies over the road — knights cannot block it." },
  // The Goblin King (owner, 2026-12-31; engine/goblinking.js; art/briefs/iron-hobgoblin-r1.md): the Goblin Warrens' boss in the dragon's place
  goblinking: {
    faction: "greenwood", written: true, king: true, hp: 7858, speed: 35, bounty: 150, armor: 0.3, size: 25,
    name: "THE GOBLIN KING", boss: true, atk: 160, atkRate: 2400, castleDmg: 5, immSlow: true,
    // his horn: [type, heads] of every tribe a call; oftener under two thirds and one third of his health
    horn: { party: [["goblin", 25], ["wolf", 10], ["bat", 10], ["boarrider", 10], ["orc", 5], ["armored", 5], ["troll", 3]],
      every: [20000, 15000, 10000], below: [2 / 3, 1 / 3], hurry: { ms: 10000, speed: 0.5 }, daze: { r: 130, ms: 5000 }, gap: 100, pay: 0.25 },
    dazeRest: { ms: 12000, max: 2000 },
    summonEvery: 20000, summonFirst: 9000, summonAtStart: true, summonHalt: [580, 1620],
    spear: { after: 842, dmg: 120, reach: 62, wide: 18 },
    kick: { every: 9000, first: 3000, wind: 400, hold: 600, dmg: 70, reach: 46, back: 115, fly: 620, daze: 2500, mob: 4000 },
    axe: { every: 11000, first: 6000, range: 190, near: 48, wind: 346, hold: 1154, dmg: 200, speed: 330 },
    note: "The one who made the tribes march together. His horn calls some of every one of them out of the wood, running to catch him up, and every soldier near him reels at the sound while he walks away; he blows it oftener as he weakens. His axe falls on the man in front and his spear finds the man behind; he boots every man around him back up the road into the horde behind, and he throws his axe at a hero or a bowman who stands off. Fell him and his crown goes with him: the whole horde breaks and runs.",
  },
  // ---- the chiefs' seconds in command (art/briefs/mini-bosses.md; 2026-12-12, placeholders) ----
  // `lieutenant`: leads the last wave of his chapter's level 8; `slam` / `hurl` are engine/lieutenants.js
  trollwarlord: {
    faction: "greenwood", hp: 3750, speed: 35, bounty: 80, armor: 0.25, regen: 8, size: 25,   // (2500 / atk 100 until the owner beat him "really fast", 2026-12-30)
    name: "THE TROLL WARLORD", boss: true, lieutenant: true, atk: 125, atkRate: 1250, castleDmg: 5, immSlow: true,
    slam: { every: 7000, r: 72, near: 26, dmg: 30, down: 3000, downMax: 7000, wind: 600, hold: 600 },
    hurl: { every: 12000, first: 6000, range: 160, shock: 5000, splash: 55, fx: "boulder", wind: 1250, hold: 480, fly: 650 },
    summonEvery: 22000, summonFirst: 10000, summonAtStart: true, summonType: "troll", summonCount: 5, summonHalt: [500, 1000],
    note: "The Goblin King's war-leader: a troll hung with chains and stolen helmets, swinging a great iron ball. He slams it down among your soldiers and walks on past them while they reel, stunned until he is out of their reach; he rips a boulder out of the road and hurls it at a hall, which stuns it; and his war-cry brings more trolls out of the wood. Nothing slows him, and unlike his trolls he mends as he walks.",
  },

  // ---- THE IRON KINGDOM ----
  // A real army: drilled, shielded, and it shoots back. The chapter after
  // the Greenwood, so it asks more from the first wave (retuned 2026-09-27:
  // tougher bodies, bigger columns, three-blow shields, battle-mages).
  levy: {
    faction: "iron", hp: 60, speed: 78, bounty: 7, armor: 0.25, size: 16,
    name: "Iron Levy", atk: 15, atkRate: 850, castleDmg: 1, guard: 3,
    note: "Three raised shields: only steel breaks them. Each swallows one physical blow whole, however big it was, and while any stand, magic and fire do nothing. Strip them with quick arrows and blades, or with something that hits the whole column at once.",
  },
  crossbow: {
    faction: "iron", hp: 90, speed: 74, bounty: 9, guard: 3, armor: 0.15, size: 16,
    name: "Crossbowman", atk: 9, atkRate: 1000, castleDmg: 1,
    rangedAtk: 18.75, rangedRange: 100, rangedRate: 1800,
    note: "Shoots your knights down from outside their reach: he stands to do it while any of his column is still ahead of him, then marches on, still shooting. Kill them early or your line bleeds out.",
  },
  // The Siege Bombardier (owner's pick 2026-12-24; art/briefs/iron-new-foes.md; engine/bombard.js). `written`: only the campaign's
  // hand-written waves send him, two a wave on Iron 9-13 and 15, never a level's last wave (owner, 2026-12-24: "Yep").
  bombardier: {
    faction: "iron", written: true, hp: 150, speed: 66, bounty: 16, armor: 0.25, size: 16,
    name: "Siege Bombardier", atk: 12, atkRate: 1000, castleDmg: 2,
    lob: { every: 9000, range: 125, set: 900, fly: 1100, shock: 3000 },
    note: "He stops in the road, tips up his mortar and drops a bomb on one of your halls, which falls silent for a moment. He reloads as he walks, and he never bothers with your soldiers. Kill him before the thump, stun him, or let a soldier seize him: with a blade in his face he cannot aim.",
  },
  sergeant: {
    faction: "iron", hp: 185, speed: 60, bounty: 15, armor: 0.55, size: 18,
    name: "Knight-Sergeant", atk: 28, atkRate: 900, castleDmg: 2, immSlow: true,
    note: "Plate over padding, and too disciplined to falter — frost and briars slow him not at all. Magic still bites.",
  },
  cavalier: {
    // 2026-11-08 (owner): hp 120 -> 180, armor 0.1 -> 0.2 (the horse's barding:
    // arrows still bite), and half the time the knight survives his horse's
    // death and fights on foot (`unhorsed`, plate that turns steel). Later
    // the same day: traps cripple a galloping horse (`trapBane` 1.5, as the ram)
    faction: "iron", hp: 180, speed: 120, bounty: 14, guard: 1, armor: 0.35, trapBane: 1.5, size: 19,
    name: "Cavalier", atk: 25, atkRate: 800, castleDmg: 2, trample: 1, mounted: true,
    splitInto: ["unhorsed", 1], splitDrop: true, splitChance: 0.5, dropStun: 1000, deathSkin: "cavalierMount",
    note: "A charging lance rides the first knight down and gallops on. Only the second blocker holds him. Horses ride round a siege ram, so the cavalry surge comes first and the ram and its column follow. Traps on the road cripple a galloping horse. Kill the horse and, half the time, its knight rolls clear and fights on foot in heavy plate.",
  },
  chaplain: {
    faction: "iron", hp: 175, speed: 62, bounty: 18, guard: 3, armor: 0.25, mres: 0.3, size: 16,
    name: "Battle Chaplain", atk: 10, atkRate: 1000, castleDmg: 2,
    // a healer, not a warder (owner, 2026-09-29): every few seconds a pulse
    // mends everyone within reach by a share of their health, capped so a
    // ram or a marshal is not healed like a levy
    healPct: 0.16, healCap: 40, healEvery: 2800, healRange: 95, packRange: 95,
    note: "A field chaplain: every few seconds his prayer mends every soldier near him — a sixth of their health, a little for the mighty. Chip damage means nothing while he lives, and he keeps pace with the column so he is never far from it. Silence him, or burst the column down faster than he can mend it.",
  },
  // The Kingdom's battle-mage. He marches inside the big columns (never on
  // his own: waves.js adds him to any wave big enough to need him) and throws
  // three shields over everything close around him on a slow beat (his aura
  // was 140 wide until shields turned all magic; 80 now, about a chaplain's).
  // 2026-11-08 (owner): hp 200 -> 300, and he stands off your soldiers at
  // `standOff` 50 (the archers' halt, nearer than their 80) so the column
  // he shields still fights inside his 80 ward ring while he hangs back.
  // Later the same day (owner): the aegis comes every 3 s (was 8) but lays
  // ONE shield a cast (`wardStep` 1) on everyone in reach, up to three (it
  // used to refill all three at once). And he follows his column
  // (`followColumn`): once most of it has marched past your soldiers he
  // stops hanging back and goes after it (update.js columnGone).
  magister: {
    faction: "iron", hp: 300, speed: 58, bounty: 30, guard: 3, armor: 0.15, mres: 0.3, size: 17,
    name: "Aegis Magister", atk: 12, atkRate: 1000, castleDmg: 2,
    wardEvery: 3000, wardHits: 3, wardStep: 1, wardRange: 80, packRange: 95, wardFx: "aegis", standOff: 50, followColumn: true,
    note: "A court battle-mage who marches inside the big columns. Every three seconds his aegis lays another blue shield on himself and every soldier around him, up to three each. Each shield swallows a physical blow whole, and no magic or fire gets through while one stands. Strip them faster than he lays them with quick arrows and blades, then kill him (he keeps the column's pace, and hangs a few steps back once it meets your soldiers, still close enough to shield it); or break them with steel that hits many at once.",
  },
  // Fewer and far heavier since 2026-09-29 (owner: "higher health, higher
  // physical damage resistance, squashes knights dead — this is where the
  // mages come in"): steel barely dents it, magic takes it whole.
  // 2026-11-08 (owner: "it was tanking the whole wave"): magic bites it half
  // again (mres -0.5), the trapsmith's traps go through its armor and hit it
  // half again (`trapBane` 1.5, update.js's trap loop), and a leak costs 5.
  // Health 2300 -> 1500 -> 2000 the same day (owner), speed 46 -> 38.
  ram: {
    // speed 30 -> 46 with the wall: the whole army walks at the ram's pace, and
    // at 30 the crowd behind it arrived in one lump and doubled the sim's bleed
    faction: "iron", hp: 2000, speed: 38, bounty: 60, armor: 0.75, mres: -0.5, trapBane: 1.5, size: 34,
    name: "Siege Ram", atk: 32, atkRate: 1200, castleDmg: 5, immSlow: true, immStun: true, crush: true, crushDmg: 500, heroCrush: 0.4,
    roadBlock: 50,
    noHeal: true,   // 2026-12-06 (owner): no Goblin Shaman or Battle Chaplain mends it (update.js heal loop)
    // it never marches bare: [type, base count, more per war-wave, gap ms]
    escort: [["levy", 5, 0.6, 420], ["crossbow", 3, 0.35, 760]],
    note: "A shed of oak and iron wide as the whole road: nothing marches past it, and the army walks in its lee, knights and crossbows piling up behind. Nothing slows it, nothing stuns it, arrows and blades barely dent it, and any knight who steps in front of it is trampled flat and thrown aside (only a hero or a Grand Champion lives to hack at its flank). Magic burns through the oak and bites it half again — this is the mages' work — and traps on the road smash its wheels through the plate. No healer can mend it. Kill it, and the column pours through.",
  },
  gryphon: {
    // 2026-11-08 (owner): armor 0.2 -> 0.3, and the knight lives through the
    // fall only half the time (was always), dazed a full second when he does
    faction: "iron", hp: 190, speed: 88, bounty: 22, armor: 0.45, size: 21,
    name: "Gryphon Knight", flying: true, atk: 0, atkRate: 900, castleDmg: 2,
    // bring the beast down and its knight falls with it, and walks on
    splitInto: ["unseated", 1], splitDrop: true, splitChance: 0.5, dropStun: 1000, deathSkin: "gryphonMount",
    // nothing on the road can touch it, but it fights in the air: any in
    // reach of a war-eagle break off to lance her, and a flight gangs up
    airAtk: 60, airReach: 52,
    note: "A knight on a warbred gryphon, armored wing to talon. It sails over every blocker you have, and its plate turns arrows. It hunts your war-eagles in the air, and a flight of them will gang up on one. Bring it down and, half the time, the knight on its back survives the fall and marches on.",
  },
  // a cavalier's knight who outlived his horse (owner, 2026-11-08): slower
  // than the saddle, but in full plate that turns arrows and blades
  unhorsed: {
    faction: "iron", hp: 110, speed: 62, bounty: 7, armor: 0.65, size: 17,
    name: "Unhorsed Knight", atk: 24, atkRate: 900, castleDmg: 1,
    note: "A cavalier who lived through his horse's fall. On foot he is slow, but his plate turns two thirds of every arrow and blade. Magic goes straight through it.",
  },
  // a cavalier's horse that threw its rider at a lightning stroke (owner,
  // 2026-11-08: weather.js spook): no one on its back to rein it in, so it
  // bolts down the road faster than it was ridden. No lance, no blow; your
  // soldiers can still catch it by the bridle and hold it.
  loosehorse: {
    faction: "iron", hp: 110, speed: 175, bounty: 6, armor: 0.35, trapBane: 1.5, size: 19,
    name: "Loose Horse", atk: 0, atkRate: 1000, castleDmg: 1, mounted: true,
    note: "A cavalier's horse that threw its knight when the lightning cracked. Riderless and terrified it bolts for the gate faster than any charge. It never fights back.",
  },
  unseated: {
    faction: "iron", hp: 100, speed: 66, bounty: 8, armor: 0.45, size: 17,
    name: "Unseated Knight", atk: 22, atkRate: 900, castleDmg: 1,
    note: "Thrown from a gryphon brought down under him. He shakes off the fall, picks up sword and shield, and marches on for the gate on foot — where, at last, your knights can reach him.",
  },
  marshal: {
    faction: "iron", hp: 5000, speed: 48, bounty: 110, guard: 5, armor: 0.5, size: 24,
    name: "LORD MARSHAL", boss: true, atk: 64, atkRate: 1000, castleDmg: 5, trample: 2, trampleEvery: 3200,
    bannerRange: 115, bannerSpeed: 0.3, bannerArmor: 0.2,
    note: "Boss. His banner drives the whole column faster and harder — every soldier near him is quicker and better armored, and he rides down the first two knights that try to hold him. Cut down the banner and the army falters.",
  },
  // ---- the chiefs' seconds in command (art/briefs/mini-bosses.md; 2026-12-12, placeholders) ----
  // `lieutenant`: leads the last wave of his chapter's level 8; `slam` / `hurl` are engine/lieutenants.js
  gryphonmarshal: {
    faction: "iron", hp: 2000, speed: 70, bounty: 70, armor: 0.45, guard: 3, size: 25,
    name: "THE GRYPHON MARSHAL", boss: true, lieutenant: true, flying: true, atk: 0, atkRate: 900, castleDmg: 5,
    airAtk: 80, airReach: 56,
    hurl: { every: 10000, first: 5000, range: 140, shock: 3000, fx: "dive" },
    summonEvery: 25000, summonFirst: 12000, summonAtStart: true, summonType: "gryphon", summonCount: 2,
    // he ALWAYS lives through the fall and fights on afoot (marshalknight)
    splitInto: ["marshalknight", 1], splitDrop: true, dropStun: 1200, deathSkin: "gryphonmarshalMount",
    note: "The Lord Marshal's master of the sky on a white gryphon. He dives on a hall and stuns it, calls more gryphon riders down from the heights, and sails over every blocker you have. Bring the beast down and he always survives the fall, and fights on afoot.",
  },
  marshalknight: {
    faction: "iron", hp: 1300, speed: 52, bounty: 40, armor: 0.55, guard: 2, size: 20,
    name: "THE GRYPHON MARSHAL, AFOOT", boss: true, lieutenant: true, atk: 48, atkRate: 950, castleDmg: 5, immSlow: true,
    note: "The Gryphon Marshal, thrown from his gryphon and still coming: heavy plate, two shields only steel can break, and a blade that cuts down knights.",
  },

  // ---- THE HOLLOW COURT ----
  // The dead of a drowned kingdom. They come in floods, they keep coming
  // while their callers stand, and killing some of them is its own mistake.
  skeleton: {
    faction: "hollow", hp: 60, speed: 70, bounty: 5, armor: 0, mres: 0.25, size: 15,
    name: "Risen", atk: 9, atkRate: 850, castleDmg: 1,
    // hp 44 -> 60 -> 75 -> 60, the ghoul 72 -> 95 -> 115 (owner, 2026-11-09/10: the fen
    // was too easy; then "we went too far with the buffs on the skeletons")
    // bones that get back up (owner, 2026-11-09): felled by a PHYSICAL blow it
    // falls apart and pulls itself together `reformMs` later at `reassemble` of
    // its health, once (update.js death loop); magic, fire or holy blows put it
    // down for good (dealDamage marks `e.reforms`)
    reassemble: 0.5, reformMs: 2000,
    note: "A dead soldier walking under someone else's orders. Under a blood moon arrows, stones and steel only knock it apart: the bones pull themselves together and it gets back up, once. Fire, magic and holy blows put it down for good, though a quarter of the fire and lightning thrown at it goes through the bones. Worth almost nothing — and arrives in floods that do not end.",
  },
  ghoul: {
    faction: "hollow", hp: 115, speed: 138, bounty: 8, armor: 0, size: 16,
    name: "Ghoul", atk: 14, atkRate: 700, castleDmg: 1,
    note: "It remembers being hungry, and nothing else. Comes on all fours, fast as a wolf, and does not tire.",
  },
  bonearcher: {
    faction: "hollow", hp: 83, speed: 68, bounty: 10, armor: 0, mres: 0.15, size: 16,
    name: "Barrow Archer", atk: 8, atkRate: 1000, castleDmg: 1,
    rangedAtk: 15.6, rangedRange: 98, rangedRate: 2000,
    note: "Grave-cold fingers on a yew bow, loosing at your knights from outside sword reach. Dead men need no fletching lessons.",
  },
  wraith: {
    // hp 95 -> 143, speed 78 -> 98, atkRate 900 -> 720 (owner, 2026-11-10: +50% / +25% / +25%);
    // then (owner, same day: "too strong") hp 120 and atkRate back to 900; then 800
    // guard 1 (owner, 2026-11-10: early magic halls took them before they
    // reached the line): a pip like any other, only a physical blow breaks
    // it (arrows and plain steel strip it though they can't hurt a wraith),
    // and magic does nothing until it is gone (dealDamage)
    faction: "hollow", hp: 120, speed: 98, bounty: 18, armor: 0, mres: 0.25, guard: 1, size: 17,
    name: "Wraith", flying: true, minGap: 1500, firstWave: 5, standIn: "ghoul", holyOnly: true, raisesOnKill: true, haunts: true, swarms: 34, atk: 23, atkRate: 800, castleDmg: 2,
    note: "A drowned soul that drifts over the road and lays its cold hands on your knights. It comes behind a shield that only steel can break, and magic does nothing until it is gone; but arrows, bolts, stones and plain steel pass through the wraith itself: only magic hurts it — wizards, fire, and the Paladin's holy blows, the one kind of knight that can. They bunch up on a soldier, all clawing at once, and whoever they kill rises again as another wraith, so keep your ordinary knights back.",
  },
  // The Barrow Wight (owner, 2026-11-10): a heavy wraith out of the old
  // kings' barrows. Everything the wraith is (flies, only magic and holy
  // blows hurt it, claws at any soldier near, a knight it kills rises as a
  // WRAITH, `raisesAs`), slower and far tougher, behind three blue pips that
  // only steel breaks, with heavy slow blows that heal it for half the harm
  // they do (`drain`, update.js drainOn). Comes rarely: 1-2 a wave.
  wight: {
    faction: "hollow", hp: 600, speed: 75, bounty: 45, armor: 0, mres: 0.35, guard: 3, size: 21,
    name: "Barrow Wight", flying: true, minGap: 4000, firstWave: 8, standIn: "ghast", holyOnly: true, raisesOnKill: true, raisesAs: "wraith", haunts: true, swarms: 34,
    atk: 60, atkRate: 1800, drain: 0.5, castleDmg: 4,
    note: "A barrow-king's shade in a tarnished crown, behind three shields only steel can break. Arrows, stones and plain steel strip the shields but pass through the wight itself: only magic and the Paladin's holy blows hurt it, and nothing magic lands until the shields are gone. Its slow, heavy blows drink half of what they take, and a knight it kills rises as a wraith.",
  },
  ghast: {
    // mres 0.35 (owner, 2026-11-10)
    faction: "hollow", hp: 175, speed: 84, bounty: 16, armor: 0, mres: 0.35, size: 18,
    name: "Plague Ghast", atk: 16, atkRate: 900, castleDmg: 2,
    // the burst: 75 at once, no pool (owner, 2026-11-21; was 26 + a 3.5 s pool of 12 a second)
    deathBurst: { r: 55, dmg: 75 },
    note: "Swollen with grave-rot, and sent ahead of the court at a shambling run to fall on your knights. Kill it at arm's length and it bursts, hurling its rot over every knight nearby. Kill it FAR from your line, or let the towers do it.",
  },
  crypt: {
    faction: "hollow", hp: 560, speed: 40, bounty: 30, armor: 0.45, mres: 0.25, guard: 2, size: 21,
    name: "Crypt Warden", atk: 34, atkRate: 1000, castleDmg: 3,
    note: "It carries its own sarcophagus lid as a shield: the first two physical blows glance off it, magic and fire can't touch it while the lid is up, and the plate under it turns nearly half of what follows. Patience, and something heavy.",
  },
  gravecaller: {
    faction: "hollow", hp: 380, speed: 55, bounty: 34, armor: 0, mres: 0.65, size: 18,
    name: "Gravecaller", atk: 10, atkRate: 1000, castleDmg: 2,
    // (owner, 2026-11-29) he walks like the necromancer: no stand-off, spread
    // through his wave amid its troops (waves.js raisersLast), at their pace
    // (`packRange`) less 13% (`paceK`), and your soldiers fight his dead first
    // (update.js freeRisen), so he slips past behind the Risen he tolls up
    summonEvery: 5000, summonFirst: 0, summonAhead: true, summonType: "skeleton", summonCount: 10,
    packRange: 110, paceK: 0.87,
    guard: 3,   // three shield pips (owner, 2026-11-10): steel must strip them before magic bites
    note: "A robed thing with a bell, warded against most magic and behind three shields only steel can break, who walks in the thick of the dead. The first toll rings the moment he leaves the wood, then every five seconds: each pulls ten more Risen up out of the road itself, in front of him, to meet your line. Your soldiers turn to fight the dead first, so he slips past behind them — the flood has a source, and this is it. Reach past it and silence the bell.",
  },
  // (the Greenwood's until 2026-12-26, owner: "It doesn't really make sense narratively for them to be there": the old king
  // banished the necromancers to the fen, art/STORY.md)
  necro: { faction: "hollow", hp: 700, speed: 44, bounty: 45, armor: 0.1, mres: 0.35, size: 20, name: "Necromancer", atk: 30, atkRate: 1100, castleDmg: 3, raiseEvery: 3000, packRange: 110, paceK: 0.87, note: "Walks in the thick of his warband, keeping its pace, and raises the nearest of its fallen around him at full strength, every 3 seconds. Risen, ghouls and barrow archers all return, however they were felled. Your soldiers turn to fight the dead first, so he slips past behind them: send your hero, or fell him from afar, before the dead outnumber the living." },
  amalgam: {
    // armor 0.2 -> 0, mres 0.2 (owner, 2026-11-10: the ghast's way, it shrugs
    // off magic rather than steel)
    faction: "hollow", hp: 1050, speed: 36, bounty: 42, armor: 0, mres: 0.2, size: 23,
    name: "Grave Amalgam", atk: 30, atkRate: 1100, castleDmg: 3,
    splitInto: ["ghoul", 3],
    note: "Many dead things stitched into one slow tide of a body. Cutting it down is half the work: it comes apart into three ghouls at a sprint.",
  },
  // The Bonesetter and the Keening Widow (owner, 2026-12-23: "lets get them in the game"; rules in engine/court.js, design in
  // art/briefs/hollow-new-foes.md). `written`: only in the campaign's hand-written waves, not Free Play's roster.
  bonesetter: {
    faction: "hollow", written: true, hp: 260, speed: 62, bounty: 24, armor: 0, mres: 0.3, size: 17,
    name: "Bonesetter", atk: 12, atkRate: 1000, castleDmg: 2, packRange: 110,
    setRange: 85, setMoon: 0.9,
    note: "An old servant under a yoke of skulls, with a needle and a thread of cold light. Any Risen your arrows, stones or steel knock apart near him is stitched together and gets up again, once, moon or no moon; under a blood moon it gets up nearly whole. Fire, magic and holy blows still put it down for good. He wears no shield, so reach past the flood and drop him.",
  },
  widow: {
    faction: "hollow", written: true, hp: 620, speed: 74, bounty: 30, armor: 0, mres: 0.2, size: 17,
    // (hp 240 and no `packRange` at first: she outwalked the wardens she hid behind and died alone a third of the way down the road)
    name: "Keening Widow", atk: 14, atkRate: 1000, castleDmg: 2, packRange: 110, paceK: 0.93,
    wailEvery: 9000, wailRange: 95, wailWind: 900, wailCow: 1600, wailHero: 600,
    note: "She walks among the dead until she sees your line, stops, throws back her head and screams. Every soldier in the ring lets go of whatever he is holding and backs away, and the dead walk through. Holy men stand fast, and a hero shakes it off almost at once. Nothing guards her: kill her on the way, stun her, or keep a second line behind the first.",
  },
  hollowking: {
    faction: "hollow", hp: 4400, speed: 42, bounty: 130, armor: 0.25, mres: 0.5, immStun: true, size: 26,
    name: "THE HOLLOW KING", boss: true, atk: 40, atkRate: 1000, castleDmg: 5,
    summonEvery: 10000, summonFirst: 0, summonType: "skeleton", summonCount: 50,
    // the blood moon mends him at a fifth of the others' pace (2026-12-22): at the full 1.5% a second he got back 300 health a
    // second on his own level, more than a man at arms could take from him, and the last wave could go on for ever
    moonMend: 0.2,
    note: "Boss. The drowned crown itself. Stuns break against his will, half your magic drowns in him — and every few heartbeats he calls more dead out of the ground to walk in front of him. The court dies when the King does.",
  },
  // ---- the chiefs' seconds in command (art/briefs/mini-bosses.md; 2026-12-12, placeholders) ----
  // `lieutenant`: leads the last wave of his chapter's level 8; `slam` / `hurl` are engine/lieutenants.js
  headnecro: {
    faction: "hollow", hp: 2900, speed: 40, bounty: 90, armor: 0.1, mres: 0.45, guard: 3, immStun: true, size: 24,
    name: "THE HEAD NECROMANCER", boss: true, lieutenant: true, atk: 30, atkRate: 1100, castleDmg: 5,
    // the mass raising: sixteen Risen up out of the road ahead of him at once
    summonEvery: 9000, summonFirst: 2000, summonAhead: true, summonType: "skeleton", summonCount: 16,
    raiseEvery: 3000,
    // the drain: a beam at a soldier from outside sword reach, every drop of it healing him
    rangedAtk: 26, rangedRange: 120, rangedRate: 1400, drain: 1,
    moonMend: 0.2,   // (as his king's)
    note: "The Hollow King's bone priest. Every few seconds he drags sixteen Risen up out of the road in front of him, and from outside sword reach his beam drains your soldiers, every drop of it healing him. Three shields only steel can break, nearly half your magic drowns in him, and stuns break on him.",
  },

  // ---- THE RIME CLANS (zone IV, art/ZONES-4-5.md) ----
  // Fielded only by the test faction in data/faction-rime.js, which no level
  // marches yet. Numbers are first guesses; looks are borrowed rigs
  // (render/rimefx.js aliases, each only until rigs-rime.js /
  // rigs-rimebeasts.js draws the real one). The clans' own flags:
  //   frostProof  cold-hardy (owner, 2026-10-03: "make freeze towers that slow
  //             enemies ineffective in zone 4"): the Warden Mage's slow
  //             and Absolute Zero's cold damage do nothing; her freeze (and the
  //             Permafrost brittleness that rides on it) lasts a third as long
  //             (owner, 2026-12-30; none until then). Its blast still lands, and
  //             every non-frost slow (spikes, traps, caltrops, harpoons, the
  //             Earthshaker's cracked road, the Moon Prism's beam) still bites.
  //             Every Rime foe has it; no other foe does (update.js support loop)
  //   fireBane  x this from fire: burns, burning ground, fireballs, Dragonbreath, the Brazier's ring (update.js `scorch`).
  //             Every raider and their ships; not the sea monsters
  //   freezeEvery / freezeRange / freezeFor / freezeFirst   the frost shroud:
  //             every freezeEvery ms it ices the nearest built hall within
  //             freezeRange px for freezeFor ms (engine/rime.js)
  //   ship      a longship: sails in off the sea edge carrying a landing party,
  //             a target while it sails, never on the road (engine/rime.js)
  //   rage      { speed, atk } the berserker: at 0 health left he is
  //             (1 + speed)x as quick and (1 + atk)x as heavy a hitter,
  //             in proportion to his wounds on the way (engine/rime.js)
  //   stomp     { every, r, dmg, daze } the frost giant: while soldiers are
  //             within r he stamps every `every` ms: dmg to each and their
  //             blows held back `daze` ms (engine/rime.js)
  //   callLanding { every, first, party }  the Rime Jarl's war-horn: a longship
  //             puts in at one of the board's beaches with `party` aboard — at
  //             most one landing a wave (none if the wave already had its own),
  //             and none at all on a board with no beach (engine/rime.js)
  //   sea       a sea monster, moved by engine/serpent.js, never on the road,
  //             NEUTRAL (strikes friend and foe, never the castle, never holds
  //             a wave open): "serpent" (swims a river, else the coast,
  //             surfacing to strike), "kraken" (roams the coast, else the
  //             river, surfacing to send up its arms), "arm" (one tentacle)
  //   water     what the board must have for it to come at all: "any" (a river
  //             or a coast) or "coast"; `dry: [type, n]` marches n of that type
  //             a head in its place on a board without it (waves.js dryLand);
  //             no `dry` and it is simply left out
  thrall: {
    faction: "rime", hp: 54, speed: 72, bounty: 6, armor: 0.1, size: 16, frostProof: true, fireBane: FIRE_BANE,
    name: "Thrall", atk: 15.5, atkRate: 1100, castleDmg: 1,   // (a slow chop, owner 2026-12-24; was 12 every 850 ms, the same harm a second)
    note: "The raiding rank and file: axe, buckler and nothing to lose. They come in floods — and some of them come by sea. Cold-hardy: frost won't slow him, but fire bites deeper.",
  },
  huscarl: {
    faction: "rime", hp: 290, speed: 50, bounty: 16, armor: 0.35, guard: 1, size: 18, frostProof: true, fireBane: FIRE_BANE,
    name: "Huscarl", atk: 26, atkRate: 1000, castleDmg: 2,
    note: "A mailed house-warrior behind a great round shield: the first blow glances off it, and the mail turns a third of what follows. Cold-hardy: frost won't slow him, but fire bites deeper.",
  },
  rimeseer: {
    faction: "rime", hp: 210, speed: 54, bounty: 22, armor: 0, mres: 0.4, size: 17, frostProof: true, fireBane: FIRE_BANE,
    name: "Rime Seer", atk: 8, atkRate: 1000, castleDmg: 2, packRange: 95,
    freezeEvery: 9000, freezeFirst: 3000, freezeRange: 130, freezeFor: 4500,
    note: "She sings frost over the nearest hall in her reach: an ice shell that holds its fire for a few seconds. A burning, stunned or silenced seer cannot sing. Cold-hardy: frost won't slow her, but fire bites deeper.",
  },
  longship: {
    faction: "rime", hp: 520, speed: 0, bounty: 30, armor: 0.25, size: 30, frostProof: true, fireBane: FIRE_BANE,
    name: "Longship", ship: true, atk: 0, atkRate: 0, castleDmg: 0,
    note: "A raiders' longship running in for the beach. Hole it before it grounds: a battered hull lands fewer raiders, and a sunk one lands none.",
  },
  berserker: {
    faction: "rime", hp: 150, speed: 66, bounty: 13, armor: 0, size: 17, frostProof: true, fireBane: FIRE_BANE,
    name: "Berserker", atk: 18, atkRate: 800, castleDmg: 2,
    // wounded, he only gets worse: at a sliver of health he runs ~1.8x and hits ~2.2x
    rage: { speed: 0.8, atk: 1.2 },
    note: "Bare-chested and bear-mad. Every wound drives him faster and makes him hit harder — half dead, he is twice the man he was. Kill him in one go, or keep him far from your knights. Cold-hardy: frost won't slow him, but fire bites deeper.",
  },
  rimerider: {
    faction: "rime", hp: 125, speed: 112, bounty: 12, armor: 0.1, trapBane: 1.5, size: 19, frostProof: true, fireBane: FIRE_BANE,
    name: "Wolf-Rider", atk: 20, atkRate: 750, castleDmg: 2, trample: 1,
    // as the boar rider: half the time the rider leaps clear of his fallen wolf
    // and marches on as a thrall (the mount crumbles alone in the `rimewolf` rig)
    splitInto: ["thrall", 1], splitDrop: true, splitChance: 0.5, deathSkin: "rimewolf",
    note: "A raider on a frost wolf, fast as the wind off the ice. The charge bowls over the first knight who steps up — only the second holds him. Fell the wolf and, one time in two, the rider leaps clear and marches on afoot. Cold-hardy: frost won't slow him, but fire bites deeper.",
  },
  skald: {
    faction: "rime", hp: 170, speed: 58, bounty: 18, armor: 0.1, mres: 0.25, size: 17, frostProof: true, fireBane: FIRE_BANE,
    name: "Skald", atk: 10, atkRate: 1000, castleDmg: 2,
    // his war-chant is a banner of song: the warband around him marches
    // quicker (the Marshal's banner seam, speed only); he walks amid the
    // biggest group (faction `gather`) and keeps its pace
    bannerRange: 110, bannerSpeed: 0.25, bannerArmor: 0, packRange: 95,
    note: "A war-poet with a horn and a hundred verses. While he chants, every raider around him marches a quarter faster, and he keeps to the thick of the warband. Silence him, or kill him first. Cold-hardy: frost won't slow him, but fire bites deeper.",
  },
  frostgiant: {
    faction: "rime", hp: 520, speed: 38, bounty: 30, armor: 0.2, size: 22, frostProof: true, fireBane: FIRE_BANE, immSlow: true,
    name: "Frost Giant", atk: 44, atkRate: 1200, castleDmg: 3,
    stomp: { every: 5200, r: 52, dmg: 22, daze: 1800 },
    note: "A hill of blue hide and hoarfrost with a tree for a club. When soldiers crowd him he stamps: every knight near him is hurt and dazed, his blows held back for a heartbeat. Nothing slows him. Cold-hardy: frost won't slow him, but fire bites deeper.",
  },
  // ---- three that came later (owner, 2026-12-23; art/briefs/rime-new-foes.md) ----
  // `written`: only in the campaign's hand-written waves, not Free Play's roster (the owl is in that too)
  harpooner: {
    faction: "rime", written: true, hp: 110, speed: 62, bounty: 14, armor: 0.1, size: 17, frostProof: true, fireBane: FIRE_BANE,
    name: "Harpooner", atk: 14, atkRate: 1000, castleDmg: 1, packRange: 95,
    rangedAtk: 14, rangedRange: 105, rangedRate: 4200,
    // the rope (update.js throwRope): how far he drags a man, over how long, and the daze after
    haul: { pull: 60, ms: 500, daze: 400 },
    note: "A whaler with a barbed iron and forty feet of rope. He throws at the man who is holding the line and hauls him off his feet, and whoever that man held walks on. Heroes, riders and champions shrug the rope off. Kill him first, or post your knights two deep. Cold-hardy: frost won't slow him, but fire bites deeper.",
  },
  tusker: {
    faction: "rime", written: true, hp: 640, speed: 42, bounty: 30, armor: 0.1, size: 24, frostProof: true, fireBane: FIRE_BANE, immSlow: true,
    name: "Tusker", atk: 40, atkRate: 1400, castleDmg: 3, trample: 2,
    // blast soaks into him (update.js soak), nothing throws him back, a rolling log stops on him, and a barricade takes his blows double
    blubber: 0.4, heavy: true,
    note: "A bull walrus in war harness, shoved up the road ahead of the raiders. Blasts spend themselves in a foot of blubber and a rolling log stops dead against him; a blow aimed at him bites as it should. He bowls over the first two men who stand in his way. Arrows, bolts and beams, all on him at once. Nothing slows him, frost least of all, but fire bites deeper.",
  },
  frostowl: {
    faction: "rime", hp: 40, speed: 58, bounty: 6, armor: 0, size: 14, frostProof: true, fireBane: FIRE_BANE,
    name: "Frost Owl", flying: true, atk: 0, atkRate: 0, castleDmg: 1,
    // straight from the wood to the gate, road or no road (path.js airPos); made out only at two thirds of a hall's reach
    airline: true, faint: 0.66,
    note: "White on white, and silent. It ignores the road and flies straight from the wood to your gate, and your halls only make it out at two thirds of their reach. One good arrow is the end of it: keep a hall that can shoot the sky somewhere under that line. Cold-hardy: frost won't slow it, but fire bites deeper.",
  },
  rimejarl: {
    faction: "rime", hp: 6200, speed: 36, bounty: 120, armor: 0.3, mres: 0.2, size: 30, frostProof: true, fireBane: FIRE_BANE,
    name: "THE RIME JARL", boss: true, atk: 60, atkRate: 1100, castleDmg: 5, immSlow: true, immStun: true,
    // on his war-mammoth: rides down soldiers as the Marshal does, and gathers
    // for another charge every few seconds
    trample: 3, trampleEvery: 3000,
    // the mammoth's rider sings frost over halls like a seer, wider and longer
    freezeEvery: 11000, freezeFirst: 6000, freezeRange: 150, freezeFor: 5000,
    // and his horn calls a longship in (where there is a beach)
    callLanding: { every: 26000, first: 12000, party: [["thrall", 10, 220], ["huscarl", 2, 520]] },
    note: "Boss. The lord of the clans on a war-mammoth. He rides down any three knights who stand in his way and gathers for another charge; his song freezes the halls he passes; and his horn calls a longship to the beach behind your lines. Nothing slows or stuns the mammoth. Cold-hardy: frost won't slow him, but fire bites deeper.",
  },
  // ---- the chiefs' seconds in command (art/briefs/mini-bosses.md; 2026-12-12, placeholders) ----
  // `lieutenant`: leads the last wave of his chapter's level 8; `slam` / `hurl` are engine/lieutenants.js
  shieldmaiden: {
    faction: "rime", hp: 2600, speed: 40, bounty: 85, armor: 0.3, mres: 0.2, size: 26, frostProof: true, fireBane: FIRE_BANE,
    name: "THE SHIELD-MAIDEN", boss: true, lieutenant: true, atk: 50, atkRate: 1100, castleDmg: 5, immSlow: true,
    // on her white bear: it rides down soldiers as the Jarl's mammoth does
    trample: 2, trampleEvery: 3500,
    freezeEvery: 12000, freezeFirst: 7000, freezeRange: 140, freezeFor: 4500,
    // fell the bear and she always leaps clear and fights on afoot (maidenfoot)
    splitInto: ["maidenfoot", 1], splitDrop: true, dropStun: 1000, deathSkin: "shieldmaidenBear",
    note: "The Jarl's shield-maiden on a white war-bear. The bear rides down the first knights in her way; her song freezes the halls she passes. Bring the bear down and she leaps clear, and fights on afoot, angrier with every wound. Cold-hardy: frost won't slow her, but fire bites deeper.",
  },
  maidenfoot: {
    faction: "rime", hp: 1500, speed: 56, bounty: 45, armor: 0.35, guard: 2, size: 19, frostProof: true, fireBane: FIRE_BANE,
    name: "THE SHIELD-MAIDEN, AFOOT", boss: true, lieutenant: true, atk: 40, atkRate: 850, castleDmg: 5, immSlow: true,
    rage: { speed: 0.4, atk: 0.6 },
    freezeEvery: 14000, freezeFirst: 4000, freezeRange: 120, freezeFor: 4000,
    note: "The shield-maiden without her bear: two shields only steel can break, a frost song still on her lips, and every wound makes her quicker and fiercer.",
  },
  // ---- the sea monsters (engine/serpent.js) ----
  // NEUTRAL hazards (owner, 2026-10-04): they strike whatever is near the
  // water, friend or foe, never hurt the castle (castleDmg 0) and never hold
  // a wave open; a foe they kill pays nothing, killing one pays its bounty
  seaserpent: {
    faction: "rime", hp: 900, speed: 54, bounty: 40, armor: 0.25, mres: 0.15, size: 24, frostProof: true,
    name: "Sea Serpent", atk: 0, atkRate: 0, castleDmg: 0, immSlow: true,
    sea: "serpent", water: "any",
    // the swim: `reach` px from the water to its prey; `rise` ms of ripples
    // before it breaks the surface, `up` ms above water (strikes every
    // `strikeRate` ms while it is, the first the moment it rises), `dive` ms
    // going down, `rest` ms submerged before it may rise again
    reach: 80, rise: 500, up: 2600, dive: 450, rest: 4200, strikeRate: 1250,
    maul: 40,          // a bite (x sqrt wave mult) on the creature it holds
    coil: 3500,        // a hall it coils round holds its fire this long
    note: "A grey coil under the meltwater, and no one's ally. It swims the river (or runs the coast), unseen and out of reach of everything but the River Watch's boats — then rises beside whatever stands near the water, raider or knight, to seize and maul it, or coils round a hall. Held, a knight hacks back; while it is up, every hall in reach can hit it. At the water's end it slips away. Cold-hardy: frost won't slow it.",
  },
  kraken: {
    faction: "rime", hp: 9000, speed: 30, bounty: 150, armor: 0.2, mres: 0.2, size: 34, frostProof: true,
    name: "THE KRAKEN", atk: 0, atkRate: 0, castleDmg: 0, immSlow: true, immStun: true,
    sea: "kraken", water: "any",
    // it roams the water (the coast first, else the river) mostly submerged;
    // with a creature within `reach` and its `rest` over it surfaces for up to
    // `up` ms, sending up a tentacle every `armEvery` ms (up to `armMax` at
    // once) at the creatures within `armSpan`. A tentacle cut down tears
    // `armBlow` of the body's max health away
    reach: 120, up: 15000, rest: 7000, armEvery: 900, armMax: 4, armSpan: 140, armBlow: 0.04,
    note: "Something vast under the black water, and no one's ally. It roams the sea or the river unseen, then surfaces where anything stands near the shore and sends up three or four arms at once: each seizes a raider or a soldier and crushes it slowly while it hacks to break free. Cut an arm down and it lets go — and the beast feels it. Killing the body is a feat. Cold-hardy: frost won't slow it.",
  },
  krakenarm: {
    faction: "rime", hp: 130, speed: 0, bounty: 6, armor: 0.1, size: 18, frostProof: true,
    name: "Kraken Arm", atk: 0, atkRate: 0, castleDmg: 0, immSlow: true,
    sea: "arm",
    // bursts up (`rise` ms, untouchable) at the waterline, or up to `inland`
    // px ashore, within `reach` of its mark; seizes the creature and squeezes
    // it (`grip` x sqrt wave mult every `gripRate` ms) till one of them dies;
    // with no creature in reach it smashes a hall (`smash` ms) and sinks;
    // it sinks after `armLife` ms whatever happens
    reach: 46, inland: 40, rise: 600, grip: 12, gripRate: 900, smash: 2600, armLife: 12000,
    note: "One arm of the kraken, thick as a mast. It seizes whatever it can reach — raider or soldier — and crushes it slowly; a knight caught in it hacks to break free. Every arm cut down wounds the beast. Cold-hardy: frost won't slow it.",
  },
};
