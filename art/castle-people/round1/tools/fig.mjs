// fig.mjs: one frame of a crew figure on transparent, 1 art px. node fig.mjs fig clip frame variant out
import fs from "node:fs"; import { execFileSync } from "node:child_process";
const ROOT="/home/user/CrownGuard"; const [,,name,clip,fr,variant,out]=process.argv;
const { Pix } = await import(ROOT+"/src/render/pix/pix.js"); const { frameAt } = await import(ROOT+"/src/render/pix/rig.js");
const fig=await import(`${ROOT}/src/render/pix/fig-${name}.js`); const c=fig.CLIPS[clip]; if(!c){console.log(name,"clips:",Object.keys(fig.CLIPS));process.exit()}
const f=+fr, F=frameAt(c,f,fig.BONES), p=new Pix(fig.BOX.w,fig.BOX.h,fig.BOX.ox,fig.BOX.oy);
const info=fig.draw(p,F,{flip:false,variant:variant==="-"?"":variant})||{}; const img=p.resolve({flip:false,lights:[]});
if(fig.fx&&process.argv[7]!=="nofx"){}
fs.writeFileSync(out+".rgba",Buffer.from(img.data)); execFileSync("convert",["-size",`${img.w}x${img.h}`,"-depth","8","rgba:"+out+".rgba",out]); fs.unlinkSync(out+".rgba"); console.log(name,clip,img.w,img.h,Object.keys(fig.CLIPS).join());
