import {FR,OUT,load,save,px,L,sat,fitLine,isGuard} from './lib.mjs';
import {mkdirSync} from 'fs';
// usage: node sway.mjs <view> x0 y0 w h minK maxK [overlay]
const CFG={walk:[30,56,30,24,0.55,1.0],front:[24,54,14,34,-0.4,0.4]};
const RHY=[0,-1,-1,0,0,1,1,0];
export function mask(b,v){
  const [x0,y0,w,h,minK,maxK]=CFG[v];const core=[];
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const c=px(b,x,y);if(c[3]&&L(c)>=170&&sat(c)<50)core.push([x,y])}
  const bl=fitLine(core,minK,maxK);
  const band=v==='walk'?1.6:1.2;
  const m=new Set();const key=(x,y)=>y*96+x;
  const cs=core.filter(([x,y])=>Math.abs(x-bl.k*y-bl.c)<=band);
  const ys=cs.map(p=>p[1]);
  const top=Math.min(...ys);
  for(const [x,y] of cs)m.add(key(x,y));
  const mx=Math.max(...ys);
  for(let y=top;y<=mx+2;y++)for(let x=0;x<96;x++){const c=px(b,x,y);if(c[3]&&!isGuard(c)&&Math.abs(x-bl.k*y-bl.c)<=(v==='walk'?1.3:1.5))m.add(key(x,y))}
  // outline: dark pixels adjacent to core, near line
  const seeds=[...m].map(k=>[k%96,Math.floor(k/96)]);
  for(const [x,y] of seeds)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const X=x+dx,Y=y+dy;const c=px(b,X,Y);
    if(c[3]&&L(c)<110&&!isGuard(c)&&Math.abs(X-bl.k*Y-bl.c)<=band+1.6)m.add(key(X,Y));}
  return {m,top,bl};
}
export function apply(b,m,d){
  const o=Uint8Array.from(b);const K=(x,y)=>y*96+x;
  const set=(x,y,c)=>{const i=K(x,y)*4;o[i]=c[0];o[i+1]=c[1];o[i+2]=c[2];o[i+3]=c[3]};
  // fill vacated with horizontal nearest non-mask pixel (original)
  for(const k of m){const y=Math.floor(k/96),x=k%96;let c=[0,0,0,0];
    for(let r=1;r<=5;r++){let f=false;for(const s of [-1,1]){const X=x+s*r;if(X<0||X>95||m.has(K(X,y)))continue;c=px(b,X,y);f=true;break}if(f)break}
    set(x,y,c)}
  for(const k of m){const y=Math.floor(k/96),x=k%96;const Y=y+d;if(Y<0||Y>95)continue;
    const t=px(b,x,Y);if(!m.has(K(x,Y))&&isGuard(t))continue;set(x,Y,px(b,x,y))}
  return o;
}
if(process.argv[1].endsWith('sway.mjs')){
 const v=process.argv[2];mkdirSync(`${OUT}/${v}`,{recursive:true});
 for(let f=0;f<8;f++){const b=load(`${FR}/${v}/frame_00${f}.png`);const {m,top,bl}=mask(b,v);
  const ys=[...m].map(k=>Math.floor(k/96)),xs=[...m].map(k=>k%96);
  console.log(v,f,'mask n',m.size,'box x',Math.min(...xs),Math.max(...xs),'y',Math.min(...ys),Math.max(...ys),'shift',RHY[f]);
  save(apply(b,m,RHY[f]),`${OUT}/${v}/frame_00${f}.png`);
  if(process.argv[3]==='ov'){const o=Uint8Array.from(b);for(const k of m){o[k*4]=255;o[k*4+1]=0;o[k*4+2]=255}save(o,`${OUT}/ov_${v}_${f}.png`)}
 }
}
