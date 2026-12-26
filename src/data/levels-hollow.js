// ============ THE HOLLOWFEN: ITS LEVELS ============
// The chapter's levels in marching order (see campaign.js for what the
// fields mean). Waypoints on the continent map live in mapLayout.js.
// Fifteen levels: seven twenty-wave levels to learn the fen, seven of
// twenty-five to hold it, and a thirty-wave boss (the four added 2026-10-03
// take windows between their neighbours').
// Every wave is written by hand in waves-hollow.js (2026-12-22): `from` / `to` only set how tough the bodies are and
// what a held wave pays, `tough` is the last wave's extra hide, eased in over the level.
import { HOLLOW_WAVES as WV } from "./waves-hollow.js";
export const HOLLOW_LEVELS = [
      // seven twenty-wave levels to learn the fen...
      {
        id: "hl1", name: "The Grave Road", realm: "graveroad", short: "Grave Road",
        // war-waves 1-12 -> 2-13 (owner, 2026-11-09: "way too easy")
        window: { from: 2, to: 13, count: 20, waves: WV.hl1, tough: 3 }, gold: 400,
        blurb: "Across the strait and into the fen, and the dead walking its causeway in floods. They are worth almost nothing — and there are so, so many.",
      },
      {
        id: "saltgrave", name: "Saltgrave Strand", realm: "saltgrave", short: "Saltgrave",
        window: { from: 2, to: 14, count: 20, waves: WV.saltgrave, tough: 2.4 }, gold: 450,
        blurb: "The fen's grey shore, where the strait gives back what it drowned. Barrow archers walk behind the bones now and loose at your knights from the strand, something with a needle walks among them, and tonight the moon comes up red: what steel knocks down gets up again.",
      },
      {
        id: "hl2", name: "The Sunken Causeway", realm: "sunkencauseway", short: "Causeway",
        window: { from: 3, to: 16, count: 20, waves: WV.hl2, tough: 1.65 }, gold: 500,
        blurb: "Black water either side, and the first wraiths drifting over your blockers. Steel breaks their shield, but only magic and holy blows touch what is behind it. The dry ground is all there is.",
      },
      {
        id: "bellmarsh", name: "Bellmarsh", realm: "bellmarsh",
        window: { from: 4, to: 17, count: 20, waves: WV.bellmarsh, tough: 2.3 }, gold: 550,
        blurb: "Every standing stone here rings when struck, and the court has struck them all. A bell walks in the thick of the flood here, and every toll pulls ten more Risen out of the road. Silence the caller.",
      },
      {
        id: "stillmere", name: "The Stillmere", realm: "stillmere", short: "Stillmere",
        window: { from: 5, to: 20, count: 20, waves: WV.stillmere, tough: 2.05 }, gold: 550,
        blurb: "Three shores of a mere so still it shows no stars, and hardly a tower's width of dry ground along any of them. Moor a River Watch on the black water — it sees the whole road, and the crypt wardens walking it behind their stone lids.",
      },
      {
        id: "lanternfen", name: "The Lantern Fen", realm: "lanternfen", short: "Lantern Fen",
        window: { from: 5, to: 20, count: 20, waves: WV.lanternfen, tough: 1.9 }, gold: 550,
        blurb: "Corpse-lights dance over a black creek winding out to the western sea. Its loops have eaten the best ground — fight from the necks of land inside them, and never let the swollen ones reach your knights: they burst.",
      },
      {
        id: "abbeymere", name: "Abbeymere", realm: "abbeymere",
        window: { from: 6, to: 21, count: 20, waves: WV.abbeymere, tough: 2.3 }, gold: 550,
        blurb: "An abbey the fen drowned to the bell-tower. Its mere fills the cloister walks, and the monks walk the road around it, stitched together; cut one down and it comes apart running. The necromancers who did the stitching walk behind, and what you fell gets up for them; the garth in the middle holds one hall, and it sees every lane.",
      },
      // ...seven twenty-five-wave levels to hold it...
      {
        id: "hl3", name: "Wightwood", realm: "wightwood", labelAbove: true,
        // the Head Necromancer's level (art/briefs/mini-bosses.md): he leads the last wave, Ysolde rides along
        window: { from: 6, to: 23, count: 25, waves: WV.hl3, tough: 2.4, heroes: { n: 2, with: "ysolde" },
          lieut: { type: "headnecro", guard: [["wraith", 4, 1500], ["skeleton", 20, 180]] } }, gold: 600,
        weather: { kind: "bloodmoon", strength: 0.9 },
        blurb: "A drowned forest of white trees. Plague ghasts burst over your line here — kill them far from your knights, or regret it.",
      },
      {
        id: "drownholm", name: "Drownholm", realm: "drownholm",
        window: { from: 7, to: 25, count: 25, waves: WV.drownholm, tough: 1.9 }, gold: 750,
        blurb: "A village the fen took back, and six bridges over the Weepwater's two arms. Crypt wardens take them like doors they own; the islands between are all the ground you get, and a widow walks the lanes: when she screams, your line lets go.",
      },
      {
        id: "barrowdowns", name: "The Barrowdowns", realm: "barrowdowns", short: "Barrowdowns",
        window: { from: 7, to: 26, count: 25, waves: WV.barrowdowns, tough: 1.85 }, gold: 800,
        blurb: "The high downs at the fen's far edge, the old kings' barrows shoulder to shoulder. Dry ground at last — but the mounds sit on the best of it, and every one of them is open. The old kings come out of them one at a time, crowned, and drink what they strike.",
      },
      {
        id: "hl4", name: "The Cairnfields", realm: "cairnfields", short: "Cairnfields", labelAbove: true,
        // gold 750 → 850 (Sept 2026, provisional): a new hall now holds its fire
        // while it is built, and the sim's wave-16 emergency build lost the map;
        // 850 wins it on all six seeds tried. The owner will check it in playtest.
        window: { from: 8, to: 27, count: 25, waves: WV.hl4, tough: 1.8 }, gold: 850,
        blurb: "Every cairn a door, and gravecallers ringing them open, two at a time. The flood has a source: silence the bells.",
      },
      {
        id: "reedmaze", name: "The Reedmaze", realm: "reedmaze", short: "Reedmaze",
        window: { from: 9, to: 29, count: 25, waves: WV.reedmaze, tough: 1.5 }, gold: 700,
        blurb: "A road that loses itself in the reeds, and a bog pool in every pocket between its lanes. Grave amalgams wade through it all; find the dry islands and fight from those.",
      },
      {
        id: "lichgate", name: "The Lichgate", realm: "lichgate", short: "Lichgate",
        window: { from: 9, to: 30, count: 25, waves: WV.lichgate, tough: 1.55 }, gold: 1150,
        blurb: "The crypt hill under the throne, the last dry ground before it. The shortest road in the chapter, and the court marching it at a run — everything rides on the field inside the hook.",
      },
      {
        id: "deadweir", name: "The Dead Weir", realm: "deadweir", short: "Dead Weir",
        window: { from: 10, to: 31, count: 25, waves: WV.deadweir, tough: 1.4 }, gold: 1100,
        blurb: "The Blackwater pours through the weir the drowned kingdom built. The road crosses it once, over three sluice bridges side by side — the last place to hold before the throne.",
      },
      // ...and the boss, thirty waves deep
      {
        id: "hl5", name: "The Throne of Dust", realm: "thronedust", short: "Throne of Dust",
        window: { from: 11, to: 34, count: 30, waves: WV.hl5, tough: 1.5, boss: true, heroes: 3 }, gold: 1100,
        blurb: "The drowned throne itself. Crypt wardens, amalgams that will not stay dead — and the Hollow King, calling his court out of the ground.",
      },
];
