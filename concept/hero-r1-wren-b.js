// Hero style round 1 (art/briefs/hero-style.md): Wren of the Greenwood, attempt B ("taller").
// The reference's way of drawing (facing us, flat fills + one shade, a few-pixel face, chunky gear) on a grown-up
// body: the head (cap to chin) about 30% of her height, long legs, a longbow standing taller than her shoulder.
import { put, nudge } from "./hero-r1-kit.js";
export const NAME = "Wren, attempt B";
export const NOTE = "Wren facing us on a taller body: the peaked green cap and red-tipped feather, an auburn ponytail over her shoulder, green mantle over a dark cloak, a longbow as tall as she is held at her side.";
export const LEGEND = {
  K: "#1e1618", // dark gaps and eyes
  F: "#d0303a", // feather tip, red
  f: "#f0e6c8", // feather shaft, fletching
  G: "#4a9a3e", // cap, green
  g: "#2c6a2e", // cap, shade
  H: "#7a4a26", // cap band (leather)
  h: "#4a2a18", // under the brim
  R: "#c8622c", // hair, auburn
  r: "#8a3a1e", // hair, shade
  S: "#f2c9a0", // skin
  s: "#cc9872", // skin, shade
  k: "#e89a88", // cheeks
  M: "#5fae4a", // mantle, bright green
  m: "#3a7a34", // mantle, shade
  T: "#3f8640", // tunic
  t: "#2a5e2e", // tunic, shade
  C: "#2a5032", // cloak
  c: "#183424", // cloak, deep
  L: "#8a5428", // leather: belt, strap, bow grip
  l: "#5a3418", // leather, shade
  Y: "#f0c24a", // gold buckle and clasp
  y: "#b8842a", // gold, shade
  Q: "#7a4626", // quiver
  q: "#4e2c18", // quiver mouth
  P: "#7e5636", // breeches
  p: "#58391f", // breeches, shade
  B: "#4c2e1c", // boots
  b: "#2e1a10", // boots, shade
  W: "#b07838", // bow, lit wood
  w: "#6a4220", // bow, shade
  Z: "#e8e0c8", // bowstring
};
const BASE = [
  "............................................",
  "...............................FF...........",
  "..............................FF............",
  "...................GGGGG......f.............",
  ".................GGGGGGGGG...f..............",
  "................GGGGGGGGGGGg.f..............",
  "...............GGGGGGGGGGGGgf...............",
  "...............GGGGGGGGGGGggfg..............",
  "..............gGGGGGGGGGGGGggg..............",
  "............HHHHHHHHHHHHHHHHHHH.............",
  "...........h..hhhhhhhhhhhhhhhh..Ww..........",
  "...........f..RRRRRRRRRRRRRRRR...Ww.........",
  "..........FfF.rRRRRRRRRRRRRRRr...ZWw........",
  "..........F.F.rRRRRRSSSSSSSRRr...ZWw........",
  "..........qqq.rRRSSSSSSSSSSsRr...ZWw........",
  "..........QQQ.rRrSSSSSSSSSSsRr...ZWw........",
  "..........QQQ.rRSSSKSSSSKSSsRr...Z.Ww.......",
  "..........QQQ.rRSSSKSSSSKSSsRr...Z.Ww.......",
  "..........QQRRrRSSkSSSSSSkSsRr...Z.Ww.......",
  "..........QQRRRRRssSSSSSSssRRr...Z.Ww.......",
  "..........QQrRRRRRssssssssRRRr...Z..Ww......",
  "..........QQrRRMLMMssssssMMMMMc..Z..Ww......",
  "..........QQQrRRMLMMMMMMMMMMMmm..Z..Ww......",
  ".............rRMMMLMMMMMMMMMMmm..Z..Ww......",
  ".............rRMMMMLMMMMMMMMMmm..Z..Ww......",
  "............MMrmMMmMLmMMmMMmMTTT.Z...Ww.....",
  "............MMKTTmTTmLTmTTmttKTT.Z...Ww.....",
  "............TTKTTTTTTTLTTTTttKTT.Z...Ww.....",
  "............TTKTTTTTTTTLTTTttKTT.Z...Ww.....",
  "............TTKTTTTTTTTTLTTttLLL.Z...Ww.....",
  "............TTKTTTTTTTTTTLTttLLL.Z...Ww.....",
  "...........cTTKTTTTTTTTTTTLttlllcZ...Ww.....",
  "...........cSSSLLLLLYYYLLLLLLCLLLLsSSLL.....",
  "...........cSSSlllllYyYllllllCLLLLSSSLL.....",
  "...........csSsTTTTTTTTTTTTttCllllsssLL.....",
  "...........cCCCTTTTTTTTTTTTttCCCcZ..LLL.....",
  "...........cCCCTTTTTTTTTTTTttCCCcZ..lll.....",
  "...........cCCCTTTTTTttTTTTttCCCcZ...Ww.....",
  "..........cCCCCTTTTTTttTTTTttCCCCZ...Ww.....",
  "..........cCCCCTTTTTTttTTTTttCCCCZ...Ww.....",
  "..........cCCCCTTTTTTttTTTTttCCCCZ...Ww.....",
  "..........cCCCCttttttttttttttCCCCZ...Ww.....",
  "..........cCCCCCPPPPpKKPPPPpCCCCCZ...Ww.....",
  "..........cCCCCCPPPPpKKPPPPpCCCCCZ...Ww.....",
  ".........cCCCCCCPPPPpKKPPPPpCCCCCZc.Ww......",
  ".........cCCCCCCPPPPpKKPPPPpCCCCCZc.Ww......",
  ".........cCCCCCCPPPPpCCPPPPpCCCCCZc.Ww......",
  "..........CC.CC.PPPPp.CPPPPpCC.CCZc.Ww......",
  "..........c..c..PPPPp.cPPPPpc..c.Zc.Ww......",
  "................PPPPp..PPPPp.....Z.Ww.......",
  "................PPPPp..PPPPp.....Z.Ww.......",
  "................bbbbb..bbbbb.....Z.Ww.......",
  "................BBBBb..BBBBb.....Z.Ww.......",
  "................BBBBb..BBBBb.....ZWw........",
  "................BBBBb..BBBBb.....ZWw........",
  "................BBBBb..BBBBb.....ZWw........",
  "................BBBBb..BBBBb.....ZWw........",
  "................BBBBb..BBBBb.....Ww.........",
  "...............bBBBBb..BBBBbb...Ww.........."
];
// a breath: everything above the belt (not the bow, which her fist holds) down 1 px
const breath = (g) => nudge(g, 8, 1, 31, 28, 0, 1);
// a blink: the eyes' top row closes
const blink = (g, dy = 0) => put(g, 19, 16 + dy, ["S....S"]);
// the feather tip and the cloak's hem stir a pixel
const stir = (g, dy = 0) => nudge(nudge(nudge(g, 30, 1 + dy, 34, 1 + dy, 1, 0), 9, 46, 14, 48, 1, 0), 28, 46, 31, 48, 1, 0);
const F0 = BASE, F1 = breath(BASE), F2 = stir(breath(BASE), 1), F3 = blink(stir(BASE)), F4 = BASE;
export const CLIPS = { idle: { ms: 1800, frames: [F0, F1, F2, F1, F3, F4] } };
