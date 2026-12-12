// Hero style round 14 (art/briefs/hero-style.md, "# Round 14"; art/HERO-DIRECTION.md): Captain Hale, kettle helm
// refined, version 1. A copy of concept/hero-new-hale-fig-1.js with ONLY the head changed (rows above the shoulder
// line): the brim is a ring seen slightly from above (far edge higher, dark, passing behind the bowl; near edge
// lower and lit in front of the brow), the bowl sits down into it with a dark band where they meet, Aldric's steel
// tones (dark and mid, one light streak, one glint), the brow in the brim's shadow. Idle: fig-1's loop.
// Literal grids written by scratchpad/new-hale-2/gen-helm1.mjs from hand-written rows.

export const NAME = "Captain Hale, kettle helm refined, version 1";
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
  "..aalmdmmllwa....aaaaa............",  // 4
  ".admlmdmmmlwa..aamlwmdaa..........",  // 5
  ".adalmddmmmla..admllmmda..........",  // 6
  ".aaalmdddmmla.admmllmmdda.........",  // 7
  "...almaddmla..addmmlmmdda.........",  // 8
  "...almaaaaaaaaaddmmmddddaaaa......",  // 9
  "...aGGaaa.amlwlaaaaaaaaamddda.....",  // 10
  "...aNnaPRa.amllllllmmmmmddda......",  // 11
  "...aNnaRRa..aammmmmmmddddaa.......",  // 12
  "...aNnaRra....aaaaaaaaaaa.........",  // 13
  "...aNnaaa.....addsassasa..........",  // 14
  "...aNna.......addSSSkSsa..........",  // 15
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
  "..aalmdmmllwa....aaaaa............",  // 4
  ".admlmdmmmlwa..aamlwmdaa..........",  // 5
  ".adalmddmmmla..admllmmda..........",  // 6
  ".aaalmdddmmla.admmllmmdda.........",  // 7
  "...almaddmla..addmmlmmdda.........",  // 8
  "...almaaaaaaaaaddmmmddddaaaa......",  // 9
  "...aGGaaa.amlwlaaaaaaaaamddda.....",  // 10
  "...aNnaPRa.amllllllmmmmmddda......",  // 11
  "...aNnaRRa..aammmmmmmddddaa.......",  // 12
  "...aNnaaRra...aaaaaaaaaaa.........",  // 13
  "...aNna.aaa...addsassasa..........",  // 14
  "...aNna.......addSSSkSsa..........",  // 15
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
  "...almamllwa.....aaaaa............",  // 3
  "..aalmdmmllwa..aamlwmdaa..........",  // 4
  ".admlmdmmmlwa..admllmmda..........",  // 5
  ".adalmddmmmla.admmllmmdda.........",  // 6
  ".aaalmdddmmla.addmmlmmdda.........",  // 7
  "...almaddmlaaaaddmmmddddaaaa......",  // 8
  "...almaaaaamlwlaaaaaaaaamddda.....",  // 9
  "...aGGaaa..amllllllmmmmmddda......",  // 10
  "...aNnaPRa..aammmmmmmddddaa.......",  // 11
  "...aNnaRRa....aaaaaaaaaaa.........",  // 12
  "...aNnaaRra...addsassasa..........",  // 13
  "...aNna.aaa...addSSSkSsa..........",  // 14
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
  "...almamllwa.....aaaaa............",  // 3
  "..aalmdmmllwa..aamlwmdaa..........",  // 4
  ".admlmdmmmlwa..admllmmda..........",  // 5
  ".adalmddmmmla.admmllmmdda.........",  // 6
  ".aaalmdddmmla.addmmlmmdda.........",  // 7
  "...almaddmlaaaaddmmmddddaaaa......",  // 8
  "...almaaaaamlwlaaaaaaaaamddda.....",  // 9
  "...aGGaaa..amllllllmmmmmddda......",  // 10
  "...aNnaPRa..aammmmmmmddddaa.......",  // 11
  "...aNnaRRa....aaaaaaaaaaa.........",  // 12
  "...aNnaRra....addsassasa..........",  // 13
  "...aNnaaa.....addSSSkSsa..........",  // 14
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

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
