// World map rework, round 1, option A: one continent, deep bays (ROUGH SKETCH).
// The Greenwood (SW), the Rimewater (N) and the Hollowfen (SE) are broad lobes hung on
// the Crownlands, split by the Western Bay, the Eastern Bay and the Southern Gulf, whose
// heads bite into the Crownlands. Every march is on foot (round a bay head, never over it).
export default {
  name: "A: one continent, deep bays",
  note: "Sketch. The realm's roads meet at the Western Bay's head: the Warrens, the King's Road and Frostwake Strand all lie round it.",
  size: { w: 1400, h: 1300 },
  land: [[
    [535, 522], [495, 500], [450, 478], [390, 462], [320, 448], [240, 425], [170, 400], [125, 365],
    [140, 300], [195, 240], [230, 170], [300, 125], [400, 105], [520, 95], [640, 90], [760, 95], [880, 105],
    [960, 135], [1030, 170], [1080, 250], [1068, 315], [1060, 385], [1000, 430], [940, 465], [895, 495],
    [870, 520], [920, 535], [1000, 530], [1080, 520], [1170, 505], [1260, 520], [1310, 590],
    [1320, 700], [1300, 820], [1310, 940], [1260, 1060], [1180, 1150], [1060, 1210], [940, 1240], [830, 1230],
    [760, 1180], [730, 1100], [720, 1010], [735, 925], [700, 860],
    [640, 915], [590, 1000], [560, 1090], [520, 1170],
    [420, 1210], [300, 1200], [190, 1150], [110, 1070], [65, 960], [55, 840], [95, 710], [115, 625], [130, 565],
    [200, 552], [300, 543], [400, 535], [470, 532],
  ]],
  regions: {
    crown: [[470, 525], [560, 470], [650, 425], [760, 420], [860, 460], [910, 520], [940, 620], [925, 720], [870, 820], [780, 870], [700, 875], [640, 850], [560, 800], [500, 740], [440, 690], [430, 620]],
    rime: [[0, 0], [1400, 0], [1400, 360], [1100, 380], [980, 440], [870, 450], [760, 415], [650, 420], [560, 465], [470, 520], [420, 480], [0, 470]],
    greenwood: [[0, 470], [420, 485], [470, 525], [430, 620], [440, 690], [500, 740], [560, 800], [640, 850], [680, 1300], [0, 1350]],
    hollow: [[1400, 370], [1400, 1350], [720, 1350], [690, 900], [700, 875], [780, 870], [870, 820], [925, 720], [940, 620], [910, 520], [980, 450], [1100, 390]],
  },
  ranges: [
    { pts: [[560, 440], [650, 400], [760, 395], [860, 430]], w: 22 },          // the Greyfells: Rime / Crownlands border
    { pts: [[640, 210], [760, 240], [880, 250], [960, 230]], w: 26 },          // the Drakespine
    { pts: [[810, 580], [820, 680], [780, 760], [720, 790]], w: 16 },          // the crag line east of the capital
  ],
  rivers: [
    { name: "the Iron", pts: [[640, 410], [630, 460], [625, 485], [590, 510], [548, 510]], w: 6 },
    { name: "the Kingswater", pts: [[760, 410], [760, 470], [740, 540], [735, 600], [730, 640], [745, 700], [735, 780], [705, 820], [690, 862]], w: 7 },
    { name: "Coldwater / the Grave", pts: [[840, 690], [890, 650], [940, 605], [1000, 575], [1060, 535], [1085, 515]], w: 6 },
    { name: "Thornbrook", pts: [[400, 880], [460, 865], [525, 840], [580, 860], [615, 880]], w: 5 },
    { name: "Millrace", pts: [[470, 950], [520, 990], [565, 1050], [575, 1080]], w: 5 },
    { name: "Wolfrun", pts: [[250, 880], [200, 905], [150, 915], [70, 930]], w: 5 },
    { name: "the Mourn", pts: [[1180, 620], [1120, 640], [1090, 690], [1070, 720], [1020, 800]], w: 6 },
    { name: "Lantern Water", pts: [[1100, 840], [1170, 880], [1240, 900], [1305, 910]], w: 5 },
    { name: "the Drown", pts: [[1040, 1040], [980, 1090], [935, 1150], [870, 1160], [820, 1090], [760, 1100], [735, 1100]], w: 6 },
    { name: "the Weir", pts: [[880, 860], [840, 890], [800, 905], [765, 915], [715, 940]], w: 6 },
    { name: "Ice-Fjord", pts: [[330, 330], [255, 360], [200, 405]], w: 5 },
    { name: "Glacier Water", pts: [[520, 230], [520, 180], [530, 100]], w: 5 },
    { name: "Drakewater", pts: [[840, 230], [860, 140], [880, 115]], w: 5 },
  ],
  lakes: [
    { x: 545, y: 695, rx: 16, ry: 14, name: "the Muster Tanks" },
    { x: 800, y: 480, rx: 18, ry: 12 },
    { x: 660, y: 770, rx: 16, ry: 10 },
    { x: 440, y: 1070, rx: 26, ry: 14, name: "Foxmere" },
    { x: 340, y: 1110, rx: 20, ry: 12, name: "Oakmere" },
    { x: 250, y: 1030, rx: 18, ry: 12 },
    { x: 295, y: 265, rx: 22, ry: 14, name: "Frostmere" },
    { x: 810, y: 175, rx: 20, ry: 12, name: "Bergwater" },
    { x: 1130, y: 555, rx: 18, ry: 12 },
    { x: 1145, y: 660, rx: 20, ry: 12 },
    { x: 1045, y: 740, rx: 18, ry: 12 },
    { x: 1150, y: 820, rx: 26, ry: 16, name: "the Stillmere" },
    { x: 1200, y: 860, rx: 16, ry: 10 },
    { x: 1170, y: 990, rx: 20, ry: 12 },
    { x: 1085, y: 1005, rx: 16, ry: 10 },
    { x: 795, y: 1040, rx: 16, ry: 10 },
    { x: 870, y: 910, rx: 16, ry: 10 },
    { x: 790, y: 935, rx: 16, ry: 10 },
  ],
  woods: [
    { x: 300, y: 650, rx: 90, ry: 40 },   // the Blackbriar wood, deep toward the Warrens
    { x: 330, y: 930, rx: 60, ry: 50 },
    { x: 980, y: 950, rx: 60, ry: 40 },
    { x: 600, y: 300, rx: 50, ry: 30 },
  ],
  places: [{ name: "Kingsreach", x: 700, y: 650, kind: "capital" }],
  labels: [
    { t: "Western Bay", x: 300, y: 500 }, { t: "Eastern Bay", x: 1150, y: 450 }, { t: "Southern Gulf", x: 650, y: 1150 },
    { t: "the Greyfells", x: 700, y: 385, size: 7 },
  ],
  pos: {
    gw1: [455, 780], gw2: [525, 840], gullwick: [610, 908], millrace: [520, 990], foxmere: [440, 1040],
    gw3: [355, 1080], bramblewick: [265, 1060], gw4: [190, 1000], wolfrun: [150, 915], thistlecrag: [160, 830],
    kingstones: [170, 750], ravenscar: [125, 655], blackbriar: [225, 620], cinderholt: [315, 600], gw5: [400, 580],
    ir1: [470, 665], muster: [545, 665], ir2: [590, 600], brinewick: [550, 534], ironmouth: [625, 485],
    gallowscross: [690, 455], ir3: [760, 470], kestrel: [850, 505], ir4: [875, 575], coldwater: [890, 650],
    crowstair: [870, 730], wardenmoor: [810, 790], blackcliff: [725, 850], undercliff: [680, 750], ir5: [700, 650],
    hl1: [1000, 575], saltgrave: [1100, 535], hl2: [1120, 640], bellmarsh: [1070, 720], stillmere: [1120, 800],
    lanternfen: [1170, 880], abbeymere: [1140, 970], hl3: [1060, 1030], drownholm: [980, 1090], barrowdowns: [895, 1100],
    hl4: [820, 1085], reedmaze: [775, 1025], lichgate: [840, 975], deadweir: [840, 895], hl5: [765, 915],
    frostwake: [400, 450], skerryway: [320, 425], icefjord: [255, 360], whalebone: [185, 285], frostmere: [270, 240],
    runestead: [355, 195], wolfsound: [430, 130], glacierfoot: [520, 180], sealrocks: [600, 115], saltreach: [690, 110],
    bergwater: [780, 155], drakesfell: [860, 140], krakenfirth: [945, 150], skaldhold: [1045, 205], jarlsfjord: [1050, 315],
  },
};
