// Option B: the Rimewater across a strait (sketch, round 1b: the story's order as ONE clockwise trip round the rim).
// Greenwood (SW) -> Hithe Ferry -> Rimewater west to east -> the Jarl's Narrows -> Hollowfen north to south and back
// in to its west edge -> the Dust Gate -> the Crownlands, a loop round the capital ending at the Citadel.
export default {
  name: "B: the Rimewater across a strait",
  note: "One realm (Greenwood, Crownlands, Hollowfen) split in the south by the Kingsgulf; the Rimewater is a cold land across the Cold Sound. Two crossings: the Hithe Ferry (Hithe to Frostwake Strand, west) and the Jarl's Narrows (the Rime's southern arm to Grave Landing at the fen's north). Sketch: names, places, woods and labels are minimal.",
  size: { w: 1400, h: 1400 },
  land: [
    [[160, 720], [230, 640], [330, 612], [415, 606], [450, 585], [500, 600], [565, 608], [610, 612], [700, 625],
     [775, 628], [850, 640], [930, 660], [975, 675], [1030, 690], [1120, 700], [1200, 718], [1260, 760], [1295, 850],
     [1305, 950], [1290, 1050], [1255, 1140], [1195, 1230], [1105, 1300], [990, 1340], [905, 1330], [870, 1230],
     [850, 1120], [830, 1040], [790, 995], [750, 990], [735, 1030], [765, 1110], [770, 1215], [722, 1295],
     [650, 1348], [560, 1370], [450, 1375], [340, 1350], [240, 1290], [170, 1200], [130, 1090], [115, 970], [125, 850]],
    // the Rimewater: west end by the Hithe Ferry, a southern arm reaching down to the Jarl's Narrows
    [[200, 430], [150, 350], [160, 275], [215, 255], [235, 300], [200, 230], [240, 170], [340, 125], [465, 100],
     [505, 135], [545, 95], [640, 80], [700, 105], [740, 80], [840, 90], [930, 130], [1000, 200], [1040, 290],
     [1050, 390], [1040, 490], [1015, 580], [980, 630], [945, 605], [900, 560], [820, 530], [740, 510], [660, 500],
     [560, 495], [500, 505], [455, 525], [400, 495], [320, 480], [250, 460]],
    [[300, 525], [330, 515], [345, 535], [315, 545]],          // the Skerries
    [[805, 1300], [828, 1292], [838, 1314], [812, 1322]],      // the lighthouse isle
    [[60, 1000], [85, 985], [95, 1015], [70, 1025]],
  ],
  regions: {
    rime: [[0, 0], [1400, 0], [1400, 560], [1060, 620], [980, 600], [900, 540], [700, 515], [520, 515], [400, 545], [0, 545]],
    greenwood: [[0, 570], [500, 570], [520, 650], [535, 730], [540, 800], [560, 880], [590, 960], [660, 1040], [760, 1060], [790, 1400], [0, 1400]],
    crown: [[500, 560], [700, 540], [960, 600], [1000, 680], [990, 720], [940, 800], [880, 880], [830, 950], [800, 1000],
            [760, 1060], [660, 1040], [590, 960], [560, 880], [540, 800], [535, 730], [520, 650]],
    hollow: [[1000, 680], [1400, 600], [1400, 1400], [790, 1400], [810, 1040], [830, 950], [880, 880], [940, 800], [990, 720]],
  },
  ranges: [
    { pts: [[990, 720], [940, 800], [880, 880], [830, 950]], w: 26 },   // the Dust Edge (Crownlands | Hollowfen), the Dust Gate pass by the Throne
    { pts: [[540, 790], [560, 880], [590, 960]], w: 24 },               // the Greyhelm Edge (Crownlands | Greenwood); Greyhelm Pass at its north end
    { pts: [[330, 650], [400, 640], [470, 640]], w: 22 },               // the Warren Hills
    { pts: [[620, 300], [740, 280], [840, 320]], w: 40 },               // the Rime ice cap
    { pts: [[880, 330], [960, 340]], w: 30 },                           // the Drakesfells
  ],
  rivers: [
    { name: "the Iron", pts: [[740, 830], [760, 760], [770, 700], [770, 655], [775, 622]], w: 4 },
    { name: "the Grey", pts: [[680, 760], [665, 720], [655, 680], [650, 655], [648, 610]], w: 3 },
    { name: "the Coldwater", pts: [[575, 770], [615, 805], [660, 830], [705, 845], [740, 830]], w: 3 },
    { name: "the Thornbrook", pts: [[600, 1140], [640, 1158], [680, 1165], [720, 1180], [768, 1188]], w: 3 },
    { name: "the Millrace", pts: [[600, 1215], [625, 1250], [650, 1295], [665, 1360]], w: 3 },
    { name: "the Wolf Run", pts: [[390, 1000], [340, 1030], [300, 1045], [210, 1040], [118, 1040]], w: 3 },
    { name: "the Grave Water", pts: [[1000, 770], [1060, 740], [1130, 765], [1210, 795], [1240, 885], [1305, 905]], w: 4 },
    { name: "the Lantern", pts: [[1150, 1010], [1205, 1060], [1250, 1100], [1300, 1110]], w: 3 },
    { name: "the Drown", pts: [[1040, 1180], [995, 1250], [985, 1345]], w: 3 },
    { name: "the Hollow Water", pts: [[1120, 870], [1065, 935], [1010, 925], [975, 905], [930, 900]], w: 3 },
    { name: "the Mourn", pts: [[960, 1150], [905, 1120], [850, 1100]], w: 3 },
    { name: "the Isa", pts: [[370, 360], [335, 385], [300, 400], [260, 420], [210, 438]], w: 3 },
    { name: "Glacier Water", pts: [[620, 270], [590, 190], [580, 140], [575, 85]], w: 3 },
    { name: "the Drake", pts: [[985, 330], [955, 265], [935, 180], [930, 115]], w: 3 },
  ],
  lakes: [
    { name: "the Muster Tanks", x: 905, y: 780, rx: 12, ry: 8 },
    { name: "Ford Mere", x: 625, y: 665, rx: 12, ry: 8 },
    { name: "the Cliff Tarn", x: 790, y: 960, rx: 12, ry: 8 },
    { name: "Foxmere", x: 560, y: 1240, rx: 24, ry: 17 },
    { name: "Oakmere", x: 480, y: 1200, rx: 24, ry: 17 },
    { name: "Bramble Tarn", x: 410, y: 1150, rx: 20, ry: 15 },
    { name: "Salt Pans", x: 1165, y: 745, rx: 12, ry: 8 },
    { name: "Causeway Mere", x: 1195, y: 815, rx: 14, ry: 9 },
    { name: "Bell Mere", x: 1265, y: 870, rx: 12, ry: 8 },
    { name: "the Stillmere", x: 1255, y: 995, rx: 18, ry: 10 },
    { name: "Lantern Pool", x: 1220, y: 1080, rx: 12, ry: 8 },
    { name: "Abbeymere", x: 1175, y: 1168, rx: 22, ry: 14 },
    { name: "Wight Pool", x: 1095, y: 1225, rx: 14, ry: 9 },
    { name: "the Reedmaze", x: 990, y: 1075, rx: 14, ry: 9 },
    { name: "Weir Pool", x: 1090, y: 955, rx: 12, ry: 8 },
    { name: "the Dust Mere", x: 990, y: 880, rx: 12, ry: 8 },
    { name: "Frostmere", x: 360, y: 225, rx: 20, ry: 12 },
    { name: "Bergwater", x: 880, y: 200, rx: 18, ry: 10 },
  ],
  woods: [
    { x: 420, y: 880, rx: 110, ry: 130 }, { x: 360, y: 700, rx: 60, ry: 35 },
    { x: 1130, y: 1080, rx: 45, ry: 35 }, { x: 420, y: 320, rx: 40, ry: 30 },
  ],
  places: [
    { name: "Kingshold", x: 700, y: 810, kind: "capital" },
    { name: "Hithe", x: 475, y: 618, kind: "port" },
    { name: "Grave Landing", x: 1020, y: 705, kind: "port" },
    { name: "Greyhelm Pass", x: 530, y: 755, kind: "pass" },
    { name: "the Dust Gate", x: 905, y: 865, kind: "pass" },
  ],
  labels: [
    { t: "THE COLD SOUND", x: 720, y: 570, size: 14 },
    { t: "Hithe Ferry", x: 520, y: 552, size: 9 },
    { t: "the Jarl's Narrows", x: 1060, y: 645, size: 9 },
    { t: "THE KINGSGULF", x: 820, y: 1300, size: 11 },
  ],
  pos: {
    // Greenwood: out from the outpost by the gulf, round the south and west, to the Warrens by the Sound
    gw1: [690, 1090], gw2: [680, 1165], gullwick: [742, 1235], millrace: [650, 1295], foxmere: [575, 1270],
    gw3: [500, 1230], bramblewick: [425, 1180], gw4: [355, 1115], wolfrun: [300, 1045], thistlecrag: [255, 965],
    kingstones: [215, 880], ravenscar: [150, 800], blackbriar: [230, 735], cinderholt: [330, 700], gw5: [430, 680],
    // Rimewater: Frostwake at the west end, round the north coast, down the southern arm to the Jarl's Fjord
    frostwake: [440, 505], skerryway: [355, 468], icefjord: [300, 395], whalebone: [238, 312], frostmere: [330, 245],
    runestead: [420, 205], wolfsound: [505, 155], glacierfoot: [590, 190], sealrocks: [680, 120], saltreach: [775, 100],
    bergwater: [860, 175], drakesfell: [955, 265], krakenfirth: [1030, 320], skaldhold: [1028, 430], jarlsfjord: [1005, 555],
    // Hollowfen: Grave Landing in the north, down the east coast, west along the south, in to the Throne by the Dust Edge
    hl1: [1060, 740], saltgrave: [1150, 722], hl2: [1210, 795], bellmarsh: [1240, 885], stillmere: [1225, 975],
    lanternfen: [1205, 1060], abbeymere: [1150, 1140], hl3: [1075, 1205], drownholm: [995, 1250], barrowdowns: [920, 1205],
    hl4: [905, 1120], reedmaze: [965, 1055], lichgate: [1045, 1020], deadweir: [1065, 935], hl5: [975, 905],
    // Crownlands: the King's Road through the Dust Gate, north to the Sound, west, down the Greyhelm Edge, in to the Citadel
    ir1: [840, 830], muster: [880, 760], ir2: [920, 690], brinewick: [850, 650], ironmouth: [770, 655],
    gallowscross: [700, 700], ir3: [650, 655], kestrel: [565, 625], ir4: [560, 715], coldwater: [615, 805],
    crowstair: [615, 895], wardenmoor: [645, 975], blackcliff: [715, 1015], undercliff: [765, 940], ir5: [690, 880],
  },
};
