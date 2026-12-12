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
export const NOTE = "Kettle helm with a wide brim shading the face, steel breastplate and pauldrons over navy gambeson sleeves and a navy skirt with a gold cross and hem, the halberd planted at his near side with a red tassel. No banner.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // steel: dark, mid, light, glint
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  // the Watch's navy (gambeson, skirt): dark, body, lit
  b: "#27386a", B: "#3b5796", c: "#5f80bc",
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
  ".aaalmdmmllwa.....................",  // 4
  "admmlmdmmmlwa.....................",  // 5
  "adaalmddmmmla.....................",  // 6
  "aaaalmdddmmla...aaaaaaa...........",  // 7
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
  "...aNnadmmmdddamllwmmddadmddaba...",  // 22
  "...aNnaddmdddaamlwlmdddaaaaaaba...",  // 23
  "...aNNaaaaaaaaamllmmmddabBbabba...",  // 24
  "...aNnabBcBBbadmlmmmdddabBbabBa...",  // 25
  "...aNabBcBBbadaaaaammddabBbabba...",  // 26
  "...aNabBBBbaaddmlmaaaddabbbabba...",  // 27
  "...aabBBbaaaadddmmmmdaaabbbabba...",  // 28
  "..aaaaaaaa..aaaaaaaaaaaabBbabba...",  // 29
  "..amlwmma...anNNNNgGgNnabbbabba...",  // 30
  "..admmmda...aaaaaaaaaaaaaaaabba...",  // 31
  "..aaaaaaa..abBcBBBBBBbbadmdabba...",  // 32
  "...aNna....abBcBBBBGBbbamldabba...",  // 33
  "...aNna...abBccBBBGGGbbadddabba...",  // 34
  "...aNna...abBBcBBBBGabbaaaaabba...",  // 35
  "...aNna...abBBBBBBBBabbbarrabba...",  // 36
  "...aNna...abbBBBBBBBabbbarRabba...",  // 37
  "...aNNa...abbbBBBBBbabbbarRabba...",  // 38
  "...aNna...agGGGGGGGGagggarrabba...",  // 39
  "...aNna...aaaaaaaaaaaaaaarrabba...",  // 40
  "...aNna....admllda..admdarrabba...",  // 41
  "...aNna....admmmda..adddarrabba...",  // 42
  "...aNna...amllwmda.amlwmdaaaaaa...",  // 43
  "...aNna...aammmdaa.aammdaa........",  // 44
  "...aNNa....admlmda..admda.........",  // 45
  "...aNna....admlmda..admda.........",  // 46
  "...aNna....admmmda..amlda.........",  // 47
  "...aNna....addmmda..ammda.........",  // 48
  "...aNna....admmda...admda.........",  // 49
  "...aNna....addmda...addda.........",  // 50
  "...aNna....adddda...addda.........",  // 51
  "...aNNa....aaaaaa...aaaaa.........",  // 52
  "...adma....anNNna...anNna.........",  // 53
  "...adda....annNNNa..annNNna.......",  // 54
  "...aaaa....aaaaaaa..aaaaaaa.......",  // 55
];

const F1 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa......................",  // 3
  ".aaalmdmmllwa.....................",  // 4
  "admmlmdmmmlwa.....................",  // 5
  "adaalmddmmmla.....................",  // 6
  "aaaalmdddmmla...aaaaaaa...........",  // 7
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
  "...aNnadmmmdddamllwmmddadmddaba...",  // 22
  "...aNnaddmdddaamlwlmdddaaaaaaba...",  // 23
  "...aNNaaaaaaaaamllmmmddabBbabba...",  // 24
  "...aNnabBcBBbadmlmmmdddabBbabBa...",  // 25
  "...aNabBcBBbadaaaaammddabBbabba...",  // 26
  "...aNabBBBbaaddmlmaaaddabbbabba...",  // 27
  "...aabBBbaaaadddmmmmdaaabbbabba...",  // 28
  "..aaaaaaaa..aaaaaaaaaaaabBbabba...",  // 29
  "..amlwmma...anNNNNgGgNnabbbabba...",  // 30
  "..admmmda...aaaaaaaaaaaaaaaabba...",  // 31
  "..aaaaaaa..abBcBBBBBBbbadmdabba...",  // 32
  "...aNna....abBcBBBBGBbbamldabba...",  // 33
  "...aNna...abBccBBBGGGbbadddabba...",  // 34
  "...aNna...abBBcBBBBGabbaaaaabba...",  // 35
  "...aNna...abBBBBBBBBabbbarrabba...",  // 36
  "...aNna...abbBBBBBBBabbbarRabba...",  // 37
  "...aNNa...abbbBBBBBbabbbarRabba...",  // 38
  "...aNna...agGGGGGGGGagggarrabba...",  // 39
  "...aNna...aaaaaaaaaaaaaaarrabba...",  // 40
  "...aNna....admllda..admdarrabba...",  // 41
  "...aNna....admmmda..adddarrabba...",  // 42
  "...aNna...amllwmda.amlwmdaaaaaa...",  // 43
  "...aNna...aammmdaa.aammdaa........",  // 44
  "...aNNa....admlmda..admda.........",  // 45
  "...aNna....admlmda..admda.........",  // 46
  "...aNna....admmmda..amlda.........",  // 47
  "...aNna....addmmda..ammda.........",  // 48
  "...aNna....admmda...admda.........",  // 49
  "...aNna....addmda...addda.........",  // 50
  "...aNna....adddda...addda.........",  // 51
  "...aNNa....aaaaaa...aaaaa.........",  // 52
  "...adma....anNNna...anNna.........",  // 53
  "...adda....annNNNa..annNNna.......",  // 54
  "...aaaa....aaaaaaa..aaaaaaa.......",  // 55
];

const F2 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa......................",  // 3
  ".aaalmdmmllwa.....................",  // 4
  "admmlmdmmmlwa.....................",  // 5
  "adaalmddmmmla...aaaaaaa...........",  // 6
  "aaaalmdddmmla..admlwmmda..........",  // 7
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
  "...aNnadmmmdddamllwmmddadmddaba...",  // 21
  "...aNnaddmdddaamlwlmdddaaaaaaba...",  // 22
  "...aNnaaaaaaaaamllmmmddabBbabba...",  // 23
  "...aNNabBcBBbadmlmmmdddabBbabBa...",  // 24
  "...aNnabBcBBbadmlmmmdddabBbabBa...",  // 25
  "...aNabBcBBbadaaaaammddabBbabba...",  // 26
  "...aNabBBBbaaddmlmaaaddabbbabba...",  // 27
  "...aabBBbaaaadddmmmmdaaabbbabba...",  // 28
  "..aaaaaaaa..aaaaaaaaaaaabBbabba...",  // 29
  "..amlwmma...anNNNNgGgNnabbbabba...",  // 30
  "..admmmda...aaaaaaaaaaaaaaaabba...",  // 31
  "..aaaaaaa..abBcBBBBBBbbadmdabba...",  // 32
  "...aNna....abBcBBBBGBbbamldabba...",  // 33
  "...aNna...abBccBBBGGGbbadddabba...",  // 34
  "...aNna...abBBcBBBBGabbaaaaabba...",  // 35
  "...aNna...abBBBBBBBBabbbarrabba...",  // 36
  "...aNna...abbBBBBBBBabbbarRabba...",  // 37
  "...aNNa...abbbBBBBBbabbbarRabba...",  // 38
  "...aNna...agGGGGGGGGagggarrabba...",  // 39
  "...aNna...aaaaaaaaaaaaaaarrabba...",  // 40
  "...aNna....admllda..admdarrabba...",  // 41
  "...aNna....admmmda..adddarrabba...",  // 42
  "...aNna...amllwmda.amlwmdaaaaaa...",  // 43
  "...aNna...aammmdaa.aammdaa........",  // 44
  "...aNNa....admlmda..admda.........",  // 45
  "...aNna....admlmda..admda.........",  // 46
  "...aNna....admmmda..amlda.........",  // 47
  "...aNna....addmmda..ammda.........",  // 48
  "...aNna....admmda...admda.........",  // 49
  "...aNna....addmda...addda.........",  // 50
  "...aNna....adddda...addda.........",  // 51
  "...aNNa....aaaaaa...aaaaa.........",  // 52
  "...adma....anNNna...anNna.........",  // 53
  "...adda....annNNNa..annNNna.......",  // 54
  "...aaaa....aaaaaaa..aaaaaaa.......",  // 55
];

const F3 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa......................",  // 3
  ".aaalmdmmllwa.....................",  // 4
  "admmlmdmmmlwa.....................",  // 5
  "adaalmddmmmla...aaaaaaa...........",  // 6
  "aaaalmdddmmla..admlwmmda..........",  // 7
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
  "...aNnadmmmdddamllwmmddadmddaba...",  // 21
  "...aNnaddmdddaamlwlmdddaaaaaaba...",  // 22
  "...aNnaaaaaaaaamllmmmddabBbabba...",  // 23
  "...aNNabBcBBbadmlmmmdddabBbabBa...",  // 24
  "...aNnabBcBBbadmlmmmdddabBbabBa...",  // 25
  "...aNabBcBBbadaaaaammddabBbabba...",  // 26
  "...aNabBBBbaaddmlmaaaddabbbabba...",  // 27
  "...aabBBbaaaadddmmmmdaaabbbabba...",  // 28
  "..aaaaaaaa..aaaaaaaaaaaabBbabba...",  // 29
  "..amlwmma...anNNNNgGgNnabbbabba...",  // 30
  "..admmmda...aaaaaaaaaaaaaaaabba...",  // 31
  "..aaaaaaa..abBcBBBBBBbbadmdabba...",  // 32
  "...aNna....abBcBBBBGBbbamldabba...",  // 33
  "...aNna...abBccBBBGGGbbadddabba...",  // 34
  "...aNna...abBBcBBBBGabbaaaaabba...",  // 35
  "...aNna...abBBBBBBBBabbbarrabba...",  // 36
  "...aNna...abbBBBBBBBabbbarRabba...",  // 37
  "...aNNa...abbbBBBBBbabbbarRabba...",  // 38
  "...aNna...agGGGGGGGGagggarrabba...",  // 39
  "...aNna...aaaaaaaaaaaaaaarrabba...",  // 40
  "...aNna....admllda..admdarrabba...",  // 41
  "...aNna....admmmda..adddarrabba...",  // 42
  "...aNna...amllwmda.amlwmdaaaaaa...",  // 43
  "...aNna...aammmdaa.aammdaa........",  // 44
  "...aNNa....admlmda..admda.........",  // 45
  "...aNna....admlmda..admda.........",  // 46
  "...aNna....admmmda..amlda.........",  // 47
  "...aNna....addmmda..ammda.........",  // 48
  "...aNna....admmda...admda.........",  // 49
  "...aNna....addmda...addda.........",  // 50
  "...aNna....adddda...addda.........",  // 51
  "...aNNa....aaaaaa...aaaaa.........",  // 52
  "...adma....anNNna...anNna.........",  // 53
  "...adda....annNNNa..annNNna.......",  // 54
  "...aaaa....aaaaaaa..aaaaaaa.......",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
