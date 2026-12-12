// Hero style round 11 (art/briefs/hero-style.md, "# Round 11"; art/HERO-DIRECTION.md): Captain Hale of the Watch in
// the new hero direction, version 2. Our own drawing, in the manner of concept/hero-new-aldric.js: a 34 x 56 grid, the
// man 49 tall to the top of his kettle helm, turned three-quarter to screen-right, the halberd planted at his near
// side with its head above his own. One very dark navy line round everything and between every part; flat tones,
// light only in small patches on the upper left. His marks: the wide-brimmed kettle helm, the Watch's NAVY (gambeson
// sleeves and the skirt under the belt), a RED tassel under the halberd's head, GOLD on the collar of the halberd,
// the buckle, the skirt's cross and hem. The face is a few flat skin pixels in the brim's shadow, two dark eyes and a
// grey moustache. Idle: a 1 px breath of everything above the elbow and the tassel's tip swaying; the halberd stays.
// Literal grids written by scratchpad/new-hale-2/gen.mjs from hand-written rows.

export const NAME = "Captain Hale, new direction, version 2";
export const NOTE = "Kettle helm with a wide brim shading the face, steel breastplate and pauldrons over navy gambeson sleeves and a navy skirt with a gold diamond and hem, the halberd planted at his near side with a red tassel. No banner.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // steel: dark, mid, light, glint
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  // the Watch's navy (gambeson, skirt): dark, body, lit
  b: "#2c3f74", B: "#4463a4", c: "#6a8cc6",
  // red (the halberd's tassel): dark, body, lit
  r: "#6e1a28", R: "#a82c3a", P: "#cf4a54",
  // gold: dark, body
  g: "#9c7426", G: "#d8ac40",
  // leather and wood (haft, belt, boots): dark, body
  n: "#4b434b", N: "#936e57",
  // skin in the brim's shadow: dark, body, lit
  s: "#8a5a4c", S: "#b5836a", k: "#d2a486",
};

const F0 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa......................",  // 3
  "..aalmdmmllwa.....................",  // 4
  ".admlmdmmmlwa.....................",  // 5
  ".adalmddmmmla.....................",  // 6
  ".aaalmdddmmla...aaaaaaa...........",  // 7
  "...almaddmla...admlwmmda..........",  // 8
  "...almaaaaa...admllmmmdda.........",  // 9
  "...aGGaaa.....addmlmmddda.........",  // 10
  "...aNnaPRa...amllwllmmmdda........",  // 11
  "...aNnaRRa..admmlmmmmdmddda.......",  // 12
  "...aNnaRra..aaaaaaaaaaaaaaa.......",  // 13
  "...aNnaaa.....adddsaSasa..........",  // 14
  "...aNna.......addsSSkSsa..........",  // 15
  "...aNna.......adddslllsa..........",  // 16
  "...aNNa........addsSSsa...........",  // 17
  "...aNna..aaaaaaaaaaaaaaa..........",  // 18
  "...aNna.amllwmadmmlmmddaaaaa......",  // 19
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 20
  "...aNnadmllmmdaaaaaaaaaammddaaa...",  // 21
  "...aNnadmmmdddamllwmmmdadmddaba...",  // 22
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 23
  "...aNNaaaaaaaaamllmmmmdabBbabba...",  // 24
  "...aNnabBcBBbadmlmmmdddabBbabba...",  // 25
  "...aNabBcBBbadaaaaammddabBbabbaa..",  // 26
  "...aNabBBBbaaddmlmmaaaaabbbaBBba..",  // 27
  "...aabBBbaaaadddmmlmmddabbbaBBba..",  // 28
  "..aaaaaaaa..aaaaaaaaaaaabBbaBBba..",  // 29
  "..amlwmma...anNNNNgGgNnabbbabBba..",  // 30
  "..admmmda...aaaaaaaaaaaaaaaabbba..",  // 31
  "..aaaaaaa..abBcBBBBBBbbadmdabbba..",  // 32
  "...aNna....abBcBBBBGBbbamldabbba..",  // 33
  "...aNna...abBccBBBGGGbbadddabbba..",  // 34
  "...aNna...abBBcBBBBGabbaaaaabbba..",  // 35
  "...aNna...abBBBBBBBBabbbarabbbba..",  // 36
  "...aNna...abbBBBBBBBabbbarRabbba..",  // 37
  "...aNNa...abbbBBBBBbabbbarRabbba..",  // 38
  "...aNna...agGGGGGGGGagggarRRabba..",  // 39
  "...aNna...aaaaaaaaaaaaaaarrRabba..",  // 40
  "...aNna....admllda..admmdarRabba..",  // 41
  "...aNna....admmmda..addmdarRabba..",  // 42
  "...aNna...amllwmda.amlwmdaaaabba..",  // 43
  "...aNna...aammmdaa.aammdaa..aaaa..",  // 44
  "...aNNa....amlwmda..amlmda........",  // 45
  "...aNna....amllmda..ammmda........",  // 46
  "...aNna....ammlmda..ammdda........",  // 47
  "...aNna....admmmda..admdda........",  // 48
  "...aNna....admmdda..admdda........",  // 49
  "...aNna....addmdda..adddda........",  // 50
  "...aNna....addddda..adddda........",  // 51
  "...aNNa....aaaaaaa..aaaaaa........",  // 52
  "...adma....anNNNna..anNNna........",  // 53
  "...adda....annNNNNa.annNNNa.......",  // 54
  "...aaaa....aaaaaaaa.aaaaaaa.......",  // 55
];

const F1 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa......................",  // 3
  "..aalmdmmllwa.....................",  // 4
  ".admlmdmmmlwa.....................",  // 5
  ".adalmddmmmla.....................",  // 6
  ".aaalmdddmmla...aaaaaaa...........",  // 7
  "...almaddmla...admlwmmda..........",  // 8
  "...almaaaaa...admllmmmdda.........",  // 9
  "...aGGaaa.....addmlmmddda.........",  // 10
  "...aNnaPRa...amllwllmmmdda........",  // 11
  "...aNnaRRa..admmlmmmmdmddda.......",  // 12
  "...aNnaaRra.aaaaaaaaaaaaaaa.......",  // 13
  "...aNna.aaa...adddsaSasa..........",  // 14
  "...aNna.......addsSSkSsa..........",  // 15
  "...aNna.......adddslllsa..........",  // 16
  "...aNNa........addsSSsa...........",  // 17
  "...aNna..aaaaaaaaaaaaaaa..........",  // 18
  "...aNna.amllwmadmmlmmddaaaaa......",  // 19
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 20
  "...aNnadmllmmdaaaaaaaaaammddaaa...",  // 21
  "...aNnadmmmdddamllwmmmdadmddaba...",  // 22
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 23
  "...aNNaaaaaaaaamllmmmmdabBbabba...",  // 24
  "...aNnabBcBBbadmlmmmdddabBbabba...",  // 25
  "...aNabBcBBbadaaaaammddabBbabbaa..",  // 26
  "...aNabBBBbaaddmlmmaaaaabbbaBBba..",  // 27
  "...aabBBbaaaadddmmlmmddabbbaBBba..",  // 28
  "..aaaaaaaa..aaaaaaaaaaaabBbaBBba..",  // 29
  "..amlwmma...anNNNNgGgNnabbbabBba..",  // 30
  "..admmmda...aaaaaaaaaaaaaaaabbba..",  // 31
  "..aaaaaaa..abBcBBBBBBbbadmdabbba..",  // 32
  "...aNna....abBcBBBBGBbbamldabbba..",  // 33
  "...aNna...abBccBBBGGGbbadddabbba..",  // 34
  "...aNna...abBBcBBBBGabbaaaaabbba..",  // 35
  "...aNna...abBBBBBBBBabbbarabbbba..",  // 36
  "...aNna...abbBBBBBBBabbbarRabbba..",  // 37
  "...aNNa...abbbBBBBBbabbbarRabbba..",  // 38
  "...aNna...agGGGGGGGGagggarRRabba..",  // 39
  "...aNna...aaaaaaaaaaaaaaarrRabba..",  // 40
  "...aNna....admllda..admmdarRabba..",  // 41
  "...aNna....admmmda..addmdarRabba..",  // 42
  "...aNna...amllwmda.amlwmdaaaabba..",  // 43
  "...aNna...aammmdaa.aammdaa..aaaa..",  // 44
  "...aNNa....amlwmda..amlmda........",  // 45
  "...aNna....amllmda..ammmda........",  // 46
  "...aNna....ammlmda..ammdda........",  // 47
  "...aNna....admmmda..admdda........",  // 48
  "...aNna....admmdda..admdda........",  // 49
  "...aNna....addmdda..adddda........",  // 50
  "...aNna....addddda..adddda........",  // 51
  "...aNNa....aaaaaaa..aaaaaa........",  // 52
  "...adma....anNNNna..anNNna........",  // 53
  "...adda....annNNNNa.annNNNa.......",  // 54
  "...aaaa....aaaaaaaa.aaaaaaa.......",  // 55
];

const F2 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa......................",  // 3
  "..aalmdmmllwa.....................",  // 4
  ".admlmdmmmlwa.....................",  // 5
  ".adalmddmmmla...aaaaaaa...........",  // 6
  ".aaalmdddmmla..admlwmmda..........",  // 7
  "...almaddmla..admllmmmdda.........",  // 8
  "...almaaaaa...addmlmmddda.........",  // 9
  "...aGGaaa....amllwllmmmdda........",  // 10
  "...aNnaPRa..admmlmmmmdmddda.......",  // 11
  "...aNnaRRa..aaaaaaaaaaaaaaa.......",  // 12
  "...aNnaaRra...adddsaSasa..........",  // 13
  "...aNna.aaa...addsSSkSsa..........",  // 14
  "...aNna.......adddslllsa..........",  // 15
  "...aNna........addsSSsa...........",  // 16
  "...aNNa..aaaaaaaaaaaaaaa..........",  // 17
  "...aNna.amllwmadmmlmmddaaaaa......",  // 18
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 19
  "...aNnadmllmmdaaaaaaaaaammddaaa...",  // 20
  "...aNnadmmmdddamllwmmmdadmddaba...",  // 21
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 22
  "...aNnaaaaaaaaamllmmmmdabBbabba...",  // 23
  "...aNNabBcBBbadmlmmmdddabBbabba...",  // 24
  "...aNnabBcBBbadmlmmmdddabBbabba...",  // 25
  "...aNabBcBBbadaaaaammddabBbabbaa..",  // 26
  "...aNabBBBbaaddmlmmaaaaabbbaBBba..",  // 27
  "...aabBBbaaaadddmmlmmddabbbaBBba..",  // 28
  "..aaaaaaaa..aaaaaaaaaaaabBbaBBba..",  // 29
  "..amlwmma...anNNNNgGgNnabbbabBba..",  // 30
  "..admmmda...aaaaaaaaaaaaaaaabbba..",  // 31
  "..aaaaaaa..abBcBBBBBBbbadmdabbba..",  // 32
  "...aNna....abBcBBBBGBbbamldabbba..",  // 33
  "...aNna...abBccBBBGGGbbadddabbba..",  // 34
  "...aNna...abBBcBBBBGabbaaaaabbba..",  // 35
  "...aNna...abBBBBBBBBabbbarabbbba..",  // 36
  "...aNna...abbBBBBBBBabbbarRabbba..",  // 37
  "...aNNa...abbbBBBBBbabbbarRabbba..",  // 38
  "...aNna...agGGGGGGGGagggarRRabba..",  // 39
  "...aNna...aaaaaaaaaaaaaaarrRabba..",  // 40
  "...aNna....admllda..admmdarRabba..",  // 41
  "...aNna....admmmda..addmdarRabba..",  // 42
  "...aNna...amllwmda.amlwmdaaaabba..",  // 43
  "...aNna...aammmdaa.aammdaa..aaaa..",  // 44
  "...aNNa....amlwmda..amlmda........",  // 45
  "...aNna....amllmda..ammmda........",  // 46
  "...aNna....ammlmda..ammdda........",  // 47
  "...aNna....admmmda..admdda........",  // 48
  "...aNna....admmdda..admdda........",  // 49
  "...aNna....addmdda..adddda........",  // 50
  "...aNna....addddda..adddda........",  // 51
  "...aNNa....aaaaaaa..aaaaaa........",  // 52
  "...adma....anNNNna..anNNna........",  // 53
  "...adda....annNNNNa.annNNNa.......",  // 54
  "...aaaa....aaaaaaaa.aaaaaaa.......",  // 55
];

const F3 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa......................",  // 3
  "..aalmdmmllwa.....................",  // 4
  ".admlmdmmmlwa.....................",  // 5
  ".adalmddmmmla...aaaaaaa...........",  // 6
  ".aaalmdddmmla..admlwmmda..........",  // 7
  "...almaddmla..admllmmmdda.........",  // 8
  "...almaaaaa...addmlmmddda.........",  // 9
  "...aGGaaa....amllwllmmmdda........",  // 10
  "...aNnaPRa..admmlmmmmdmddda.......",  // 11
  "...aNnaRRa..aaaaaaaaaaaaaaa.......",  // 12
  "...aNnaRra....adddsaSasa..........",  // 13
  "...aNnaaa.....addsSSkSsa..........",  // 14
  "...aNna.......adddslllsa..........",  // 15
  "...aNna........addsSSsa...........",  // 16
  "...aNNa..aaaaaaaaaaaaaaa..........",  // 17
  "...aNna.amllwmadmmlmmddaaaaa......",  // 18
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 19
  "...aNnadmllmmdaaaaaaaaaammddaaa...",  // 20
  "...aNnadmmmdddamllwmmmdadmddaba...",  // 21
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 22
  "...aNnaaaaaaaaamllmmmmdabBbabba...",  // 23
  "...aNNabBcBBbadmlmmmdddabBbabba...",  // 24
  "...aNnabBcBBbadmlmmmdddabBbabba...",  // 25
  "...aNabBcBBbadaaaaammddabBbabbaa..",  // 26
  "...aNabBBBbaaddmlmmaaaaabbbaBBba..",  // 27
  "...aabBBbaaaadddmmlmmddabbbaBBba..",  // 28
  "..aaaaaaaa..aaaaaaaaaaaabBbaBBba..",  // 29
  "..amlwmma...anNNNNgGgNnabbbabBba..",  // 30
  "..admmmda...aaaaaaaaaaaaaaaabbba..",  // 31
  "..aaaaaaa..abBcBBBBBBbbadmdabbba..",  // 32
  "...aNna....abBcBBBBGBbbamldabbba..",  // 33
  "...aNna...abBccBBBGGGbbadddabbba..",  // 34
  "...aNna...abBBcBBBBGabbaaaaabbba..",  // 35
  "...aNna...abBBBBBBBBabbbarabbbba..",  // 36
  "...aNna...abbBBBBBBBabbbarRabbba..",  // 37
  "...aNNa...abbbBBBBBbabbbarRabbba..",  // 38
  "...aNna...agGGGGGGGGagggarRRabba..",  // 39
  "...aNna...aaaaaaaaaaaaaaarrRabba..",  // 40
  "...aNna....admllda..admmdarRabba..",  // 41
  "...aNna....admmmda..addmdarRabba..",  // 42
  "...aNna...amllwmda.amlwmdaaaabba..",  // 43
  "...aNna...aammmdaa.aammdaa..aaaa..",  // 44
  "...aNNa....amlwmda..amlmda........",  // 45
  "...aNna....amllmda..ammmda........",  // 46
  "...aNna....ammlmda..ammdda........",  // 47
  "...aNna....admmmda..admdda........",  // 48
  "...aNna....admmdda..admdda........",  // 49
  "...aNna....addmdda..adddda........",  // 50
  "...aNna....addddda..adddda........",  // 51
  "...aNNa....aaaaaaa..aaaaaa........",  // 52
  "...adma....anNNNna..anNNna........",  // 53
  "...adda....annNNNNa.annNNNa.......",  // 54
  "...aaaa....aaaaaaaa.aaaaaaa.......",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
