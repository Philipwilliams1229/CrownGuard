import {execSync} from 'child_process';
export const FR='/Users/philiplago-williams/Desktop/CrownGuard/.claude/worktrees/hero-aldric-838547/art/heroes/aldric-pixellab/frames';
export const OUT='/private/tmp/claude-501/s/369407136744/scratchpad/ald2/swayF';
export function load(p){return Uint8Array.from(execSync(`magick ${p} -depth 8 rgba:-`,{maxBuffer:1e8}))}
export function save(buf,p){execSync(`magick -size 96x96 -depth 8 rgba:- ${p}`,{input:Buffer.from(buf)})}
export const px=(b,x,y)=>{const i=(y*96+x)*4;return [b[i],b[i+1],b[i+2],b[i+3]]};
export const L=(c)=>c[0]*.3+c[1]*.59+c[2]*.11;
export const sat=(c)=>Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2]);
export const isGuard=(c)=>c[3]>0&&c[0]>150&&c[0]>c[1]+25&&c[1]>c[2]+30;
// fit a line (x = a + k*y style param by direction) by search: pick lines through core pixels maximising support
export function fitLine(core,minK,maxK){ // x = x0 + k*(y-y0); k = dx/dy
  let best=null;
  for(let k=minK;k<=maxK;k+=0.05){
    const cnt=new Map();
    for(const [x,y] of core){const c=Math.round(x-k*y);cnt.set(c,(cnt.get(c)||0)+1)}
    for(const [c,n] of cnt){let s=0;for(const [x,y] of core){if(Math.abs(x-k*y-c)<=1.0)s++}
      if(!best||s>best.s)best={k,c,s}}
  }
  return best;
}
