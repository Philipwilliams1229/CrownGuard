// Hero style round 2 (art/briefs/hero-style.md, "O1, O2 and O3"): Captain Hale of the Watch, attempt O3,
// "the detailed RPG style". An old soldier turned three-quarters to our right, chest out, his near fist round the
// grounded halberd and the far one on his hip. Lit as today's figure is: one sun from the upper left, a lit top /
// left edge, the body tone, a shaded right / underside, a bright shine on the steel, a dark tinted one-pixel line.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Captain Hale, attempt O3";
export const NOTE = "The old captain in a three-quarter turn, weight on his back foot, one fist round the grounded halberd and the other on his hip: sallet and tall red crest, a bristling grey moustache under knotted brows, spiked pauldrons, a cross strap, a navy tabard with a gold hem over a navy cloak lined red. Today's light: lit upper-left edges, shaded right and under, white shine on the steel.";
export const LEGEND = {
  // steel (sallet, plate, pauldrons, greaves, the halberd's iron): line, deep, shade, base, light, shine
  A: "#20243a", B: "#4a5270", C: "#6e7894", D: "#98a2b8", E: "#c6cedf", F: "#f4f7fc",
  // mail aventail (line A): deep, shade, base, light
  M: "#3a4058", N: "#565e7a", O: "#767e9a", P: "#9aa2ba",
  // navy tabard: line, deep, shade, base, light, highlight
  n: "#0c1230", o: "#182a58", p: "#22397a", q: "#2f4f9c", r: "#4370c0", s: "#6a96e0",
  // navy cloak, a tone under the tabard: line, deep, shade, base, light
  t: "#0a0f26", u: "#141f42", v: "#1c2c58", w: "#263c70", x: "#33508e",
  // red (crest, tassel, cloak lining): line, deep, shade, base, light, highlight
  R: "#3c0a14", S: "#7a1a26", T: "#a82632", U: "#d23a3c", V: "#ee6650", W: "#ffa080",
  // gold (brow band, buckles, hem): line, deep, shade, base, light, highlight
  G: "#4a3008", H: "#8a6418", I: "#bc9228", J: "#e6bc48", K: "#f6dc7c", L: "#fff6c8",
  // skin: line, deep, shade, base, light
  a: "#4a2418", b: "#a2624a", c: "#c88c6a", d: "#e4b08a", e: "#f6d2ae",
  // grey moustache and brows: line, deep, shade, base, light, highlight
  f: "#34302e", g: "#6c6862", h: "#8e8a84", i: "#b2aea6", j: "#d6d2ca", k: "#f4f2ec",
  // leather (belt, cross strap, boots; the haft's line): line, deep, shade, base, light
  1: "#1e120a", 2: "#3c2618", 3: "#54361f", 4: "#744c2c", 5: "#9a6a40",
  // the halberd's ash haft: deep, shade, base, light
  6: "#4c3018", 7: "#6c4628", 8: "#8a5e36", 9: "#b0804c",
  // the eyes: white, iris / pupil, the lid's dark
  Q: "#f2eee6", X: "#2c3652", Z: "#1a1020",
};
const BASE = [
  "............................................",
  "........AA.........RRRRRRRRRRRR.............",
  "........AA.......RRVVVVVVVUUUTTRR...........",
  "........AA......RVVVVVVVVVUUUTTTR...........",
  "......AAEDA....RVVVVTVVTVVTUTSTTR...........",
  "....AACFEDA....RVUVUUUUTTUSSTSSSR...........",
  "...AEDCFEDBAA.RUVURAAAEFFEAAAAAAR...........",
  "..AFEDCFEDBAAAUTVR.AAEAAAAAAAAAAA...........",
  "..AEDDCFEDA..AUUR.AKKKKKKKKJJJIIHG..........",
  "..AEDCBFEDA..AUUT.AAAAAAAAAAAAAAAA..........",
  "..AEDCBFEDA...RUTAEEAACCCCBBBBBBBA..........",
  "...ADCBFEDA...RSTADAAbbbbbbbbbbbba..........",
  "....AABEEDA...AAACA.Acijihcddcjica..........",
  "......ABFB1....AAAAAAcdghiiedhgcca..........",
  ".......1AB1......APOAddQXXcecQXcca..........",
  "......RVSA1...A..APOAdeQXXdebQXdca..........",
  ".....RTUSA1...AA.APOAdddcddebddcba..........",
  ".....RTS111....AAAPOAhjkkjjiijjihf.A........",
  ".....RUT181....ABAAAAfhjiihhghhgf.AA........",
  "....RVUT181.....AFEECacddcbbcdca..AA........",
  "....RVUS181...AAEEDDCDBadddcbbaMAAEA........",
  ".....RR1981..AEFEDDCCBBAPPOOENNMMADDA.......",
  ".......1981..BBBBBBBBABAPPOOECMBBBBBAA......",
  ".......1981..ADEDDCCBBBAOONNECMAEDDCBA......",
  ".......1981..AFFFFEEDB1111AADCADDDCBBA......",
  ".......1981..ACCCBBBBA45511ADCBBDBBBA.......",
  ".......1981..AFEDCBBDDA41LH1DCBBBBBDBt......",
  ".......1981..AFEDCBBDDDA1IH1DBABBBBEDA......",
  ".......1111..AFDDCBBCDDDAA15CB2ABBBFBA......",
  ".......AFFEAAFEBBBttBBBBBBA45542AtRBFFA.....",
  "......AFEDCBBEDBBtxtFFFFFFFA45542ARFEDA.....",
  "......AEEDCBBDCBtxxtEEEFFFEEA45542RFCBA.....",
  "......ADDCBAAtttxxxxtAAAAAAAAA4441EBDBt.....",
  ".......ACBA..txxxxxt5555551LLH141FEDBRt.....",
  ".......1111..txxxxxt4444441IHH11DEDCBRtt....",
  ".......1981..txxxxtrnnnnnnnnnnnnnEDBRStt....",
  ".......1981..txxxxtrqrrrrrrrqqpqpnCRUStt....",
  ".......1981..txxxxtrqrrrrrrrrppqqonRUStt....",
  ".......1981..txxxtrrqrrrrqrrqppqqooRUUSt....",
  ".......1981.twxxxtrrqrrrrqrrrppqqooRUUSt....",
  ".......1981.twxxxtrrqqrrrqrrrooqqooRUUSt....",
  ".......1981.twxxxtnnnnnnnnnnnnnnnnnnRUStt...",
  ".......1981.twxxtLLLLLLLLLLKKKKJJJJIHRStt...",
  ".......1981.twxxtKJJKKKKJJJIIIIHHHHHHRStt...",
  ".......1981.twxxxttAAAAAAttAAAAAtttRRUStt...",
  ".......1981.twxxxxtPPPONMttAAAAAtwtUUUStt...",
  ".......1981.twxxxxtAAAAAAttFFFECtwtUUUStt...",
  ".......1981.twxxxxtFFFFECtEEFEDCBtutUUUSt...",
  ".......1981.twxxxtEEFEDDCBBDEDCBBtutUUUSt...",
  ".......1981.twxxxtDDEDDCBBtDCBBBtwutUUUStt..",
  ".......1981.twxxxxtDCCBBBttFFFEBtwutUUUStt..",
  ".......1986txwxxxxtFFFEDBttFFEDBtwutUUUStt..",
  ".......1986txwxxxxtFFEDCBttFFEDBtwuvtUUStt..",
  ".......1986txwxxxxtFFEDCBttAAAAAtwuvtUtttt..",
  ".......1986txwxxxxtAAAAAAtt555554tttttt.....",
  ".......1986tttxxxt55555542t5555541..........",
  ".......1111...ttt555544331.15554431.........",
  ".......AFEA.....1555443321.145443221........",
  ".......AFDA....14454433221..11111111........",
  "........AA.....11111111111..................",
];
// ---- the idle: a breath, a blink, the crest's tail and the tassel stirring a pixel ----
// head and shoulders sink 1 px onto the chest (the halberd and the fist on it stay put; the hook's tip is put back)
const breathe = (g) => put(nudge(g, 13, 0, 43, 24, 0, 1), 13, 6, BASE.slice(6, 11).map((r) => r[13]));
const blink = (g) => put(g, 23, 15, ["ccc.....cc", "bbb.....bb"]);   // run AFTER breathe: the eyes sit 1 px lower
const crestTip = (g) => nudge(g, 14, 9, 17, 11, -1, 0);                // the horsehair's tail swings back a pixel
const tassel = (g) => nudge(g, 3, 18, 6, 22, -1, 0);                   // the tassel's end swings out from the haft
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, tassel(BASE), breathe(tassel(BASE)), breathe(crestTip(BASE)), blink(breathe(crestTip(BASE))), crestTip(BASE)] },
};
