// the tile test's pieces (castle-td-tile.html)
export const paint = (c, K) => {
  const S = K.scene(0, 0, 168, 165), gy = 88;
  S.box(108, 0, 168, 190, 9);
  S.merlons(108, 0, 113, 50, 9); S.merlons(108, 126, 113, 190, 9);
  S.moss(113, 0, 168, 60); S.moss(113, 126, 168, 190);
  S.gate({ gy, nose: 94, deck: 113, east: 168 });
  S.disc(40, 44, 25, 15, { band: 7 }); S.ring(40, 44, 25, 15); S.moss(17, 21, 63, 67, 0.09);
  S.disc(40, 122, 21, 17); S.cone(40, 122, 24, 17, 11, { trim: "gold" });
  S.disc(152, 60, 11, 24); S.cone(152, 60, 13, 24, 6, { trim: "gold" });
  S.box(128, 100, 168, 122, 22); S.gable(126, 98, 170, 124, 22, 8, "x", { trim: "gold" });
  S.ivy(98, 108, 30, 16, 3); S.ivy(18, 56, 22, 22, 5);
  const R = S.render(); c.drawImage(R.shade, R.x0, R.y0, R.w, R.h); c.drawImage(R.cv, R.x0, R.y0, R.w, R.h);
};
