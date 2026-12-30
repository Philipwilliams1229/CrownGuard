export const paint = (c, K) => {
  const S = K.scene({ x0: 0, y0: 0, x1: 260, y1: 165, pitch: 33 });
  // a gatehouse turned to look down-left, a round tower with a cone, a hall
  const g = S.at(150, 118, 38);
  g.box(0, 0, 0, 44, 22, 44, { pal: "sand", moss: 0.12, feat: [{ on: "s", u: 0, v: 0, w: 20, h: 27, kind: "gate", arch: "point", deep: 7, frame: 2.2 }, { on: "s", u: 0, v: 32, w: 5, h: 8, kind: "window", arch: true }] });
  g.corbels(0, 0, 41, [44, 22], { pal: "sand" }); g.box(0, 0, 43, 48, 26, 3, { pal: "sand" }); g.merlons(0, 0, 46, 48, 26, { pal: "sand" });
  for (const x of [-26, 26]) { g.cyl(x, 5, 0, 12, 54, { pal: "sand", moss: 0.1, feat: [{ on: 20, v: 20, w: 1.4, h: 6, kind: "slit" }, { on: 10, v: 38, w: 3, h: 6, kind: "window", arch: true }] }); g.corbels(x, 5, 52, 12, { pal: "sand" }); g.cyl(x, 5, 54, 14, 5, { pal: "sand", top: "flags" }); g.cone(x, 5, 59, 15, 30, { flare: 1 }); g.ball(x, 5, 90, 1, 1, 1.4, { mat: "gold" }); }
  g.box(0, 12, 26, 7, 0.6, 14, { mat: "cloth", tail: 3 });
  const h = S.at(50, 90, 0); h.box(0, 0, 0, 44, 26, 16, { mat: "timber", feat: [{ on: "s", u: -10, v: 0, w: 6, h: 10, kind: "door", arch: true }, { on: "s", u: 8, v: 5, w: 5, h: 5, kind: "window" }] }); h.gable(0, 0, 16, 50, 32, 18, { pal: "red" });
  const R = S.render(); c.drawImage(R.shade, 0, 0, R.w, R.h); c.drawImage(R.cv, 0, 0, R.w, R.h); console.log("ms", R.ms);
};
