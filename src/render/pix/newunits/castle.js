// ============ NEW-STYLE UNITS: the castle's men on the road (Gate Guard, militia) ============
// PixelLab's frames (art/castle-people/; scripts/build-castle-people.sh writes the cp_ files), laid over the old figures' PIX
// entries while "New towers" is on (pixrigs.js), as garrison.js here does for the Knight Garrison's.
//   halberdier  the gate guard, tiers 1-2, and Captain Hale's men: the watchmen his levy calls out and, as retWatchman (pixrigs.js), his follower
//   gatePlate   the gate guard in plate, tiers 3-4 (enemies.js drawBandUnit; the old figure is the halberdier for every tier)
//   farmer / yeoman / squire / bowman   the militia horn's men, as data/castle.js's Levy names them (Aldric's squires and
//               Wren's archers wear retSquire / retArcher). The farmer walks and forks hay on the title screen too
import guard from "./cp_guard.js";
import plateguard from "./cp_plateguard.js";
import farmer from "./cp_farmer.js";
import yeoman from "./cp_yeoman.js";
import levybow from "./cp_levybow.js";
import levyknight from "./cp_levyknight.js";
export default ({ sheetFoe, blow }) => ({
  halberdier: sheetFoe("cp-guard", guard, { ...blow(7, 13), per: 3.6 }),
  gatePlate: sheetFoe("cp-plateguard", plateguard, { ...blow(6, 13), per: 3.6 }),
  farmer: sheetFoe("cp-farmer", farmer, { ...blow(7, 12), per: 3.4 }),
  yeoman: sheetFoe("cp-yeoman", yeoman, { ...blow(5, 12), per: 3.4 }),
  squire: sheetFoe("cp-levyknight", levyknight, { ...blow(5, 12), per: 3.6 }),
  bowman: sheetFoe("cp-levybow", levybow, { ...blow(10, 13), per: 3.4 }),   // (the loose on 10; the arrow's start: castlemarks.js LEVY_BOW)
});
