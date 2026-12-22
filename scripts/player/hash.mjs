// Are the waves outside my chapter still exactly what they were? Prints hashes of every other chapter and of Free Play.
//   node scripts/player/hash.mjs <repo root> <chapter to leave out>     (run on the old tree, git archive, and the new; compare)
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};const R=process.argv[2]+"/src/data/";
const M=await import(R+"maps.js"),F=await import(R+"factions.js"),W=await import(R+"waves.js"),{LEVELS}=await import(R+"campaign.js"),{createHash}=await import("node:crypto");
const all=[];for(const l of LEVELS){if(l.chapter.id===process.argv[3])continue;M.selectRealm(l.realm);F.selectFaction(l.chapter.faction);W.setWaveWindow(l.window);for(let w=1;w<=l.window.count+10;w++)all.push(W.waveSpec(w).map(g=>[...g,g.amid,g.clock,g.landing]),W.waveHpMult(w),W.waveBonus(w))}
const n=all.length;W.setWaveWindow(null);for(const f of ["greenwood","iron","hollow","rime"]){F.selectFaction(f);for(let w=1;w<=80;w++)all.push(W.waveSpec(w),W.waveHpMult(w),W.waveBonus(w))}
console.log(LEVELS.length,n,all.length,createHash("md5").update(JSON.stringify(all)).digest("hex"));
