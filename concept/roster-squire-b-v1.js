// Roster pilot, option B (art/briefs/squire-design.md): Aldric's squire, OPEN-FACED. A young man in a plain open
// bascinet (a round steel skull cap with the face showing and a mail aventail round the cheeks and throat), a mail
// shirt under a short red surcoat with a leather belt, mail chausses, leather boots. A small heater shield on his far
// arm in Aldric's colours (red with Aldric's gold chevron), a plain steel arming sword held point-down at his near
// side (steel guard, no gold: less than Aldric). Soldier size on the ladder (art/CHARACTER-DESIGN.md, section 6).
// Idle: a 1-px breath above the belt, the surcoat's back corner swaying a pixel, a blink.
// Literal grids written by scratchpad/sq_b/gen.mjs from hand-placed rows (scratchpad/sq_b/base.txt).

export const NAME = "Aldric's squire, option B v1 (frozen: the first look the lead reviewed)";
export const NOTE = "A young squire in an open bascinet with a mail aventail, mail under a short red surcoat, a small red shield with Aldric's gold chevron, a plain sword point-down at his side.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // steel (bascinet, sword): dark, mid, light, glint
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  // mail (aventail, sleeves, chausses): dark, body, lit; a duller, darker grey than the plate so it reads as another material
  e: "#3d4556", f: "#5f6979", h: "#8a94a4",
  // red (surcoat, shield): dark, body, lit
  r: "#6e1a28", R: "#a82c3a", P: "#cf4a54",
  // gold (the buckle, the shield's chevron): dark, body
  g: "#9c7426", G: "#d8ac40",
  // leather (belt, gloves, boots): dark, body
  n: "#4b434b", N: "#936e57",
  // skin: dark, body, lit
  s: "#8a5a4c", S: "#b5836a", k: "#d2a486",
  // the eyes: a warm brown iris (its glint is the steel glint, w)
  i: "#5a3a2c",
  // the lips: a muted rose
  o: "#b0605e",
};

const F0 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "............................",  // 3
  "............................",  // 4
  "............................",  // 5
  "............................",  // 6
  "..........aaaaaa............",  // 7
  ".........admmllwa...........",  // 8
  "........adddmmmdda..........",  // 9
  "........adsSkSSSsa..........",  // 10
  "........adsSaaSasa..........",  // 11
  "........adsSwikisa..........",  // 12
  "........adsSSSkSsa..........",  // 13
  "........aeasSSooSa..........",  // 14
  "........afeeasssa...........",  // 15
  "........aeffffaaa...........",  // 16
  "...aaaaeffffhffhfa..........",  // 17
  "..aeeffaPRafhaRafha.........",  // 18
  "..aehffaPRRaaRRRaaaaaaaa....",  // 19
  "..aeefhaPRRRRRRraPPRRRRa....",  // 20
  "...aefhaRRRRRRrraPRRRRra....",  // 21
  "...aeffaRRRRRRrraPRGGRra....",  // 22
  "...aeffaRRRRRrrraRGRRGra....",  // 23
  "...aeffaRRRRRrrraGRRRRGa....",  // 24
  "...aeffaRRRRRrrraRRRrrra....",  // 25
  "...aaaaannnnGnnnaRRrrrra....",  // 26
  "...aNNnaRRRRRrrraRRrrrra....",  // 27
  "...anNnaRRRRrrrrraRrrra.....",  // 28
  "..admmlwaRRRrrrrraarra......",  // 29
  "...almaaRRRRarrrra.aa.......",  // 30
  "...almaaRRRRarrrra..........",  // 31
  "...almaaRRRRarrrra..........",  // 32
  "...almaaaaaaaaaaaa..........",  // 33
  "...alma.aeffa.affea.........",  // 34
  "...alma.ahffa.affea.........",  // 35
  "...alma.aaaaa.aaaaa.........",  // 36
  "...alma.amlda.amdda.........",  // 37
  "...alma.addda.addda.........",  // 38
  "...alma.aaaaa.aaaaa.........",  // 39
  "...alma.aeffa.aefea.........",  // 40
  "....aa..aeefa.aeeea.........",  // 41
  "........aaaaa.aaaaa.........",  // 42
  "........aNnna.aNnna.........",  // 43
  "........annnNa.annnNa.......",  // 44
  "........aaaaaa.aaaaaaa......",  // 45
];

const F1 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "............................",  // 3
  "............................",  // 4
  "............................",  // 5
  "..........aaaaaa............",  // 6
  ".........admmllwa...........",  // 7
  "........adddmmmdda..........",  // 8
  "........adsSkSSSsa..........",  // 9
  "........adsSaaSasa..........",  // 10
  "........adsSwikisa..........",  // 11
  "........adsSSSkSsa..........",  // 12
  "........aeasSSooSa..........",  // 13
  "........afeeasssa...........",  // 14
  "........aeffffaaa...........",  // 15
  "...aaaaeffffhffhfa..........",  // 16
  "..aeeffaPRafhaRafha.........",  // 17
  "..aehffaPRRaaRRRaaaaaaaa....",  // 18
  "..aeefhaPRRRRRRraPPRRRRa....",  // 19
  "...aefhaRRRRRRrraPRRRRra....",  // 20
  "...aeffaRRRRRRrraPRGGRra....",  // 21
  "...aeffaRRRRRrrraRGRRGra....",  // 22
  "...aeffaRRRRRrrraGRRRRGa....",  // 23
  "...aeffaRRRRRrrraRRRrrra....",  // 24
  "...aeffaRRRRRrrraRRRrrra....",  // 25
  "...aaaaannnnGnnnaRRrrrra....",  // 26
  "...aNNnaRRRRRrrraRRrrrra....",  // 27
  "...anNnaRRRRrrrrraRrrra.....",  // 28
  "..admmlwaRRRrrrrraarra......",  // 29
  "...almaaRRRRarrrra.aa.......",  // 30
  "...almaaRRRRarrrra..........",  // 31
  "...almaaRRRRarrrra..........",  // 32
  "...almaaaaaaaaaaaa..........",  // 33
  "...alma.aeffa.affea.........",  // 34
  "...alma.ahffa.affea.........",  // 35
  "...alma.aaaaa.aaaaa.........",  // 36
  "...alma.amlda.amdda.........",  // 37
  "...alma.addda.addda.........",  // 38
  "...alma.aaaaa.aaaaa.........",  // 39
  "...alma.aeffa.aefea.........",  // 40
  "....aa..aeefa.aeeea.........",  // 41
  "........aaaaa.aaaaa.........",  // 42
  "........aNnna.aNnna.........",  // 43
  "........annnNa.annnNa.......",  // 44
  "........aaaaaa.aaaaaaa......",  // 45
];

const F2 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "............................",  // 3
  "............................",  // 4
  "............................",  // 5
  "..........aaaaaa............",  // 6
  ".........admmllwa...........",  // 7
  "........adddmmmdda..........",  // 8
  "........adsSkSSSsa..........",  // 9
  "........adsSaaSasa..........",  // 10
  "........adsSwikisa..........",  // 11
  "........adsSSSkSsa..........",  // 12
  "........aeasSSooSa..........",  // 13
  "........afeeasssa...........",  // 14
  "........aeffffaaa...........",  // 15
  "...aaaaeffffhffhfa..........",  // 16
  "..aeeffaPRafhaRafha.........",  // 17
  "..aehffaPRRaaRRRaaaaaaaa....",  // 18
  "..aeefhaPRRRRRRraPPRRRRa....",  // 19
  "...aefhaRRRRRRrraPRRRRra....",  // 20
  "...aeffaRRRRRRrraPRGGRra....",  // 21
  "...aeffaRRRRRrrraRGRRGra....",  // 22
  "...aeffaRRRRRrrraGRRRRGa....",  // 23
  "...aeffaRRRRRrrraRRRrrra....",  // 24
  "...aeffaRRRRRrrraRRRrrra....",  // 25
  "...aaaaannnnGnnnaRRrrrra....",  // 26
  "...aNNnaRRRRRrrraRRrrrra....",  // 27
  "...anNnaRRRRrrrrraRrrra.....",  // 28
  "..admmlwaRRRrrrrraarra......",  // 29
  "...almaaRRRRarrrra.aa.......",  // 30
  "...almaaRRRRarrrra..........",  // 31
  "...almaaRRRRarrrrra.........",  // 32
  "...almaaaaaaaaaaaaa.........",  // 33
  "...alma.aeffa.affea.........",  // 34
  "...alma.ahffa.affea.........",  // 35
  "...alma.aaaaa.aaaaa.........",  // 36
  "...alma.amlda.amdda.........",  // 37
  "...alma.addda.addda.........",  // 38
  "...alma.aaaaa.aaaaa.........",  // 39
  "...alma.aeffa.aefea.........",  // 40
  "....aa..aeefa.aeeea.........",  // 41
  "........aaaaa.aaaaa.........",  // 42
  "........aNnna.aNnna.........",  // 43
  "........annnNa.annnNa.......",  // 44
  "........aaaaaa.aaaaaaa......",  // 45
];

const F3 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "............................",  // 3
  "............................",  // 4
  "............................",  // 5
  "............................",  // 6
  "..........aaaaaa............",  // 7
  ".........admmllwa...........",  // 8
  "........adddmmmdda..........",  // 9
  "........adsSkSSSsa..........",  // 10
  "........adsSSSSSsa..........",  // 11
  "........adsSaaSasa..........",  // 12
  "........adsSSSkSsa..........",  // 13
  "........aeasSSooSa..........",  // 14
  "........afeeasssa...........",  // 15
  "........aeffffaaa...........",  // 16
  "...aaaaeffffhffhfa..........",  // 17
  "..aeeffaPRafhaRafha.........",  // 18
  "..aehffaPRRaaRRRaaaaaaaa....",  // 19
  "..aeefhaPRRRRRRraPPRRRRa....",  // 20
  "...aefhaRRRRRRrraPRRRRra....",  // 21
  "...aeffaRRRRRRrraPRGGRra....",  // 22
  "...aeffaRRRRRrrraRGRRGra....",  // 23
  "...aeffaRRRRRrrraGRRRRGa....",  // 24
  "...aeffaRRRRRrrraRRRrrra....",  // 25
  "...aaaaannnnGnnnaRRrrrra....",  // 26
  "...aNNnaRRRRRrrraRRrrrra....",  // 27
  "...anNnaRRRRrrrrraRrrra.....",  // 28
  "..admmlwaRRRrrrrraarra......",  // 29
  "...almaaRRRRarrrra.aa.......",  // 30
  "...almaaRRRRarrrra..........",  // 31
  "...almaaRRRRarrrra..........",  // 32
  "...almaaaaaaaaaaaa..........",  // 33
  "...alma.aeffa.affea.........",  // 34
  "...alma.ahffa.affea.........",  // 35
  "...alma.aaaaa.aaaaa.........",  // 36
  "...alma.amlda.amdda.........",  // 37
  "...alma.addda.addda.........",  // 38
  "...alma.aaaaa.aaaaa.........",  // 39
  "...alma.aeffa.aefea.........",  // 40
  "....aa..aeefa.aeeea.........",  // 41
  "........aaaaa.aaaaa.........",  // 42
  "........aNnna.aNnna.........",  // 43
  "........annnNa.annnNa.......",  // 44
  "........aaaaaa.aaaaaaa......",  // 45
];

export const CLIPS = {
  idle: { ms: 1600, frames: [F0, F1, F2, F3] },
};
