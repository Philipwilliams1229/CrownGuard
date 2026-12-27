import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { sheetPacks } from "./scripts/lib/sheet-packs.mjs";

// Dev-only: POST /__shot?name=foo with a base64 PNG body writes .shots/foo.png,
// so the lab pages (shots.html, scene.html) can hand frames straight to disk.
const shotSink = {
  name: "shot-sink",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/__shot", (req, res) => {
      const name = new URL(req.url, "http://x").searchParams.get("name") || "shot";
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        const dir = path.resolve(".shots");
        fs.mkdirSync(dir, { recursive: true });
        const b64 = body.replace(/^data:image\/png;base64,/, "");
        fs.writeFileSync(path.join(dir, name.replace(/[^\w.-]/g, "_") + ".png"), Buffer.from(b64, "base64"));
        res.end("ok");
      });
    });
  },
};

// POST /__perf with a JSON body appends one line to .shots/perf.jsonl (the phone's slow-level test,
// src/dev/repro.js, reports there).
const perfWrite = (req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const dir = path.resolve(".shots");
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, "perf.jsonl"), body.replace(/\n/g, " ") + "\n");
    res.end("ok");
  });
};
// (also on `vite preview`, for a test build made with VITE_REPRO=1)
const perfSink = {
  name: "perf-sink",
  configureServer(server) { server.middlewares.use("/__perf", perfWrite); },
  configurePreviewServer(server) { server.middlewares.use("/__perf", perfWrite); },
};

// The version shown on the title screen (ui/BuildTag.jsx): the day, a build
// number that counts the commits made that day (build 1, build 2, ... and
// back to 1 tomorrow; a * when the tree has uncommitted work on top), a time
// stamp, the package version and the short hash. A build writes it into its
// page (__BUILD__, below); the dev server answers GET /__version fresh on every page
// load, with the time of the newest edit under src/ (or the last commit, if
// later), so a refresh that picked up new work is visible.
const git = (cmd) => { try { return execSync(`git ${cmd}`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };
const pkgVersion = JSON.parse(fs.readFileSync("package.json", "utf8")).version;
const buildInfo = () => {
  const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
  return {
    version: pkgVersion,
    today: Number(git(`rev-list --count --since=${midnight.toISOString()} HEAD`)) || 0,
    committed: (Number(git("log -1 --format=%ct")) || 0) * 1000,
    hash: git("rev-parse --short HEAD"),
    dirty: git("status --porcelain").length > 0,
  };
};
const newestEdit = (dir) => {
  let t = 0;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, f.name);
    t = Math.max(t, f.isDirectory() ? newestEdit(full) : fs.statSync(full).mtimeMs);
  }
  return t;
};
const versionSink = {
  name: "version-sink",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/__version", (req, res) => {
      res.setHeader("content-type", "application/json");
      res.setHeader("cache-control", "no-store");
      res.end(JSON.stringify({ ...buildInfo(), edited: newestEdit("src") }));
    });
  },
};

// The build's stamp, written into the built page (window.__BUILD__, read by native/fresh.js, crashlog.js and
// ui/BuildTag.jsx) and beside it as version.json, which fresh.js reads at launch to spot an old cached copy. Never into
// the script: its files are named by what is in them, so a push that changes no code must leave every name as it was,
// or every player fetches the whole game again for a stamp.
const BUILD = { ...buildInfo(), built: Date.now() };
const versionFile = {
  name: "version-file",
  apply: "build",
  generateBundle() {
    this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ built: BUILD.built, hash: BUILD.hash }) });
  },
  transformIndexHtml: () => [{ tag: "script", children: `window.__BUILD__ = ${JSON.stringify(BUILD)};`, injectTo: "head" }],
};

// What a push seldom touches, in chunks of their own whose names then stay as they are: React, and the drawings (the
// sculpted figures and halls, the sheets' numbers, the old sprites, the music). A changed line of the game's own code brings
// down only the game's own code. A chunk that leaned back on the rest would load in a circle and break the order the stores
// and painters start in, so a drawing goes only when everything it imports, all the way down, goes with it.
const DRAWN = /\/src\/(render\/pix\/(fig-|hall-|bird-|proj-|beast|bowlayers|new(heroes|foes|units|halls)\/|sheetdata|pix\.|rig\.)|render\/folk-|sprites\/|audio\/tracks\/|data\/(sun|constants)\.)/;
const closed = new Map();
const chunkOf = (id, { getModuleInfo }) => {
  if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react";
  const whole = (m, seen = new Set()) => { if (seen.has(m)) return true; seen.add(m); return DRAWN.test(m) && (getModuleInfo(m)?.importedIds || []).every((x) => whole(x, seen)); };
  if (!closed.has(id)) closed.set(id, whole(id));
  return closed.get(id) ? "drawings" : undefined;
};

// The game's script and its stylesheet, asked for by the page itself (built page only). main.jsx imports them,
// but only after version.json has answered (up to 2 s), with nothing coming down meanwhile. A preload fetches and never
// runs, so the save is still put back before any store reads it (keep.js, saveSlots.js); on a page from before a push
// the missing file fires index.html's rescue a little sooner. At LOW priority: 4 MB asked for as eagerly as the rest
// holds up version.json, whose 2 s then ran out at 4 Mbit/s, so a stale page was never found out (fresh.js).
// (The sheets' packs are NOT asked for here: a link that fails under assets/ is index.html's sign of a stale page.)
const bootPreload = {
  name: "boot-preload",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle }) {
      const boot = Object.values(bundle || {}).find((c) => c.type === "chunk" && /\/src\/boot\.jsx$/.test(c.facadeModuleId || ""));
      if (!boot) throw new Error("boot-preload: no chunk for src/boot.jsx");
      const link = (attrs, file) => ({ tag: "link", attrs: { ...attrs, crossorigin: true, href: `./${file}` }, injectTo: "head" });
      const scripts = [boot.fileName, ...boot.imports.filter((f) => !bundle[f]?.isEntry)];
      return [...scripts.map((f) => link({ rel: "modulepreload", fetchpriority: "low" }, f)), ...[...(boot.viteMetadata?.importedCss || [])].map((f) => link({ rel: "preload", as: "style" }, f))];
    },
  },
};

// The built script is plain ASCII (other letters written as escapes). A browser holds a script with even one letter past
// Latin-1 at two bytes a letter, for as long as the page lives: 19.5 MB for the game's file, 10.8 this way (measured in
// Chromium, 2026-12-27; the file is 1.5% bigger to download). The strings the game reads are the same.
const asciiScript = { name: "ascii-script", apply: "build", config: () => ({ esbuild: { charset: "ascii" } }) };

// "Play offline" (src/native/offline.js): after a build, write dist/sw.js, a service worker that saves every file
// the build made (listed here, so a hashed asset is never missed) and serves them when the network can't. Pages
// (index.html, any ?v=) come from the network first, so an online player still gets each push at once; version.json
// is never touched (native/fresh.js asks the network). Only a player who turns the setting on ever registers it.
// A new build fetches only what changed: FILES gives each file the hash of its contents, and one that a finished older
// copy on the device already holds, byte for byte (hashed there again, never taken on trust), is carried over.
const SW = (built, files) => `// GENERATED by vite.config.js (offlineWorker): the "Play offline" setting's service worker.
const CACHE = "cg-offline-${built}";
const DONE = "__cg_offline_complete__";
const FILES = ${JSON.stringify(files)};
const stamp = async (r) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", await r.arrayBuffer()))].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
// the files a finished older copy holds unchanged: { file: that copy }
async function held() {
  const olds = [], has = {};
  for (const k of await caches.keys()) if (k.startsWith("cg-offline-") && k !== CACHE) { const o = await caches.open(k); if (await o.match(DONE)) olds.push(o); }
  for (const f of Object.keys(FILES)) for (const o of olds) {
    const r = !has[f] && (await o.match(f, { ignoreVary: true }));
    if (r && (await stamp(r)) === FILES[f]) has[f] = o;
  }
  return has;
}
// save every file (what changed is fetched first, the rest carried over after), then the marker (all or nothing: one
// failed file saves nothing)
async function fill() {
  const c = await caches.open(CACHE);
  if (await c.match(DONE)) return;
  const has = await held().catch(() => ({}));   // (the older copy can't be read: fetch it all)
  // (past every cache, but for assets/: those names carry their contents' hash, and the page has just fetched them)
  await c.addAll(Object.keys(FILES).filter((f) => !has[f]).map((f) => new Request(f, { cache: f.startsWith("./assets/") ? "default" : "reload" })));
  for (const f in has) await c.put(f, await has[f].match(f, { ignoreVary: true }));
  await c.put(DONE, new Response("${built}"));
}
self.addEventListener("install", (ev) => { ev.waitUntil(fill().then(() => self.skipWaiting())); });
// the page asks again when the switch is turned back on (an already-installed worker gets no new install)
self.addEventListener("message", (ev) => { if (ev.data === "cg-fill") ev.waitUntil(fill().catch(() => {})); });
self.addEventListener("activate", (ev) => {
  ev.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("cg-offline-") && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
const fromCache = async (req, opts) => {
  try { return await (await caches.open(CACHE)).match(req, { ignoreVary: true, ...opts }); } catch { return undefined; }
};
self.addEventListener("fetch", (ev) => {
  const req = ev.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || /\\/version\\.json$/.test(url.pathname)) return;
  if (req.mode === "navigate") {
    ev.respondWith((async () => {
      const saved = () => fromCache(req, { ignoreSearch: true }).then((r) => r || fromCache("./")).then((r) => r || fromCache("./index.html"));
      try {
        const r = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 6000))]);
        if (r.ok || r.type === "opaqueredirect") return r;
        return (await saved()) || r;
      } catch {
        return (await saved()) || Response.error();
      }
    })());
    return;
  }
  ev.respondWith((async () => (await fromCache(req)) || fetch(req))());
});
`;
let outDir = "dist";
const offlineWorker = {
  name: "offline-worker",
  apply: "build",
  configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
  closeBundle() {
    if (!fs.existsSync(outDir)) return;   // (a build that failed wrote nothing: its own error is the one to show)
    const files = {};
    const stamp = (p) => createHash("sha256").update(fs.readFileSync(p)).digest("hex").slice(0, 16);
    const walk = (dir, rel) => {
      for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
        const r = rel ? `${rel}/${f.name}` : f.name;
        if (f.isDirectory()) walk(path.join(dir, f.name), r);
        else if (!/^(sw\.js|version\.json|vp\.html|vp\.webmanifest)$/.test(r) && !/^fonts\/.*\.txt$/i.test(r)) files["./" + r] = stamp(path.join(dir, f.name));
      }
    };
    walk(outDir, "");
    // Every file below the pages gets a date made from what is in it. A server that names a file's version by its date and
    // size (nginx's way, and GitHub Pages' stamps look like it) then says "unchanged" of one a push did not touch, instead
    // of sending it again because the whole site was unpacked anew. A server that keeps its own dates loses nothing by it.
    for (const [f, h] of Object.entries(files)) if (f.split("/").length > 2) { const t = 1e9 + parseInt(h.slice(0, 7), 16); fs.utimesSync(path.join(outDir, f), t, t); }
    files["./"] = files["./index.html"];
    fs.writeFileSync(path.join(outDir, "sw.js"), SW(BUILD.built, files));
  },
};

// Vite config: enables React support (JSX) for the dev server and build.
// base "./" makes every asset path relative, so the built game runs from
// any folder or subpath — including GitHub Pages at /CrownGuard/.
export default defineConfig({
  base: "./",
  // a second dev server (a worktree with a symlinked node_modules) must keep its own cache, or it
  // rewrites the shared node_modules/.vite under the main one: CG_VITE_CACHE=<dir> npm run dev
  ...(process.env.CG_VITE_CACHE ? { cacheDir: process.env.CG_VITE_CACHE } : {}),
  plugins: [sheetPacks, react(), shotSink, perfSink, versionSink, versionFile, bootPreload, asciiScript, offlineWorker],
  build: { rollupOptions: { output: { manualChunks: chunkOf } } },
  // lab screenshots land in .shots/; a write there must not reload every page
  server: { watch: { ignored: ["**/.shots/**"] } },
});
