// ============ THE RIMEWATER: ITS LEVELS ============
// The second chapter (2026-12-21; it was the fourth): the Rime Clans' frigid
// sea country, north and east of the vale. Fifteen levels in marching order on
// the same shape as the other chapters: seven twenty-wave levels, seven of
// twenty-five, and a thirty-wave boss (the Rime Jarl). Waypoints live in
// mapLayout.js; the boards are in realms-rime-a/b/c.js (five each).
// More water than any chapter: nine coastal boards (seven of them beach a
// longship mid-level — `landings` on the realm), three rivers, two meres and
// one dry board. Weather is the blizzard (weather-plan.js, by place in the
// chapter). Every wave is written by hand (waves-rime.js; `tough` = how much tougher the last wave's bodies are), sized by
// playing it with scripts/player/: art/briefs/balance-rime.md.
import { RIME_WAVES as RW } from "./waves-rime.js";

export const RIME_LEVELS = [
      // seven twenty-wave levels along the north shore and down its eastern side...
      { id: "frostwake", name: "Frostwake Strand", realm: "frostwake", short: "Frostwake",
        window: { from: 1, to: 12, count: 20, waves: RW.frostwake, tough: 1.9 }, gold: 450,
        blurb: "First sight of the Rimewater's black shore. The road walks the head of a sheltered cove — and halfway along it the first longship runs up the sand behind your towers." },
      { id: "icefjord", name: "Ice-Fjord", realm: "icefjord",
        window: { from: 2, to: 14, count: 20, waves: RW.icefjord, tough: 2.15 }, gold: 500,
        blurb: "A glacier river runs west between the first two lanes, a creek at its head and a fjord at its mouth. Bank halls reach both lanes — and something long swims beneath them." },
      { id: "skerryway", name: "The Skerry Way", realm: "skerryway", short: "Skerry Way",
        window: { from: 3, to: 15, count: 20, waves: RW.skerryway, tough: 1.35 }, gold: 550,
        blurb: "A shelf of snow under a black sea. The road zigzags four times between strand and snowfield, and the deep things hunt along every northern turn." },
      { id: "whalebone", name: "Whalebone Bay", realm: "whalebone", short: "Whalebone",
        window: { from: 4, to: 16, count: 20, waves: RW.whalebone, tough: 1.75 }, gold: 600,
        blurb: "A whaling bay ribbed with old bones. The road comes down to the water twice, and the raiders may beach on either strand — early, behind your first towers, or late, by the gate." },
      { id: "wolfsound", name: "Wolfsound", realm: "wolfsound",
        window: { from: 5, to: 17, count: 20, waves: RW.wolfsound, tough: 1.65 }, gold: 650,
        blurb: "A narrow sound where the wolf-riders muster. The road rounds its head, and the longships run up it and beach behind your line — mid-march." },
      { id: "sealrocks", name: "The Seal Rocks", realm: "sealrocks", short: "Seal Rocks",
        window: { from: 5, to: 18, count: 20, waves: RW.sealrocks, tough: 1.75 }, gold: 700,
        blurb: "Two coves split by the seal rocks, and the road comes down to both. Every longship picks one — watch the water to see which." },
      { id: "saltreach", name: "Saltreach", realm: "saltreach",
        window: { from: 6, to: 20, count: 20, waves: RW.saltreach, tough: 1.5 }, gold: 750,
        blurb: "A long shore under the ice cliffs. The march starts dry; its last mile runs the tideline to your gate, where the kraken hunts whoever stands near the water." },
      // ...seven of twenty-five through the high snow to the eastern ness...
      { id: "glacierfoot", name: "Glacier Foot", realm: "glacierfoot", short: "Glacier Foot",
        // the Shield-maiden's level (art/briefs/mini-bosses.md): she leads the last wave, Sir Aldric rides along
        window: { from: 6, to: 22, count: 25, waves: RW.glacierfoot, tough: 2.0, heroes: { n: 2, with: "aldric" },
          lieut: { type: "shieldmaiden", guard: [["berserker", 6, 700]] } }, gold: 800,
        weather: { kind: "blizzard", strength: 0.9 },
        blurb: "Two meltwater channels pour from under the glacier. The road crosses onto the island between them — the best ground on the board, and the serpent's." },
      { id: "runestead", name: "Runestead", realm: "runestead",
        window: { from: 7, to: 24, count: 25, waves: RW.runestead, tough: 1.95 }, gold: 850,
        blurb: "The clans' rune-field on the high snow, far from any water: no ships, nothing in the deep. The road crosses it in four long slants — build in the crooks of the bends." },
      { id: "drakesfell", name: "Drakesfell", realm: "drakesfell",
        window: { from: 8, to: 26, count: 25, waves: RW.drakesfell, tough: 1.4 }, gold: 950,
        blurb: "The drakes left these fells long ago; the owls have them now, and fly straight for your gate. A meltwater river cuts every switchback in two, and something swims under all three bridges." },
      { id: "frostmere", name: "Frostmere", realm: "frostmere",
        window: { from: 8, to: 27, count: 25, waves: RW.frostmere, tough: 1.4 }, gold: 1000,
        blurb: "Black meres too deep to freeze lie in the crooks of the road, right where the towers would stand. Build on the outside of the bends — or put boats on the water." },
      { id: "bergwater", name: "Bergwater", realm: "bergwater",
        window: { from: 9, to: 29, count: 25, waves: RW.bergwater, tough: 1.3 }, gold: 1150,
        blurb: "A lake choked with stranded bergs. The road rings the mere and walks out on a spit into it — the ground you want is water, and only the River Watch can use it." },
      { id: "krakenfirth", name: "Kraken Firth", realm: "krakenfirth", short: "Kraken Firth",
        window: { from: 9, to: 30, count: 25, waves: RW.krakenfirth, tough: 1.42 }, gold: 1400,
        blurb: "A firth no fisher will sail. The road rings its head, every lane in a tentacle's reach — and the longships run up the firth to its very head." },
      { id: "skaldhold", name: "Skaldhold", realm: "skaldhold",
        window: { from: 10, to: 31, count: 25, waves: RW.skaldhold, tough: 1.35 }, gold: 1150,
        blurb: "The skalds' hold above the strand. The road goes the long way round it, and the last landing beaches under your own walls." },
      // ...and the boss, thirty waves deep
      { id: "jarlsfjord", name: "The Jarl's Fjord", realm: "jarlsfjord", short: "Jarl's Fjord",
        window: { from: 11, to: 34, count: 30, waves: RW.jarlsfjord, tough: 1.55, boss: true, heroes: 3 }, gold: 1150,
        blurb: "The Rime Jarl's own fjord. The road dips twice to the shore, his longships beach at either crest — then the war-mammoth comes down the road." },
];
