// Before | after of any lab page, side by side and labelled: the standard way to show the owner a change.
//
// Two ways to get the "before":
//   base=<git ref>   the SAME page served from that ref's code (default mode for "my change vs the code before it").
//                    The ref is unpacked read-only with `git archive` into a temp folder (nothing in the repo
//                    changes, so artists may use it too), node_modules is linked in, and a second dev server runs
//                    there on `bport` with its own Vite cache; this script starts and stops it.
//   before=<page>    another page on the running dev server: a lab switch that turns the change off
//                    (e.g. ovh-millrace.html?...&pose=0 against &pose=1).
//
//   node scripts/before-after.mjs page="ovh-millrace.html?realm=ironford&faction=iron&x=300&y=200&w=150&h=110&zoom=3"
//        [base=HEAD | before="<page>"] [tag=name] [sel=canvas] [wait=done|<ms>] [full=1]
//        [labels="Before,After"] [port=5173] [bport=5174] [keep=1]
//
// `page` is the AFTER (the running dev server, `npm run dev`, must be up on `port`). The shot is the LAST element
// matching `sel` (default: the last canvas, which is what ovh-millrace.html appends when it is done without frames=),
// or the whole page with full=1. `wait=done` (default) waits for document.title === "DONE" (the labs' signal), up
// to 3 minutes; a number waits that many ms instead. Writes .shots/ba/<tag>_before.png, _after.png and _pair.png.
// keep=1 leaves the base's copy and its server running for the next call (same ref = no unpacking again).
// Needs Playwright (the cloud containers have it; the owner's Mac does not).
import { createRequire } from "node:module";
import { execSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const load = async () => {
  try { return await import("playwright"); } catch { /* not a project dependency */ }
  for (const root of ["/opt/node22/lib/node_modules/", "/usr/lib/node_modules/", "/usr/local/lib/node_modules/"]) {
    try { return createRequire(root)("playwright"); } catch { /* try the next */ }
  }
  throw new Error("playwright not found: open the two pages in a browser and compare by eye instead");
};
const { chromium } = await load();

const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return i < 0 ? [a, "1"] : [a.slice(0, i), a.slice(i + 1)]; }));
if (!arg.page) { console.error('usage: node scripts/before-after.mjs page="lab.html?..." [base=HEAD | before="lab.html?..."] [tag=name]'); process.exit(2); }
const PORT = Number(arg.port || 5173), BPORT = Number(arg.bport || 5174);
const TAG = (arg.tag || "ba").replace(/[^\w.-]/g, "_");
const [LB, LA] = (arg.labels || "Before,After").split(",");
const OUT = path.resolve(".shots/ba");
fs.mkdirSync(OUT, { recursive: true });
const strip = (p) => p.replace(/^\/+/, "");
const up = async (port) => { try { const r = await fetch(`http://localhost:${port}/`); return r.ok; } catch { return false; } };

if (!(await up(PORT))) { console.error(`no dev server on ${PORT}: start it (npm run dev) first`); process.exit(1); }

// ---- the "before" server: the base ref's code, unpacked read-only ----
let server = null, beforeUrl;
// the second server runs in its own process group (npx -> vite), stopped as a whole
const stop = () => { try { process.kill(-server.pid); } catch { /* gone */ } };
if (arg.before) beforeUrl = `http://localhost:${PORT}/${strip(arg.before)}`;
else {
  const ref = arg.base || "HEAD";
  const sha = execSync(`git rev-parse --short ${ref}`, { encoding: "utf8" }).trim();
  const dir = path.join(os.tmpdir(), `crownguard-before-${sha}`);
  if (!fs.existsSync(path.join(dir, "package.json"))) {
    fs.mkdirSync(dir, { recursive: true });
    execSync(`git archive ${sha} | tar -x -C "${dir}"`, { stdio: "inherit", shell: "/bin/bash" });
    fs.symlinkSync(path.resolve("node_modules"), path.join(dir, "node_modules"));
    console.log(`unpacked ${ref} (${sha}) into ${dir}`);
  }
  if (!(await up(BPORT))) {
    server = spawn("npx", ["vite", "--port", String(BPORT), "--strictPort"], { cwd: dir, env: { ...process.env, CG_VITE_CACHE: path.join(dir, ".vite-cache") }, stdio: "ignore", detached: true });
    for (let i = 0; i < 120 && !(await up(BPORT)); i++) await new Promise((r) => setTimeout(r, 500));
    if (!(await up(BPORT))) { console.error(`the base's server did not start on ${BPORT}`); stop(); process.exit(1); }
    if (arg.keep) server.unref();
  }
  beforeUrl = `http://localhost:${BPORT}/${strip(arg.page)}`;
  console.log(`before = ${ref} (${sha}) on port ${BPORT}`);
}
const afterUrl = `http://localhost:${PORT}/${strip(arg.page)}`;

// ---- shoot both ----
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1200 } });
p.on("pageerror", (e) => console.log(`  page error: ${e.message}`));
const shoot = async (url, file) => {
  await p.goto(url, { timeout: 180000 });
  if (!arg.wait || arg.wait === "done") await p.waitForFunction(() => document.title === "DONE", null, { timeout: 180000 }).catch(() => console.log(`  (no DONE from ${url}: shooting what is there)`));
  else await p.waitForTimeout(Number(arg.wait));
  if (arg.full) await p.screenshot({ path: file, fullPage: true });
  else {
    const els = await p.$$(arg.sel || "canvas");
    if (!els.length) throw new Error(`nothing matches "${arg.sel || "canvas"}" on ${url}`);
    await els[els.length - 1].screenshot({ path: file });
  }
};
const fb = path.join(OUT, `${TAG}_before.png`), fa = path.join(OUT, `${TAG}_after.png`), fp = path.join(OUT, `${TAG}_pair.png`);
await shoot(beforeUrl, fb);
await shoot(afterUrl, fa);

// ---- the pair, labelled (composed in the browser: no ImageMagick needed) ----
const uri = (f) => `data:image/png;base64,${fs.readFileSync(f).toString("base64")}`;
await p.setContent(`<body style="margin:0;background:#1d1f24"><div id="o" style="display:inline-flex;gap:8px;padding:8px;background:#1d1f24">
  ${[[LB, fb], [LA, fa]].map(([l, f]) => `<figure style="margin:0"><figcaption style="font:600 18px system-ui,sans-serif;color:#f2ead8;padding:2px 0 6px">${l}</figcaption><img src="${uri(f)}" style="display:block;image-rendering:pixelated"></figure>`).join("")}
</div></body>`);
await (await p.$("#o")).screenshot({ path: fp });
await b.close();
if (server && !arg.keep) stop();
console.log(`wrote ${path.relative(process.cwd(), fp)} (+ _before / _after)`);
