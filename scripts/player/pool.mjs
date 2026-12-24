import { Worker } from "node:worker_threads";
import os from "node:os";
export const pool = (n = Math.min(4, os.cpus().length)) => {
  const queue = [], idle = [], all = [];
  const pump = () => { while (idle.length && queue.length) { const w = idle.pop(), j = queue.shift(); w.job = j; w.postMessage(j.msg); } };
  for (let i = 0; i < n; i++) {
    const w = new Worker(new URL("./worker.mjs", import.meta.url)); all.push(w); idle.push(w);
    w.on("message", (r) => { const j = w.job; w.job = null; idle.push(w); if (r.error) j.no(new Error(r.error)); else j.yes(r); pump(); });
    w.on("error", (e) => { console.error(e); process.exit(1); });
  }
  return { run: (msg, first = false) => new Promise((yes, no) => { queue[first ? "unshift" : "push"]({ msg, yes, no }); pump(); }), close: () => all.forEach((w) => w.terminate()) };
};
