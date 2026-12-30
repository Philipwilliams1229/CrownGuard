// ============ RENDER: WORK IN STEPS ============
// A board's one-time bakes are generators: each `yield` between rows, strips and pieces is a place to stop for breath, so the
// next board can be painted a few milliseconds at a time while the player reads the map (render/ahead.js). Whoever needs the
// picture NOW runs it to its end: the same code in the same order, so the same pixels whichever way it was made.
// Two rules for a bake written this way: the work of one step never leaves a shared scratch buffer half used for the next, and
// what it makes before it is whole goes back (release) if it is dropped half way (`finally`: a dropped one is ended with return()).
// A leaf module: imports nothing.
const NONE = [];
// a value that may or may not be a bake in steps, for `yield*` (the overhaul's slots: some painters step, some just paint)
export const steps = (r) => (r && typeof r.next === "function" ? r : NONE);
// all of it, now; returns what it returns
export const finish = (r) => { if (!r || typeof r.next !== "function") return r; for (;;) { const s = r.next(); if (s.done) return s.value; } };
