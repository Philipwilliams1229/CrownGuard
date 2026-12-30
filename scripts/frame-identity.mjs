// Whole battles hashed, picture and game state, on one server or two (frame-identity.html says what is in a case).
//   CG_DEV=<server with the code before> node scripts/frame-identity.mjs save=old.json      once
//   node scripts/frame-identity.mjs against=old.json [cases=0,1,2] [at=3]                   after each change; exit 1 if any hash differs
// `at` pages at a time. The server before is a git worktree with its own port and CG_VITE_CACHE, and frame-identity.html copied into it.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const A = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return [a.slice(0, i), a.slice(i + 1)]; }));
const NEW = process.env.CG_DEV || "http://127.0.0.1:5173", b = await chromium.launch(), errs = new Set();
const one = async (server, n) => { const p = await (await b.newContext({ viewport: { width: 400, height: 300 } })).newPage(); p.on("pageerror", (e) => errs.add(e.message)); p.on("console", (m) => m.type() === "error" && errs.add(m.text().slice(0, 200)));
  await p.goto(`${server}/frame-identity.html?case=${n}`); await p.waitForFunction(() => window.__out, null, { timeout: 170000 }); const o = await p.evaluate(() => window.__out); await p.context().close(); return o; };
const cases = (A.cases || "0,1,2,3,4,5,6,7,8,9").split(",").map(Number), jobs = [...cases], old = A.against ? JSON.parse(readFileSync(A.against, "utf8")) : null, got = A.save && existsSync(A.save) ? JSON.parse(readFileSync(A.save, "utf8")) : {};
const line = (o) => o.error || o.snaps.map((v) => `${v.px}/${v.st}`).join(" ");
let bad = 0;
const next = async () => { for (let n; (n = jobs.shift()) != null;) {
  const x = got[n] = await one(NEW, n), y = old?.[n], same = !y || line(x) === line(y);
  if (!same || x.error) bad++;
  console.log(!y ? "    " : same ? "same" : "DIFF", n, x.name, `(${x.put} halls, ${x.snaps?.map((v) => v.foes).join("/")} foes, ${x.ms}${y ? " | before " + y.ms : ""} ms)`);
  if (!same || !y) console.log("  now    " + line(x)); if (!same) console.log("  before " + line(y));
} };
await Promise.all(Array.from({ length: +(A.at || 3) }, next));
if (A.save) writeFileSync(A.save, JSON.stringify(got));
for (const e of errs) console.log("page:", e); await b.close(); process.exit(bad ? 1 : 0);
