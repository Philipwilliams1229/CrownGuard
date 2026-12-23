// ============ THE IRON MARCHES: ITS LEVELS ============
// The chapter's levels in marching order (see campaign.js for what the
// fields mean). Waypoints on the continent map live in mapLayout.js.
//
// The LAST chapter since 2026-12-21 (it was the second), marched in a new order: up from the fen
// along the south shore, over to Kestrel Head's isle by boat, then right round the King's city to
// its gate. Windows go by a level's PLACE on that road (seven of twenty waves, seven of twenty-five,
// the thirty-wave boss; Kestrel Head keeps its twenty-five and its Gryphon Marshal, fifth now),
// gold by place and board. Levels added later (gallowscross, kestrel, coldwater,
// crowstair, and 2026-10's brinewick, ironmouth, wardenmoor, blackcliff)
// have their realms in realms-iron.js.
// Every wave is written by hand in waves-iron.js (2026-12-22): from / to only set how tough the bodies are and what a held wave
// pays, `tough` how much tougher again the last wave is.
import { IRON_WAVES as IW } from "./waves-iron.js";

export const IRON_LEVELS = [
      // up from the fen along the south shore, and over to the island...
      {
        id: "ir1", name: "The King's Road", realm: "kingsroad", short: "King's Road",
        window: { from: 13, to: 21, count: 20, waves: IW.ir1, tough: 1.9 }, gold: 400,
        blurb: "A levy column in step behind raised shields that only steel can break: each swallows a physical blow whole, and magic can't pass them. Strip them with quick arrows, or hit the whole column at once.",
      },
      {
        id: "muster", name: "The Muster", realm: "muster",
        window: { from: 11, to: 20, count: 20, waves: IW.muster, tough: 1.38 }, gold: 450, labelAbove: true,
        blurb: "The Kingdom's drill field: long straights made for a cavalry charge, and the first gryphons wheeling overhead. Look up.",
      },
      {
        id: "ir2", name: "Stonewatch", realm: "stonewatch",
        window: { from: 11, to: 20, count: 20, waves: IW.ir2, tough: 1.27 }, gold: 560,
        blurb: "Crossbowmen shoot your knights down from outside their reach, and gryphons pass clean over the walls. Nothing here fights fair.",
      },
      {
        id: "brinewick", name: "Brinewick", realm: "brinewick",
        window: { from: 12, to: 21, count: 20, waves: IW.brinewick, tough: 1.15 }, gold: 600,
        blurb: "The Kingdom's salt-pans on the south shore. The road drops to the beach and runs the sea-dyke flat out, surf on one hand — half of every tower's reach lands in the sea. Moor a boat beside it.",
      },
      {
        id: "kestrel", name: "Kestrel Head", realm: "kestrel", short: "Kestrel",
        // the Gryphon Marshal's level (art/briefs/mini-bosses.md): he leads the last wave, Hale rides along
        window: { from: 12, to: 21, count: 25, waves: IW.kestrel, tough: 1.38, heroes: { n: 2, with: "hale" },
          lieut: { type: "gryphonmarshal", guard: [["gryphon", 4, 900]] } }, gold: 800,
        weather: { kind: "storm", strength: 0.6 },
        blurb: "Gryphons come in off the strait on the sea wind, high over every knight you post. Moor a boat off the beach, and bring magic to pull them down.",
      },
      // ...inland round the city's far side...
      {
        id: "blackcliff", name: "Blackcliff", realm: "blackcliff", labelAbove: true,
        window: { from: 12, to: 22, count: 20, waves: IW.blackcliff, tough: 1.17 }, gold: 800,
        blurb: "Black sea-cliffs where the gryphons nest. The road rings a deep cove: inside it there's only a ledge of cliff-top to build on, but a boat in the cove reaches every side.",
      },
      {
        id: "undercliff", name: "Undercliff", realm: "undercliff",
        window: { from: 12, to: 22, count: 20, waves: IW.undercliff, tough: 1.27 }, gold: 950,
        blurb: "A shelf of road folded twice under the mountain. Your towers watch three lanes at once — and the Kingdom fills all three.",
      },
      {
        id: "ironmouth", name: "Ironmouth", realm: "ironmouth",
        window: { from: 12, to: 23, count: 20, waves: IW.ironmouth, tough: 1.02 }, gold: 800,
        blurb: "Where the Iron river comes down to the King's city. A battle on either bank, one long bridge between them, and on the span itself nowhere for a knight to stand — the rams cross it untouched.",
      },
      // ...the second half, twenty-five waves each, right round the walls...
      {
        id: "gallowscross", name: "Gallows Cross", realm: "gallowscross", short: "Gallows",
        window: { from: 12, to: 25, count: 25, waves: IW.gallowscross, tough: 1.17 }, gold: 850,
        blurb: "Knight-sergeants in plate, and frost won't slow them. The road loops back through its own crossroads — build at the cross and make them pay twice.",
      },
      {
        id: "ir4", name: "Greyhelm Pass", realm: "greyhelm", short: "Greyhelm",
        window: { from: 12, to: 27, count: 25, waves: IW.ir4, tough: 1.12 }, gold: 900,
        blurb: "Chaplains walk inside the column mending everyone near them, so chip damage means nothing. Burst the column down faster than they can pray — or kill the chaplain first.",
      },
      {
        id: "crowstair", name: "Crowstair", realm: "crowstair",
        window: { from: 11, to: 27, count: 25, waves: IW.crowstair, tough: 1.01 }, gold: 1100,
        blurb: "Cavaliers take the long traverses at a gallop. Only at the hairpins do two lanes pass in one tower's reach — build there, and post your knights two deep.",
      },
      {
        id: "wardenmoor", name: "Warden Moor", realm: "wardenmoor", short: "Warden Moor",
        window: { from: 10, to: 28, count: 25, waves: IW.wardenmoor, tough: 1 }, gold: 1150,
        blurb: "The bare moor where the wardens drill. The road runs down the moor and straight back up at a gallop; only the strip between sees both lanes, and the old ruined wall runs right through it.",
      },
      {
        id: "ir3", name: "Ironford", realm: "ironford",
        window: { from: 10, to: 29, count: 25, waves: IW.ir3, tough: 0.98 }, gold: 1350,
        blurb: "The river eats half your ground, cavaliers ride the first blocker down, and the siege rams come through the ford anyway.",
      },
      {
        id: "coldwater", name: "Coldwater", realm: "coldwater",
        window: { from: 10, to: 30, count: 25, waves: IW.coldwater, tough: 0.88 }, gold: 1350,
        blurb: "Four bridges, and the siege rams take every one at a walk — nothing slows them, nothing stuns them. A boat moored where the waters meet watches both banks.",
      },
      // ...and the boss, thirty waves deep
      {
        id: "ir5", name: "The Citadel Gate", realm: "citadel", short: "The Citadel",
        window: { from: 10, to: 34, count: 30, waves: IW.ir5, tough: 1.02, boss: true, heroes: 5 }, gold: 1250,
        blurb: "The last mile. The Lord Marshal's banner drives the army faster and harder — cut down the banner.",
      },
];
