// Hero style round 11 (art/briefs/hero-style.md, "# Round 11"; art/HERO-DIRECTION.md): WREN the archer in the new
// hero direction, drawn in Sir Aldric's manner (concept/hero-new-aldric.js): a 34 x 56 grid, about five heads tall, one
// very dark navy line round everything and between every part, three flat tones a material leaning dark, light only in
// small patches on the upper left. Turned three-quarter to screen-right like Aldric. Her gear from the game: the green
// hunting cap with its cream feather (red tip) whose brim shades her face, a flat auburn ponytail, a dagged ranger-green
// mantle with a gold clasp, a yellower green tunic, the quiver's fletchings over her near shoulder and its strap across
// her chest, the near fist on her hip, the longbow planted upright at her far side in her far fist. Two dark pixels of
// eye under the brim; nothing else of a face. Idle: a 1 px breath of everything above the belt, the feather tip sways.
// Literal grids written by scratchpad/new-wren-1/gen.mjs from hand-placed part rows.

export const NAME = "Wren, the new hero direction (version 1)";
export const NOTE = "Wren in Aldric's new style: ranger-green cap, mantle and tunic, auburn ponytail, the feather and fletchings, a longbow planted at her far side, fist on hip; the brim shades a two-pixel face.";

export const LEGEND = {
  a: "#050824",
  c: "#33563f",
  C: "#4c7a55",
  h: "#74a068",
  y: "#46653a",
  Y: "#6e9048",
  z: "#8fac5a",
  n: "#4b434b",
  o: "#6a5250",
  N: "#936e57",
  t: "#4e3e38",
  T: "#7a5f4c",
  u: "#9a7a60",
  b: "#5e3e2a",
  B: "#8e603c",
  v: "#b8844f",
  s: "#b4b0a0",
  q: "#6e2c28",
  Q: "#9c4430",
  x: "#c26840",
  k: "#8e6258",
  K: "#b88470",
  j: "#d6a68a",
  p: "#8f8a80",
  P: "#cfc8b4",
  r: "#6e1a28",
  R: "#a82c3a",
  g: "#9c7426",
  G: "#d8ac40"
};

const F0 = [
  "......a...........................",  // 0
  ".....aRa..........................",  // 1
  ".....arRa.........................",  // 2
  "......arRa.....a..................",  // 3
  ".......apPa...aha.................",  // 4
  "........apPa.aChha.......a........",  // 5
  ".........apPacChCCa.....aBa.......",  // 6
  "..........apPaChhCCa....avBa......",  // 7
  "..........apacChCCCCa....svBa.....",  // 8
  "..........aaccCCCCCCaa...svBa.....",  // 9
  "......aaa.acnNNNNNGNNnaa.savba....",  // 10
  ".....aPPRaacccCCChhCCCCcasavba....",  // 11
  ".....aPPRa.aaaaaaaaaacCcasaBba....",  // 12
  ".....appraaqqQxQkkkkkaaa.s.avba...",  // 13
  "......appaqxqQxQkaKKaKa..s.avba...",  // 14
  ".....anNoaqxQqQQKjKKKa...s.aBba...",  // 15
  ".....anNoaqQQaqQkKKka....s.aBba...",  // 16
  "......anNaqQaaaakKkaa....s.aBba...",  // 17
  "......anNaqQahhCaaaCcaa..s..avba..",  // 18
  "......anaaqqahCCChCCCCca.s..avba..",  // 19
  ".......achaqaCCCCChCCCccas..aBba..",  // 20
  ".......acChaCCCCCCCCCCCccs..aBba..",  // 21
  ".......aaCCCCCCCCCCCCCccas..aBba..",  // 22
  "......azYaCCCCCCcCCCCCcays..aBba..",  // 23
  ".....azYyaCCCCCCCCCCccaYys..aBba..",  // 24
  "....azYyaaaccCCCCccaaaaYYya.aBba..",  // 25
  "...aYYya.azaaaaaaaaYyyaaYya.aBba..",  // 26
  "...anNna..azzaaNNnaayyaanNnaaBba..",  // 27
  "....anNnaaaYYYYaaNNnaaa.anNoaaaa..",  // 28
  ".....aanNnaaYYYYYaaNNna..saKjKKa..",  // 29
  ".......aaKjKaaaaaaaaaaa..saKKKka..",  // 30
  "........aKKkaNNNgGNNNNna.sakKKka..",  // 31
  ".........aaannnnggnnnnna.s.aaaaa..",  // 32
  ".........aaaaaaaaaaaaaaa.s..aBba..",  // 33
  "........azzzYYYYzYYYyyya.s..aBba..",  // 34
  "........azzYYYyYYYYYyyya.s..aBba..",  // 35
  "........aYYYYYyYYYYYyyya.s..aBba..",  // 36
  "........aYYYYYyYYYYyyyya.s..abba..",  // 37
  "........aYYaYYYyaYYYayya.s..aBba..",  // 38
  ".........aauaaaa.aaataa..s..aBba..",  // 39
  "..........auTta..atTta...s..abba..",  // 40
  "..........auTta..atTta...s..aBba..",  // 41
  "..........aaaaa..aaaaa...s..abba..",  // 42
  ".........aNNNNoaaNNNnoa..s.aBba...",  // 43
  ".........aNNNnoaaoNNnna..s.aBba...",  // 44
  "..........aoNna..anNna...s.abba...",  // 45
  "..........aoNna..anNna...s.aBba...",  // 46
  "..........aoNna..anNna...s.abba...",  // 47
  "..........aoNna..anNna...saBba....",  // 48
  "..........aoNna..anNna...sabba....",  // 49
  "..........aoNna..anNna...sBba.....",  // 50
  "..........aoNna..anNna...sbba.....",  // 51
  "..........aoNnaa.anNnaa..sba......",  // 52
  "..........aoNNNnaanNNNnaaba.......",  // 53
  "..........annnnnaannnnnnaa........",  // 54
  "...........aaaaa..aaaaaa..........",  // 55
];

const F1 = [
  ".....a............................",  // 0
  "....aRa...........................",  // 1
  "....arRa..........................",  // 2
  ".....arRaa.....a..................",  // 3
  "......aapPa...aha.................",  // 4
  "........apPa.aChha.......a........",  // 5
  ".........apPacChCCa.....aBa.......",  // 6
  "..........apPaChhCCa....avBa......",  // 7
  "..........apacChCCCCa....svBa.....",  // 8
  "..........aaccCCCCCCaa...svBa.....",  // 9
  ".....aaa..acnNNNNNGNNnaa.savba....",  // 10
  "....aPPRa.acccCCChhCCCCcasavba....",  // 11
  ".....aPPRa.aaaaaaaaaacCcasaBba....",  // 12
  ".....appraaqqQxQkkkkkaaa.s.avba...",  // 13
  "......appaqxqQxQkaKKaKa..s.avba...",  // 14
  ".....anNoaqxQqQQKjKKKa...s.aBba...",  // 15
  ".....anNoaqQQaqQkKKka....s.aBba...",  // 16
  "......anNaqQaaaakKkaa....s.aBba...",  // 17
  "......anNaqQahhCaaaCcaa..s..avba..",  // 18
  "......anaaqqahCCChCCCCca.s..avba..",  // 19
  ".......achaqaCCCCChCCCccas..aBba..",  // 20
  ".......acChaCCCCCCCCCCCccs..aBba..",  // 21
  ".......aaCCCCCCCCCCCCCccas..aBba..",  // 22
  "......azYaCCCCCCcCCCCCcays..aBba..",  // 23
  ".....azYyaCCCCCCCCCCccaYys..aBba..",  // 24
  "....azYyaaaccCCCCccaaaaYYya.aBba..",  // 25
  "...aYYya.azaaaaaaaaYyyaaYya.aBba..",  // 26
  "...anNna..azzaaNNnaayyaanNnaaBba..",  // 27
  "....anNnaaaYYYYaaNNnaaa.anNoaaaa..",  // 28
  ".....aanNnaaYYYYYaaNNna..saKjKKa..",  // 29
  ".......aaKjKaaaaaaaaaaa..saKKKka..",  // 30
  "........aKKkaNNNgGNNNNna.sakKKka..",  // 31
  ".........aaannnnggnnnnna.s.aaaaa..",  // 32
  ".........aaaaaaaaaaaaaaa.s..aBba..",  // 33
  "........azzzYYYYzYYYyyya.s..aBba..",  // 34
  "........azzYYYyYYYYYyyya.s..aBba..",  // 35
  "........aYYYYYyYYYYYyyya.s..aBba..",  // 36
  "........aYYYYYyYYYYyyyya.s..abba..",  // 37
  "........aYYaYYYyaYYYayya.s..aBba..",  // 38
  ".........aauaaaa.aaataa..s..aBba..",  // 39
  "..........auTta..atTta...s..abba..",  // 40
  "..........auTta..atTta...s..aBba..",  // 41
  "..........aaaaa..aaaaa...s..abba..",  // 42
  ".........aNNNNoaaNNNnoa..s.aBba...",  // 43
  ".........aNNNnoaaoNNnna..s.aBba...",  // 44
  "..........aoNna..anNna...s.abba...",  // 45
  "..........aoNna..anNna...s.aBba...",  // 46
  "..........aoNna..anNna...s.abba...",  // 47
  "..........aoNna..anNna...saBba....",  // 48
  "..........aoNna..anNna...sabba....",  // 49
  "..........aoNna..anNna...sBba.....",  // 50
  "..........aoNna..anNna...sbba.....",  // 51
  "..........aoNnaa.anNnaa..sba......",  // 52
  "..........aoNNNnaanNNNnaaba.......",  // 53
  "..........annnnnaannnnnnaa........",  // 54
  "...........aaaaa..aaaaaa..........",  // 55
];

const F2 = [
  ".....aRa..........................",  // 0
  ".....arRa.........................",  // 1
  "......arRa.....a..................",  // 2
  ".......apPa...aha.................",  // 3
  "........apPa.aChha.......a........",  // 4
  ".........apPacChCCa.....aBa.......",  // 5
  "..........apPaChhCCa....avBa......",  // 6
  "..........apacChCCCCa....svBa.....",  // 7
  "..........aaccCCCCCCaa...svBa.....",  // 8
  "......aaa.acnNNNNNGNNnaa.savba....",  // 9
  ".....aPPRaacccCCChhCCCCcasavba....",  // 10
  ".....aPPRa.aaaaaaaaaacCcasaBba....",  // 11
  ".....appraaqqQxQkkkkkaaa.s.avba...",  // 12
  "......appaqxqQxQkaKKaKa..s.avba...",  // 13
  ".....anNoaqxQqQQKjKKKa...s.aBba...",  // 14
  ".....anNoaqQQaqQkKKka....s.aBba...",  // 15
  "......anNaqQaaaakKkaa....s.aBba...",  // 16
  "......anNaqQahhCaaaCcaa..s..avba..",  // 17
  "......anaaqqahCCChCCCCca.s..avba..",  // 18
  ".......achaqaCCCCChCCCccas..aBba..",  // 19
  ".......acChaCCCCCCCCCCCccs..aBba..",  // 20
  ".......aaCCCCCCCCCCCCCccas..aBba..",  // 21
  "......azYaCCCCCCcCCCCCcays..aBba..",  // 22
  ".....azYyaCCCCCCCCCCccaYys..aBba..",  // 23
  "....azYyaaaccCCCCccaaaaYYya.aBba..",  // 24
  "...aYYya.azaaaaaaaaYyyaaYya.aBba..",  // 25
  "...anNna..azzaaNNnaayyaanNnaaBba..",  // 26
  "....anNnaaaYYYYaaNNnaaa.anNoaaaa..",  // 27
  ".....aanNnaaYYYYYaaNNna..saKjKKa..",  // 28
  ".....aanNnaaYYYYYaaNNna..saKjKKa..",  // 29
  ".......aaKjKaaaaaaaaaaa..saKKKka..",  // 30
  "........aKKkaNNNgGNNNNna.sakKKka..",  // 31
  ".........aaannnnggnnnnna.s.aaaaa..",  // 32
  ".........aaaaaaaaaaaaaaa.s..aBba..",  // 33
  "........azzzYYYYzYYYyyya.s..aBba..",  // 34
  "........azzYYYyYYYYYyyya.s..aBba..",  // 35
  "........aYYYYYyYYYYYyyya.s..aBba..",  // 36
  "........aYYYYYyYYYYyyyya.s..abba..",  // 37
  "........aYYaYYYyaYYYayya.s..aBba..",  // 38
  ".........aauaaaa.aaataa..s..aBba..",  // 39
  "..........auTta..atTta...s..abba..",  // 40
  "..........auTta..atTta...s..aBba..",  // 41
  "..........aaaaa..aaaaa...s..abba..",  // 42
  ".........aNNNNoaaNNNnoa..s.aBba...",  // 43
  ".........aNNNnoaaoNNnna..s.aBba...",  // 44
  "..........aoNna..anNna...s.abba...",  // 45
  "..........aoNna..anNna...s.aBba...",  // 46
  "..........aoNna..anNna...s.abba...",  // 47
  "..........aoNna..anNna...saBba....",  // 48
  "..........aoNna..anNna...sabba....",  // 49
  "..........aoNna..anNna...sBba.....",  // 50
  "..........aoNna..anNna...sbba.....",  // 51
  "..........aoNnaa.anNnaa..sba......",  // 52
  "..........aoNNNnaanNNNnaaba.......",  // 53
  "..........annnnnaannnnnnaa........",  // 54
  "...........aaaaa..aaaaaa..........",  // 55
];

const F3 = [
  "....aRa...........................",  // 0
  "....arRa..........................",  // 1
  ".....arRaa.....a..................",  // 2
  "......aapPa...aha.................",  // 3
  "........apPa.aChha.......a........",  // 4
  ".........apPacChCCa.....aBa.......",  // 5
  "..........apPaChhCCa....avBa......",  // 6
  "..........apacChCCCCa....svBa.....",  // 7
  "..........aaccCCCCCCaa...svBa.....",  // 8
  ".....aaa..acnNNNNNGNNnaa.savba....",  // 9
  "....aPPRa.acccCCChhCCCCcasavba....",  // 10
  ".....aPPRa.aaaaaaaaaacCcasaBba....",  // 11
  ".....appraaqqQxQkkkkkaaa.s.avba...",  // 12
  "......appaqxqQxQkaKKaKa..s.avba...",  // 13
  ".....anNoaqxQqQQKjKKKa...s.aBba...",  // 14
  ".....anNoaqQQaqQkKKka....s.aBba...",  // 15
  "......anNaqQaaaakKkaa....s.aBba...",  // 16
  "......anNaqQahhCaaaCcaa..s..avba..",  // 17
  "......anaaqqahCCChCCCCca.s..avba..",  // 18
  ".......achaqaCCCCChCCCccas..aBba..",  // 19
  ".......acChaCCCCCCCCCCCccs..aBba..",  // 20
  ".......aaCCCCCCCCCCCCCccas..aBba..",  // 21
  "......azYaCCCCCCcCCCCCcays..aBba..",  // 22
  ".....azYyaCCCCCCCCCCccaYys..aBba..",  // 23
  "....azYyaaaccCCCCccaaaaYYya.aBba..",  // 24
  "...aYYya.azaaaaaaaaYyyaaYya.aBba..",  // 25
  "...anNna..azzaaNNnaayyaanNnaaBba..",  // 26
  "....anNnaaaYYYYaaNNnaaa.anNoaaaa..",  // 27
  ".....aanNnaaYYYYYaaNNna..saKjKKa..",  // 28
  ".....aanNnaaYYYYYaaNNna..saKjKKa..",  // 29
  ".......aaKjKaaaaaaaaaaa..saKKKka..",  // 30
  "........aKKkaNNNgGNNNNna.sakKKka..",  // 31
  ".........aaannnnggnnnnna.s.aaaaa..",  // 32
  ".........aaaaaaaaaaaaaaa.s..aBba..",  // 33
  "........azzzYYYYzYYYyyya.s..aBba..",  // 34
  "........azzYYYyYYYYYyyya.s..aBba..",  // 35
  "........aYYYYYyYYYYYyyya.s..aBba..",  // 36
  "........aYYYYYyYYYYyyyya.s..abba..",  // 37
  "........aYYaYYYyaYYYayya.s..aBba..",  // 38
  ".........aauaaaa.aaataa..s..aBba..",  // 39
  "..........auTta..atTta...s..abba..",  // 40
  "..........auTta..atTta...s..aBba..",  // 41
  "..........aaaaa..aaaaa...s..abba..",  // 42
  ".........aNNNNoaaNNNnoa..s.aBba...",  // 43
  ".........aNNNnoaaoNNnna..s.aBba...",  // 44
  "..........aoNna..anNna...s.abba...",  // 45
  "..........aoNna..anNna...s.aBba...",  // 46
  "..........aoNna..anNna...s.abba...",  // 47
  "..........aoNna..anNna...saBba....",  // 48
  "..........aoNna..anNna...sabba....",  // 49
  "..........aoNna..anNna...sBba.....",  // 50
  "..........aoNna..anNna...sbba.....",  // 51
  "..........aoNnaa.anNnaa..sba......",  // 52
  "..........aoNNNnaanNNNnaaba.......",  // 53
  "..........annnnnaannnnnnaa........",  // 54
  "...........aaaaa..aaaaaa..........",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
