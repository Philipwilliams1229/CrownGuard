// ============ EnemyIcon ============
// Draws an enemy's first walk frame as a small icon, used in the wave
// preview and the field guide. Rigged foes come from the baked rig; the few
// still on pixel maps draw those.

import { memo, useRef, useEffect, useSyncExternalStore } from "react";
import { SPRITES, drawSprite } from "../sprites/sprites.js";
import { hasRig, rigDef, rigFrame, hasPix } from "../render/rigs.js";
import { pixIcon, onHeroStyle } from "../render/pix/pixrigs.js";
import { PX } from "../render/paint.js";

// which set of figures is worn (Settings, "New heroes" / "New towers"): counted from load, so an icon drawn before a
// switch knows to draw itself again
let style = 0;
onHeroStyle(() => { style++; });
const styleNow = () => style;

// `warm`: a foe about to march, its walk worth baking ahead (a wave's chips); see pixIcon.
// (memo: the picture follows only the type, the size and the style, and the HUD asks again several times a second)
export default memo(function EnemyIcon({ type, box = 26, warm = false }) {
  const ref = useRef(null);
  useSyncExternalStore(onHeroStyle, styleNow);
  const rigged = hasRig(type);
  const spr = rigged ? null : SPRITES[type];
  // a foe with neither a rig nor a pixel map yet draws an empty box, never a crash
  const blank = !rigged && !spr?.frames;
  let w, h;
  // a redrawn figure is framed by its own pixels (its box has room for a swung sword)
  const icon = rigged && hasPix(type) ? pixIcon(type, warm) : null;
  if (icon) { w = icon.w; h = icon.h; }
  else if (rigged) { const b = rigDef(type).box; w = b.hw * 2; h = b.up + b.down; }
  else if (blank) { w = h = box; }
  else { const map = spr.frames[0]; const px = spr.px || 2; w = map[0].length * px; h = map.length * px; }
  const scale = box / Math.max(w, h);
  const dens = rigged ? PX : 1;

  useEffect(() => {
    const c = ref.current;
    if (!c || blank) return;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w * dens, h * dens);
    if (icon) ctx.drawImage(icon.cv, 0, 0);
    else if (rigged) ctx.drawImage(rigFrame(type, "walk", 0).cv, 0, 0);
    else drawSprite(ctx, spr, spr.pal, 0, w / 2, h / 2, false);
  }, [type, w, h, spr, rigged, dens, blank, icon]);

  return (
    <canvas
      ref={ref}
      width={w * dens}
      height={h * dens}
      style={{ width: w * scale, height: h * scale, imageRendering: "pixelated", flexShrink: 0 }}
    />
  );
});
