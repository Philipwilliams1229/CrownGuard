// Hero style round 18 (art/briefs/hero-style.md, "# Round 18"; art/HERO-DIRECTION.md): Captain Hale, the eye recipe.
// concept/hero-new-hale-helm-1b.js pixel for pixel except the two eye rows under the brim: a 2-px navy lash over a
// glint + a brown iris per eye (he looks screen-right), and a fifth idle frame, the blink (lash one row down).
// Literal grids written by scratchpad/new-hale-2/gen-eyes.mjs.

export const NAME = "Captain Hale, kettle helm, eyes (lash over glint + iris)";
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
  // the eyes: a warm brown iris, lightened to read in the brim's shadow (its glint is the steel glint, w)
  i: "#5a3a2c",
};

const F0 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa......................",  // 3
  "..aalmdmmllwa....aaaa.............",  // 4
  ".admlmdmmmlwa..aamlwdaa...........",  // 5
  ".adalmddmmmla..admllmda...........",  // 6
  ".aaalmdddmmla.admmllmdda..........",  // 7
  "...almaddmla..addmmlmdda..........",  // 8
  "...almaaaaaaaaaddmmmdddaaaa.......",  // 9
  "...aGGaaa.amlwlaaaaaaaamddda......",  // 10
  "...aNnaPRa.amllllllmmmmddda.......",  // 11
  "...aNnaRRa..aammmmmmddddaa........",  // 12
  "...aNnaRra....aaaaaaaaaa..........",  // 13
  "...aNnaaa.....addsaasaaa..........",  // 14
  "...aNna.......addSwikwia..........",  // 15
  "...aNna.......addslllSsa..........",  // 16
  "...aNNa........adsSSSsa...........",  // 17
  "...aNna..aaaaaaaaaaaaaaa..........",  // 18
  "...aNna.amllwmadmmlmmddaaaaa......",  // 19
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 20
  "...aNnadmllmmdaaaaaaaaaammdda.....",  // 21
  "...aNnadmmmdddamllwmmmdadmddaaa...",  // 22
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 23
  "...aNNaaaaaaaaamllmmmddabBbaBba...",  // 24
  "...aNnabBcBBbaadmlmmmddabBbaBba...",  // 25
  "...aNabBcBBba.aaaaaaaaaabBbaBba...",  // 26
  "...aNabBBBba..admlmmdddabbbaBba...",  // 27
  "...aabBBba....addmmmdddabbbaBba...",  // 28
  "..aaaaaaaa...aaaaaaaaaaabBbaBba...",  // 29
  "..amlwmma....anNNNgGgNNabbbaBba...",  // 30
  "..admmmda...aaaaaaaaaaaaaaaaBba...",  // 31
  "..aaaaaaa...abBcBBBGBBaadmdaBba...",  // 32
  "...aNna.....abBcBBGGGBaamldaBba...",  // 33
  "...aNna....abBccBGGGGgaadddaBba...",  // 34
  "...aNna....abBBcBBGGgBaaaaaaBba...",  // 35
  "...aNna....abBBBBBBgBBabbbaRBba...",  // 36
  "...aNna....abbBBBBBBBBabbbaRBba...",  // 37
  "...aNNa....abbbBBBBBBbabbbaRBba...",  // 38
  "...aNna....agGGGGGGGGGagggaRBba...",  // 39
  "...aNna....aaaaaaaaaaaaaaaaRBba...",  // 40
  "...aNna....admllda...admmdaRBba...",  // 41
  "...aNna....admmmda...addmdaaaaa...",  // 42
  "...aNna...amllwmda..amlwmda.......",  // 43
  "...aNna...aammmdaa..aammdaa.......",  // 44
  "...aNNa....amlwmda...amlmda.......",  // 45
  "...aNna....amllmda...ammmda.......",  // 46
  "...aNna....ammlmda...ammdda.......",  // 47
  "...aNna....admmmda...admdda.......",  // 48
  "...aNna....admmdda...admdda.......",  // 49
  "...aNna....addmdda...adddda.......",  // 50
  "...aNna....addddda...adddda.......",  // 51
  "...aNNa....aaaaaaa...aaaaaa.......",  // 52
  "...adma....anNNNna...anNNna.......",  // 53
  "...adda....annNNNNa..annNNNa......",  // 54
  "...aaaa....aaaaaaaa..aaaaaaa......",  // 55
];

const F1 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa......................",  // 3
  "..aalmdmmllwa....aaaa.............",  // 4
  ".admlmdmmmlwa..aamlwdaa...........",  // 5
  ".adalmddmmmla..admllmda...........",  // 6
  ".aaalmdddmmla.admmllmdda..........",  // 7
  "...almaddmla..addmmlmdda..........",  // 8
  "...almaaaaaaaaaddmmmdddaaaa.......",  // 9
  "...aGGaaa.amlwlaaaaaaaamddda......",  // 10
  "...aNnaPRa.amllllllmmmmddda.......",  // 11
  "...aNnaRRa..aammmmmmddddaa........",  // 12
  "...aNnaaRra...aaaaaaaaaa..........",  // 13
  "...aNna.aaa...addsaasaaa..........",  // 14
  "...aNna.......addSwikwia..........",  // 15
  "...aNna.......addslllSsa..........",  // 16
  "...aNNa........adsSSSsa...........",  // 17
  "...aNna..aaaaaaaaaaaaaaa..........",  // 18
  "...aNna.amllwmadmmlmmddaaaaa......",  // 19
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 20
  "...aNnadmllmmdaaaaaaaaaammdda.....",  // 21
  "...aNnadmmmdddamllwmmmdadmddaaa...",  // 22
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 23
  "...aNNaaaaaaaaamllmmmddabBbaBba...",  // 24
  "...aNnabBcBBbaadmlmmmddabBbaBba...",  // 25
  "...aNabBcBBba.aaaaaaaaaabBbaBba...",  // 26
  "...aNabBBBba..admlmmdddabbbaBba...",  // 27
  "...aabBBba....addmmmdddabbbaBba...",  // 28
  "..aaaaaaaa...aaaaaaaaaaabBbaBba...",  // 29
  "..amlwmma....anNNNgGgNNabbbaBba...",  // 30
  "..admmmda...aaaaaaaaaaaaaaaaBba...",  // 31
  "..aaaaaaa...abBcBBBGBBaadmdaBba...",  // 32
  "...aNna.....abBcBBGGGBaamldaBba...",  // 33
  "...aNna....abBccBGGGGgaadddaBba...",  // 34
  "...aNna....abBBcBBGGgBaaaaaaBba...",  // 35
  "...aNna....abBBBBBBgBBabbbaRBba...",  // 36
  "...aNna....abbBBBBBBBBabbbaRBba...",  // 37
  "...aNNa....abbbBBBBBBbabbbaRBba...",  // 38
  "...aNna....agGGGGGGGGGagggaRBba...",  // 39
  "...aNna....aaaaaaaaaaaaaaaaRBba...",  // 40
  "...aNna....admllda...admmdaRBba...",  // 41
  "...aNna....admmmda...addmdaaaaa...",  // 42
  "...aNna...amllwmda..amlwmda.......",  // 43
  "...aNna...aammmdaa..aammdaa.......",  // 44
  "...aNNa....amlwmda...amlmda.......",  // 45
  "...aNna....amllmda...ammmda.......",  // 46
  "...aNna....ammlmda...ammdda.......",  // 47
  "...aNna....admmmda...admdda.......",  // 48
  "...aNna....admmdda...admdda.......",  // 49
  "...aNna....addmdda...adddda.......",  // 50
  "...aNna....addddda...adddda.......",  // 51
  "...aNNa....aaaaaaa...aaaaaa.......",  // 52
  "...adma....anNNNna...anNNna.......",  // 53
  "...adda....annNNNNa..annNNNa......",  // 54
  "...aaaa....aaaaaaaa..aaaaaaa......",  // 55
];

const F2 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa.....aaaa.............",  // 3
  "..aalmdmmllwa..aamlwdaa...........",  // 4
  ".admlmdmmmlwa..admllmda...........",  // 5
  ".adalmddmmmla.admmllmdda..........",  // 6
  ".aaalmdddmmla.addmmlmdda..........",  // 7
  "...almaddmlaaaaddmmmdddaaaa.......",  // 8
  "...almaaaaamlwlaaaaaaaamddda......",  // 9
  "...aGGaaa..amllllllmmmmddda.......",  // 10
  "...aNnaPRa..aammmmmmddddaa........",  // 11
  "...aNnaRRa....aaaaaaaaaa..........",  // 12
  "...aNnaaRra...addsaasaaa..........",  // 13
  "...aNna.aaa...addSwikwia..........",  // 14
  "...aNna.......addslllSsa..........",  // 15
  "...aNna........adsSSSsa...........",  // 16
  "...aNNa..aaaaaaaaaaaaaaa..........",  // 17
  "...aNna.amllwmadmmlmmddaaaaa......",  // 18
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 19
  "...aNnadmllmmdaaaaaaaaaammdda.....",  // 20
  "...aNnadmmmdddamllwmmmdadmddaaa...",  // 21
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 22
  "...aNnaaaaaaaaamllmmmddabBbaBba...",  // 23
  "...aNNabBcBBbaadmlmmmddabBbaBba...",  // 24
  "...aNnabBcBBbaadmlmmmddabBbaBba...",  // 25
  "...aNabBcBBba.aaaaaaaaaabBbaBba...",  // 26
  "...aNabBBBba..admlmmdddabbbaBba...",  // 27
  "...aabBBba....addmmmdddabbbaBba...",  // 28
  "..aaaaaaaa...aaaaaaaaaaabBbaBba...",  // 29
  "..amlwmma....anNNNgGgNNabbbaBba...",  // 30
  "..admmmda...aaaaaaaaaaaaaaaaBba...",  // 31
  "..aaaaaaa...abBcBBBGBBaadmdaBba...",  // 32
  "...aNna.....abBcBBGGGBaamldaBba...",  // 33
  "...aNna....abBccBGGGGgaadddaBba...",  // 34
  "...aNna....abBBcBBGGgBaaaaaaBba...",  // 35
  "...aNna....abBBBBBBgBBabbbaRBba...",  // 36
  "...aNna....abbBBBBBBBBabbbaRBba...",  // 37
  "...aNNa....abbbBBBBBBbabbbaRBba...",  // 38
  "...aNna....agGGGGGGGGGagggaRBba...",  // 39
  "...aNna....aaaaaaaaaaaaaaaaRBba...",  // 40
  "...aNna....admllda...admmdaRBba...",  // 41
  "...aNna....admmmda...addmdaaaaa...",  // 42
  "...aNna...amllwmda..amlwmda.......",  // 43
  "...aNna...aammmdaa..aammdaa.......",  // 44
  "...aNNa....amlwmda...amlmda.......",  // 45
  "...aNna....amllmda...ammmda.......",  // 46
  "...aNna....ammlmda...ammdda.......",  // 47
  "...aNna....admmmda...admdda.......",  // 48
  "...aNna....admmdda...admdda.......",  // 49
  "...aNna....addmdda...adddda.......",  // 50
  "...aNna....addddda...adddda.......",  // 51
  "...aNNa....aaaaaaa...aaaaaa.......",  // 52
  "...adma....anNNNna...anNNna.......",  // 53
  "...adda....annNNNNa..annNNNa......",  // 54
  "...aaaa....aaaaaaaa..aaaaaaa......",  // 55
];

const F3 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa.....aaaa.............",  // 3
  "..aalmdmmllwa..aamlwdaa...........",  // 4
  ".admlmdmmmlwa..admllmda...........",  // 5
  ".adalmddmmmla.admmllmdda..........",  // 6
  ".aaalmdddmmla.addmmlmdda..........",  // 7
  "...almaddmlaaaaddmmmdddaaaa.......",  // 8
  "...almaaaaamlwlaaaaaaaamddda......",  // 9
  "...aGGaaa..amllllllmmmmddda.......",  // 10
  "...aNnaPRa..aammmmmmddddaa........",  // 11
  "...aNnaRRa....aaaaaaaaaa..........",  // 12
  "...aNnaRra....addsaasaaa..........",  // 13
  "...aNnaaa.....addSwikwia..........",  // 14
  "...aNna.......addslllSsa..........",  // 15
  "...aNna........adsSSSsa...........",  // 16
  "...aNNa..aaaaaaaaaaaaaaa..........",  // 17
  "...aNna.amllwmadmmlmmddaaaaa......",  // 18
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 19
  "...aNnadmllmmdaaaaaaaaaammdda.....",  // 20
  "...aNnadmmmdddamllwmmmdadmddaaa...",  // 21
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 22
  "...aNnaaaaaaaaamllmmmddabBbaBba...",  // 23
  "...aNNabBcBBbaadmlmmmddabBbaBba...",  // 24
  "...aNnabBcBBbaadmlmmmddabBbaBba...",  // 25
  "...aNabBcBBba.aaaaaaaaaabBbaBba...",  // 26
  "...aNabBBBba..admlmmdddabbbaBba...",  // 27
  "...aabBBba....addmmmdddabbbaBba...",  // 28
  "..aaaaaaaa...aaaaaaaaaaabBbaBba...",  // 29
  "..amlwmma....anNNNgGgNNabbbaBba...",  // 30
  "..admmmda...aaaaaaaaaaaaaaaaBba...",  // 31
  "..aaaaaaa...abBcBBBGBBaadmdaBba...",  // 32
  "...aNna.....abBcBBGGGBaamldaBba...",  // 33
  "...aNna....abBccBGGGGgaadddaBba...",  // 34
  "...aNna....abBBcBBGGgBaaaaaaBba...",  // 35
  "...aNna....abBBBBBBgBBabbbaRBba...",  // 36
  "...aNna....abbBBBBBBBBabbbaRBba...",  // 37
  "...aNNa....abbbBBBBBBbabbbaRBba...",  // 38
  "...aNna....agGGGGGGGGGagggaRBba...",  // 39
  "...aNna....aaaaaaaaaaaaaaaaRBba...",  // 40
  "...aNna....admllda...admmdaRBba...",  // 41
  "...aNna....admmmda...addmdaaaaa...",  // 42
  "...aNna...amllwmda..amlwmda.......",  // 43
  "...aNna...aammmdaa..aammdaa.......",  // 44
  "...aNNa....amlwmda...amlmda.......",  // 45
  "...aNna....amllmda...ammmda.......",  // 46
  "...aNna....ammlmda...ammdda.......",  // 47
  "...aNna....admmmda...admdda.......",  // 48
  "...aNna....admmdda...admdda.......",  // 49
  "...aNna....addmdda...adddda.......",  // 50
  "...aNna....addddda...adddda.......",  // 51
  "...aNNa....aaaaaaa...aaaaaa.......",  // 52
  "...adma....anNNNna...anNNna.......",  // 53
  "...adda....annNNNNa..annNNNa......",  // 54
  "...aaaa....aaaaaaaa..aaaaaaa......",  // 55
];

const F4 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa......................",  // 3
  "..aalmdmmllwa....aaaa.............",  // 4
  ".admlmdmmmlwa..aamlwdaa...........",  // 5
  ".adalmddmmmla..admllmda...........",  // 6
  ".aaalmdddmmla.admmllmdda..........",  // 7
  "...almaddmla..addmmlmdda..........",  // 8
  "...almaaaaaaaaaddmmmdddaaaa.......",  // 9
  "...aGGaaa.amlwlaaaaaaaamddda......",  // 10
  "...aNnaPRa.amllllllmmmmddda.......",  // 11
  "...aNnaRRa..aammmmmmddddaa........",  // 12
  "...aNnaRra....aaaaaaaaaa..........",  // 13
  "...aNnaaa.....addsSSsSsa..........",  // 14
  "...aNna.......addSaakaaa..........",  // 15
  "...aNna.......addslllSsa..........",  // 16
  "...aNNa........adsSSSsa...........",  // 17
  "...aNna..aaaaaaaaaaaaaaa..........",  // 18
  "...aNna.amllwmadmmlmmddaaaaa......",  // 19
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 20
  "...aNnadmllmmdaaaaaaaaaammdda.....",  // 21
  "...aNnadmmmdddamllwmmmdadmddaaa...",  // 22
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 23
  "...aNNaaaaaaaaamllmmmddabBbaBba...",  // 24
  "...aNnabBcBBbaadmlmmmddabBbaBba...",  // 25
  "...aNabBcBBba.aaaaaaaaaabBbaBba...",  // 26
  "...aNabBBBba..admlmmdddabbbaBba...",  // 27
  "...aabBBba....addmmmdddabbbaBba...",  // 28
  "..aaaaaaaa...aaaaaaaaaaabBbaBba...",  // 29
  "..amlwmma....anNNNgGgNNabbbaBba...",  // 30
  "..admmmda...aaaaaaaaaaaaaaaaBba...",  // 31
  "..aaaaaaa...abBcBBBGBBaadmdaBba...",  // 32
  "...aNna.....abBcBBGGGBaamldaBba...",  // 33
  "...aNna....abBccBGGGGgaadddaBba...",  // 34
  "...aNna....abBBcBBGGgBaaaaaaBba...",  // 35
  "...aNna....abBBBBBBgBBabbbaRBba...",  // 36
  "...aNna....abbBBBBBBBBabbbaRBba...",  // 37
  "...aNNa....abbbBBBBBBbabbbaRBba...",  // 38
  "...aNna....agGGGGGGGGGagggaRBba...",  // 39
  "...aNna....aaaaaaaaaaaaaaaaRBba...",  // 40
  "...aNna....admllda...admmdaRBba...",  // 41
  "...aNna....admmmda...addmdaaaaa...",  // 42
  "...aNna...amllwmda..amlwmda.......",  // 43
  "...aNna...aammmdaa..aammdaa.......",  // 44
  "...aNNa....amlwmda...amlmda.......",  // 45
  "...aNna....amllmda...ammmda.......",  // 46
  "...aNna....ammlmda...ammdda.......",  // 47
  "...aNna....admmmda...admdda.......",  // 48
  "...aNna....admmdda...admdda.......",  // 49
  "...aNna....addmdda...adddda.......",  // 50
  "...aNna....addddda...adddda.......",  // 51
  "...aNNa....aaaaaaa...aaaaaa.......",  // 52
  "...adma....anNNNna...anNNna.......",  // 53
  "...adda....annNNNNa..annNNNa......",  // 54
  "...aaaa....aaaaaaaa..aaaaaaa......",  // 55
];

export const CLIPS = {
  idle: { ms: 1750, frames: [F0, F1, F2, F3, F4] },
};
