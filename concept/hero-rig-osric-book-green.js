// Osric's book colour trial (owner: "lets change his book to a new color, it blends in too well with his robes. A blue? or
// green"): GREEN. A recolour only: every board clip of hero-rig-osric.js (whose book is the blue), the book cover's three
// letters (o dark, p body, P lit; used by nothing else) swapped to a muted forest green that stands off his brown habit
// and the board's grass. Nothing else changed.
import * as B from "./hero-rig-osric.js";
export const NAME = "Brother Osric, green book trial";
export const GREEN = { o: "#1f3a2a", p: "#2f5a3c", P: "#4c7a52" };
export const LEGEND = { ...B.LEGEND, ...GREEN };
export const FX = B.FX;
export const BONES = B.BONES;
export const PROBLEMS = B.PROBLEMS;
export const CLIPS = B.CLIPS;
