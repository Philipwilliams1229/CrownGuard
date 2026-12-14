// Roster pilot, option B (art/briefs/squire-design.md): Aldric's squire, OPEN-FACED. A young man in a plain open
// bascinet (a round steel skull cap with the face showing and a mail aventail round the cheeks and throat), a mail
// shirt under a short red surcoat with a leather belt, mail chausses, leather boots. A small heater shield on his far
// arm in Aldric's colours (red with Aldric's gold chevron), a plain steel arming sword held point-down at his near
// side (steel guard, no gold: less than Aldric). Soldier size on the ladder (art/CHARACTER-DESIGN.md, section 6).
// Idle: a 1-px breath above the belt, the surcoat's back corner swaying a pixel, a blink.
// Literal grids written by scratchpad/sq_b/gen.mjs from hand-placed rows (scratchpad/sq_b/base.txt).

export const NAME = "Aldric's squire, option B: open-faced";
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
  "..........aaaaaa............",  // 5
  ".........admmllwa...........",  // 6
  "........addmmmllwa..........",  // 7
  "........adddmmmdda..........",  // 8
  "........adsSkSSSsa..........",  // 9
  "........adsSaaSasa..........",  // 10
  "........adsSwikisa..........",  // 11
  "........adsSSSkSsa..........",  // 12
  "........aeasSSooSa..........",  // 13
  "........afeeasssa...........",  // 14
  "........aeffffaaa...........",  // 15
  "..aaaaaaeffffhffa...........",  // 16
  ".ahhhffffeffffhfa...........",  // 17
  ".ahhfffaPRafhaRRa...........",  // 18
  ".ahffffaPRRaaRRRa...........",  // 19
  ".aeffffaPRRRRRRraaaaaaaaa...",  // 20
  ".aefffeaPRRRRRrraPPRRRRRa...",  // 21
  "..ahffaaRRRRRrrraPRRGRRra...",  // 22
  "..aeffaaRRRRRrrraRRGRGRra...",  // 23
  ".aeeffaaRRRRRrrraRGRRRGra...",  // 24
  "..aeffaaRRRRrrrraRRRRRrra...",  // 25
  "..aefa.aRRRRrrrraRRRrrrra...",  // 26
  "..amaa..annnGnnnaRRrrrrra...",  // 27
  ".aNNna.aRRRRRrrraRRrrrrra...",  // 28
  ".anNna.aRRRRarrrraRrrrra....",  // 29
  "admmda.aRRRRarrrraarrra.....",  // 30
  ".alma.aRRRRRarrrra.aaa......",  // 31
  ".alma.aRRRRRarrrrra.........",  // 32
  ".alma.aRRRRRarrrrra.........",  // 33
  ".alma.aaaaaaaaaaaaa.........",  // 34
  ".alma..ahfffa.affea.........",  // 35
  ".alma..aefffa.affea.........",  // 36
  ".alma..aeffea.afeea.........",  // 37
  ".alma...almda.ammda.........",  // 38
  ".alma...addda.addda.........",  // 39
  ".alma...aeffa.aefea.........",  // 40
  ".alma...aeffa.aeeea.........",  // 41
  "..aa....aaaaa.aaaaa.........",  // 42
  "........aNnna.aNnna.........",  // 43
  "........annnNaannnNa........",  // 44
  "........aaaaaaaaaaaa........",  // 45
];

const F1 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "............................",  // 3
  "..........aaaaaa............",  // 4
  ".........admmllwa...........",  // 5
  "........addmmmllwa..........",  // 6
  "........adddmmmdda..........",  // 7
  "........adsSkSSSsa..........",  // 8
  "........adsSaaSasa..........",  // 9
  "........adsSwikisa..........",  // 10
  "........adsSSSkSsa..........",  // 11
  "........aeasSSooSa..........",  // 12
  "........afeeasssa...........",  // 13
  "........aeffffaaa...........",  // 14
  "..aaaaaaeffffhffa...........",  // 15
  ".ahhhffffeffffhfa...........",  // 16
  ".ahhfffaPRafhaRRa...........",  // 17
  ".ahffffaPRRaaRRRa...........",  // 18
  ".aeffffaPRRRRRRraaaaaaaaa...",  // 19
  ".aefffeaPRRRRRrraPPRRRRRa...",  // 20
  "..ahffaaRRRRRrrraPRRGRRra...",  // 21
  "..aeffaaRRRRRrrraRRGRGRra...",  // 22
  ".aeeffaaRRRRRrrraRGRRRGra...",  // 23
  "..aeffaaRRRRrrrraRRRRRrra...",  // 24
  "..aefa.aRRRRrrrraRRRrrrra...",  // 25
  "..aefa.aRRRRrrrraRRRrrrra...",  // 26
  "..amaa..annnGnnnaRRrrrrra...",  // 27
  ".aNNna.aRRRRRrrraRRrrrrra...",  // 28
  ".anNna.aRRRRarrrraRrrrra....",  // 29
  "admmda.aRRRRarrrraarrra.....",  // 30
  ".alma.aRRRRRarrrra.aaa......",  // 31
  ".alma.aRRRRRarrrrra.........",  // 32
  ".alma.aRRRRRarrrrra.........",  // 33
  ".alma.aaaaaaaaaaaaa.........",  // 34
  ".alma..ahfffa.affea.........",  // 35
  ".alma..aefffa.affea.........",  // 36
  ".alma..aeffea.afeea.........",  // 37
  ".alma...almda.ammda.........",  // 38
  ".alma...addda.addda.........",  // 39
  ".alma...aeffa.aefea.........",  // 40
  ".alma...aeffa.aeeea.........",  // 41
  "..aa....aaaaa.aaaaa.........",  // 42
  "........aNnna.aNnna.........",  // 43
  "........annnNaannnNa........",  // 44
  "........aaaaaaaaaaaa........",  // 45
];

const F2 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "............................",  // 3
  "..........aaaaaa............",  // 4
  ".........admmllwa...........",  // 5
  "........addmmmllwa..........",  // 6
  "........adddmmmdda..........",  // 7
  "........adsSkSSSsa..........",  // 8
  "........adsSaaSasa..........",  // 9
  "........adsSwikisa..........",  // 10
  "........adsSSSkSsa..........",  // 11
  "........aeasSSooSa..........",  // 12
  "........afeeasssa...........",  // 13
  "........aeffffaaa...........",  // 14
  "..aaaaaaeffffhffa...........",  // 15
  ".ahhhffffeffffhfa...........",  // 16
  ".ahhfffaPRafhaRRa...........",  // 17
  ".ahffffaPRRaaRRRa...........",  // 18
  ".aeffffaPRRRRRRraaaaaaaaa...",  // 19
  ".aefffeaPRRRRRrraPPRRRRRa...",  // 20
  "..ahffaaRRRRRrrraPRRGRRra...",  // 21
  "..aeffaaRRRRRrrraRRGRGRra...",  // 22
  ".aeeffaaRRRRRrrraRGRRRGra...",  // 23
  "..aeffaaRRRRrrrraRRRRRrra...",  // 24
  "..aefa.aRRRRrrrraRRRrrrra...",  // 25
  "..aefa.aRRRRrrrraRRRrrrra...",  // 26
  "..amaa..annnGnnnaRRrrrrra...",  // 27
  ".aNNna.aRRRRRrrraRRrrrrra...",  // 28
  ".anNna.aRRRRarrrraRrrrra....",  // 29
  "admmda.aRRRRarrrraarrra.....",  // 30
  ".alma.aRRRRRarrrra.aaa......",  // 31
  ".alma.aRRRRRarrrrra.........",  // 32
  ".alma.aRRRRRarrrrrra........",  // 33
  ".alma.aaaaaaaaaaaaaa........",  // 34
  ".alma..ahfffa.affea.........",  // 35
  ".alma..aefffa.affea.........",  // 36
  ".alma..aeffea.afeea.........",  // 37
  ".alma...almda.ammda.........",  // 38
  ".alma...addda.addda.........",  // 39
  ".alma...aeffa.aefea.........",  // 40
  ".alma...aeffa.aeeea.........",  // 41
  "..aa....aaaaa.aaaaa.........",  // 42
  "........aNnna.aNnna.........",  // 43
  "........annnNaannnNa........",  // 44
  "........aaaaaaaaaaaa........",  // 45
];

const F3 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "............................",  // 3
  "............................",  // 4
  "..........aaaaaa............",  // 5
  ".........admmllwa...........",  // 6
  "........addmmmllwa..........",  // 7
  "........adddmmmdda..........",  // 8
  "........adsSkSSSsa..........",  // 9
  "........adsSSSSSsa..........",  // 10
  "........adsSaaSasa..........",  // 11
  "........adsSSSkSsa..........",  // 12
  "........aeasSSooSa..........",  // 13
  "........afeeasssa...........",  // 14
  "........aeffffaaa...........",  // 15
  "..aaaaaaeffffhffa...........",  // 16
  ".ahhhffffeffffhfa...........",  // 17
  ".ahhfffaPRafhaRRa...........",  // 18
  ".ahffffaPRRaaRRRa...........",  // 19
  ".aeffffaPRRRRRRraaaaaaaaa...",  // 20
  ".aefffeaPRRRRRrraPPRRRRRa...",  // 21
  "..ahffaaRRRRRrrraPRRGRRra...",  // 22
  "..aeffaaRRRRRrrraRRGRGRra...",  // 23
  ".aeeffaaRRRRRrrraRGRRRGra...",  // 24
  "..aeffaaRRRRrrrraRRRRRrra...",  // 25
  "..aefa.aRRRRrrrraRRRrrrra...",  // 26
  "..amaa..annnGnnnaRRrrrrra...",  // 27
  ".aNNna.aRRRRRrrraRRrrrrra...",  // 28
  ".anNna.aRRRRarrrraRrrrra....",  // 29
  "admmda.aRRRRarrrraarrra.....",  // 30
  ".alma.aRRRRRarrrra.aaa......",  // 31
  ".alma.aRRRRRarrrrra.........",  // 32
  ".alma.aRRRRRarrrrra.........",  // 33
  ".alma.aaaaaaaaaaaaa.........",  // 34
  ".alma..ahfffa.affea.........",  // 35
  ".alma..aefffa.affea.........",  // 36
  ".alma..aeffea.afeea.........",  // 37
  ".alma...almda.ammda.........",  // 38
  ".alma...addda.addda.........",  // 39
  ".alma...aeffa.aefea.........",  // 40
  ".alma...aeffa.aeeea.........",  // 41
  "..aa....aaaaa.aaaaa.........",  // 42
  "........aNnna.aNnna.........",  // 43
  "........annnNaannnNa........",  // 44
  "........aaaaaaaaaaaa........",  // 45
];

export const CLIPS = {
  idle: { ms: 1600, frames: [F0, F1, F2, F3] },
};
