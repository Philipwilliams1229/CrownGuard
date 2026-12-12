// Hero style round 14 (art/briefs/hero-style.md, "# Round 14"): Captain Hale's kettle helm, version 2. A copy of
// concept/hero-new-hale-fig-1.js (the owner's pick) with ONLY the head redrawn (helm, face under it, neck join); the
// body, halberd and tassel are fig-1's pixel for pixel. The kettle helm is drawn from scratch with the three-quarter
// turn in the helm itself: a rounded steel bowl lit upper left, a dark band at its base, the brim an ellipse seen
// slightly from above (its far edge passing behind the bowl, its near edge lower and lit on top), a hard shadow under
// the brim across the brow, a leather chin strap down the cheek. Idle: fig-1's loop.
// Literal grids written by scratchpad/r14-hale-2/gen.py from hand-written head rows (head.txt).

export const NAME = "Captain Hale, round 14 version 2 (kettle helm redrawn)";
export const NOTE = "Fig-1's body with a new kettle helm: a round steel bowl lit upper left, a dark band, a broad brim seen as an ellipse from slightly above, shadow across the brow, a chin strap.";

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
  "..aalmdmmllwa.....aaaa............",  // 4
  ".admlmdmmmlwa...aallwdaa..........",  // 5
  ".adalmddmmmla..amlllwdmda.........",  // 6
  ".aaalmdddmmla..amllmmldda.........",  // 7
  "...almaddmla...amlmmmldda.........",  // 8
  "...almaaaaa..aladmmmmlddama.......",  // 9
  "...aGGaaa...alwadmddmddmamda......",  // 10
  "...aNnaPRa..allllllmmmmmmdda......",  // 11
  "...aNnaRRa...alllmmmmmmddda.......",  // 12
  "...aNnaRra....aaaaaaaaaaaa........",  // 13
  "...aNnaaa.....asnsassasa..........",  // 14
  "...aNna.......aSnSSSkSsa..........",  // 15
  "...aNna.......asnSnnnSsa..........",  // 16
  "...aNNa........annSSsa............",  // 17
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
  "..aalmdmmllwa.....aaaa............",  // 4
  ".admlmdmmmlwa...aallwdaa..........",  // 5
  ".adalmddmmmla..amlllwdmda.........",  // 6
  ".aaalmdddmmla..amllmmldda.........",  // 7
  "...almaddmla...amlmmmldda.........",  // 8
  "...almaaaaa..aladmmmmlddama.......",  // 9
  "...aGGaaa...alwadmddmddmamda......",  // 10
  "...aNnaPRa..allllllmmmmmmdda......",  // 11
  "...aNnaRRa...alllmmmmmmddda.......",  // 12
  "...aNnaaRra...aaaaaaaaaaaa........",  // 13
  "...aNna.aaa...asnsassasa..........",  // 14
  "...aNna.......aSnSSSkSsa..........",  // 15
  "...aNna.......asnSnnnSsa..........",  // 16
  "...aNNa........annSSsa............",  // 17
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
  "...almamllwa......aaaa............",  // 3
  "..aalmdmmllwa...aallwdaa..........",  // 4
  ".admlmdmmmlwa..amlllwdmda.........",  // 5
  ".adalmddmmmla..amllmmldda.........",  // 6
  ".aaalmdddmmla..amlmmmldda.........",  // 7
  "...almaddml..aladmmmmlddama.......",  // 8
  "...almaaaaa.alwadmddmddmamda......",  // 9
  "...aGGaaa...allllllmmmmmmdda......",  // 10
  "...aNnaPRa...alllmmmmmmddda.......",  // 11
  "...aNnaRRa....aaaaaaaaaaaa........",  // 12
  "...aNnaaRra...asnsassasa..........",  // 13
  "...aNna.aaa...aSnSSSkSsa..........",  // 14
  "...aNna.......asnSnnnSsa..........",  // 15
  "...aNna........annSSsa............",  // 16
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
  "...almamllwa......aaaa............",  // 3
  "..aalmdmmllwa...aallwdaa..........",  // 4
  ".admlmdmmmlwa..amlllwdmda.........",  // 5
  ".adalmddmmmla..amllmmldda.........",  // 6
  ".aaalmdddmmla..amlmmmldda.........",  // 7
  "...almaddml..aladmmmmlddama.......",  // 8
  "...almaaaaa.alwadmddmddmamda......",  // 9
  "...aGGaaa...allllllmmmmmmdda......",  // 10
  "...aNnaPRa...alllmmmmmmddda.......",  // 11
  "...aNnaRRa....aaaaaaaaaaaa........",  // 12
  "...aNnaRra....asnsassasa..........",  // 13
  "...aNnaaa.....aSnSSSkSsa..........",  // 14
  "...aNna.......asnSnnnSsa..........",  // 15
  "...aNna........annSSsa............",  // 16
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
