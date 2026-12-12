// Hero style round 13, Captain Hale, VERSION 2 (art/briefs/hero-style.md, "# Round 13"; art/HERO-DIRECTION.md).
// Started from concept/hero-new-hale-2.js (the owner's take 2). The owner: "Hale is a little curvy in the back, looks
// like he hurts. And then what is his helm/hat?" So: he stands upright on parade (straight back line from pauldron to
// heel, chest up, the head centred over the shoulders, the far arm hanging straight at his side, no cloak bulging
// behind), and the kettle helm is replaced by the helmet today's Hale wears in the game (src/render/pix/fig-captain.js):
// a crested SALLET, a rounded steel bowl with a gold brow band, the open face under it, the sallet's tail flaring back
// over the neck, and a short red horsehair crest along the top. Steel over the Watch's navy, the halberd held at his
// near side with its red tassel, gold on the collar, buckle, skirt cross and hem. Idle: a 1 px breath of everything
// above the elbows and the tassel's tip swaying; the halberd stays.
// Literal grids written by scratchpad/r13-hale-2/gen.py from hand-placed rows.

export const NAME = "Captain Hale, round 13 version 2 (upright, crested sallet)";
export const NOTE = "Stands upright like a watch captain on parade; the kettle helm replaced by his in-game crested sallet: a steel bowl with a gold brow band, a short red crest and a flared tail, the face open beneath.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // steel: dark, mid, light, glint
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  // the Watch's navy (gambeson, skirt): dark, body, lit
  b: "#2c3f74", B: "#4463a4", c: "#6a8cc6",
  // red (crest, tassel): dark, body, lit
  r: "#6e1a28", R: "#a82c3a", P: "#cf4a54",
  // gold: dark, body
  g: "#9c7426", G: "#d8ac40",
  // leather and wood (haft, belt, boots): dark, body
  n: "#4b434b", N: "#936e57",
  // skin under the brow band: dark, body, lit
  s: "#8a5a4c", S: "#b5836a", k: "#d2a486",
};

const F0 = [
  "....aa............................",  // 0
  "...alma........aaaaa..............",  // 1
  "...almaaaaa...aRPPPRa.............",  // 2
  "...almamllwa.aRRrRPPRaa...........",  // 3
  "..aalmdmmllwaarRaarRRRRa..........",  // 4
  ".admlmdmmmlwaara.arrRRRa..........",  // 5
  ".adalmddmmmla.aaaaaaaaaaa.........",  // 6
  ".aaalmdddmmlaadmlllwmmmda.........",  // 7
  "...almaddmlaadmmllwmmmmda.........",  // 8
  "...almaaaaa.addmlmmmmmdda.........",  // 9
  "...aGGaaa...agGGGGGGGGGga.........",  // 10
  "...aNnaPRa..adddaasaSSaSa.........",  // 11
  "...aNnaRRa..addmdasSSSkSa.........",  // 12
  "...aNnaRra.addmmdasSllsa..........",  // 13
  "...aNnaaa..aaddaaasSSsa...........",  // 14
  "...aNna.....aaaaaaaaaaa...........",  // 15
  "...aNna......admlwmmda............",  // 16
  "...aNNa.aaaaaaddmmmmdddaaaaa......",  // 17
  "...aNnaamllwmmadmllwmmmdaamlmda...",  // 18
  "...aNnaamlwlmmadmlwmmmmdammlmda...",  // 19
  "...aNnaadmllmmaddmlmmmmdaddmdda...",  // 20
  "...aNnaaddmmmdaddmmlmmmdabBbba....",  // 21
  "...aNnaaaaaaaaadddmmmmmdabBbba....",  // 22
  "...aNnaadmlmdaadddmmmmddabBbba....",  // 23
  "...aNNaamllmdaaddmmmmmddabBbba....",  // 24
  "...aNnaadmmda..adddmmdddabbbba....",  // 25
  "..aaaaadmda....addddddddabbbba....",  // 26
  "..amlwmmda.....aaaaaaaaaabBbba....",  // 27
  "..admmmdda.....anNNgGgNnabbbba....",  // 28
  "..aaaaaaaa.....aaaaaaaaaaadmlda...",  // 29
  "...aNna.....abBcBBBBGBbbaaaaa.....",  // 30
  "...aNNa.....abBcBBBBBBbbaammda....",  // 31
  "...aNna.....abBcBBBBGBbbaaaaa.....",  // 32
  "...aNna.....abBcBBBGGGbba.........",  // 33
  "...aNna.....abBBcBBBGBbba.........",  // 34
  "...aNna.....abBBBBBBBBbba.........",  // 35
  "...aNna.....abbBBBBBBBbba.........",  // 36
  "...aNna.....abbbBBBBBbbba.........",  // 37
  "...aNNa.....agGGGGGGGGgga.........",  // 38
  "...aNna.....aaaaaaaaaaaaa.........",  // 39
  "...aNna.....admllda.admda.........",  // 40
  "...aNna.....admmmda.addma.........",  // 41
  "...aNna.....amlwmda.amlwa.........",  // 42
  "...aNna.....aammdaa.aamda.........",  // 43
  "...aNna.....amlwmda.amlma.........",  // 44
  "...aNNa.....amllmda.ammda.........",  // 45
  "...aNna.....ammlmda.ammda.........",  // 46
  "...aNna.....admmmda.admda.........",  // 47
  "...aNna.....admmdda.admda.........",  // 48
  "...aNna.....addmdda.addda.........",  // 49
  "...aNna.....addddda.addda.........",  // 50
  "...aNna.....addddda.addda.........",  // 51
  "...aNNa.....aaaaaaa.aaaaa.........",  // 52
  "...adma.....anNNNna.anNNna........",  // 53
  "...adda.....annNNNNaannNNNa.......",  // 54
  "...aaaa.....aaaaaaaaaaaaaaa.......",  // 55
];

const F1 = [
  "....aa............................",  // 0
  "...alma........aaaaa..............",  // 1
  "...almaaaaa...aRPPPRa.............",  // 2
  "...almamllwa.aRRrRPPRaa...........",  // 3
  "..aalmdmmllwaarRaarRRRRa..........",  // 4
  ".admlmdmmmlwaara.arrRRRa..........",  // 5
  ".adalmddmmmla.aaaaaaaaaaa.........",  // 6
  ".aaalmdddmmlaadmlllwmmmda.........",  // 7
  "...almaddmlaadmmllwmmmmda.........",  // 8
  "...almaaaaa.addmlmmmmmdda.........",  // 9
  "...aGGaaa...agGGGGGGGGGga.........",  // 10
  "...aNnaPRa..adddaasaSSaSa.........",  // 11
  "...aNnaRRa..addmdasSSSkSa.........",  // 12
  "...aNnaaRraaddmmdasSllsa..........",  // 13
  "...aNna.aaaaaddaaasSSsa...........",  // 14
  "...aNna.....aaaaaaaaaaa...........",  // 15
  "...aNna......admlwmmda............",  // 16
  "...aNNa.aaaaaaddmmmmdddaaaaa......",  // 17
  "...aNnaamllwmmadmllwmmmdaamlmda...",  // 18
  "...aNnaamlwlmmadmlwmmmmdammlmda...",  // 19
  "...aNnaadmllmmaddmlmmmmdaddmdda...",  // 20
  "...aNnaaddmmmdaddmmlmmmdabBbba....",  // 21
  "...aNnaaaaaaaaadddmmmmmdabBbba....",  // 22
  "...aNnaadmlmdaadddmmmmddabBbba....",  // 23
  "...aNNaamllmdaaddmmmmmddabBbba....",  // 24
  "...aNnaadmmda..adddmmdddabbbba....",  // 25
  "..aaaaadmda....addddddddabbbba....",  // 26
  "..amlwmmda.....aaaaaaaaaabBbba....",  // 27
  "..admmmdda.....anNNgGgNnabbbba....",  // 28
  "..aaaaaaaa.....aaaaaaaaaaadmlda...",  // 29
  "...aNna.....abBcBBBBGBbbaaaaa.....",  // 30
  "...aNNa.....abBcBBBBBBbbaammda....",  // 31
  "...aNna.....abBcBBBBGBbbaaaaa.....",  // 32
  "...aNna.....abBcBBBGGGbba.........",  // 33
  "...aNna.....abBBcBBBGBbba.........",  // 34
  "...aNna.....abBBBBBBBBbba.........",  // 35
  "...aNna.....abbBBBBBBBbba.........",  // 36
  "...aNna.....abbbBBBBBbbba.........",  // 37
  "...aNNa.....agGGGGGGGGgga.........",  // 38
  "...aNna.....aaaaaaaaaaaaa.........",  // 39
  "...aNna.....admllda.admda.........",  // 40
  "...aNna.....admmmda.addma.........",  // 41
  "...aNna.....amlwmda.amlwa.........",  // 42
  "...aNna.....aammdaa.aamda.........",  // 43
  "...aNna.....amlwmda.amlma.........",  // 44
  "...aNNa.....amllmda.ammda.........",  // 45
  "...aNna.....ammlmda.ammda.........",  // 46
  "...aNna.....admmmda.admda.........",  // 47
  "...aNna.....admmdda.admda.........",  // 48
  "...aNna.....addmdda.addda.........",  // 49
  "...aNna.....addddda.addda.........",  // 50
  "...aNna.....addddda.addda.........",  // 51
  "...aNNa.....aaaaaaa.aaaaa.........",  // 52
  "...adma.....anNNNna.anNNna........",  // 53
  "...adda.....annNNNNaannNNNa.......",  // 54
  "...aaaa.....aaaaaaaaaaaaaaa.......",  // 55
];

const F2 = [
  "....aa.........aaaaa..............",  // 0
  "...alma.......aRPPPRa.............",  // 1
  "...almaaaaa..aRRrRPPRaa...........",  // 2
  "...almamllwa.arRaarRRRRa..........",  // 3
  "..aalmdmmllwaara.arrRRRa..........",  // 4
  ".admlmdmmmlwa.aaaaaaaaaaa.........",  // 5
  ".adalmddmmmlaadmlllwmmmda.........",  // 6
  ".aaalmdddmmladmmllwmmmmda.........",  // 7
  "...almaddmlaaddmlmmmmmdda.........",  // 8
  "...almaaaaa.agGGGGGGGGGga.........",  // 9
  "...aGGaaa...adddaasaSSaSa.........",  // 10
  "...aNnaPRa..addmdasSSSkSa.........",  // 11
  "...aNnaRRa.addmmdasSllsa..........",  // 12
  "...aNnaaRraaaddaaasSSsa...........",  // 13
  "...aNna.aaa.aaaaaaaaaaa...........",  // 14
  "...aNna......admlwmmda............",  // 15
  "...aNna.aaaaaaddmmmmdddaaaaa......",  // 16
  "...aNNaamllwmmadmllwmmmdaamlmda...",  // 17
  "...aNnaamlwlmmadmlwmmmmdammlmda...",  // 18
  "...aNnaadmllmmaddmlmmmmdaddmdda...",  // 19
  "...aNnaaddmmmdaddmmlmmmdabBbba....",  // 20
  "...aNnaaaaaaaaadddmmmmmdabBbba....",  // 21
  "...aNnaadmlmdaadddmmmmddabBbba....",  // 22
  "...aNnaamllmdaaddmmmmmddabBbba....",  // 23
  "...aNNaadmmda..adddmmdddabbbba....",  // 24
  "...aNnaadmmda..adddmmdddabbbba....",  // 25
  "..aaaaadmda....addddddddabbbba....",  // 26
  "..amlwmmda.....aaaaaaaaaabBbba....",  // 27
  "..admmmdda.....anNNgGgNnabbbba....",  // 28
  "..aaaaaaaa.....aaaaaaaaaaadmlda...",  // 29
  "...aNna.....abBcBBBBGBbbaaaaa.....",  // 30
  "...aNNa.....abBcBBBBBBbbaammda....",  // 31
  "...aNna.....abBcBBBBGBbbaaaaa.....",  // 32
  "...aNna.....abBcBBBGGGbba.........",  // 33
  "...aNna.....abBBcBBBGBbba.........",  // 34
  "...aNna.....abBBBBBBBBbba.........",  // 35
  "...aNna.....abbBBBBBBBbba.........",  // 36
  "...aNna.....abbbBBBBBbbba.........",  // 37
  "...aNNa.....agGGGGGGGGgga.........",  // 38
  "...aNna.....aaaaaaaaaaaaa.........",  // 39
  "...aNna.....admllda.admda.........",  // 40
  "...aNna.....admmmda.addma.........",  // 41
  "...aNna.....amlwmda.amlwa.........",  // 42
  "...aNna.....aammdaa.aamda.........",  // 43
  "...aNna.....amlwmda.amlma.........",  // 44
  "...aNNa.....amllmda.ammda.........",  // 45
  "...aNna.....ammlmda.ammda.........",  // 46
  "...aNna.....admmmda.admda.........",  // 47
  "...aNna.....admmdda.admda.........",  // 48
  "...aNna.....addmdda.addda.........",  // 49
  "...aNna.....addddda.addda.........",  // 50
  "...aNna.....addddda.addda.........",  // 51
  "...aNNa.....aaaaaaa.aaaaa.........",  // 52
  "...adma.....anNNNna.anNNna........",  // 53
  "...adda.....annNNNNaannNNNa.......",  // 54
  "...aaaa.....aaaaaaaaaaaaaaa.......",  // 55
];

const F3 = [
  "....aa.........aaaaa..............",  // 0
  "...alma.......aRPPPRa.............",  // 1
  "...almaaaaa..aRRrRPPRaa...........",  // 2
  "...almamllwa.arRaarRRRRa..........",  // 3
  "..aalmdmmllwaara.arrRRRa..........",  // 4
  ".admlmdmmmlwa.aaaaaaaaaaa.........",  // 5
  ".adalmddmmmlaadmlllwmmmda.........",  // 6
  ".aaalmdddmmladmmllwmmmmda.........",  // 7
  "...almaddmlaaddmlmmmmmdda.........",  // 8
  "...almaaaaa.agGGGGGGGGGga.........",  // 9
  "...aGGaaa...adddaasaSSaSa.........",  // 10
  "...aNnaPRa..addmdasSSSkSa.........",  // 11
  "...aNnaRRa.addmmdasSllsa..........",  // 12
  "...aNnaRra.aaddaaasSSsa...........",  // 13
  "...aNnaaa...aaaaaaaaaaa...........",  // 14
  "...aNna......admlwmmda............",  // 15
  "...aNna.aaaaaaddmmmmdddaaaaa......",  // 16
  "...aNNaamllwmmadmllwmmmdaamlmda...",  // 17
  "...aNnaamlwlmmadmlwmmmmdammlmda...",  // 18
  "...aNnaadmllmmaddmlmmmmdaddmdda...",  // 19
  "...aNnaaddmmmdaddmmlmmmdabBbba....",  // 20
  "...aNnaaaaaaaaadddmmmmmdabBbba....",  // 21
  "...aNnaadmlmdaadddmmmmddabBbba....",  // 22
  "...aNnaamllmdaaddmmmmmddabBbba....",  // 23
  "...aNNaadmmda..adddmmdddabbbba....",  // 24
  "...aNnaadmmda..adddmmdddabbbba....",  // 25
  "..aaaaadmda....addddddddabbbba....",  // 26
  "..amlwmmda.....aaaaaaaaaabBbba....",  // 27
  "..admmmdda.....anNNgGgNnabbbba....",  // 28
  "..aaaaaaaa.....aaaaaaaaaaadmlda...",  // 29
  "...aNna.....abBcBBBBGBbbaaaaa.....",  // 30
  "...aNNa.....abBcBBBBBBbbaammda....",  // 31
  "...aNna.....abBcBBBBGBbbaaaaa.....",  // 32
  "...aNna.....abBcBBBGGGbba.........",  // 33
  "...aNna.....abBBcBBBGBbba.........",  // 34
  "...aNna.....abBBBBBBBBbba.........",  // 35
  "...aNna.....abbBBBBBBBbba.........",  // 36
  "...aNna.....abbbBBBBBbbba.........",  // 37
  "...aNNa.....agGGGGGGGGgga.........",  // 38
  "...aNna.....aaaaaaaaaaaaa.........",  // 39
  "...aNna.....admllda.admda.........",  // 40
  "...aNna.....admmmda.addma.........",  // 41
  "...aNna.....amlwmda.amlwa.........",  // 42
  "...aNna.....aammdaa.aamda.........",  // 43
  "...aNna.....amlwmda.amlma.........",  // 44
  "...aNNa.....amllmda.ammda.........",  // 45
  "...aNna.....ammlmda.ammda.........",  // 46
  "...aNna.....admmmda.admda.........",  // 47
  "...aNna.....admmdda.admda.........",  // 48
  "...aNna.....addmdda.addda.........",  // 49
  "...aNna.....addddda.addda.........",  // 50
  "...aNna.....addddda.addda.........",  // 51
  "...aNNa.....aaaaaaa.aaaaa.........",  // 52
  "...adma.....anNNNna.anNNna........",  // 53
  "...adda.....annNNNNaannNNNa.......",  // 54
  "...aaaa.....aaaaaaaaaaaaaaa.......",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
