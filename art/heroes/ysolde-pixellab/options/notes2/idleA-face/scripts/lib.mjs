import {readPng,writePng,blank} from "./png.mjs";
export const R="/Users/philiplago-williams/Desktop/CrownGuard/.claude/worktrees/hero-ysolde-22a32c/art/heroes/ysolde-pixellab/options/notes2/clean/";
export const T=f=>readPng(R+`frames/idle/frame_00${f}.png`);
export const A=f=>readPng(R+`notes2/idleA/frame_00${f}.png`);
export const px=(im,x,y)=>{const q=(y*im.w+x)*4;return im.d.subarray(q,q+4)};
// sheet: rows of panels; each panel {im, x0,y0,w,h, z, bg?, mask?}
export function sheet(path, rows, gap=4, bg=[40,40,48]){
  const rw=rows.map(r=>r.reduce((s,p)=>s+p.w*p.z+gap,gap)), rh=rows.map(r=>Math.max(...r.map(p=>p.h*p.z))+gap);
  const W=Math.max(...rw),H=rh.reduce((a,b)=>a+b,gap);const out=blank(W,H);
  for(let i=0;i<W*H;i++){out.d.set([...bg,255],i*4)}
  let oy=gap;rows.forEach((r,ri)=>{let ox=gap;for(const p of r){
    for(let y=0;y<p.h*p.z;y++)for(let x=0;x<p.w*p.z;x++){const sx=p.x0+Math.floor(x/p.z),sy=p.y0+Math.floor(y/p.z);
      let c=[16,16,22,255];if(sx>=0&&sy>=0&&sx<p.im.w&&sy<p.im.h){const v=px(p.im,sx,sy);if(v[3]>0)c=[v[0],v[1],v[2],255];}
      if(p.mask&&p.mask[sy*p.im.w+sx])c=[255,0,0,255];
      if(p.grid&&p.z>=8&&(x%p.z===0||y%p.z===0))c=c.map((v,i)=>i<3?Math.round(v*0.8+8):255);
      out.d.set(c,((oy+y)*W+ox+x)*4);}
    ox+=p.w*p.z+gap;}oy+=rh[ri];});
  writePng(path,out);}
