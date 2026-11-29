# The heroes at 3x: the "hero portrait" figures (brief, 2026-11-29)

The owner wants higher-quality versions of the five heroes, for the home screen (the Honor Guard mockup,
`home-mock.html`, today uses the board figures blown up by whole pixels) and for the story's comic panels
(`art/STORY.md`, `art/story/`). The same figures will serve both.

## The owner's decisions

- **Size: 3x the board figure**, about 170 art pixels tall (a board hero is ~56). Real faces and
  expressions, still chunky pixel art in the game's style: the one-pixel tinted outline ("outline C"),
  ONE sun from the upper left, the palette and shading rules of `art/STYLE-GUIDE.md` ("The new sprites").
  A NEW sculpt at the bigger size, never a blown-up board sprite (the owner said the same for the scale
  pass: "Redraw them taller").
- **This pass: one heroic stance each.** Standing, facing the viewer at a slight angle (three-quarter),
  weapon held, the pose that says who they are. NOT in this pass (owner: keep on the to-do): a gentle idle
  loop, and head-and-shoulders bust portraits for the panels.
- **Faithful, plus story touches.** Same outfits, colours and weapons as the approved board figures,
  keeping every approved choice (Sir Aldric clean-shaven; Wren in the hunting cap and feather, no hood;
  Hale without the banner on the halberd; Osric A, Ysolde A), plus small details from the story:
  - **Sir Aldric** (knighted by the old king's own hand as a boy squire; the king's knight): the king's
    sigil on his shield (the crown he already bears), perhaps a worn knight's sash or a ribbon of the
    old king's colours.
  - **Wren** (the old king's huntsman's daughter; a loner huntress): her father's horn or a keepsake
    at her belt; woodsman's wear, quiver.
  - **Brother Osric** (battle chaplain of the old wars, the young king's comrade): an old soldier under
    the habit: a scar, a battered mace, prayer beads.
  - **Captain Hale** (captain of the castle gate's guard for years; a man of the people): a gate-captain's
    badge or the gate's keys at his belt; weathered.
  - **Ysolde** (a prodigy, head of the college of magic in the capital, who exposed the necromancers):
    the college's robes or sigil, a scholar's touch (a book, a chain of office).
- **Process: pilot one hero first.** Fable 5.2 leads: it sets the style kit and draws **Sir Aldric** as
  the pilot, in 2-3 takes, for the owner to pick from. Only after the owner approves Aldric do Opus
  artists draw the other four to match, led and reviewed by Fable for consistency.

## Where things go

- Sculpts: `src/render/pix/hero-hd/` (one file per hero, e.g. `aldric.js`), built with the same pix
  sculptor kit the board figures use (`src/render/pix/pix.js`), reading the board figure's numbers
  (colours, kit) from its `fig-*.js` (`fig-knight.js` for Aldric, `fig-archer.js` Wren, `fig-friar.js`
  Osric, `fig-captain.js` Hale, `fig-storm.js` Ysolde) so the two always match.
- A lab page to look at them: `hero-hd-lab.html` (each take at 1x and 3x zoom, on the title vista's
  meadow and on a plain dark ground), and renders in `.shots/herohd_*.png`.
- When a take is approved, `home-mock.html` shows it in place of the blown-up board figure.

## Not for this pass

The idle loop, the bust portraits, and wiring into the real home screen (`src/ui/HomeScreen.jsx`): all
wait for the owner.
