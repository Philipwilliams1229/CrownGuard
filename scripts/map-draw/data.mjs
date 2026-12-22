globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};const b=new URL('../../src/',import.meta.url).href;
const c=await import(b+'data/campaign.js'),m=await import(b+'data/maps.js'),p=await import(b+'engine/path.js'),t=await import(b+'data/terrain.js'),k=await import(b+'data/constants.js');
const r1=v=>Math.round(v);const out=c.CHAPTERS[0].levels.map(l=>{const R=m.selectRealm(l.realm);const raw=R.path.map(([a,z])=>[r1(k.tileX(a)),r1(k.tileY(z))]);const f=p.PTS[0],e=p.PTS.at(-1);raw[0]=f.map(r1);raw[raw.length-1]=e.map(r1);
return {id:l.id,name:l.name,w:R.road||'wide',road:raw,len:r1(p.TOTAL_LEN),lanes:!R.road,ponds:(R.ponds||[]).map(o=>[o.x,o.y,o.w/2,o.h/2]),rivers:(R.rivers||[]).map(v=>({w:v.w,p:v.pts.map(([a,z])=>[r1(k.tileX(a)),r1(k.tileY(z))])})),coast:!!R.coast}});
console.log(JSON.stringify(out));
