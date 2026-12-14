// Osric's mace, design B: the SPIKED MORNING STAR, PICKED by the owner (2026-12-14: "go with the morning star, but make the
// spikes just like 1 px shorter, and put one in the middle facing us as well"). The drawing now lives in the board file
// (`drawMace` in concept/hero-rig-osric.js); this file is the record and renders the same thing.
// History: round 1 a dark iron ball (#2f3446 / #4d5e79 / #8592a5) with long steel spikes (turned down for today's gold and
// white); round 2 the same shape repainted in gold and white (picked); final: spikes 1 px shorter + a sixth seen end-on.
// Spike angles from the head's outward axis: -42, 22, 64, 116, -114 (odd count, never a "+" or "x").
export const MACE_LEGEND = {};
const B = await import("./hero-rig-osric.js");
export const NAME = "Brother Osric, mace B (spiked morning star, picked)";
export const LEGEND = { ...B.LEGEND, ...MACE_LEGEND };
export const FX = B.FX, BONES = B.BONES, PROBLEMS = B.PROBLEMS, CLIPS = B.CLIPS;
