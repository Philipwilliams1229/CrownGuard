#!/usr/bin/env python3
"""Put a comment box under every character / option of a review page (owner, 2026-12-23: "a way to comment directly under
each character section"). Run it on a finished, self-contained page, then publish the result:

  python3 scripts/page-comments.py in=<page.html> out=<page.html> sel="section, .opt" pick=".opt" skip="What it does|^Today"

sel   the parts of the page that get a box (one that holds another match is left out: the inner ones get theirs)
pick  the parts that are options to choose between: their quick button reads "Pick this one", not "Looks good"
skip  headings (a regex, matched on the part's first h2 / h3) that get no box

A box's key is its heading, so keep headings the same when a page is republished and old notes stay in place.
The page must DECLARE {"comments": {}, "db": {}} (declare_capabilities) BEFORE the version with the boxes is published.
A sent note does two things: it is a comment sent to Claude (it wakes the chat that published or watches the page), and it
is kept in the page's db collection "feedback" ({ key, name, text, pick, at, done, reply }), shown under its part. To answer
one: db_write a merge of { reply: "...", done: true } on its document (with ifVersion), so the answer shows on the page.
"""
import json, re, sys
from pathlib import Path
q = dict(a.split("=", 1) for a in sys.argv[1:])
page = Path(q["in"]).read_text()
opts = json.dumps({"sel": q.get("sel", "section"), "pick": q.get("pick", ""), "skip": q.get("skip", "")}).replace("<", "\\u003c")
BOX = r"""
<!-- comment boxes: scripts/page-comments.py -->
<style>
.cgn{margin:14px 0 4px;padding:12px;border-radius:10px;background:#12151d;color:#efe9d8;font:16px/1.45 system-ui,sans-serif;max-width:720px;text-align:start}
.cgn *{box-sizing:border-box}.cgn label{display:block;font-weight:600;margin-bottom:6px}
.cgn textarea{width:100%;min-height:72px;padding:10px;border-radius:8px;border:1px solid #566080;background:#fbf8ee;color:#1b1b1b;font:16px/1.4 system-ui,sans-serif;resize:vertical}
.cgn .r{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}
.cgn button{min-height:44px;padding:8px 16px;border-radius:8px;border:0;font:600 16px system-ui,sans-serif;background:#e0b04a;color:#1b1b1b;cursor:pointer}
.cgn button.q{background:#3a4258;color:#fff}.cgn button:disabled{opacity:.5}.cgn button:focus-visible,.cgn textarea:focus-visible{outline:3px solid #8fc4ff;outline-offset:2px}
.cgn .s{font-size:14px;color:#cfc8b4}.cgn .n{color:#efe9d8;font-size:16px;margin:0 0 8px;padding:8px 10px;border-radius:8px;background:#262c3b;white-space:pre-wrap;overflow-wrap:anywhere}
.cgn .n small{display:block;color:#a9b0c4;font-size:13px}.cgn .n .a{margin-top:6px;padding-top:6px;border-top:1px solid #465069;color:#bfe3b0}
</style>
<script>{
const O = __OPTS__, LS = 'cgn:' + document.title, boxes = new Map(); let db = null, cm = null, ready = false;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
let drafts = {}; try { drafts = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch {}
const keep = () => { try { localStorage.setItem(LS, JSON.stringify(drafts)); } catch {} };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const make = (host, key, name, pick) => {
  const b = el('div', 'cgn'), list = el('div'), id = 'cgn-' + key, lab = el('label', '', key === 'whole-page' ? 'Anything else?' : 'Your comment on ' + name), ta = el('textarea');
  lab.htmlFor = ta.id = id; ta.placeholder = 'What you like, or what to change'; ta.value = drafts[key] || '';
  const row = el('div', 'r'), send = el('button', '', 'Send comment'), ok = el('button', 'q', pick ? 'Pick this one' : 'Looks good'), st = el('span', 's'); st.setAttribute('role', 'status');
  send.type = ok.type = 'button'; row.append(send); if (key !== 'whole-page') row.append(ok); row.append(st);
  b.append(list, lab, ta, row); host.append(b);
  const x = { key, name, b, list, ta, st, btns: [send, ok], pick }; boxes.set(key, x);
  ta.oninput = () => { drafts[key] = ta.value; keep(); };
  send.onclick = () => post(x, false); ok.onclick = () => post(x, true);
};
const post = async (x, quick) => {
  const typed = x.ta.value.trim(); if (!typed && !quick) { x.st.textContent = 'Write something first.'; x.ta.focus(); return; }
  if (!ready) { x.st.textContent = 'Still connecting, try again in a moment. Your words are kept.'; return; }
  const text = [quick ? (x.pick ? 'Pick this one.' : 'Looks good.') : '', typed].filter(Boolean).join(' ');
  x.btns.forEach((b) => b.disabled = true); x.st.textContent = 'Sending...'; let saved = false, told = false;
  if (db) try { await db.collection('feedback').add({ key: x.key, name: x.name, text, pick: !!quick, at: Date.now(), done: false }); saved = true; } catch {}
  if (cm) try { const anchor = await cm.anchorFor(x.b), msg = '[' + x.name + '] ' + text;
    if (await cm.canSendToClaude() === 'available') { await cm.sendToClaude({ anchor, text: msg }); told = true; } else { await cm.create({ anchor, text: msg }); saved = true; } } catch {}
  x.btns.forEach((b) => b.disabled = false);
  if (saved || told) { x.ta.value = ''; delete drafts[x.key]; keep(); }
  x.st.textContent = told ? 'Sent to Claude.' : saved ? 'Saved. Tell Claude in the chat that you left comments.' : 'Not sent. Your words are still here: try again, or paste them in the chat.';
};
const all = [...document.querySelectorAll(O.sel)], skip = O.skip ? new RegExp(O.skip, 'i') : null;
for (const p of all) {
  if (all.some((o) => o !== p && p.contains(o))) continue;
  const h = p.querySelector('h2,h3'), name = (h ? h.textContent : 'this part').trim(); if (skip && skip.test(name)) continue;
  let key = slug(name) || 'part'; while (boxes.has(key)) key += '-x';
  make(p, key, name, !!O.pick && p.matches(O.pick));
}
const end = el('div'); end.style.padding = '0 18px 28px'; document.body.append(end); make(end, 'whole-page', 'the whole page', false);
const show = (docs) => { for (const x of boxes.values()) { const ns = docs.filter((d) => d.key === x.key).sort((a, b) => a.at - b.at); x.list.replaceChildren(...ns.map((d) => {
  const n = el('div', 'n', String(d.text || '')); n.prepend(el('small', '', (Number(d.at) ? new Date(Number(d.at)).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'You') + (d.done ? ' · done' : '')));
  if (d.reply) n.append(el('div', 'a', 'Claude: ' + d.reply)); return n; })); } };
(async () => {
  for (let i = 0; i < 150 && !window.claude?.use; i++) await new Promise((r) => setTimeout(r, 100));
  const use = async (n) => { try { return await window.claude.use(n); } catch { return null; } };
  if (window.claude?.use) await Promise.race([Promise.all([use('db').then((v) => { db = v; if (v) ready = true; }), use('comments').then((v) => { cm = v; })]), new Promise((r) => setTimeout(r, 15000))]);
  ready = true;
  if (db) db.collection('feedback').onSnapshot((s) => show(s.docs.map((d) => d.data()).filter(Boolean)), () => {});
})();
window.claude?.hot?.snapshot?.(() => ({ drafts }));
window.claude?.hot?.ready?.((d) => { for (const k in d?.drafts || {}) { const x = boxes.get(k); if (x && !x.ta.value) { x.ta.value = drafts[k] = d.drafts[k]; } } });
}</script>
"""
page = re.sub(r"\n<!-- comment boxes: scripts/page-comments\.py -->.*?</script>\n", "", page, flags=re.S)   # run twice: the old boxes go
if 'name="claude:search"' not in page:
    page = page.replace("</title>", '</title>\n<meta name="claude:search" content="Review page of pixel-art characters for a tower defense game: each one shown at several sizes and angles, some moving, with a comment box and a quick approve or pick button under each.">', 1)
i = page.rindex("</body>")
Path(q["out"]).write_text(page[:i] + BOX.replace("__OPTS__", opts) + page[i:])
print(q["out"], len(page) // 1024, "KB")
