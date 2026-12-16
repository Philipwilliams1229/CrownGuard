// Ysolde loop A: put today's face back. Re-runnable: node fix.mjs
// Source face = today's frame 0 (the best match to A's head in every frame; A's head is the same drawing
// in all 8 frames, only 1 px higher in frames 3-6), so the face never flickers.
import {T,A,px,sheet} from "./lib.mjs";
import {writePng,blank} from "./png.mjs";
const OUT="/private/tmp/claude-501/s/543121664398/scratchpad/face/";
const hex=v=>v[3]<128?".":[...v.subarray(0,3)].map(x=>x.toString(16).padStart(2,"0")).join("");
// face + its framing hair edge, in today's frame-0 coordinates (inclusive)
const BOX={x0:+(process.env.X0??38),x1:+(process.env.X1??46),y0:+(process.env.Y0??25),y1:+(process.env.Y1??32)};
const SRC=0, src=T(SRC), a0=A(0);
function score(a,b,dx,dy,B){let s=0,n=0;for(let y=B.y0;y<=B.y1;y++)for(let x=B.x0;x<=B.x1;x++){n++;if(hex(px(a,x,y))===hex(px(b,x+dx,y+dy)))s++;}return s/n;}
const big={x0:34,x1:50,y0:18,y1:38};
const Tcols=new Set(),Acols=new Set();
for(let f=0;f<8;f++){const t=T(f),a=A(f);for(let i=0;i<88*88;i++){Tcols.add(hex(t.d.subarray(i*4,i*4+4)));Acols.add(hex(a.d.subarray(i*4,i*4+4)));}}
const report=[];const fixed=[],masks=[];
for(let f=0;f<8;f++){
  const a=A(f);
  // where is A's head this frame, relative to A frame 0 (whole head box)
  let bestR=[-1];for(let dy=-2;dy<=2;dy++)for(let dx=-1;dx<=1;dx++){const s=score(a0,a,dx,dy,big);if(s>bestR[0])bestR=[s,dx,dy];}
  const [,hx,hy]=bestR; // A_f(x+hx,y+hy) ~ A_0(x,y) ~ T0(x,y)
  const out={w:a.w,h:a.h,d:new Uint8Array(a.d)};const mask=new Uint8Array(88*88);let n=0;
  for(let y=BOX.y0;y<=BOX.y1;y++)for(let x=BOX.x0;x<=BOX.x1;x++){
    const tx=x,ty=y,ax=x+hx,ay=y+hy;const sv=px(src,tx,ty),av=px(a,ax,ay);
    if(sv[3]<128||av[3]<128)continue; // keep A's own outline / silhouette
    if(hex(sv)===hex(av))continue;
    out.d.set(sv,(ay*88+ax)*4);mask[ay*88+ax]=1;n++;}
  // every colour must already exist in today's or A's frames
  for(let i=0;i<88*88;i++){const k=hex(out.d.subarray(i*4,i*4+4));if(!Tcols.has(k)&&!Acols.has(k))throw "new colour "+k;}
  writePng(OUT+`out/frame_00${f}.png`,out);fixed.push(out);masks.push(mask);
  report.push(`frame ${f}: head offset (${hx},${hy}) vs frame 0, ${n} px changed`);
}
console.log(report.join("\n"));
// sheets
const z=12,H={w:18,h:18};
const heads=[0,1,2,3,4,5,6,7].map(f=>{const hy=f>=3&&f<=6?-1:0;const r={x0:33,y0:20+hy,w:H.w,h:H.h,z,grid:1};
  return [{...r,im:T(f),y0:20},{...r,im:A(f)},{...r,im:fixed[f]}];});
for(let i=0;i<8;i+=2)sheet(OUT+`sheet_heads_${i}${i+1}.png`,heads.slice(i,i+2));
const full=(z)=>[[0,1,2,3,4,5,6,7].map(f=>({im:T(f),x0:0,y0:0,w:88,h:88,z})),[0,1,2,3,4,5,6,7].map(f=>({im:fixed[f],x0:0,y0:0,w:88,h:88,z}))];
sheet(OUT+"sheet_full_1x.png",full(1));sheet(OUT+"sheet_full_2x.png",full(2));
sheet(OUT+"sheet_diff.png",[[0,1,2,3].map(f=>({im:A(f),x0:30,y0:16,w:24,h:24,z:6,mask:masks[f]})),[4,5,6,7].map(f=>({im:A(f),x0:30,y0:16,w:24,h:24,z:6,mask:masks[f]}))]);
// whole-image diff check: changed pixels outside the box?
let outside=0;for(let f=0;f<8;f++){const a=A(f);for(let y=0;y<88;y++)for(let x=0;x<88;x++){const ch=hex(px(a,x,y))!==hex(px(fixed[f],x,y));if(ch&&!masks[f][y*88+x])outside++;}}
console.log("changed outside mask:",outside);
