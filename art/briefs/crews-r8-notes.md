# The owner's notes on crews round r8 (2026-12-15), word for word, and what we do

Drawn pictures: `art/briefs/ref/crews-r8-notes/drawn_r8_*.png`.

- **Hood** (`r8_hood_shoot`, today | 1 | 2 | 3): "ok 2 but make it 1 or 2 pixels less wide on the back (in red), and make one
  of the lines closest to his face on the inside of the hood black, like a shadow." -> option 2 (the peaked hood,
  `concept/hero-rig-bowman-hood-r3-2.js`) is the PICK; its back 1-2 columns narrower (the red stroke down the back edge), and
  the far band's inner column, next to his face (the white stroke), a near-black shadow line. Then it goes into
  `concept/hero-rig-bowman.js` and the game data.
- **Mage** (`r8_mage_walk`): "great" -> the arm in front of the long beard is APPROVED (round 7's `BEARD_Z` 7.25).
- **Watchman** (`r8_watch_glance`): "tucked!" -> the tucked carry is the PICK (`REST_MODE = "tuck"`, already in
  `concept/hero-rig-stander.js`); the shoulder copy `-alt.js` is removed (in git history).
