// ============ World map rework, round 6, option X: W WITH A VOLCANIC ISLAND (a sketch) ============
// X = W with the Raven Isle replaced by Ashcrown, a rounder volcanic island moved in from the corner, and the
// Greenwood's north-west headland pulled back into a calm shoulder.
// The owner picked U with two changes: the Greenwood's north-west cape is cut off as the Raven Isle (a placeholder for a
// later expansion, no levels, wild country), and the Rimewater's lower coast is lifted north so the Hoarfirth opens wide
// to the sea. The Crownlands' march now swings north of the Citadel before coming down to Crow Cove.
// Brief: art/briefs/worldmap-round1.md, "Round 4" (the owner picked S). Format: the header of ./kit.js.
//
// THE IDEA. S's snow coast down the east stays; its south-western gulf is gone. Instead ONE giant bay, the HOARFIRTH,
// comes in from the Sunrise Sea between the Rimewater's southern end (Skald Head, a steep shore cut by the Grim Notch
// and the Jarl's Fjord) and the Hollowfen (a low shore of flats and creeks), runs west through a broad waist where the
// Crownlands begin, and ends at its head under the Citadel (Crow Cove on its north shore, the King's Isle in it).
// In the south-west the Greenwood and the Hollowfen touch again: the Aldwater runs from the Citadel's island down to a
// delta, with the Fenwater and the Gullwater braided round it, meadow turning to fen across them.
//
// THE BORDERS
//   Greenwood | Rimewater    the Greyfells (north coast to the Greywall), crossed at the Ravengate
//   Greenwood | Crownlands   the Eldscarp and the Eldwood, from the Greyfells down to the Aldwater
//   Crownlands | Rimewater   the Greywall, two offset ranges, broken once at the Kingsgate Gorge, down to the bay's waist
//   Crownlands | Hollowfen   the Sallow Marshes, south of the bay's inner reach
//   Rimewater | Hollowfen    the Hoarfirth
//   Greenwood | Hollowfen    the Aldwater's lower course and delta: the soft, watery border

const blob = (x, y, r, k = 0, sx = 1.2, sy = 0.8) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = (i / 7) * 6.283 + k, s = r * (0.7 + 0.6 * (((i * 7 + k * 10) % 5) / 5));
  return [Math.round(x + Math.cos(a) * s * sx), Math.round(y + Math.sin(a) * s * sy)];
});

const COAST = [
  // ---- the Bramble Bight: a broad bay cutting the north coast between the Greenwood and the snow country ----
  [408, 296], [440, 300], [500, 290], [558, 268], [590, 250], [612, 232],
  // the Ravenbeak (round 4, the owner's red line): a mountain cape leaving the mainland under the Greyfells and running
  // west to a point toward Ashcrown, ~70 wide at its root. South side (the Bramble Bight's, sheltered): rock with one
  // sandy cove; north side (the Whale Road's, open): ragged cliffs with a notch cove. Islets in the strait off its tip.
  [594, 222], [578, 218], [566, 210], [556, 214], [544, 210], [536, 200], [522, 196], [512, 190], [502, 182], [496, 176],
  [500, 168], [512, 166], [526, 162], [538, 163], [546, 160], [554, 166], [564, 163], [572, 154], [584, 156], [596, 150],
  [612, 148], [628, 152], [644, 156], [660, 160],
  // the mainland's north coast under the mountains, from the cape's root to the Frost Notch
  [676, 150], [700, 132], [726, 112], [752, 94],
  // ---- the Rimewater's north coast ----
  // the Frost Notch: short and broad, under the Ravengate
  [785, 80], [795, 115], [810, 150], [835, 158], [850, 130], [845, 95], [860, 80], [880, 78], [910, 80],
  // the Ice-Fjord's inlet (the river's mouth)
  [914, 82], [920, 98], [928, 110], [940, 112], [948, 100], [954, 84], [990, 72],
  // the Whale Fjord: long, bending south-east under the Ice Crown
  [1028, 78], [1024, 104], [1028, 120], [1040, 140], [1062, 150], [1082, 142], [1088, 120], [1080, 98], [1066, 80],
  // the glacier coast falls away south-east: the north-east corner is open sea
  [1110, 92], [1150, 128], [1195, 160], [1245, 188], [1295, 205], [1345, 228],
  // ---- the east coast, south: every inlet its own ----
  // Wolf Sound: long and bent, in from the north-east
  [1340, 238], [1300, 226], [1262, 232], [1236, 254], [1218, 282], [1206, 300], [1208, 312], [1226, 314], [1252, 300],
  [1278, 286], [1306, 280], [1336, 286], [1352, 272],
  // the Seal Ness and its short notch
  [1385, 300], [1405, 330], [1380, 345], [1365, 360], [1392, 372], [1404, 390],
  // the Salt Reach: one broad open bay, the Seal Rocks in it
  [1368, 400], [1322, 414], [1284, 432], [1262, 456], [1262, 488], [1276, 512], [1306, 528], [1345, 550], [1380, 580], [1420, 600],
  // the Kraken Ness: a short blunt headland (round 2: cut back so the Kraken Firth opens as a funnel)
  [1446, 606], [1458, 620], [1446, 636],
  // the Kraken Firth: in along the Ness's south side, rising west to its head
  [1420, 644], [1398, 654], [1366, 662], [1336, 672], [1306, 680], [1278, 688], [1254, 694], [1238, 702],
  [1232, 716], [1236, 730], [1248, 744], [1274, 756], [1300, 752], [1330, 752],
  // (round 4: Skald Head is gone, the owner's "remove this one"; the land now ends in the Jarl's Ness under the hall)
  [1348, 760], [1352, 776], [1338, 790],
  // ---- the Hoarfirth's north shore: steep snow running south-west to the waist, cut by the Jarl's Fjord and Skald Inlet ----
  // the Jarl's Fjord: long and narrow, in north through a narrows, then hooking west into a small basin under the hall
  [1324, 796], [1308, 794], [1300, 804], [1302, 822], [1296, 842], [1284, 856],
  [1270, 860], [1246, 866],
  // Skald Inlet: short and broad, a sea-loch with a knee, in north to its head under Skaldhold
  [1222, 880], [1225, 856], [1214, 838], [1216, 824], [1209, 816], [1202, 824], [1198, 842], [1203, 860], [1190, 884],
  [1172, 906], [1155, 925], [1135, 945],
  // ---- the Crownlands' shore begins at the Greywall's foot: the waist, Crow Cove, out to the head ----
  [1110, 945], [1085, 942], [1060, 940], [1035, 936], [1010, 930], [988, 920],
  [975, 900], [972, 872], [962, 848], [950, 840], [938, 852], [935, 878], [928, 910], [905, 912], [880, 899], [840, 901], [800, 896], [762, 893], [740, 900],
  [718, 910], [700, 926], [690, 948], [695, 970], [712, 985],
  // the south shore back east: a small cove under Stonewatch, then the waist
  [740, 994], [770, 1006], [800, 1018], [828, 1030], [850, 1024], [872, 1036], [900, 1052], [925, 1050], [950, 1056],
  [985, 1062], [1020, 1060], [1055, 1058],
  // ---- the Hoarfirth's south shore: the fen, low, falling back south-east in flats and creeks ----
  [1090, 1066], [1120, 1078], [1140, 1090], [1150, 1103], [1160, 1097], [1180, 1104], [1205, 1100], [1225, 1115], [1252, 1124], [1280, 1122], [1300, 1138],
  // ---- (round 8, the owner's new fen: "try this shape for the hallowfen") Saltness: a low ness running out north-east
  // into the firth's mouth, the fen's north-east point; everything of the old fen south-east of here is sea now ----
  [1318, 1128], [1330, 1110], [1338, 1092], [1348, 1076], [1358, 1086], [1360, 1106], [1354, 1128], [1346, 1148],
  // ---- the fen's east coast: low, curving away south-west, the Saltwater's creek, flats and reed ----
  [1338, 1162], [1328, 1168], [1322, 1178], [1310, 1190], [1300, 1204], [1290, 1220], [1272, 1232], [1252, 1236],
  [1232, 1240], [1218, 1246], [1208, 1256], [1200, 1252], [1192, 1260], [1186, 1274], [1170, 1288], [1150, 1300],
  [1138, 1304], [1132, 1296], [1124, 1304], [1102, 1318], [1078, 1326], [1056, 1332], [1036, 1340], [1016, 1352],
  // ---- the fen's south coast: low and nearly straight west to Aldmouth Bay, the Sallow's mouth in it ----
  [996, 1362], [972, 1364], [948, 1360], [924, 1364], [900, 1362], [876, 1364], [864, 1356], [854, 1358], [838, 1364],
  [812, 1358], [786, 1356], [760, 1352], [736, 1350], [716, 1346], [704, 1352], [695, 1338], [686, 1340], [678, 1348],
  // ---- Aldmouth Bay (round 7, the owner's red ring: "separate off hallowfen like turkiye sits"): the old delta country
  // is sea, a bay opening south between the fen's horn and Willow Point. Its east shore (the fen's) low, frayed flats
  // with two creeks; its head the Aldwater's mouth; its west shore (the Greenwood's) one long beach
  [660, 1340], [652, 1316], [642, 1298], [618, 1290], [612, 1272], [628, 1256], [630, 1236], [612, 1226], [600, 1212],
  [612, 1196], [618, 1180], [604, 1166], [590, 1150], [580, 1132], [574, 1112], [562, 1096], [548, 1086],
  [536, 1078], [524, 1070], [512, 1068], [500, 1072], [490, 1082],
  [484, 1100], [480, 1122], [468, 1142], [452, 1160], [446, 1182], [452, 1198], [440, 1212], [426, 1224], [420, 1244],
  [424, 1262], [414, 1280], [418, 1302], [404, 1310], [386, 1298],
  // ---- the Greenwood's water-meadows: a broad shore west to Gull Bay, a long inlet up to Gullwick ----
  [350, 1290], [318, 1276], [290, 1256], [262, 1230], [245, 1196], [250, 1160],
  [262, 1120], [280, 1075], [300, 1030], [320, 996], [338, 972], [328, 952], [312, 948], [295, 960],
  [278, 988], [252, 1020], [218, 1048], [180, 1066], [142, 1070],
  // the south-west cape: Gull Head, short, square and cliffed
  [116, 1062], [98, 1048], [93, 1030], [103, 1012], [100, 990],
  // the west coast north: long beaches, broken once by a cliffed head (Hart Head)
  [100, 950], [95, 900], [91, 864], [85, 842], [75, 830], [74, 812], [86, 800], [96, 782], [90, 720],
  // Wolfrun Bay: deep, cliffs at Ravenscar on its north side
  [120, 690], [170, 660], [215, 630], [260, 600], [300, 570], [330, 540], [345, 515], [338, 495], [315, 485], [280, 470],
  [240, 460], [200, 445],
  // the Greenwood's north-west shoulder: one calm curve facing Ashcrown across the Raven Strait
  [176, 418], [174, 392], [192, 374], [226, 366], [262, 364], [300, 352], [339, 335], [362, 312], [377, 290],
];

// Ashcrown: a volcanic cone island, a placeholder for a later expansion (no levels), across the Raven Strait.
// Round (~170 across, centre ~(228,200)) but a volcanic shore: three lava lobes push it out (north, east, and the
// broad south-west lobe under the BREACHED side of the crater), with two black-sand coves between them (south-east
// under the east lobe, north-west under the north lobe). Angles / radii from the centre, 23 points.
const ISLE = [[312, 200], [319, 216], [310, 227], [292, 240], [271, 248], [264, 257], [252, 273], [221, 278], [193, 274],
  [170, 274], [155, 261], [156, 238], [149, 207], [155, 173], [176, 159], [186, 150], [196, 131], [217, 119], [236, 108],
  [254, 116], [273, 136], [295, 161], [305, 184]];
// the volcano itself (contract field `volcano`, read by the painters): cone foot radius r, the crater, and the lava
// flows from the crater to the shore, each ending in a lobe of new land. The FIRST flow runs out of the breach (the
// crater wall is broken on its south-west side).
const VOLCANO = {
  x: 228, y: 200, r: 58,
  crater: { x: 230, y: 196, r: 11 },
  flows: [
    { pts: [[224, 206], [210, 226], [192, 246], [174, 264], [164, 272]], w: 14 },   // through the breach, to the SW lobe
    { pts: [[232, 186], [234, 160], [236, 136], [236, 112]], w: 9 },               // north, to the north lobe
    { pts: [[242, 200], [268, 206], [294, 212], [316, 214]], w: 9 },               // east, to the east lobe
  ],
};

// Greenwood | Rimewater: the Greyfells, north coast to the Greywall (the Ravengate the gap at 705,250).
// (round 4: the border runs out along the Ravenbeak's spine, white north of it, green south of it)
const GF = [[480, -60], [488, 172], [504, 176], [527, 173], [561, 173], [596, 177], [633, 188], [668, 206], [694, 231], [705, 250], [690, 290], [725, 330], [770, 350], [810, 385], [880, 400]];
// Crownlands | Rimewater: the Greywall's north range to the Kingsgate Gorge (985,580), its south range stepped east of it,
// down to the bay's north shore at the waist.
const GREY = [[880, 400], [930, 440], [975, 490], [1005, 545], [985, 580], [1010, 612], [1040, 660], [1080, 720],
  // (round 4: the corner east of Crow Cove is mountain now, "the mountains can go to the sea": the border comes west)
  [1056, 780], [1030, 828], [1006, 872], [992, 906], [984, 936]];
// Greenwood | Crownlands: the Eldscarp, uneven: the Eldwood's tongue east under the Greyfells, the downs' shoulder west.
// (round 6, owner: "valley is greenwood": the border runs down the vale's EAST edge, so the low vale of the Eldbourne is Greenwood;
//  the three borders now meet at (501,979), the vale's foot on the Aldwater)
const ELD = [[880, 400], [850, 409], [843, 451], [828, 482], [800, 517], [767, 537], [727, 548], [701, 555], [665, 563], [639, 571],
  [620, 582], [597, 601], [563, 627], [535, 640], [514, 653], [498, 670], [488, 691], [484, 714], [484, 736], [490, 772], [483, 814],
  [473, 841], [468, 863], [473, 884], [486, 912], [497, 948], [501, 979], [506, 1010], [511, 1040], [514, 1066]];
// Crownlands | Hollowfen: the Sallow Marshes, ragged (bights of reed, tongues of pasture), to the bay's south shore at the waist.
const SALLOW = [[514, 1066], [536, 1040], [566, 1034], [604, 1060], [648, 1072], [700, 1108], [748, 1112], [790, 1132], [835, 1126],
  [870, 1142], [918, 1140], [952, 1130], [990, 1132], [1022, 1118], [1048, 1092], [1062, 1060]];
// Greenwood | Hollowfen: (round 7) down the middle of Aldmouth Bay from its head, then out to sea. The three borders meet
// at the bay's head; the Hollowfen touches the rest only across the neck south of the Hoarfirth (the Marshal's Wall).
const RIVERLINE = [[514, 1066], [532, 1140], [524, 1230], [528, 1320], [530, 1490]];
// the bay's mid-line, the waist to open sea (Rimewater north of it, Hollowfen south)
const BAYMID = [[1060, 1000], [1150, 1022], [1250, 1048], [1350, 1072], [1450, 1092], [1580, 1110]];

export default {
  name: "Y: X with the Greyfells' spur pointing at Ashcrown",
  note:
    "S's snow coast down the east flank stays: the Ice Crown, the Frost Teeth along the fjords, the Greywall inland. " +
    "The sea now parts the snow from the marsh: the Hoarfirth comes in from the Sunrise Sea between Skald Head's steep " +
    "shore (the Grim Notch, the Jarl's Fjord) and the fen's low flats, runs west through a broad waist and on into the " +
    "Crownlands to its head under the Citadel. In the south-west the Greenwood and the Hollowfen touch again across the " +
    "Aldwater's lower course and delta, braided with the Fenwater and the Gullwater. The story: the Greenwood from the " +
    "Eldscarp round the west to the Warrens, over the Ravengate, down the fjord coast to Skald Inlet and the Jarl's Fjord, a crossing of " +
    "the Hoarfirth to the fen's shore, round the fen to the Throne of Dust in the Sallow Marshes, then west along the " +
    "bay's south shore, round its head at Kestrel Head, north past the Citadel through the upper Crownlands, down to Crow Cove and in to the Citadel's gate. Off the north-west lies Ashcrown, a volcanic island, wild and unvisited: a placeholder for later.",
  size: { w: 1520, h: 1430 },

  land: [
    COAST,
    // Ashcrown (no region: wild country, a placeholder), a basalt rock off its west shore and a stack off the east lobe
    ISLE, blob(126, 210, 6, 0.7), blob(334, 223, 4, 1.1),
    // islets in the strait between the Ravenbeak's point and Ashcrown (uneven sizes and spacing)
    blob(474, 190, 4, 0.4, 1.3, 0.8), blob(430, 168, 8, 1.7, 1.2, 0.7), blob(404, 214, 5, 2.6, 1.0, 0.9),
    blob(370, 186, 6, 0.9, 1.4, 0.8),
    // the Seal Rocks in the Salt Reach
    blob(1332, 468, 7, 0.5), blob(1356, 494, 6, 1.7), blob(1316, 500, 5, 2.6),
    // a skerry off the Rime's north coast, two off Skald Head
    blob(882, 50, 6, 0.3, 1.5, 0.7), blob(1368, 772, 4, 0.8), blob(1360, 802, 3, 1.9),
    // tidal flats in the Hoarfirth off the fen shore
    blob(1300, 1108, 5, 0.4, 2.2, 0.5),
    // the King's Isle in the inner bay
    // (round 10, owner: "make the island a bit bigger so the walls don't fall in the sea!"): a rocky outline drawn
    // round the keep's walls with ~1.5 units of dry rock outside every wall and tower foot; the sea gate's stair and the
    // slip on the south shore still reach the water
    [[808.5, 958], [810, 953.5], [814, 950.5], [820, 949], [827, 949.5], [833, 950.5], [839, 951.5], [844, 953], [847.5, 956.5],
      [848, 961], [845.5, 965], [841, 966.8], [836, 967.2], [831, 967.6], [826, 968.5], [820, 970], [814, 970.2], [810, 967.5], [808, 963]],
    // (round 8: Mourn Ness and its bar went with the old fen's south-east)
  ],

  regions: {
    greenwood: [[-60, 300], [60, 285], [122, 267], [167, 313], [230, 330], [292, 313], [332, 277], [351, 237], [360, -60], ...GF, ...ELD.slice(1), ...RIVERLINE.slice(1), [-60, 1490]],
    rime: [[480, -60], [1580, -60], ...BAYMID.slice().reverse(), ...GREY.slice().reverse(), ...GF.slice(1, -1).reverse()],
    crown: [...ELD, ...SALLOW.slice(1), [1060, 1000], ...GREY.slice(1).reverse()],
    hollow: [...SALLOW, ...BAYMID, [1580, 1490], ...RIVERLINE.slice(1).reverse()],
  },

  volcano: VOLCANO,

  // the coast's character by stretch (contract field `coast`): the main outline clockwise from the Bramble Bight
  // (from / to are vertices of COAST), then Ashcrown's own shore clockwise from its east lobe. kind: beach | cliff |
  // fjord | flats | marsh | rock. Painters fall back to the region default where a stretch is missing.
  coast: [
    // the Greenwood's north shore round the Bramble Bight
    { from: [408, 296], to: [612, 232], kind: "beach" },
    // the Greyfells' horn: cliffs round its point and along its snowy north side
    { from: [612, 232], to: [566, 210], kind: "rock" },
    { from: [566, 210], to: [536, 200], kind: "beach" },
    { from: [536, 200], to: [500, 168], kind: "cliff" },
    { from: [500, 168], to: [546, 160], kind: "cliff" },
    { from: [546, 160], to: [572, 154], kind: "beach" },
    { from: [572, 154], to: [660, 160], kind: "cliff" },
    { from: [660, 160], to: [785, 80], kind: "rock" },
    // the Rimewater's north coast: the Frost Notch, the Ice-Fjord, the Whale Fjord
    { from: [785, 80], to: [1066, 80], kind: "fjord" },
    // the glacier coast falling away south-east
    { from: [1066, 80], to: [1345, 228], kind: "cliff" },
    // Wolf Sound
    { from: [1340, 238], to: [1352, 272], kind: "fjord" },
    // the Seal Ness: rock running into the sea
    { from: [1385, 300], to: [1404, 390], kind: "rock" },
    // the Salt Reach: one broad open bay, shingle
    { from: [1368, 400], to: [1420, 600], kind: "beach" },
    // the Kraken Ness
    { from: [1446, 606], to: [1446, 636], kind: "cliff" },
    // the Kraken Firth
    { from: [1420, 644], to: [1348, 760], kind: "fjord" },
    // Skald Head, the Hoarfirth's north gate
    { from: [1348, 760], to: [1338, 790], kind: "cliff" },
    // the Hoarfirth's north shore: the Jarl's Fjord, Skald Inlet, steep down to the waist
    { from: [1338, 790], to: [1135, 945], kind: "fjord" },
    // the Crownlands: the firth's shore, KINDS ONLY (the outline is the owner's): coves of beach and flats between rock
    // heads, no run over ~60 units; Crow Cove's cliffs under Blackcliff, Kestrel Head's rock
    { from: [1110, 945], to: [1060, 940], kind: "rock" },
    { from: [1060, 940], to: [1035, 936], kind: "cliff" },
    { from: [1035, 936], to: [988, 920], kind: "rock" },
    { from: [988, 920], to: [972, 872], kind: "cliff" },
    { from: [972, 872], to: [950, 840], kind: "rock" },
    { from: [950, 840], to: [935, 878], kind: "beach" },
    { from: [935, 878], to: [905, 912], kind: "rock" },
    { from: [905, 912], to: [880, 899], kind: "beach" },
    { from: [880, 899], to: [840, 901], kind: "flats" },
    { from: [840, 901], to: [800, 896], kind: "rock" },
    { from: [800, 896], to: [740, 900], kind: "beach" },
    { from: [740, 900], to: [700, 926], kind: "rock" },
    { from: [700, 926], to: [695, 970], kind: "rock" },
    { from: [695, 970], to: [740, 994], kind: "beach" },
    { from: [740, 994], to: [770, 1006], kind: "beach" },
    { from: [770, 1006], to: [800, 1018], kind: "flats" },
    { from: [800, 1018], to: [850, 1024], kind: "rock" },
    { from: [850, 1024], to: [900, 1052], kind: "beach" },
    { from: [900, 1052], to: [950, 1056], kind: "rock" },
    { from: [950, 1056], to: [985, 1062], kind: "flats" },
    { from: [985, 1062], to: [1020, 1060], kind: "rock" },
    { from: [1020, 1060], to: [1055, 1058], kind: "beach" },
    // the Hollowfen's Hoarfirth shore: tidal flats and creeks
    { from: [1090, 1066], to: [1300, 1138], kind: "flats" },
    // (round 8) Saltness, the fen's north-east point: flats; its east coast reed-fringed marsh with creeks; the south coast
    // tidal flats west to the Sallow's mouth, then marsh to Aldmouth Bay's fen horn
    { from: [1300, 1138], to: [1346, 1148], kind: "flats" },
    { from: [1346, 1148], to: [1016, 1352], kind: "marsh" },
    { from: [1016, 1352], to: [854, 1358], kind: "flats" },
    { from: [854, 1358], to: [678, 1348], kind: "marsh" },
    // Aldmouth Bay (round 7): the fen's horn and the outer east shore reed-fringed, the inner east shore tidal flats and
    // creeks, flats at the Aldwater's mouth, then the Greenwood's one long beach round Willow Point to Gull Bay
    { from: [678, 1348], to: [618, 1290], kind: "marsh" },
    { from: [618, 1290], to: [548, 1086], kind: "flats" },
    { from: [548, 1086], to: [490, 1082], kind: "flats" },
    { from: [490, 1082], to: [142, 1070], kind: "beach" },
    // Gull Head
    { from: [116, 1062], to: [100, 990], kind: "cliff" },
    // the long west beach, Hart Head's cliffs, the beach on to Wolfrun Bay
    { from: [100, 950], to: [91, 864], kind: "beach" },
    { from: [85, 842], to: [86, 800], kind: "cliff" },
    { from: [96, 782], to: [330, 540], kind: "beach" },
    // Ravenscar's cliffs on Wolfrun Bay's north side
    { from: [345, 515], to: [240, 460], kind: "cliff" },
    // the north-west shoulder and the Raven Strait shore
    { from: [200, 445], to: [377, 290], kind: "beach" },
    // Ashcrown: lava rock on its three lobes, black sand in its two coves
    { from: [312, 200], to: [292, 240], kind: "rock" },
    { from: [271, 248], to: [252, 273], kind: "beach" },
    { from: [221, 278], to: [149, 207], kind: "rock" },
    { from: [155, 173], to: [196, 131], kind: "beach" },
    { from: [217, 119], to: [305, 184], kind: "rock" },
  ],

  ranges: [
    // the Ravenbeak's range (round 4, the owner's red line) from the Greyfells out along the cape's spine, lower toward
    // its point (w steps down 18 -> 14 -> 10 -> 6), broken at the Ravengate; then the Greyfells' south half
    { pts: [[810, 333], [775, 327], [751, 307], [734, 281], [722, 266]], w: 18 },
    { pts: [[700, 244], [694, 231], [668, 206], [633, 188]], w: 14 },
    { pts: [[633, 188], [596, 177], [561, 173]], w: 10 },
    { pts: [[561, 173], [527, 173], [508, 176]], w: 6 },
    { pts: [[695, 292], [728, 332], [775, 354], [815, 384], [868, 398]], w: 18 },
    // the Ice Crown: arching off the Greyfells across the north, to the Aldwater's glacier
    { pts: [[880, 336], [930, 304], [985, 294], [1040, 312], [1090, 348], [1132, 352]], w: 26 },
    // the Frost Teeth: broken by every fjord
    { pts: [[1140, 195], [1185, 215], [1225, 232]], w: 22 },
    { pts: [[1286, 326], [1310, 340], [1336, 346]], w: 16 },
    { pts: [[1396, 624], [1418, 620], [1436, 626]], w: 12 },
    // the Frost Teeth's main crest: the cordillera's spine between the high valley and the fjords
    { pts: [[1266, 356], [1254, 374], [1252, 396]], w: 16 }, { pts: [[1205, 442], [1212, 496], [1224, 520]], w: 26 },
    { pts: [[1248, 598], [1256, 640], [1250, 668]], w: 22 }, { pts: [[1296, 630], [1330, 624], [1362, 640]], w: 18 },
    // the Ald Fells, south of the Aldwater's valley
    { pts: [[1070, 565], [1105, 548], [1150, 552]], w: 14 },
    // the Greywall, north range: from the Greyfells' foot to the Kingsgate Gorge
    { pts: [[886, 408], [930, 440], [975, 490], [1002, 540]], w: 30 },
    // the Greywall, south range: stepped east of the north range across the gorge, down toward the bay
    { pts: [[1012, 612], [1048, 660], [1092, 718], [1130, 785], [1146, 850]], w: 26 },
    // (round 4) its spur down to the Hoarfirth east of Crow Cove, tapering (w 22 -> 12) as it reaches the water
    { pts: [[1120, 790], [1096, 836], [1070, 872]], w: 22, h: [1, 0.6] },
    { pts: [[1070, 872], [1048, 900], [1030, 926]], w: 12, h: [0.6, 0.25] },
    // its foothills, falling to the bay's shore at the waist
    { pts: [[1150, 868], [1150, 898], [1138, 926]], w: 10 },
    // the Greyfells' green foothills on the Greenwood side
    { pts: [[676, 234], [660, 254], [650, 276]], w: 10 },
    // the Barrow Rise: the fen's one dry ground
    { pts: [[748, 1248], [778, 1242], [806, 1250]], w: 8 },
  ],

  rivers: [
    { name: "The Aldwater", w: 7, pts: [[1170, 357], [1185, 385], [1160, 420], [1118, 440], [1090, 478], [1060, 500], [1040, 535],
      [1010, 560], [985, 580], [930, 610], [880, 640], [830, 662], [803, 672],
      // (round 4) the ring round Kingshold's island, the owner's white ring: the west arm here, the east arm below
      // (round 7, owner: "make the whole city bigger": the ring x1.3 about (757,732), a little uneven)
      [780, 684], [754, 680], [729, 684], [708, 697], [694, 714], [690, 738], [698, 760], [714, 774], [736, 780], [761, 781],
      [754, 800], [744, 818], [726, 834], [700, 845], [670, 868], [655, 900], [630, 925], [590, 945], [545, 955], [520, 952],
      [492, 960], [462, 998], [478, 1030], [498, 1052], [514, 1078]] },   // round 7: its mouth at Aldmouth Bay's head
    { name: "Kingshold's east arm", w: 6, pts: [[780, 684], [800, 698], [815, 716], [821, 734], [822, 754], [810, 772], [788, 782], [761, 781]], even: true },
    // (round 4, the owner's white line) the Eldbourne: from the Greyfells' foot west under the Eldscarp, then south
    // down the low green vale to the Aldwater; the plateau's steps start east of it
    { name: "The Eldbourne", w: 4, pts: [[818, 408], [816, 432], [804, 458], [790, 482], [768, 500], [744, 512], [714, 518],
      [684, 527], [650, 534], [615, 547], [586, 568], [556, 594], [524, 610], [494, 628], [472, 652], [458, 680], [452, 708],
      [452, 738], [458, 768], [454, 800], [442, 832], [436, 864], [444, 898], [458, 928], [466, 958], [469, 982]] },
    // (round 7) the Gullwater leaves the Aldwater above its mouth and runs west to Gull Bay; the Fenwater went with the delta
    { name: "The Gullwater", w: 4, pts: [[462, 998], [442, 1028], [424, 1058], [400, 1086], [365, 1100], [322, 1080], [298, 1056], [282, 1052]] },
    { name: "The Drake", w: 4, pts: [[1212, 590], [1150, 620], [1090, 626], [1056, 610], [1044, 586], [1040, 560], [1040, 535]] },
    { name: "The Ice", w: 4, pts: [[968, 266], [965, 240], [955, 200], [948, 160], [936, 120], [934, 100]] },
    { name: "The Iron", w: 4, thread: true, pts: [[600, 1070], [640, 1045], [680, 1010], [702, 988], [714, 978]] },
    { name: "The Thornbrook", w: 4, pts: [[403, 744], [400, 760], [380, 800], [370, 835], [372, 880], [360, 912], [345, 940], [334, 962]] },
    { name: "The Millrace", w: 4, pts: [[190, 853], [203, 850], [225, 852], [245, 872], [255, 900], [265, 940], [280, 985]] },
    { name: "The Wolfrun", w: 4, pts: [[356, 726], [335, 718], [300, 700], [278, 662], [262, 615], [258, 600]] },
    { name: "Grave Water", w: 4, thread: true, pts: [[1166, 1213], [1180, 1200], [1172, 1172], [1160, 1135], [1150, 1100]] },
    // (round 8, the new fen) the Saltwater from the Saltgrave Pool east to the creek on the new east coast
    { name: "The Saltwater", w: 4, thread: true, pts: [[1246, 1170], [1258, 1184], [1270, 1196], [1290, 1196], [1310, 1186], [1326, 1176], [1334, 1170]] },
    // (round 8) the Bellwater from the Bell Pool south to the sea; the Lantern from its tarn south-west to the sea
    { name: "The Bellwater", w: 4, thread: true, pts: [[1212, 1199], [1208, 1214], [1204, 1230], [1203, 1246], [1202, 1262]], minor: true },
    { name: "The Lantern", w: 4, thread: true, pts: [[1120, 1246], [1108, 1262], [1092, 1278], [1080, 1294], [1074, 1310], [1072, 1324], [1071, 1338]] },
    { name: "The Sallow", w: 4, thread: true, pts: [[1006, 1186], [995, 1170], [955, 1180], [915, 1185], [880, 1210], [855, 1250], [860, 1290], [858, 1368]] },
    // (round 8, the owner: "I liked the river") the Dust Water: from a spring pool at the step's foot north-east of the
    // Throne of Dust, south-west along the step's foot under the castle's north side, to the Sallow at the Throne's stop
    { name: "The Dust Water", w: 4, thread: true, pts: [[1076, 1090], [1060, 1096], [1040, 1110], [1022, 1120], [1000, 1134], [990, 1150], [995, 1170]], minor: true },
    // (round 10, the owner drew it: "Make this river connect to the bay though") the Dust Run: the spring's other outlet,
    // north-east down to the Hoarfirth's shore
    { name: "The Dust Run", w: 4, thread: true, pts: [[1086, 1084], [1096, 1077], [1108, 1070], [1118, 1066], [1128, 1060]], minor: true },
    { name: "Cairn Water", w: 4, thread: true, pts: [[708, 1212], [690, 1228], [680, 1250], [685, 1300], [690, 1344]] },
  ],

  lakes: [
    { name: "Foxmere", x: 210, y: 920, rx: 14, ry: 8 },
    // (full paint, owner r9: "some rivers seem very wide or strong for how small their source is ... some large lakes,
    // without changing the size of the rivers") Oakmere is a long lake in three lobes, the Millrace leaving its east arm
    { name: "Oakmere", x: 158, y: 860, rx: 20, ry: 12 },
    { name: "Oakmere", x: 180, y: 852, rx: 12, ry: 7 },
    { name: "Oakmere", x: 149, y: 873, rx: 9, ry: 7 },
    { name: "Bramble Tarn", x: 205, y: 795, rx: 12, ry: 8 },
    { name: "The Muster Tanks", x: 900, y: 1117, rx: 12, ry: 7 },
    { name: "Ford Mere", x: 630, y: 884, rx: 12, ry: 7 },
    { name: "Undercliff Tarn", x: 854, y: 822, rx: 12, ry: 7 },
    { name: "Frostmere", x: 1060, y: 255, rx: 16, ry: 9 },
    { name: "The Ald Tarn", x: 1166, y: 350, rx: 12, ry: 7 },
    // small source meres (every river rises somewhere: art/briefs/worldmap-paint-y-fixes.md Round 2 item 4)
    // (full paint, r9) Thornmere and Wolfmere were two ponds feeding two rivers: now ONE upland lake in three lobes,
    // the Wolfrun leaving its west end, the Thornbrook its south-east
    { name: "Thornmere", x: 384, y: 730, rx: 20, ry: 9 },
    { name: "Thornmere", x: 404, y: 738, rx: 11, ry: 8 },
    { name: "Thornmere", x: 364, y: 724, rx: 10, ry: 6 },
    { name: "Hythe Mere", x: 1152, y: 1218, rx: 12, ry: 6 },   // feeds Grave Water only (the Lantern rises from its own tarn)
    { name: "Iron Pool", x: 592, y: 1078, rx: 10, ry: 6 },
    { name: "Fox Pond", x: 318, y: 827, rx: 9, ry: 5, minor: true },   // round 6: Foxmere stands on the drawn march
    { name: "Oak Pond", x: 262, y: 829, rx: 9, ry: 5, minor: true },   // round 6: Oakmere Hollow likewise
    { name: "Moor Tarn", x: 912, y: 720, rx: 9, ry: 5, minor: true },   // round 6: Undercliff stands on the drawn coil
    { name: "Frostpool", x: 1112, y: 566, rx: 9, ry: 5, minor: true },   // round 6: Frostmere stands on the drawn march by the Drake
    { name: "Lantern Tarn", x: 1124, y: 1242, rx: 8, ry: 5 },
    { name: "Bergwater", x: 1225, y: 575, rx: 16, ry: 9 },
    { name: "Saltgrave Pool", x: 1238, y: 1166, rx: 10, ry: 6 },
    // (round 8) the old fen's Causeway Mere, Bell Pool, Stillmere and Lantern Pool went with its south-east; small pools for
    // the re-laid stops, and the Dust Water's spring
    { name: "Salt Pan", x: 1282, y: 1178, rx: 7, ry: 4, minor: true },
    { name: "Bell Pool", x: 1214, y: 1192, rx: 8, ry: 5, minor: true },
    { name: "Lantern Pool", x: 1070, y: 1270, rx: 8, ry: 5, minor: true },
    { name: "Dust Spring", x: 1082, y: 1086, rx: 6, ry: 4, minor: true },
    { name: "Abbeymere", x: 1020, y: 1328, rx: 16, ry: 9 },
    { name: "Wight Pool", x: 970, y: 1306, rx: 10, ry: 6 },
    { name: "The Reedmaze", x: 718, y: 1206, rx: 14, ry: 8 },
    { name: "Weir Pool", x: 935, y: 1202, rx: 10, ry: 6 },
    { name: "The Dust Mere", x: 1016, y: 1188, rx: 10, ry: 6 },
  ],

  // Woods (contract: ellipses { x, y, rx, ry, kind } or polygons { pts, kind }; kind broadleaf | pine | taiga | dead |
  // carr | willow). Big uneven masses: the painters break their edges and clear round waypoints, roads and rivers.
  woods: [
    // ---- the Greenwood: a forest country ----
    // the Bramblewood, along the north from the shoulder to the Warrens' hills
    { kind: "broadleaf", pts: [[200, 392], [260, 380], [330, 374], [400, 360], [470, 340], [540, 318], [598, 302], [640, 278],
      [652, 318], [612, 358], [562, 382], [520, 410], [470, 432], [430, 454], [382, 470], [352, 442], [310, 432], [262, 428], [218, 420]] },
    // the Wolfrun forest, behind the bay's south shore
    { kind: "broadleaf", pts: [[132, 702], [180, 684], [230, 662], [270, 642], [302, 604], [332, 584], [362, 604], [352, 662],
      [322, 692], [332, 740], [298, 760], [252, 744], [212, 760], [170, 770], [134, 758]] },
    // the Oakwood round the meres of the south-west
    { kind: "broadleaf", pts: [[112, 802], [152, 790], [200, 772], [242, 792], [232, 842], [202, 870], [172, 906], [132, 930],
      [110, 900], [106, 850]] },
    // the Thornwood between the Thornbrook and the scarp
    { kind: "broadleaf", pts: [[382, 702], [430, 692], [458, 722], [450, 800], [440, 870], [400, 898], [362, 880], [332, 842],
      [322, 792], [352, 752]] },
    // a wood above Gull Bay's inlet
    { kind: "broadleaf", pts: [[150, 966], [196, 976], [230, 990], [214, 1016], [180, 1030], [146, 1034], [126, 1004]] },
    // the Eldwood: the hanging wood down the Eldscarp (crest on its crown side, skirts down into the Greenwood),
    // then its southern tail on the scarp's foot above the Aldwater
    { kind: "broadleaf", pts: [[872, 404], [842, 426], [796, 470], [766, 526], [700, 552], [640, 532], [592, 552], [546, 600],
      [504, 642], [444, 660], [412, 684], [420, 650], [450, 624], [500, 604], [530, 566], [580, 510], [640, 488], [700, 505],
      [745, 488], [775, 440], [820, 404], [848, 398]] },
    { kind: "broadleaf", pts: [[452, 820], [458, 870], [466, 920], [478, 952], [452, 950], [436, 910], [430, 866], [436, 826]] },
    // (round 4) woods along the Eldbourne's vale, both banks
    { kind: "broadleaf", pts: [[618, 560], [660, 550], [700, 542], [740, 530], [772, 516], [786, 534], [756, 552], [714, 566],
      [672, 574], [632, 582]] },
    { kind: "broadleaf", pts: [[474, 654], [504, 644], [524, 670], [518, 712], [492, 728], [474, 700]] },
    { kind: "broadleaf", pts: [[405, 640], [432, 628], [440, 662], [436, 702], [414, 712], [398, 684]] },
    { kind: "broadleaf", pts: [[404, 840], [422, 836], [428, 872], [420, 906], [402, 896], [396, 866]] },
    // the water-meadow willows by the delta
    { kind: "willow", pts: [[350, 1170], [396, 1150], [430, 1172], [416, 1226], [386, 1250], [345, 1235], [330, 1200]] },
    { kind: "willow", x: 405, y: 1060, rx: 24, ry: 18 },
    // pines on the Greyfells' green foot
    { kind: "pine", pts: [[618, 230], [648, 220], [666, 246], [660, 272], [640, 292], [618, 270]] },
    // ---- the Crownlands: autumn woods ----
    // (Round 2, owner: "some more forest in the crownlands") every Crownlands wood is clear of the level stops (14)
    // and of the march between consecutive stops; the Aldwater's valley and the roads stay farm country.
    // the King's Chase, enlarged: the royal forest under the Greywall's north range
    { kind: "broadleaf", pts: [[800, 470], [850, 455], [898, 458], [925, 488], [935, 530], [920, 575], [890, 605], [850, 598],
      [812, 575], [790, 530]] },
    // the Wealdstow: the great wood of the upper Crownlands between the Eldwood and Coldwater
    { kind: "broadleaf", pts: [[560, 600], [620, 585], [690, 596], [728, 628], [716, 664], [670, 684], [640, 720], [620, 752],
      [580, 754], [552, 726], [548, 680], [556, 640]] },
    // Ashby Wood, under the Eldscarp west of Ironford
    { kind: "broadleaf", pts: [[500, 760], [545, 750], [590, 770], [610, 810], [600, 850], [570, 880], [530, 890], [500, 860],
      [488, 810]] },
    // the Greywall's pines: a dark belt on the range's western feet east of the Citadel
    { kind: "pine", pts: [[945, 640], [985, 628], [1015, 650], [1040, 690], [1062, 730], [1080, 772], [1064, 800], [1036, 780],
      [1008, 742], [978, 712], [948, 700], [932, 670]] },
    // ---- the Rimewater: taiga in the valleys and at the fjord heads ----
    // the upper Aldwater's valley under the glacier
    { kind: "taiga", pts: [[1060, 400], [1110, 395], [1150, 420], [1180, 470], [1175, 520], [1150, 540], [1120, 500], [1085, 470], [1060, 440]] },
    // the Drake's valley
    { kind: "taiga", pts: [[1040, 600], [1100, 612], [1160, 600], [1200, 615], [1180, 650], [1130, 660], [1080, 650], [1045, 630]] },
    // the Kraken Firth's head
    { kind: "taiga", pts: [[1170, 690], [1200, 700], [1222, 762], [1202, 790], [1176, 770], [1160, 730]] },
    // the Ice's valley above the Ice-Fjord
    { kind: "taiga", pts: [[925, 210], [960, 200], [995, 215], [1000, 245], [960, 258], [925, 248]] },
    // the Jarl's Fjord's head, the Frost Notch's head, Wolf Sound's head
    { kind: "taiga", x: 1316, y: 776, rx: 20, ry: 10 },
    { kind: "taiga", x: 830, y: 192, rx: 24, ry: 14 },
    { kind: "taiga", x: 1224, y: 332, rx: 18, ry: 12 },
    // ---- the Hollowfen ----
    // the Wightwood: the dead wood lying east-west along the Wight Pool and on to Abbeymere, round the drowned keep-town
    { kind: "dead", pts: [[900, 1278], [930, 1266], [962, 1272], [990, 1286], [1004, 1300], [1024, 1312], [1040, 1338],
      [1012, 1344], [984, 1326], [956, 1322], [926, 1310], [904, 1298]] },
    // alder carr: long uneven strips down the Cairn Water, the Lantern (to its pool) and the Saltwater (by Causeway Mere)
    { kind: "carr", pts: [[640, 1172], [660, 1178], [676, 1206], [690, 1240], [698, 1278], [700, 1312], [690, 1326], [676, 1300],
      [668, 1262], [656, 1228], [640, 1200]] },
    { kind: "carr", pts: [[1106, 1236], [1126, 1252], [1112, 1272], [1098, 1290], [1088, 1308], [1078, 1300], [1086, 1278], [1096, 1256]] },
    { kind: "carr", pts: [[1252, 1192], [1272, 1206], [1294, 1206], [1314, 1196], [1318, 1206], [1296, 1214], [1270, 1216], [1250, 1204]] },
  ],

  // the Eldbourne's vale (contract field `vale`, round 4): the low, flat, GREEN band the owner wants in place of the
  // plateau's "scarred" rim, ~80 wide along the Eldbourne from its source to the Aldwater (48 on its north / west side,
  // 32 on its south / east side, where the plateau's steps begin)
  vale: { pts: [[770, 406], [769, 420], [757, 445], [750, 454], [733, 465], [713, 469], [678, 479], [649, 485], [610, 497],
    [571, 518], [542, 543], [526, 556], [497, 570], [464, 591], [432, 625], [413, 664], [404, 708], [405, 750], [410, 771],
    [407, 789], [396, 818], [388, 865], [397, 909], [412, 943], [418, 965], [421, 987], [501, 979], [497, 948], [486, 912],
    [473, 884], [468, 863], [473, 841], [483, 814], [490, 772], [484, 736], [484, 714], [488, 691], [498, 670], [514, 653],
    [535, 640], [563, 627], [597, 601], [620, 582], [639, 571], [665, 563], [701, 555], [727, 548], [767, 537], [800, 517],
    [828, 482], [843, 451], [850, 409]] },

  // ice tongues (contract field `glaciers`): the Glacier of the Ald ends IN its tarn across its width; a tidewater
  // glacier off the Frost Teeth on the north-east coast; a small one at the Whale Fjord's head
  glaciers: [
    { pts: [[1162, 288], [1160, 318], [1165, 346]], w: 20 },
    { pts: [[1178, 214], [1200, 194], [1224, 172]], w: 14 },
    { pts: [[1094, 212], [1084, 184], [1074, 156]], w: 10 },
  ],

  places: [
    { name: "Kingshold", x: 762, y: 728, kind: "capital" },
    { name: "Kingsgate Gorge", x: 985, y: 580, kind: "pass" },
    { name: "The Ravengate", x: 706, y: 252, kind: "pass" },
    { name: "Glacier of the Ald", x: 1190, y: 350, kind: "ruin" },
    { name: "Jarlshall", x: 1324, y: 768, kind: "hall" },
    { name: "Kestrel Keep", x: 830, y: 957, kind: "fort" },   // round 6: the Marshal's sea-keep on the bay's islet
    { name: "Gullhaven", x: 300, y: 985, kind: "port" },
    { name: "Saltmouth", x: 1322, y: 1160, kind: "port" },   // round 8: moved to the Saltwater's creek (the old ness is sea)
    // round 6: the fortified cliff edge (the owner's black bar); 2026-12-14 ("Yes to the long wall"): shore to shore across the
    // neck, from the Hoarfirth east of the river mouth, down the gorge's east rim, round the mere's south side, into Aldmouth Bay
    { name: "The Marshal's Wall", x: 679, y: 1012, kind: "fort", pts: [[720, 982], [711, 990], [690, 1004], [664, 1030], [643, 1058], [618, 1074], [604, 1088], [596, 1092], [560, 1092], [553, 1096]] },   // round 10 (owner: "move the wall like the white drawing"): level at y 1092 from 560 to 596, the square gatehouse on it
    // 2026-12-14 (owner: "a similar fortified wall at the opening in the mountains where the river comes through"): cliff to
    // cliff across the Kingsgate Gorge below the fall, a water gate on the Aldwater (painter: mapgen/places/crown-kingsgate.js)
    { name: "The Kingsgate Wall", x: 968, y: 590, kind: "ruin", pts: [[955, 566], [981, 614]] },   // kind "ruin": the one kind (besides "pass", which cuts ranges) world.js W.towns leaves out, so no fields gather round it
    { name: "Mourn Abbey", x: 982, y: 1326, kind: "ruin" },   // round 8: by Abbeymere, on dry ground south-west of the pools (Mourn Ness is sea)
  ],

  labels: [
    { t: "THE RIMEWATER", x: 1150, y: 470, size: 11 },
    { t: "THE GREENWOOD", x: 255, y: 418, size: 12 },
    { t: "THE CROWNLANDS", x: 760, y: 620, size: 9 },
    { t: "THE HOLLOWFEN", x: 1060, y: 1250, size: 11 },
    { t: "The Greyfells", x: 680, y: 320, size: 6 },
    { t: "The Ice Crown", x: 990, y: 330, size: 6 },
    { t: "The Frost Teeth", x: 1210, y: 160, size: 6 },
    { t: "The Greywall", x: 1060, y: 760, size: 6 },
    { t: "The Jarl's Ness", x: 1384, y: 790, size: 5 },
    { t: "The Eldscarp", x: 520, y: 690, size: 6 },
    { t: "The Sallow Marshes", x: 760, y: 1150, size: 6 },
    { t: "THE HOARFIRTH", x: 1290, y: 985, size: 10 },
    { t: "Crow Cove", x: 955, y: 925, size: 5 },
    { t: "Mourn Bay", x: 1250, y: 1320, size: 6 },
    { t: "Gull Bay", x: 200, y: 1120, size: 6 },
    { t: "Aldmouth Bay", x: 522, y: 1215, size: 7 },
    { t: "The Bramble Bight", x: 455, y: 255, size: 8 }, { t: "The Ravenbeak", x: 585, y: 192, size: 5 }, { t: "Ashcrown", x: 230, y: 250, size: 7 }, { t: "The Raven Strait", x: 300, y: 318, size: 5 },
    { t: "The Kraken Ness", x: 1428, y: 592, size: 5 },
    { t: "Wolfrun Bay", x: 190, y: 545, size: 8 },
    { t: "The Whale Road", x: 1000, y: 40, size: 11 },
    { t: "The Sunrise Sea", x: 1460, y: 560, size: 9 },
    { t: "The Western Ocean", x: 150, y: 1300, size: 10 },
  ],

  // legs taken by boat (the page draws them dotted): [fromLevelId, toLevelId]; the Rimewater -> Hollowfen crossing of the Hoarfirth
  boats: [["jarlsfjord", "hl1"], ["brinewick", "kestrel"], ["kestrel", "blackcliff"]],

  // the march's order on the MAP where it differs from levels.json (the game's play order is unchanged for now).
  // Crownlands (owner, round 6, "B"): past the Marshal's Wall by boat to the islet, then the coil in to the Citadel.
  story: {
    iron: ["ir1", "muster", "ir2", "brinewick", "kestrel", "blackcliff", "undercliff", "ironmouth", "gallowscross", "ir4",
      "crowstair", "wardenmoor", "ir3", "coldwater", "ir5"],
    // Rimewater (owner's second drawing): along the north coast, down the east side to the glacier, the Aldwater's bend,
    // the Drake, then south and east to the Jarl's Ness
    rime: ["frostwake", "icefjord", "skerryway", "whalebone", "wolfsound", "sealrocks", "saltreach", "glacierfoot", "runestead",
      "drakesfell", "frostmere", "bergwater", "krakenfirth", "skaldhold", "jarlsfjord"],
  },

  pos: {
    gw1: [368, 1172],  // round 6: on the owner's drawn march
    gw2: [318, 1080],  // round 6: on the owner's drawn march
    gullwick: [348, 998],  // round 6: on the owner's drawn march
    millrace: [366, 896],  // round 6: on the owner's drawn march
    foxmere: [321, 841],  // round 6: on the owner's drawn march
    gw3: [262, 844],  // round 6: on the owner's drawn march
    bramblewick: [195, 816],  // round 6: on the owner's drawn march
    gw4: [240, 735],  // round 6: on the owner's drawn march
    wolfrun: [300, 699],  // round 6: on the owner's drawn march
    thistlecrag: [348, 628],  // round 6: on the owner's drawn march
    kingstones: [378, 558],  // round 6: on the owner's drawn march
    ravenscar: [356, 484],  // round 6: on the owner's drawn march
    blackbriar: [433, 402],  // round 6: on the owner's drawn march
    cinderholt: [548, 367],  // round 6: on the owner's drawn march
    gw5: [612, 272],  // round 6: on the owner's drawn march
    frostwake: [838, 175],     // at the Frost Notch's head, over the pass
    skerryway: [1022, 151],  // round 6: on the owner's second drawn march
    icefjord: [940, 141],  // round 6: on the owner's second drawn march
    whalebone: [1099, 153],  // round 6: on the owner's second drawn march
    frostmere: [1113, 582],  // round 6: by the Frostpool on the Drake (the lake named Frostmere is off the march)
    runestead: [1090, 443],  // round 6: on the owner's second drawn march
    wolfsound: [1185, 168],  // round 6: on the owner's second drawn march
    glacierfoot: [1176, 371],  // round 6: the jarl's ring-fort under the glacier, on the Aldwater's source (level 8 in map order)
    sealrocks: [1215, 247],  // round 6: on the owner's second drawn march
    saltreach: [1197, 305],  // round 6: on the owner's second drawn march
    bergwater: [1182, 584],  // round 6: by the Bergwater
    drakesfell: [1044, 531],  // round 6: on the Aldwater's bend
    krakenfirth: [1220, 744],  // round 6: on the owner's second drawn march
    skaldhold: [1265, 770],  // round 6: on the owner's second drawn march
    jarlsfjord: [1312, 770],  // round 6: on the Jarl's Ness, the owner's red ring
    hl1: [1160, 1135],         // the Grave Road, up from the fen's shore across the Hoarfirth
    saltgrave: [1240, 1142],  // round 8: re-laid inside the fen's new shape
    hl2: [1270, 1196],  // round 8: re-laid inside the fen's new shape
    bellmarsh: [1206, 1214],  // round 8: re-laid inside the fen's new shape
    stillmere: [1145, 1250],  // round 8: re-laid inside the fen's new shape
    lanternfen: [1092, 1278],  // round 8: re-laid inside the fen's new shape
    abbeymere: [1040, 1310],
    hl3: [950, 1290],          // Wightwood, the drowned keep-town in the dead wood
    drownholm: [860, 1290],
    barrowdowns: [770, 1295],
    hl4: [680, 1250],
    reedmaze: [740, 1190],
    lichgate: [830, 1195],
    deadweir: [915, 1185],
    hl5: [995, 1170],          // the Throne of Dust, on the Sallow at the marshes' edge
    ir1: [980, 1095],  // round 6: on the owner's drawn march
    muster: [895, 1095],  // round 6: on the owner's drawn march
    ir2: [815, 1075],  // round 6: on the owner's drawn march
    brinewick: [757, 1024],  // round 6: the south shore's harbour, where the boats put out
    ironmouth: [878, 641],  // round 6: on the Aldwater above Kingshold
    gallowscross: [770, 588],  // round 6: on the owner's drawn march
    ir3: [663, 880],  // round 6: Ironford, on the Aldwater by Ford Mere
    kestrel: [828, 960],  // round 6: the Marshal's sea-keep on the bay's islet (by boat)
    ir4: [655, 637],  // round 6: on the owner's drawn march
    coldwater: [742, 820],  // round 6: on the Aldwater below the Citadel's island
    crowstair: [541, 694],  // round 6: on the owner's drawn march
    wardenmoor: [546, 812],  // round 6: on the owner's drawn march
    blackcliff: [958, 824],  // round 6: the north landing, over Crow Cove (by boat)
    undercliff: [927, 728],  // round 6: on the owner's drawn march
    ir5: [786, 742],  // round 6: the Citadel Gate, on the Aldwater's island
  },
};
