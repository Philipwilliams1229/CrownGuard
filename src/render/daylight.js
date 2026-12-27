// ============ THE TIME OF DAY, on the board (2026-11-22; data/sun.js has the sun) ============
// The one seam draw.js calls. Each half lives in its own file with its own owner
// (art/briefs/time-of-day.md): dayshadows.js (cast shadows of halls, soldiers, foes),
// daygrade.js (the hour's colour on the land, the edge light on figures).
// The castle (castle.js) and the scenery read DAY themselves.
// Nothing here runs at noon (DAY.on false) or while the blood moon is up (its own sunset).
import { DAY } from "../data/sun.js";
import { SUN } from "./sunset.js";
import { LOD } from "./lod.js";
import { lightingOn } from "../data/prefs.js";
import { drawDayShadows } from "./dayshadows.js";
import { dayGradeGround, dayGradeOver, dayKeyLights, dayGradeOff } from "./daygrade.js";

const live = (g) => DAY.on && lightingOn() && !(g.weather && g.weather.paint === "bloodmoon");   // "Lighting effects" off: no grade, no cast shadows
// the ground pass: after the road, bridges and traps; before anything that stands
export const dayGround = (ctx, g) => {
  // switched off: disarm what the sun left armed (the halls' rim and noted shadows), so "off" looks the same whether it was ever on
  if (!live(g)) { if (!lightingOn()) { if (SUN.P || SUN.list.length) { SUN.P = null; SUN.list = []; } LOD.long = LOD.longMen = LOD.longFliers = -1; dayGradeOff(g); } return; } dayGradeGround(ctx, g); drawDayShadows(ctx, g);
};
// after everything standing (figures, halls, scenery, castle), before the ambient specks and the weather
export const dayOver = (ctx, g) => { if (live(g)) dayGradeOver(ctx, g); };
// with the frame's other lights (pixrigs addLight): the sun's edge light on every figure
export const dayLights = (g, add) => { if (live(g)) dayKeyLights(g, add); };
