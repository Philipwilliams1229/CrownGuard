// Reads a chapter's hand-written waves for slips: a chaser (`>`) slower than what it should catch (the same pace is fine: it walks alongside), a healer not inside
// (`+`) a company, a raiser marching first, the same wave twice in a level, a foe of another army. Prints heads a level.
//   node scripts/player/lint.mjs [greenwood | rime | hollow | iron]
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const CH = process.argv[2] || "greenwood", { LEVELS } = await import("../../src/data/campaign.js");
const { TEXT } = await import(`../../src/data/waves-${CH}.js`), { partsOf } = await import("../../src/data/wave-lines.js"), { ENEMIES: E } = await import("../../src/data/enemies.js");
const M = await import("../../src/data/maps.js"), BEACH = (lv) => { M.selectRealm(lv.realm); return M.REALM.landings?.length; };
for (const [id, t] of Object.entries(TEXT)) {
  const L = t.trim().split("\n"), seen = new Set(), lv = LEVELS.find((l) => l.id === id), say = (what, i) => console.log(`  ${what}: ${id} wave ${i + 1}: ${L[i]}`);
  if (!lv || lv.window.count !== L.length) console.log(`  ${id}: ${L.length} lines for ${lv?.window.count} waves`);
  let heads = 0, most = 0;
  L.forEach((l, i) => {
    if (seen.has(l)) say("same wave twice", i); seen.add(l);
    const p = partsOf(l); let lead = p[0]; const n = p.reduce((a, q) => a + q.n, 0); heads += n; most = Math.max(most, n);
    p.forEach((q, j) => {
      if (E[q.t].faction !== lv?.chapter.faction) say(`${q.t} is not of this army`, i);
      if (E[q.t].raiseEvery && !j && p.length > 1) say("raiser first", i);
      if ((E[q.t].heal || E[q.t].healPct || E[q.t].setRange || E[q.t].wailEvery) && q.how !== "+") say("healer alone", i);
      if ((E[q.t].freezeEvery || E[q.t].bannerRange || E[q.t].sea) && !E[q.t].boss && q.how !== "+") say(`${q.t} not inside a company`, i);
      if (q.how === "~" && !BEACH(lv)) say("a ship and no beach", i);
      if (q.how === ">" && !E[q.t].airline && E[q.t].speed < E[lead.t].speed * 0.95) say("slow chaser", i);
      if (q.how !== "+" && q.how !== "~") lead = q;
    });
  });
  console.log(`${id}: ${L.length} waves, ${heads} heads, ${most} in the biggest`);
}
