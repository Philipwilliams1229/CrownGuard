// World map rework, round 1b, option D: the river ring (ROUGH SKETCH).
// One continent. Two rivers rise under the Greyfells: the Greywater runs round the
// west of the Crownlands, the Ashwater round the east, and both fall into the head of
// the Kingsmouth, a long bay between the Greenwood and the fen. Everything inside them
// is the Crownlands; the Greyfells close the ring in the north. The Western and Eastern
// Bays reach the ring's two northern corners. Marches cross the ring at named bridges.
export default {
  name: "D: the river ring",
  note: "Sketch. The story's march goes once round the rim clockwise, then over the Eastbridge into the ring to the Citadel.",
  size: { w: 1450, h: 1400 },
  land: [[
    [552, 452], [515, 432], [460, 415], [390, 395], [320, 378], [270, 350], [235, 300], [215, 245], [240, 190], [285, 140],
    [350, 100], [430, 70], [520, 55], [610, 60], [690, 50], [780, 60], [870, 70], [960, 75], [1040, 105], [1075, 160],
    [1095, 230], [1080, 290], [1150, 315], [1100, 340], [1030, 370], [960, 410], [905, 440], [885, 455],
    [920, 465], [990, 440], [1070, 425], [1150, 420], [1230, 430], [1290, 470], [1300, 560], [1270, 650], [1320, 740],
    [1330, 850], [1290, 960], [1330, 1060], [1260, 1150], [1160, 1220], [1040, 1260], [930, 1270], [880, 1250],
    [860, 1150], [835, 1050], [810, 960], [790, 890], [775, 855], [720, 862], [665, 855],
    [650, 900], [620, 990], [590, 1080], [570, 1170], [540, 1240], [440, 1270], [330, 1250], [250, 1185], [180, 1120],
    [120, 1030], [105, 940], [95, 840], [115, 750], [115, 685], [120, 640], [125, 580], [160, 530],
    [200, 500], [290, 485], [380, 475], [460, 470], [520, 465],
  ],
    [[140, 1290], [200, 1280], [225, 1315], [175, 1340]],          // the Lantern Isle
    [[150, 225], [180, 215], [190, 250], [160, 262]],              // the Seal Skerries
    [[1355, 1180], [1395, 1170], [1405, 1210], [1365, 1228]],      // Corpse Island
    [[695, 1300], [745, 1292], [752, 1330], [705, 1338]],          // Kingsmouth isle
  ],
  regions: {
    crown: [[552, 440], [600, 425], [720, 415], [840, 425], [885, 440], [870, 470], [900, 530], [920, 630], [905, 740], [845, 830], [775, 855], [665, 855], [595, 830], [535, 740], [520, 630], [540, 530], [575, 470]],
    rime: [[0, 0], [1450, 0], [1450, 330], [1180, 330], [1000, 400], [900, 438], [840, 415], [720, 400], [600, 410], [552, 438], [420, 420], [0, 420]],
    greenwood: [[0, 420], [420, 420], [552, 440], [575, 470], [540, 530], [520, 630], [535, 740], [595, 830], [665, 855], [620, 1400], [0, 1400]],
    hollow: [[1450, 330], [1450, 1400], [800, 1400], [775, 855], [845, 830], [905, 740], [920, 630], [900, 530], [870, 470], [885, 440], [1000, 400], [1180, 330]],
  },
  ranges: [
    { pts: [[520, 400], [620, 392], [720, 385], [820, 392], [920, 400]], w: 30 },     // the Greyfells
    { pts: [[620, 230], [740, 250], [860, 240]], w: 26 },                             // the Drakespine
  ],
  rivers: [
    { name: "the Greywater", pts: [[585, 470], [545, 530], [525, 630], [540, 740], [600, 830], [665, 857]], w: 6, even: true },
    { name: "the Ashwater", pts: [[855, 470], [895, 530], [915, 630], [900, 740], [840, 830], [775, 857]], w: 6, even: true },
    { name: "the Kingswater", pts: [[650, 410], [650, 460], [670, 540], [705, 610], [750, 680], [800, 730], [860, 760], [903, 750]], w: 5 },
    { name: "the Iron", pts: [[780, 412], [790, 450], [820, 480], [853, 488]], w: 4 },
    { name: "the Coldwater", pts: [[630, 560], [585, 610], [530, 640]], w: 4 },
    { name: "Thornbrook", pts: [[430, 880], [520, 860], [590, 880], [645, 895]], w: 5 },
    { name: "the Millrace", pts: [[430, 1000], [520, 1030], [605, 1040]], w: 5 },
    { name: "Wolfrun", pts: [[240, 900], [140, 910], [65, 925]], w: 5 },
    { name: "Ice-Fjord", pts: [[350, 330], [290, 300], [238, 292]], w: 5 },
    { name: "Glacier Water", pts: [[560, 220], [560, 135], [550, 58]], w: 5 },
    { name: "Drakewater", pts: [[870, 240], [890, 175], [905, 72]], w: 5 },
    { name: "the Grave", pts: [[980, 560], [1020, 470], [1030, 430]], w: 6 },
    { name: "the Mourn", pts: [[1190, 500], [1125, 545], [1100, 640], [1060, 700]], w: 6 },
    { name: "Lantern Water", pts: [[1120, 780], [1200, 810], [1320, 830]], w: 5 },
    { name: "the Drown", pts: [[1060, 975], [1000, 1020], [940, 1060], [870, 1060], [835, 1035]], w: 6 },
    { name: "the Weir", pts: [[1040, 900], [945, 825], [965, 780], [985, 740], [912, 700]], w: 5 },
  ],
  lakes: [
    { x: 825, y: 590, rx: 14, ry: 10, name: "the Muster Tanks" },
    { x: 620, y: 470, rx: 14, ry: 10 },
    { x: 735, y: 800, rx: 14, ry: 10 },
    { x: 460, y: 1120, rx: 26, ry: 14, name: "Foxmere" },
    { x: 355, y: 1140, rx: 20, ry: 12, name: "Oakmere" },
    { x: 275, y: 1040, rx: 18, ry: 12 },
    { x: 345, y: 195, rx: 22, ry: 14, name: "Frostmere" },
    { x: 820, y: 170, rx: 20, ry: 12, name: "Bergwater" },
    { x: 1140, y: 460, rx: 18, ry: 12 },
    { x: 1155, y: 565, rx: 20, ry: 12 },
    { x: 1070, y: 660, rx: 18, ry: 12 },
    { x: 1190, y: 740, rx: 26, ry: 16, name: "the Stillmere" },
    { x: 1230, y: 790, rx: 16, ry: 10 },
    { x: 1190, y: 920, rx: 20, ry: 12 },
    { x: 1115, y: 995, rx: 16, ry: 10 },
    { x: 870, y: 1005, rx: 16, ry: 10 },
    { x: 975, y: 845, rx: 16, ry: 10 },
    { x: 1015, y: 760, rx: 18, ry: 12 },
  ],
  woods: [
    { x: 300, y: 600, rx: 90, ry: 40 }, { x: 330, y: 960, rx: 60, ry: 50 },
    { x: 1050, y: 900, rx: 50, ry: 35 }, { x: 600, y: 300, rx: 50, ry: 30 },
  ],
  places: [
    { name: "Kingsreach", x: 725, y: 690, kind: "capital" },
    { name: "Eastbridge", x: 928, y: 680, kind: "fort" },
    { name: "Greybridge", x: 505, y: 690, kind: "fort" },
    { name: "Lantern Isle light", x: 182, y: 1310, kind: "isle" },
  ],
  labels: [
    { t: "Western Bay", x: 330, y: 445 }, { t: "Eastern Bay", x: 1100, y: 385 }, { t: "the Kingsmouth", x: 720, y: 1150 },
    { t: "the Greyfells", x: 720, y: 370, size: 7 },
  ],
  pos: {
    gw1: [500, 800], gw2: [565, 873], gullwick: [615, 955], millrace: [545, 1032], foxmere: [460, 1090],
    gw3: [370, 1110], bramblewick: [285, 1070], gw4: [210, 995], wolfrun: [170, 907], thistlecrag: [180, 825],
    kingstones: [200, 740], ravenscar: [135, 660], blackbriar: [220, 590], cinderholt: [310, 560], gw5: [400, 530],
    ir1: [870, 650], muster: [855, 580], ir2: [835, 525], brinewick: [865, 450], ironmouth: [790, 450],
    gallowscross: [720, 470], ir3: [650, 460], kestrel: [572, 447], ir4: [600, 525], coldwater: [585, 610],
    crowstair: [600, 700], wardenmoor: [650, 780], blackcliff: [720, 840], undercliff: [760, 780], ir5: [725, 690],
    hl1: [1020, 470], saltgrave: [1110, 440], hl2: [1125, 545], bellmarsh: [1100, 640], stillmere: [1160, 720],
    lanternfen: [1200, 810], abbeymere: [1160, 900], hl3: [1090, 970], drownholm: [1000, 1020], barrowdowns: [935, 995],
    hl4: [870, 1060], reedmaze: [845, 985], lichgate: [885, 900], deadweir: [945, 825], hl5: [985, 740],
    frostwake: [420, 392], skerryway: [340, 365], icefjord: [290, 300], whalebone: [240, 228], frostmere: [320, 170],
    runestead: [410, 130], wolfsound: [500, 78], glacierfoot: [560, 135], sealrocks: [630, 75], saltreach: [725, 72],
    bergwater: [790, 150], drakesfell: [890, 175], krakenfirth: [985, 100], skaldhold: [1060, 180], jarlsfjord: [1060, 300],
  },
};
