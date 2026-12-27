---
name: concept-round
description: Run a Crownguard art concept round (wide A/B/C options, then narrowing rounds) from brief to a published private Artifact page with playing loops and an ask for the owner's pick. Use when the owner wants ideas, options, concepts or variations drawn for a figure, effect, hall or scenery piece before anything is built into the game.
---

# A concept round, start to finish

The owner judges looks; you (the lead) run the round and only show checked, finished work. The rules
behind each step live in `notes/how-we-work.md` ("Who does what", "The concept loop that works") and
`art/STYLE-GUIDE.md`; what was already offered and turned down is in the topic's own notes file (`notes/effects.md`,
`notes/halls-look.md`, `notes/boards-and-scenery.md`, `notes/figures.md`, `notes/foes-look.md`: read it before the brief); this is the order to do them in. Talk to the owner in plain words.

## 1. Brief
- Read the thing as it is today, whole (its file, its clips, its labs), and render TODAY's frames. Name
  what is weak about it in your own words: that goes in the brief and on the page.
- If the owner gave or can give a reference picture, save it in `art/briefs/ref/` and brief what to copy
  and what was already turned down. Inspiration from a film or game: take only what the real thing has
  (a real eagle, real fire), never that work's own character design.
- Write `art/briefs/<round>.md`: the ask in the owner's words, today's weak spots, one paragraph per option,
  what every option must keep (size rulings, colours, one sun, outline C), the files each artist owns, how
  to render and look, the budget (about 50 tool calls a wide option, 20-35 a variation), and "Before you
  report" (every frame, zoom AND game size, WEAK named plainly). Later asks go in as new sections of the
  same brief, dated.

## 2. One artist per option, all at once
- Each option is ONE file of its own (`concept/<round>-<x>.js`), usually a whole copy of the real figure
  with only the part in question redrawn, so a pick later drops straight in. Never edit `src/` in a round.
- Spawn one `subagent_type: "artist"` per option, in ONE message, `run_in_background`. Wide rounds: the
  owner likes two Opus + one Fable (`model`). New drawings go to Opus; Sonnet keeps first fix passes.
- Narrowing rounds (the owner picked one and named a change): copy the pick into 2-3 files, one dial each.
  Still ONE AGENT PER VERSION in parallel: the picked option's artist (resume it with SendMessage) takes the
  HARDEST variation; fresh artists start from the picked file with its artist's last report as a handover
  note. A round that only fine-tunes one dial stays with the one artist.
- Independent asks in the same round (a head while the wings are redrawn) get their own artists and files.
- While they work: build the page (step 4) with TODAY so it is ready.

## 3. Check, then Fable on any weak spot
- Render every report yourself (crops at zoom, and the 1x strip) and look before believing it.
- Any WEAK the artists or you name goes to ONE `subagent_type: "advisor"`, `model: "fable"` question
  with the shots, asking for a concrete recipe per file. The artists apply it in `-fix` copies (keep the
  originals) and the page shows BOTH, weak and fixed, side by side. Only what Fable could not fix goes to
  the owner, labelled weak.
- A usage-limit cut: resume each artist with SendMessage and a small budget; never start fresh.

## 4. The page
- Strips: 1-art-px frames left to right per clip, `.shots/<prefix>_<tag>_<clip>.png`, plus
  `<prefix>_<tag>_meta.json` (`{ clips: { <clip>: { w, h, n, ms } } }`). `scripts/gryphon-wings-render.mjs`
  writes these for a pix figure (any module path: `mod=concept/<file>.js tag=<t>`); give a new kind of
  concept a renderer that writes the same.
- `notes.json` in your scratchpad: title, h1, intro, footer, prefix, clips (`[{ key, label, hold }]`, the
  first is the big loop), options (`tag, name, short, desc, weak[]`). The FIRST option is TODAY on a wide
  round, the owner's pick as they saw it on a narrowing round. Plain words: what was drawn, what changed,
  what is weak.
- `node scripts/concept-page.mjs notes=<dir>/notes.json out=<dir>/index.html` builds one self-contained
  page (frames inside it as data URIs; files beside a page have failed to load before): the options side
  by side playing, a speed (game / slow / paused) and clip switch, and per option a big loop, every other
  clip, game-size loops and every frame.
- **Comment boxes** (owner, 2026-12-23): `python3 scripts/page-comments.py in=<page> out=<page> sel=<the option blocks>
  pick=<same>` puts one under each option (declare `comments` and `db` on the page before publishing that version).
- Look at it served (`python3 -m http.server <port>` in that dir, the built-in browser in its own tab):
  it plays, no console errors, narrow width fine. Stop the server after.

## 5. Publish and ask
- `publish_files` with the one `index.html`, a new private Artifact per round ("Crownguard <Thing>
  Concepts", "..., Round 2"), icon one generic word. Give the owner the link, two or three lines per
  option, your recommendation, and ONE question: which pick (and what to change).
- Note the round in the topic's file in `notes/` (a dated paragraph: files, brief, slug, picks so far) and keep the brief
  current. Commit only if asked; never push from a round.
