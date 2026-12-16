import {FR,OUT,load,save,px} from './lib.mjs';
import {mkdirSync} from 'fs';
const RHY=[0,-1,-1,0,0,1,1,0];
mkdirSync(`${OUT}/back`,{recursive:true});
const blue=c=>c[3]&&c[2]>c[0]+25;
for(let f=0;f<8;f++){
 const b=load(`${FR}/back/frame_00${f}.png`);const o=Uint8Array.from(b);
 let y0=-1;for(let y=68;y<84;y++){const c=px(b,60,y);if(c[3]&&!blue(c)){y0=y;break}}
 const m=[];for(let x=60;x<=61;x++)for(let y=y0;y<84;y++){const c=px(b,x,y);if(c[3])m.push([x,y])}
 const set=(x,y,c)=>{const i=(y*96+x)*4;o[i]=c[0];o[i+1]=c[1];o[i+2]=c[2];o[i+3]=c[3]};
 const inM=(x,y)=>m.some(p=>p[0]===x&&p[1]===y);
 for(const [x,y] of m){let c=[0,0,0,0];for(let r=1;r<=4;r++){const X=x-r;if(!inM(X,y)){c=px(b,X,y);break}}set(x,y,c)}
 const d=RHY[f];
 for(const [x,y] of m){const t=px(b,x,y+d);if(!inM(x,y+d)&&blue(t))continue;set(x,y+d,px(b,x,y))}
 const ys=m.map(p=>p[1]);console.log('back',f,'sliver x 60-61 y',Math.min(...ys),Math.max(...ys),'shift',d);
 save(o,`${OUT}/back/frame_00${f}.png`);
}
