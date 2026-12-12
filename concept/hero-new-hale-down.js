// Hero style round 22, step A2 (art/briefs/hero-style.md; art/HERO-DIRECTION.md): Captain Hale walking TOWARD US.
// The picked figure (concept/hero-new-hale-face-3.js) frame 0 from the belt up, bobbed 1 px down on the two contact
// frames; the halberd carried upright in his fist (its butt off the ground), rising and falling with the hand a frame
// behind the body, its red tassel swinging; the legs by the front-walk rule: each foot in its own column under its hip,
// the stepping knee up (the hem over it lifts a row) and the foot higher and smaller, landing lower and bigger.
// Literal grids written by scratchpad/hale_down/gen.mjs. LEGEND is the pick's, letter for letter.

export const NAME = "Captain Hale walking toward us";
export const NOTE = "The picked Hale walking down the screen: 8 frames, each foot in its own column, the knee up and the foot higher and smaller, landing lower and bigger; a 1 px bob, the halberd carried in his fist with the tassel swinging.";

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

const W0 = [
  "..................................",  // 0
  "....aa............................",  // 1
  "...alma...........................",  // 2
  "...almaaaaa.......................",  // 3
  "...almamllwa......................",  // 4
  "..aalmdmmllwa....aaaa.............",  // 5
  ".admlmdmmmlwa..aamlwdaa...........",  // 6
  ".adalmddmmmla.admmllmdda..........",  // 7
  ".aaalmdddmmla.addmmlmdda..........",  // 8
  "...almaddmlaaaaddmmmdddaaaa.......",  // 9
  "...almaaaaamlwlaaaaaaaamddda......",  // 10
  "...aGGaaa..amllllllmmmmddda.......",  // 11
  "...aNnaPRa..aammmmmmddddaa........",  // 12
  "...aNnaRRa....aaadddddda..........",  // 13
  "...aNnaRra....addSaaSasa..........",  // 14
  "...aNnaaa.....addSlikisa..........",  // 15
  "...aNna.......addsSSkssa..........",  // 16
  "...aNna.......addslllSsa..........",  // 17
  "...aNNa........adsSoosa...........",  // 18
  "...aNna..aaaaaaaaaaaaaaa..........",  // 19
  "...aNna.amllwmadmmlmmddaaaaa......",  // 20
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 21
  "...aNnadmllmmdaaaaaaaaaammdda.....",  // 22
  "...aNnadmmmdddamllwmmmdadmddaaa...",  // 23
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 24
  "...aNNaaaaaaaaamllmmmddabBbaBba...",  // 25
  "...aNnabBcBBbaadmlmmmddabBbaBba...",  // 26
  "...aNabBcBBba.aaaaaaaaaabBbaBba...",  // 27
  "...aNabBBBba..admlmmdddabbbaBba...",  // 28
  "...aabBBba....addmmmdddabbbaBba...",  // 29
  "..aaaaaaaa...aaaaaaaaaaabBbaBba...",  // 30
  "..amlwmma....anNNNgGgNNabbbaBba...",  // 31
  "..admmmda...aaaaaaaaaaaaaaaaBba...",  // 32
  "..aaaaaaa...abBcBBBGBBaadmdaBba...",  // 33
  "...aNna.....abBcBBGGGBaamldaBba...",  // 34
  "...aNna....abBccBGGGGgaadddaBba...",  // 35
  "...aNna....abBBcBBGGgBaaaaaaBba...",  // 36
  "...aNna....abBBBBBBgBBabbbaRBba...",  // 37
  "...aNna....abbBBBBBBBBabbbaRBba...",  // 38
  "...aNNa....abbbBBBBBBbabbbaRBba...",  // 39
  "...aNna....agGGGGGGGGGagggaRBba...",  // 40
  "...aNna....aaaaaaaaaaaaaaaaRBba...",  // 41
  "...aNna....admllda...admmdaRBba...",  // 42
  "...aNna....admmmda...addmdaaaaa...",  // 43
  "...aNna...amllwmda..amlwmda.......",  // 44
  "...aNna...aammmdaa..aammdaa.......",  // 45
  "...aNNa....amlwmda...amlmda.......",  // 46
  "...aNna....amllmda...ammmda.......",  // 47
  "...aNna....ammlmda...ammdda.......",  // 48
  "...aNna....admmdda...admdda.......",  // 49
  "...aNna....addmdda...adddda.......",  // 50
  "...adma....addddda...adddda.......",  // 51
  "...adda....aaaaaaa...aaaaaa.......",  // 52
  "...aaaa....anNNNna...anNNna.......",  // 53
  "...........annNNNNa..aaaaaa.......",  // 54
  "...........aaaaaaaa...............",  // 55
];

const W1 = [
  "..................................",  // 0
  "....aa............................",  // 1
  "...alma...........................",  // 2
  "...almaaaaa.......................",  // 3
  "...almamllwa.....aaaa.............",  // 4
  "..aalmdmmllwa..aamlwdaa...........",  // 5
  ".admlmdmmmlwa.admmllmdda..........",  // 6
  ".adalmddmmmla.addmmlmdda..........",  // 7
  ".aaalmdddmmlaaaddmmmdddaaaa.......",  // 8
  "...almaddmlmlwlaaaaaaaamddda......",  // 9
  "...almaaaaaamllllllmmmmddda.......",  // 10
  "...aGGaaa...aammmmmmddddaa........",  // 11
  "...aNnaPRa....aaadddddda..........",  // 12
  "...aNnaRRa....addSaaSasa..........",  // 13
  "...aNnaaRra...addSlikisa..........",  // 14
  "...aNna.aaa...addsSSkssa..........",  // 15
  "...aNna.......addslllSsa..........",  // 16
  "...aNna........adsSoosa...........",  // 17
  "...aNNa..aaaaaaaaaaaaaaa..........",  // 18
  "...aNna.amllwmadmmlmmddaaaaa......",  // 19
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 20
  "...aNnadmllmmdaaaaaaaaaammdda.....",  // 21
  "...aNnadmmmdddamllwmmmdadmddaaa...",  // 22
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 23
  "...aNnaaaaaaaaamllmmmddabBbaBba...",  // 24
  "...aNNabBcBBbaadmlmmmddabBbaBba...",  // 25
  "...aNnaBcBBba.aaaaaaaaaabBbaBba...",  // 26
  "...aNabBBBba..admlmmdddabbbaBba...",  // 27
  "...aNbBBba....addmmmdddabbbaBba...",  // 28
  "...aabBBba...aaaaaaaaaaabBbaBba...",  // 29
  "..aaaaaaaa...anNNNgGgNNabbbaBba...",  // 30
  "..amlwmma...aaaaaaaaaaaaaaaaBba...",  // 31
  "..admmmda...abBcBBBGBBaadmdaBba...",  // 32
  "..aaaaaaa...abBcBBGGGBaamldaBba...",  // 33
  "...aNna....abBccBGGGGgaadddaBba...",  // 34
  "...aNna....abBBcBBGGgBaaaaaaBba...",  // 35
  "...aNna....abBBBBBBgBBabbbaRBba...",  // 36
  "...aNna....abbBBBBBBBBabbbaRBba...",  // 37
  "...aNna....abbbBBBBBBbagggaRBba...",  // 38
  "...aNNa....agGGGGGGGGGaaaaaRBba...",  // 39
  "...aNna....aaaaaaaaaaadmmdaRBba...",  // 40
  "...aNna....admllda..amllwdaRBba...",  // 41
  "...aNna....admmmda..amlmmdaaaaa...",  // 42
  "...aNna...amllwmda...amlmda.......",  // 43
  "...aNna...aammmdaa...ammmda.......",  // 44
  "...aNna....amlwmda...ammdda.......",  // 45
  "...aNNa....amllmda...admdda.......",  // 46
  "...aNna....ammlmda...admdda.......",  // 47
  "...aNna....admmmda...admdda.......",  // 48
  "...aNna....admmdda...adddda.......",  // 49
  "...aNna....addmdda...adddda.......",  // 50
  "...adma....addddda...aaaaaa.......",  // 51
  "...adda....aaaaaaa...anNNna.......",  // 52
  "...aaaa....anNNNna...aaaaaa.......",  // 53
  "...........annNNNNa...............",  // 54
  "...........aaaaaaaa...............",  // 55
];

const W2 = [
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
  "...aNnaRRa....aaadddddda..........",  // 12
  "...aNnaaRra...addSaaSasa..........",  // 13
  "...aNna.aaa...addSlikisa..........",  // 14
  "...aNna.......addsSSkssa..........",  // 15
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
  "...aNNa....abbbBBBBBBbagggaRBba...",  // 38
  "...aNna....agGGGGGGGGGaaaaaRBba...",  // 39
  "...aNna....aaaaaaaaaaadmmdaRBba...",  // 40
  "...aNna....admllda..amllwdaRBba...",  // 41
  "...aNna....admmmda..amlmmdaaaaa...",  // 42
  "...aNna...amllwmda...amlmda.......",  // 43
  "...aNna...aammmdaa...ammmda.......",  // 44
  "...aNNa....amlwmda...ammdda.......",  // 45
  "...aNna....amllmda...admdda.......",  // 46
  "...aNna....ammlmda...admdda.......",  // 47
  "...aNna....admmmda...adddda.......",  // 48
  "...aNna....admmdda...adddda.......",  // 49
  "...adma....addmdda...aaaaaa.......",  // 50
  "...adda....addddda...anNNna.......",  // 51
  "...aaaa....aaaaaaa...aaaaaa.......",  // 52
  "...........anNNNna................",  // 53
  "...........annNNNNa...............",  // 54
  "...........aaaaaaaa...............",  // 55
];

const W3 = [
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
  "...aNnaRRa....aaadddddda..........",  // 12
  "...aNnaRra....addSaaSasa..........",  // 13
  "...aNnaaa.....addSlikisa..........",  // 14
  "...aNna.......addsSSkssa..........",  // 15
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
  "...aNna....admmdda...adddda.......",  // 49
  "...adma....addmdda...adddda.......",  // 50
  "...adda....addddda...aaaaaa.......",  // 51
  "...aaaa....aaaaaaa...anNNna.......",  // 52
  "...........anNNNna...annNNa.......",  // 53
  "...........annNNNa...aaaaaa.......",  // 54
  "...........aaaaaaa................",  // 55
];

const W4 = [
  "..................................",  // 0
  "....aa............................",  // 1
  "...alma...........................",  // 2
  "...almaaaaa.......................",  // 3
  "...almamllwa......................",  // 4
  "..aalmdmmllwa....aaaa.............",  // 5
  ".admlmdmmmlwa..aamlwdaa...........",  // 6
  ".adalmddmmmla.admmllmdda..........",  // 7
  ".aaalmdddmmla.addmmlmdda..........",  // 8
  "...almaddmlaaaaddmmmdddaaaa.......",  // 9
  "...almaaaaamlwlaaaaaaaamddda......",  // 10
  "...aGGaaa..amllllllmmmmddda.......",  // 11
  "...aNnaPRa..aammmmmmddddaa........",  // 12
  "...aNnaRRa....aaadddddda..........",  // 13
  "...aNnaRra....addSaaSasa..........",  // 14
  "...aNnaaa.....addSlikisa..........",  // 15
  "...aNna.......addsSSkssa..........",  // 16
  "...aNna.......addslllSsa..........",  // 17
  "...aNNa........adsSoosa...........",  // 18
  "...aNna..aaaaaaaaaaaaaaa..........",  // 19
  "...aNna.amllwmadmmlmmddaaaaa......",  // 20
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 21
  "...aNnadmllmmdaaaaaaaaaammdda.....",  // 22
  "...aNnadmmmdddamllwmmmdadmddaaa...",  // 23
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 24
  "...aNNaaaaaaaaamllmmmddabBbaBba...",  // 25
  "...aNnabBcBBbaadmlmmmddabBbaBba...",  // 26
  "...aNabBcBBba.aaaaaaaaaabBbaBba...",  // 27
  "...aNabBBBba..admlmmdddabbbaBba...",  // 28
  "...aabBBba....addmmmdddabbbaBba...",  // 29
  "..aaaaaaaa...aaaaaaaaaaabBbaBba...",  // 30
  "..amlwmma....anNNNgGgNNabbbaBba...",  // 31
  "..admmmda...aaaaaaaaaaaaaaaaBba...",  // 32
  "..aaaaaaa...abBcBBBGBBaadmdaBba...",  // 33
  "...aNna.....abBcBBGGGBaamldaBba...",  // 34
  "...aNna....abBccBGGGGgaadddaBba...",  // 35
  "...aNna....abBBcBBGGgBaaaaaaBba...",  // 36
  "...aNna....abBBBBBBgBBabbbaRBba...",  // 37
  "...aNna....abbBBBBBBBBabbbaRBba...",  // 38
  "...aNNa....abbbBBBBBBbabbbaRBba...",  // 39
  "...aNna....agGGGGGGGGGagggaRBba...",  // 40
  "...aNna....aaaaaaaaaaaaaaaaRBba...",  // 41
  "...aNna....admllda...admmdaRBba...",  // 42
  "...aNna....admmmda...addmdaaaaa...",  // 43
  "...aNna...amllwmda..amlwmda.......",  // 44
  "...aNna...aammmdaa..aammdaa.......",  // 45
  "...aNNa....amlwmda...amlmda.......",  // 46
  "...aNna....amllmda...ammmda.......",  // 47
  "...aNna....ammlmda...ammdda.......",  // 48
  "...aNna....admmdda...admdda.......",  // 49
  "...aNna....addmdda...adddda.......",  // 50
  "...adma....addddda...adddda.......",  // 51
  "...adda....aaaaaaa...aaaaaa.......",  // 52
  "...aaaa....anNNNna...anNNna.......",  // 53
  "...........aaaaaaa...annNNNa......",  // 54
  ".....................aaaaaaa......",  // 55
];

const W5 = [
  "..................................",  // 0
  "....aa............................",  // 1
  "...alma...........................",  // 2
  "...almaaaaa.......................",  // 3
  "...almamllwa.....aaaa.............",  // 4
  "..aalmdmmllwa..aamlwdaa...........",  // 5
  ".admlmdmmmlwa.admmllmdda..........",  // 6
  ".adalmddmmmla.addmmlmdda..........",  // 7
  ".aaalmdddmmlaaaddmmmdddaaaa.......",  // 8
  "...almaddmlmlwlaaaaaaaamddda......",  // 9
  "...almaaaaaamllllllmmmmddda.......",  // 10
  "...aGGaaa...aammmmmmddddaa........",  // 11
  "...aNnaPRa....aaadddddda..........",  // 12
  "...aNnaRRa....addSaaSasa..........",  // 13
  "...aNnaaRra...addSlikisa..........",  // 14
  "...aNna.aaa...addsSSkssa..........",  // 15
  "...aNna.......addslllSsa..........",  // 16
  "...aNna........adsSoosa...........",  // 17
  "...aNNa..aaaaaaaaaaaaaaa..........",  // 18
  "...aNna.amllwmadmmlmmddaaaaa......",  // 19
  "...aNnaamlwlmmaddmmmdddamlmda.....",  // 20
  "...aNnadmllmmdaaaaaaaaaammdda.....",  // 21
  "...aNnadmmmdddamllwmmmdadmddaaa...",  // 22
  "...aNnaddmdddaamlwlmmddaaaaaaba...",  // 23
  "...aNnaaaaaaaaamllmmmddabBbaBba...",  // 24
  "...aNNabBcBBbaadmlmmmddabBbaBba...",  // 25
  "...aNnaBcBBba.aaaaaaaaaabBbaBba...",  // 26
  "...aNabBBBba..admlmmdddabbbaBba...",  // 27
  "...aNbBBba....addmmmdddabbbaBba...",  // 28
  "...aabBBba...aaaaaaaaaaabBbaBba...",  // 29
  "..aaaaaaaa...anNNNgGgNNabbbaBba...",  // 30
  "..amlwmma...aaaaaaaaaaaaaaaaBba...",  // 31
  "..admmmda...abBcBBBGBBaadmdaBba...",  // 32
  "..aaaaaaa...abBcBBGGGBaamldaBba...",  // 33
  "...aNna....abBccBGGGGgaadddaBba...",  // 34
  "...aNna....abBBcBBGGgBaaaaaaBba...",  // 35
  "...aNna....abbBBBBBgBBabbbaRBba...",  // 36
  "...aNna....abbbBBBBBBBabbbaRBba...",  // 37
  "...aNna....agGGGGGBBBbabbbaRBba...",  // 38
  "...aNNa....aaaaaaaGGGGagggaRBba...",  // 39
  "...aNna....admlldaaaaaaaaaaRBba...",  // 40
  "...aNna...amlwwlda...admmdaRBba...",  // 41
  "...aNna...amllmmda...addmdaaaaa...",  // 42
  "...aNna....amlwmda..amlwmda.......",  // 43
  "...aNna....amllmda..aammdaa.......",  // 44
  "...aNna....ammlmda...amlmda.......",  // 45
  "...aNNa....admmmda...ammmda.......",  // 46
  "...aNna....admmmda...ammdda.......",  // 47
  "...aNna....admmdda...admdda.......",  // 48
  "...aNna....addmdda...admdda.......",  // 49
  "...aNna....addddda...adddda.......",  // 50
  "...adma....aaaaaaa...adddda.......",  // 51
  "...adda....anNNNna...aaaaaa.......",  // 52
  "...aaaa....aaaaaaa...anNNna.......",  // 53
  ".....................annNNNa......",  // 54
  ".....................aaaaaaa......",  // 55
];

const W6 = [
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
  "...aNnaRRa....aaadddddda..........",  // 12
  "...aNnaaRra...addSaaSasa..........",  // 13
  "...aNna.aaa...addSlikisa..........",  // 14
  "...aNna.......addsSSkssa..........",  // 15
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
  "...aNna....abbBBBBBgBBabbbaRBba...",  // 36
  "...aNna....abbbBBBBBBBabbbaRBba...",  // 37
  "...aNNa....agGGGGGBBBbabbbaRBba...",  // 38
  "...aNna....aaaaaaaGGGGagggaRBba...",  // 39
  "...aNna....admlldaaaaaaaaaaRBba...",  // 40
  "...aNna...amlwwlda...admmdaRBba...",  // 41
  "...aNna...amllmmda...addmdaaaaa...",  // 42
  "...aNna....amlwmda..amlwmda.......",  // 43
  "...aNna....amllmda..aammdaa.......",  // 44
  "...aNNa....ammlmda...amlmda.......",  // 45
  "...aNna....admmmda...ammmda.......",  // 46
  "...aNna....admmdda...ammdda.......",  // 47
  "...aNna....addmdda...admdda.......",  // 48
  "...aNna....addddda...admdda.......",  // 49
  "...adma....aaaaaaa...adddda.......",  // 50
  "...adda....anNNNna...adddda.......",  // 51
  "...aaaa....aaaaaaa...aaaaaa.......",  // 52
  ".....................anNNna.......",  // 53
  ".....................annNNNa......",  // 54
  ".....................aaaaaaa......",  // 55
];

const W7 = [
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
  "...aNnaRRa....aaadddddda..........",  // 12
  "...aNnaRra....addSaaSasa..........",  // 13
  "...aNnaaa.....addSlikisa..........",  // 14
  "...aNna.......addsSSkssa..........",  // 15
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
  "...aNna....admmdda...admdda.......",  // 48
  "...aNna....addmdda...admdda.......",  // 49
  "...adma....addddda...adddda.......",  // 50
  "...adda....aaaaaaa...adddda.......",  // 51
  "...aaaa....anNNNna...aaaaaa.......",  // 52
  "...........annNNNa...anNNna.......",  // 53
  "...........aaaaaaa...annNNa.......",  // 54
  ".....................aaaaaa.......",  // 55
];

export const CLIPS = {
  walk: { ms: 800, frames: [W0, W1, W2, W3, W4, W5, W6, W7] },
};
// the render script (scripts/hero-style-render.mjs) builds its 2x / 1x rows from CLIPS.idle: the same walk, for it
CLIPS.idle = CLIPS.walk;

