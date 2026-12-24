// ============ NEW-STYLE UNITS: the Knight Garrison's men (knight, paladin, champion, errant, errantBow, errantRider) ============
// PixelLab's frames as generated (scripts/build-pixellab-hero.mjs <name> --manifest art/halls/game/units/<name>.json
// --out src/render/pix/newunits/<name>.js), laid over the old figures' PIX entries while "New towers" is on (pixrigs.js).
// The keys are the PIX keys; the helpers are pixrigs.js's own (sheetFoe, sheetStill, blow, sheetHero).
//   idle   the man as the owner picked him (the Champion and the Errant with the weapon planted); walk / front / back carry it
//   blow(h, n): the blow lands on frame h of the n played (the manifests' `order` drops PixelLab's painted slash arcs)
import knight from "./knight.js";
import paladin from "./paladin.js";
import champion from "./champion.js";
import errant from "./errant.js";
import errantBow from "./errantBow.js";
import errantRider from "./errantRider.js";
export default ({ sheetFoe, blow }) => ({
  knight: sheetFoe("un-knight", knight, { ...blow(6, 12), per: 3.6 }),
  paladin: sheetFoe("un-paladin", paladin, { ...blow(5, 11), per: 3.6 }),
  champion: sheetFoe("un-champion", champion, { ...blow(5, 12), per: 4.6 }),
  errant: sheetFoe("un-errant", errant, { ...blow(5, 10), per: 3.8 }),
  errantBow: sheetFoe("un-errantBow", errantBow, { ...blow(5, 12), per: 3.6 }),   // (the string goes on 5: engine/muzzles.js bandArrowFrom)
  errantRider: sheetFoe("un-errantRider", errantRider, { ...blow(4, 10), per: 4.4 }),
});
