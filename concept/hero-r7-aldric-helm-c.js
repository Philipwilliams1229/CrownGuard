// Hero style round 7, Sir Aldric's helmet, design C "the artist's own" (art/briefs/hero-style.md, "# Round 7"): a WINGED
// HELM. concept/hero-r5-aldric-base.js with only the head's gear changed (BODY below is the base's grid untouched; HELM is
// laid over it): a broad round steel skull with a raised keel (lit left plane, shaded right plane), a gold brow band, a
// gold boss at each temple, and from each boss a red feathered wing swept up and back (his red plume, redesigned as the
// helm's own shape); plain cheek plates frame the open face. Face, body, hands and the idle's rhythm are the base's.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, round 7 helmet C (winged helm)";
export const NOTE = "Helmet C, the artist's own: a winged helm. A broad round steel skull with a keel, a gold brow band, and two red feathered wings swept up and back from gold temple bosses: his red plume turned into the helmet's own silhouette. The face is the approved face 2, open under the band.";

export const LEGEND = {
  // steel plate (and the blade): deep, shade, body (today's #98a2b6 family), lit, shine; line
  A: "#4a5168", B: "#707a92", C: "#9ca6bb", D: "#c8d0de", E: "#f4f7fb", a: "#20243a",
  // gold trim: deep, shade, body, lit, shine; line
  F: "#7a5418", G: "#ad822c", H: "#d9b24a", I: "#f6d870", J: "#fff3bc", f: "#382208",
  // red cloth (surcoat, cape, plume, shield field): deep, shade, body, lit, shine; line
  K: "#5c1428", N: "#8c2236", O: "#ba3444", P: "#dc5460", Q: "#f2888a", k: "#30081a",
  // skin: deep, shade, body, lit; line
  U: "#9a5a46", R: "#c4866a", S: "#e8b990", T: "#f8d6b4", r: "#552a22",
  // leather (belt, grip): deep, body, lit; line
  V: "#2e1c12", W: "#5a3c28", X: "#86603e", v: "#1a0f08",
  // mail coif: deep, shade, body, lit
  Y: "#3c4256", Z: "#5a6176", b: "#7c849a", c: "#a0a8bb",
  // eyes: white, iris, pupil; brows / hair: body, shade; mouth
  e: "#f6f2ea", p: "#3c4c7c", q: "#141020", s: "#6a4428", t: "#3c2416", u: "#9c4840",
};

const BODY = [
  "........................................................",  // 0
  "........................................................",  // 1
  "........................................................",  // 2
  ".........................kkkkkkkkkk.....................",  // 3
  "........................kQQQQQPPOOOkk...................",  // 4
  "........................kOPPQPPOOPONk...................",  // 5
  ".........................kOOOOONNNOONkk.................",  // 6
  ".........................aaafffOOkONPONk................",  // 7
  ".......................aaEDEBffak.kONONk................",  // 8
  "......a...............aDEEDEBCCBa.kONNNk................",  // 9
  "......aa.............aDEEDDDBCCBBa.kkkk.................",  // 10
  "......aEa............aEEEDDDBCCBBa......................",  // 11
  "......aDEa..........afIJIIHHHHHGGFf.....................",  // 12
  "......aDEa..........afHHHHHHGGGJFFf.....................",  // 13
  "......aBDa..........aCsRRRRssRUaBAa.....................",  // 14
  ".......aCEa.........aCttSSttttRaBAa.....................",  // 15
  ".......aCEa.........aCtqTSeqtSRaBAa.....................",  // 16
  ".......aBCE.........aCepTSepeSRaBAa.....................",  // 17
  "........aCEa........aCSSTRSSSRUaBAa.....................",  // 18
  "........aCEa........aCSSSRSSSRUaBAa.....................",  // 19
  ".........BCEa.......aaSSUuuRRUaaAAa.....................",  // 20
  ".........aCEa........arSTTRUraaZZa......................",  // 21
  ".........aCDa........acccbbbbbZZYaaaaa..................",  // 22
  "..........aCEa...aaaaaYYbbbbZZaaaDEDDCaa................",  // 23
  "..........aCEa..aEEDDaDDZYYDBaCaEEDDCCBa................",  // 24
  "..........aBCEaaEDDCCJDDDDDDBCaEDDCCCEBBa...............",  // 25
  "...........aCEaaDCCCCaDDDDDDBCaDCCCCCBBAa...............",  // 26
  "...........aCDaaIICCBaDfHHGDBkaICCCBBBAGa...............",  // 27
  "............aCEaaaHHHaDfIPPPOOGaABBBAAAaCBa.............",  // 28
  "............aCEaaCCBBaCkIIPHOGkkkkkkkkkkkkBa............",  // 29
  "............aBDEaDCBAaCkIIHHHGJJJIIIIIIHHHkCa...........",  // 30
  ".............aDfIaCBAaCkHGGGGFJQQQQQPPOOOHkDBa..........",  // 31
  "............ffIIHaCBAaakHOOOFkJQQQQPPPOOOHkCAa..........",  // 32
  "...........fIHHGaBAAAaakHOOOFkIQQIQIPIOONHkaa...........",  // 33
  "...........fGGfWEEDDCaakHOOOFkIQQIHIHGOONHk.............",  // 34
  "............ffaaDDCCBaOkHOONFkIQQHHHGGOONHk.............",  // 35
  "................aCBBAavvfIIfvkIHPGGGGFOONGk.............",  // 36
  ".................avWvOvvfHGfvkIPPPPPOOONNGkk............",  // 37
  "..................vWvOkQQPPPOkHHPPPHOOONGGkk............",  // 38
  "..................fIfkPPNPPOOOkNPPPGOONNGkKk............",  // 39
  "..................fGfkPPNPOOkOkNOOOGOONNGkOKk...........",  // 40
  "...................fNkPPNOOOkOkNHOOFOONGGkNKk...........",  // 41
  "...................kkIIIIHHHkHHkHOOOONNFkKKNk...........",  // 42
  "...................kkkkkkkkkkkkkGGOOONFFkKKNKk..........",  // 43
  "...................kNaDDDCaNNNaDkGGONFFkKKKKNk..........",  // 44
  "...................kNaCCCBaNNNaCCkGOFFkKKKKKNk..........",  // 45
  "...................kaCBaaaNNNNaCCkFFFkKNKKKKKk..........",  // 46
  "...................kaffBBaNNNNaBaakFFkKNKKKKKNk.........",  // 47
  "...................ffIHffNNNNNafffGkkKKKNKKKKNk.........",  // 48
  "...................fIHHHGfNNNffIHHGfKKKKNKKKKKk.........",  // 49
  "...................ffHGffNNNNfIHHGGfKKKKNKKKKKk.........",  // 50
  "...................aDffBaNNNNNfffffKKKKKKNKKKKk.........",  // 51
  "...................aDCCBaNNNNNaDCCaKKKKKKNKKKKKk........",  // 52
  "...................aDCBaNNNNNNaDCCaKKKKKKNKKKKKk........",  // 53
  "...................aDCBaNNNNNNaDCCaKKKKKKNKKKKKk........",  // 54
  "...................aDCBaNNNNNNNaCCaKKKKKKKKKKKKk........",  // 55
  "...................aDCBakkkkNNNaCBakkkkkKKKKkkk.........",  // 56
  "...................aCCBa....aaaaaaa.....kkkk............",  // 57
  "................aaaaaaaa...aEDDCCCBa....................",  // 58
  "...............aEDDCCCBa...aDBBCCBBa....................",  // 59
  "...............aDDBBCBBa..aCCCCBBBAa....................",  // 60
  "..............aCCCCCBBAAa.aaaaaaaaaaa...................",  // 61
  "..............aaaaaaaaaaa...............................",  // 62
];

// the helmet, one stamp laid at (14, 1): "_" empties the base's old cap and plume, "." keeps the base (the face)
const HELM = [
  "_________________________ff___",  // 1
  "__ff____________________fJIf__",  // 2
  "_fJIf__________________fJIHf__",  // 3
  "_fIIHf____aaaaaaa_____fJIHGf__",  // 4
  "__fIHGf_aaDEEDCCBaa__fJIHGf___",  // 5
  "__ffIHGfDDEEECCCBBBafJIHHff___",  // 6
  "__fJIHGGfEEDECCCBBBAfIIHGIf___",  // 7
  "__fIIHGGfEDDECCCBBBfJIHHGf____",  // 8
  "___fIHGGfDDDECCCBBBfIIHGff____",  // 9
  "___ffIHGfDDDDCCBBBfJIHGGIf____",  // 10
  "____fHGfCCCCCBBBBAAfHHGGf_____",  // 11
  "_____fIJIIIfQOfHHGGGFf________",  // 12
  "_____fHHHHHfONfGGGFFFf________",  // 13
  "......aD.........aCBAa........",  // 14
  ".....aDC.........aCBAa........",  // 15
  ".....aDC.........aCBAa........",  // 16
  ".....aDC.........aCBAa........",  // 17
  ".....aCC.........aBBAa........",  // 18
  ".....aCC.........aBBAa........",  // 19
  "......aa.........aaBAa........",  // 20
  "..................ZZa.........",  // 21
];
const BASE = put(BODY, 14, 1, HELM);

// ---- the idle loop (the base's): a breath (everything above the hem down a pixel), the cape's hem sways, a glint runs
// up the near wing, a glance aside and a blink ----
const breath = (g) => shift(g, 0, 43, 0, 1);
// a glint on the near wing's leading edge (gold wings do not flutter): two shine pixels, higher on the second call
const wing = (g, dy = 0, hi = 0) => (hi ? put(g, 38, 3 + dy, [".J", "J."]) : put(g, 35, 7 + dy, ["JJ"]));
// the cape's back edge swings a pixel out; the column it leaves is refilled from BASE so no hole opens
const hem = (g) => {
  const moved = nudge(g, 42, 40, 48, 58, 1, 0);
  return put(moved, 42, 40, BASE.slice(40, 59).map((r) => r[42]));
};
// the blink: both lids down, the lash line where the irises were (far eye 2 px, near eye 3 px)
const blink = (g) => put(g, 22, 16, ["SS..SSS", "tt..ttt"]);
// the expression beat: a glance off to screen-left, down the road he faces (both irises move left)
const glance = (g) => put(g, 22, 16, ["qq..qqt", "pe..pee"]);

export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, breath(BASE), wing(breath(BASE), 1), glance(hem(wing(BASE, 0, 1))), glance(hem(BASE)), blink(BASE)] },
};
