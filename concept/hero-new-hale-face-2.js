// Hero style round 20 (art/briefs/hero-style.md; art/HERO-DIRECTION.md): Captain Hale, the face one row taller.
// concept/hero-new-hale-eyes.js with one row taken out of the kettle helm's crown and given to the face under the
// brim: a clear row of shadowed skin between the brim's line and the lash, the eye recipe (navy lash over a dim
// glint + brown iris; the far eye keeps its iris only), the moustache, a 2-px rose mouth. Only helm and face rows
// change. Literal grids written by scratchpad/new-hale-2/gen-face2.mjs.

export const NAME = "Captain Hale, face one row taller (row from the helm)";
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
  // the lips: a muted rose
  o: "#b0605e",
};

const F0 = [
  "....aa............................",  // 0
  "...alma...........................",  // 1
  "...almaaaaa.......................",  // 2
  "...almamllwa......................",  // 3
  "..aalmdmmllwa....aaaa.............",  // 4
  ".admlmdmmmlwa..aamlwdaa...........",  // 5
  ".adalmddmmmla.admmllmdda..........",  // 6
  ".aaalmdddmmla.addmmlmdda..........",  // 7
  "...almaddmlaaaaddmmmdddaaaa.......",  // 8
  "...almaaaaamlwlaaaaaaaamddda......",  // 9
  "...aGGaaa..amllllllmmmmddda.......",  // 10
  "...aNnaPRa..aammmmmmddddaa........",  // 11
  "...aNnaRRa....aaaaaaaaaa..........",  // 12
  "...aNnaRra....addssssssa..........",  // 13
  "...aNnaaa.....addSaaSasa..........",  // 14
  "...aNna.......addSlikisa..........",  // 15
  "...aNna.......addslllSsa..........",  // 16
  "...aNNa........adsSoosa...........",  // 17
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
  ".adalmddmmmla.admmllmdda..........",  // 6
  ".aaalmdddmmla.addmmlmdda..........",  // 7
  "...almaddmlaaaaddmmmdddaaaa.......",  // 8
  "...almaaaaamlwlaaaaaaaamddda......",  // 9
  "...aGGaaa..amllllllmmmmddda.......",  // 10
  "...aNnaPRa..aammmmmmddddaa........",  // 11
  "...aNnaRRa....aaaaaaaaaa..........",  // 12
  "...aNnaaRra...addssssssa..........",  // 13
  "...aNna.aaa...addSaaSasa..........",  // 14
  "...aNna.......addSlikisa..........",  // 15
  "...aNna.......addslllSsa..........",  // 16
  "...aNNa........adsSoosa...........",  // 17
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
  ".admlmdmmmlwa.admmllmdda..........",  // 5
  ".adalmddmmmla.addmmlmdda..........",  // 6
  ".aaalmdddmmaaaaddmmmdddaaaa.......",  // 7
  "...almaddmamlwlaaaaaaaamddda......",  // 8
  "...almaaaaaamllllllmmmmddda.......",  // 9
  "...aGGaaa...aammmmmmddddaa........",  // 10
  "...aNnaPRa....aaaaaaaaaa..........",  // 11
  "...aNnaRRa....addssssssa..........",  // 12
  "...aNnaaRra...addSaaSasa..........",  // 13
  "...aNna.aaa...addSlikisa..........",  // 14
  "...aNna.......addslllSsa..........",  // 15
  "...aNna........adsSoosa...........",  // 16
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
  ".admlmdmmmlwa.admmllmdda..........",  // 5
  ".adalmddmmmla.addmmlmdda..........",  // 6
  ".aaalmdddmmaaaaddmmmdddaaaa.......",  // 7
  "...almaddmamlwlaaaaaaaamddda......",  // 8
  "...almaaaaaamllllllmmmmddda.......",  // 9
  "...aGGaaa...aammmmmmddddaa........",  // 10
  "...aNnaPRa....aaaaaaaaaa..........",  // 11
  "...aNnaRRa....addssssssa..........",  // 12
  "...aNnaRra....addSaaSasa..........",  // 13
  "...aNnaaa.....addSlikisa..........",  // 14
  "...aNna.......addslllSsa..........",  // 15
  "...aNna........adsSoosa...........",  // 16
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
  ".adalmddmmmla.admmllmdda..........",  // 6
  ".aaalmdddmmla.addmmlmdda..........",  // 7
  "...almaddmlaaaaddmmmdddaaaa.......",  // 8
  "...almaaaaamlwlaaaaaaaamddda......",  // 9
  "...aGGaaa..amllllllmmmmddda.......",  // 10
  "...aNnaPRa..aammmmmmddddaa........",  // 11
  "...aNnaRRa....aaaaaaaaaa..........",  // 12
  "...aNnaRra....addssssssa..........",  // 13
  "...aNnaaa.....addSSSSSsa..........",  // 14
  "...aNna.......addSaakasa..........",  // 15
  "...aNna.......addslllSsa..........",  // 16
  "...aNNa........adsSoosa...........",  // 17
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
