// Option B: the Rimewater across a strait. See the note below and art/briefs/worldmap-round1.md.
export default {
  name: "B: the Rimewater across a strait",
  note: "",
  size: { w: 1400, h: 1400 },
  land: [
    // the realm: Greenwood (west), the Crownlands (north and heart), the Hollowfen (south-east),
    // split in the south by the Kingsgulf, a long sea-loch that runs up to the capital's door
    [[160, 720], [230, 640], [330, 612], [415, 606], [450, 585], [490, 600], [600, 612], [700, 600], [800, 612],
     [900, 598], [1000, 612], [1100, 602], [1180, 625], [1250, 685], [1290, 780], [1305, 900], [1290, 1020],
     [1255, 1130], [1195, 1230], [1105, 1300], [990, 1340], [905, 1330], [870, 1230], [850, 1120], [835, 1030],
     [812, 985], [790, 1020], [780, 1120], [762, 1215], [722, 1295], [650, 1348], [560, 1370], [450, 1375],
     [340, 1350], [240, 1290], [170, 1200], [130, 1090], [115, 970], [125, 850]],
    // the Rimewater, across the Cold Sound
    [[200, 430], [150, 350], [160, 275], [215, 255], [235, 300], [200, 230], [230, 180], [320, 122], [420, 92],
     [468, 138], [505, 84], [600, 55], [640, 98], [690, 58], [760, 50], [920, 60], [975, 64], [1000, 128],
     [1030, 70], [1180, 128], [1270, 200], [1320, 300], [1315, 410], [1280, 500], [1240, 570], [1190, 590],
     [1150, 560], [1120, 490], [1050, 465], [960, 480], [870, 460], [780, 480], [690, 460], [600, 480],
     [520, 470], [455, 525], [400, 495], [320, 480], [250, 460]],
    // islands: the Skerries, the lighthouse isle in the Kingsgulf, the Seal Rocks
    [[300, 525], [330, 515], [345, 535], [315, 545]],
    [[805, 1300], [828, 1292], [838, 1314], [812, 1322]],
    [[60, 1000], [85, 985], [95, 1015], [70, 1025]],
  ],
  regions: {
    rime: [[0, 0], [1400, 0], [1400, 545], [0, 545]],
    greenwood: [[0, 570], [505, 570], [525, 700], [540, 850], [600, 980], [700, 1040], [800, 1060], [790, 1400], [0, 1400]],
    crown: [[505, 570], [1400, 570], [1400, 700], [1200, 770], [1110, 820], [1040, 875], [970, 930], [900, 990],
            [830, 1000], [790, 1045], [700, 1040], [600, 980], [540, 850], [525, 700]],
    hollow: [[1400, 700], [1400, 1400], [800, 1400], [830, 1060], [900, 995], [970, 935], [1040, 880], [1110, 825], [1200, 775]],
  },
  ranges: [
    { pts: [[1200, 765], [1110, 815], [1040, 875], [970, 935], [905, 985]], w: 30 },   // the Greyhelm Edge (Crownlands | Hollowfen)
    { pts: [[330, 650], [400, 640], [470, 640]], w: 22 },                              // the Warren Hills
    { pts: [[560, 300], [680, 260], [800, 290]], w: 40 },                              // the Rime ice cap
    { pts: [[880, 300], [960, 260], [1060, 250]], w: 34 },                             // the Drakesfells
  ],
  rivers: [
    { name: "the Iron", pts: [[600, 880], [660, 850], [730, 800], [790, 740], [852, 660], [850, 600]], w: 4 },
    { name: "the Grey", pts: [[1060, 800], [1030, 740], [1008, 670], [1005, 605]], w: 3 },
    { name: "the Coldwater", pts: [[1130, 840], [1105, 800], [1080, 770], [1050, 745], [1030, 742]], w: 3 },
    { name: "the Thornbrook", pts: [[600, 1140], [640, 1158], [680, 1165], [720, 1180], [768, 1188]], w: 3 },
    { name: "the Millrace", pts: [[600, 1215], [625, 1250], [650, 1295], [665, 1360]], w: 3 },
    { name: "the Wolf Run", pts: [[390, 1000], [340, 1030], [300, 1045], [210, 1040], [118, 1040]], w: 3 },
    { name: "the Mourn", pts: [[965, 985], [930, 1020], [895, 1050], [845, 1075]], w: 3 },
    { name: "the Hollow Water", pts: [[1160, 830], [1120, 880], [1085, 960], [1040, 1070], [1080, 1150], [1040, 1215], [980, 1260], [920, 1240], [900, 1210], [872, 1190]], w: 4 },
    { name: "the Drown", pts: [[1180, 1000], [1230, 975], [1300, 960]], w: 3 },
    { name: "the Lantern", pts: [[1180, 1150], [1140, 1210], [1120, 1280], [1110, 1345]], w: 3 },
    { name: "the Isa", pts: [[370, 360], [335, 385], [300, 400], [260, 420], [210, 438]], w: 3 },
    { name: "Glacier Water", pts: [[600, 245], [555, 170], [545, 120], [540, 70]], w: 3 },
    { name: "the Drake", pts: [[930, 270], [890, 215], [870, 160], [860, 62]], w: 3 },
  ],
  lakes: [
    { name: "the Muster Tanks", x: 655, y: 745, rx: 16, ry: 9 },
    { name: "Ford Mere", x: 1035, y: 685, rx: 12, ry: 8 },
    { name: "the Cliff Tarn", x: 760, y: 985, rx: 20, ry: 15 },
    { name: "Foxmere", x: 560, y: 1240, rx: 24, ry: 17 },
    { name: "Oakmere", x: 480, y: 1200, rx: 24, ry: 17 },
    { name: "Bramble Tarn", x: 410, y: 1150, rx: 20, ry: 15 },
    { name: "Salt Pans", x: 885, y: 1150, rx: 10, ry: 7 },
    { name: "Causeway Mere", x: 925, y: 1185, rx: 18, ry: 14 },
    { name: "Bell Mere", x: 1000, y: 1290, rx: 20, ry: 14 },
    { name: "the Stillmere", x: 1065, y: 1285, rx: 28, ry: 18 },
    { name: "Lantern Pool", x: 1165, y: 1230, rx: 12, ry: 8 },
    { name: "Abbeymere", x: 1225, y: 1175, rx: 24, ry: 17 },
    { name: "Wight Pool", x: 1255, y: 1035, rx: 16, ry: 13 },
    { name: "the Reedmaze", x: 1030, y: 935, rx: 14, ry: 9 },
    { name: "Weir Pool", x: 1015, y: 1085, rx: 12, ry: 8 },
    { name: "the Dust Mere", x: 1110, y: 1150, rx: 14, ry: 9 },
    { name: "Frostmere", x: 330, y: 220, rx: 20, ry: 12 },
    { name: "Bergwater", x: 805, y: 205, rx: 24, ry: 16 },
  ],
  woods: [
    { x: 420, y: 880, rx: 110, ry: 130 }, { x: 360, y: 700, rx: 60, ry: 35 },
    { x: 1150, y: 1080, rx: 50, ry: 40 }, { x: 400, y: 330, rx: 40, ry: 30 },
  ],
  places: [
    { name: "Kingshold (the capital)", x: 700, y: 840, kind: "capital" },
    { name: "Hithe (ferry to Frostwake)", x: 470, y: 615, kind: "port" },
  ],
  labels: [
    { t: "THE COLD SOUND", x: 700, y: 535, size: 14 },
    { t: "Hithe Ferry", x: 520, y: 555, size: 9 },
    { t: "THE KINGSGULF", x: 820, y: 1300, size: 11 },
    { t: "Greyhelm Edge", x: 1010, y: 905, size: 9 },
  ],
  pos: {
    // Greenwood
    gw1: [690, 1090], gw2: [680, 1165], gullwick: [735, 1235], millrace: [650, 1295], foxmere: [575, 1270],
    gw3: [500, 1230], bramblewick: [425, 1180], gw4: [355, 1115], wolfrun: [300, 1045], thistlecrag: [255, 965],
    kingstones: [215, 880], ravenscar: [150, 800], blackbriar: [230, 735], cinderholt: [330, 700], gw5: [430, 680],
    // Crownlands
    ir1: [545, 690], muster: [650, 720], ir2: [715, 680], brinewick: [780, 625], ironmouth: [852, 660],
    gallowscross: [935, 700], ir3: [1008, 670], kestrel: [1095, 620], ir4: [1160, 700], coldwater: [1080, 770],
    crowstair: [1005, 830], wardenmoor: [915, 900], blackcliff: [828, 975], undercliff: [760, 955], ir5: [690, 890],
    // Hollowfen
    hl1: [895, 1050], saltgrave: [860, 1130], hl2: [900, 1210], bellmarsh: [980, 1260], stillmere: [1060, 1250],
    lanternfen: [1140, 1210], abbeymere: [1210, 1140], hl3: [1235, 1060], drownholm: [1230, 975], barrowdowns: [1190, 900],
    hl4: [1120, 880], reedmaze: [1060, 940], lichgate: [1000, 1010], deadweir: [1040, 1070], hl5: [1080, 1150],
    // Rimewater
    frostwake: [440, 505], skerryway: [360, 465], icefjord: [300, 400], whalebone: [235, 315], frostmere: [320, 250],
    runestead: [400, 200], wolfsound: [470, 150], glacierfoot: [555, 170], sealrocks: [640, 115], saltreach: [735, 72],
    bergwater: [800, 175], drakesfell: [890, 215], krakenfirth: [985, 125], skaldhold: [1080, 100], jarlsfjord: [1175, 142],
  },
};
