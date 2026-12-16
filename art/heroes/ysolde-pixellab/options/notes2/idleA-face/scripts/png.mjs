import zlib from "zlib"; import fs from "fs";
export function readPng(p){const b=fs.readFileSync(p);let o=8,w,h,ct,bd,idat=[],plte,trns;
while(o<b.length){const len=b.readUInt32BE(o),t=b.toString("ascii",o+4,o+8),d=b.subarray(o+8,o+8+len);o+=12+len;
if(t==="IHDR"){w=d.readUInt32BE(0);h=d.readUInt32BE(4);bd=d[8];ct=d[9];if(d[12])throw"interlace";}
else if(t==="IDAT")idat.push(d);else if(t==="PLTE")plte=d;else if(t==="tRNS")trns=d;}
if(bd!==8&&ct!==3)throw"bitdepth "+bd;const ch={6:4,2:3,0:1,4:2,3:1}[ct];const raw=zlib.inflateSync(Buffer.concat(idat));
const stride=ct===3?Math.ceil(w*bd/8):w*ch,out=new Uint8Array(w*h*4);let prev=new Uint8Array(stride);
for(let y=0;y<h;y++){const f=raw[y*(stride+1)],line=raw.subarray(y*(stride+1)+1,(y+1)*(stride+1)),cur=new Uint8Array(stride);
for(let i=0;i<stride;i++){const bpp=ct===3?1:ch;const a=i>=bpp?cur[i-bpp]:0,up=prev[i],c=i>=bpp?prev[i-bpp]:0;let v=line[i];
if(f===1)v+=a;else if(f===2)v+=up;else if(f===3)v+=(a+up)>>1;else if(f===4){const pp=a+up-c,pa=Math.abs(pp-a),pb=Math.abs(pp-up),pc=Math.abs(pp-c);v+=pa<=pb&&pa<=pc?a:pb<=pc?up:c;}cur[i]=v&255;}
for(let x=0;x<w;x++){const q=(y*w+x)*4;let r,g,bb,al=255;
if(ct===6){[r,g,bb,al]=cur.subarray(x*4,x*4+4)}else if(ct===2){[r,g,bb]=cur.subarray(x*3,x*3+3)}else if(ct===0){r=g=bb=cur[x]}else if(ct===4){r=g=bb=cur[x*2];al=cur[x*2+1]}else{const i=bd===8?cur[x]:(cur[(x*bd)>>3]>>(8-bd-((x*bd)&7)))&((1<<bd)-1);r=plte[i*3];g=plte[i*3+1];bb=plte[i*3+2];al=trns&&i<trns.length?trns[i]:255}
out[q]=r;out[q+1]=g;out[q+2]=bb;out[q+3]=al;}prev=cur;}
return {w,h,d:out};}
const crcT=new Int32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c;});
function crc(buf){let c=-1;for(const x of buf)c=crcT[(c^x)&255]^(c>>>8);return (c^-1)>>>0;}
function chunk(t,d){const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t,"ascii"),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c]);}
export function writePng(p,img){const {w,h,d}=img;const raw=Buffer.alloc(h*(w*4+1));for(let y=0;y<h;y++){raw[y*(w*4+1)]=0;Buffer.from(d.buffer,d.byteOffset+y*w*4,w*4).copy(raw,y*(w*4+1)+1);}
const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=6;
fs.writeFileSync(p,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",ih),chunk("IDAT",zlib.deflateSync(raw)),chunk("IEND",Buffer.alloc(0))]));}
export const blank=(w,h)=>({w,h,d:new Uint8Array(w*h*4)});
