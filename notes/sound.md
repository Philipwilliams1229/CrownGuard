# Sound and music

Split out of CLAUDE.md on 2026-12-27, word for word. The effects, the sequencer, the tracks, and why every sound must be unplugged.

**Newest rules**
- Everything is made live. No audio files.
- Every new way of making a sound goes through `voiced()` or `letGo()` (tidy.js), or iPhones slow to a crawl.
- One piece of music a battle. Normal waves are background music; only the boss tracks drive.
- Nobody can hear a track from a shell: the owner's ears decide.
- The music's echo is 0.8 s since 2026-12-27 (was 1.7): the owner could hear no difference, so the lighter one. It saves very little (about half a percent of one core): the instruments are what costs.

**See also:** `CODE-RULES.md` "Launch and sound" (`heed()`), `ui.md` "The Settings window", `performance-and-crashes.md` (the slow reports), `weather-and-time-of-day.md` (the rain bed).

## Sound and music (2026-10-01, owner request)

Everything is synthesized live, no audio files. Target for the music: the
**Pokémon Ruby/Sapphire (GBA)** sound — warm sampled-sounding flutes, reeds,
strings, harp, brass, a bouncy melodic bass and a small crunchy kit, not bare
chiptune.
- `src/audio/settings.js`: ONE store for sound settings (saved in
  localStorage, key `crownguard.sound.v1`; old `{muted, vol}` saves load
  unchanged, `vol` = effects volume). `SFX_GROUPS` are the menu's per-effect
  switches (Gold plink = `coin` + `payout`, Arrows, Blows); add a name there
  to give an effect a switch. `ui/SoundPanel.jsx` is the UI: the Sound tab
  of the SETTINGS window (see "The Settings window" below).
- `sfx.js`: the effects (`LIB`), unchanged recipes; shares its AudioContext
  with the music (`sfx.audio()`).
- **Every sound is unplugged once it has played** (2026-11-25, owner: frames fell to ~10 on the
  level after a won one, a restart fixed it): WebKit (Safari, the iOS app) never frees a CONNECTED
  AudioNode and its audio thread keeps working through all of them, so every note and effect ever
  played stayed in the graph (~60-120 new nodes a second of battle). `src/audio/tidy.js`: play a
  voice or drum through `voiced(ctx, (c) => VOICES.x(c, out, ...))` (it notes every node made and
  unplugs them all when the last source ends), or `letGo([nodes])` for hand-built ones; a dropped
  track unplugs its whole strip (out, each part's gain, panner and reverb send). Any NEW way of
  making sound must go through one of them. Measured in Chromium: connected nodes stay ~90-140
  through a battle and the next level (before: every node ever made). Not yet seen on a device.
  **The pile-up guard** (2026-11-26, the owner's first `slow` report: 23,174 nodes still plugged in
  with tidy.js in place): tidy.js HOLDS every waiting group (a strong reference, so WebKit can't
  collect a source and its "ended" listener) and SWEEPS one whose "ended" hasn't come 20 s of audio
  time (or 45 s of real time) after it was made (the longest note in any track is 8 s), counting it
  in `TIDY.swept`; `letGo(nodes, done)` calls `done` once either way (sfx.js counts its voices with
  it, so a lost "ended" can't silence the effects). sfx.js builds NOTHING unless the context is
  `running` and `wake`s a "suspended" or iOS "interrupted" one (at most once a second, the refusal
  caught; every tap tries too, music.js `unlock`); music.js schedules notes only while it runs. The
  crash report's sample keeps `audioState` and `audioSwept`. Checked in headless Chromium: 200 groups
  with no "ended" all swept; a stopped context refusing to wake built 0 nodes for 100 effects; a
  Ravenscar battle stayed at 50-115 waiting nodes with 0 swept.
- `music.js`: the sequencer + mixer (reverb, compressor), crossfades, pauses
  with the tab, starts on the first tap. `instruments.js`: the voices and the
  drum kit (`VOICES`, `DRUMS`); one owner. `notation.js`: the text notation
  (read its header) and `compileTrack`; pure, so Node can use it.
- Tracks are text in `src/audio/tracks/<area>.js` (arrays gathered by
  `tracks/index.js`). Ids: `<area>-build | -fight | -boss` for greenwood,
  iron, hollow, rime (zone IV: G dorian 6/8 "The Grey Swell", B minor
  rowing "Longships", F# minor "The Rime Jarl"; lute + glassy pad and one
  shared horn call are its own sound), plus `title`, `map`, `victory`, `defeat` (the jingles have
  `loop: false`). `audio/score.js` decides what plays when; the faction
  picks the area (free-play realms use their faction's).
- **One piece per battle** (owner, 2026-10-02: no switching and restarting
  between waves): the campaign map plays the open card's realm `-build`
  (`mapScore`, CampaignMap), which runs on unbroken into the level until the
  first horn; from wave 1 the `-fight` theme plays through every wave AND
  the build phases between them (`battleScore`, called each frame only while
  `screen === "game"` — the main loop runs on every screen, and before that
  gate it overrode the title music). A boss on the field takes over with
  `-boss`; a looping track faded out remembers its bar (`places`, music.js),
  so the fight theme picks up where it left off; `music.forget()` (initGame)
  starts a new battle from the top. The `map` track is unused now.
- **Tempo and weight** (owner, 2026-10-02: "too upbeat"): normal waves are
  background music — the `-fight` tracks sit at 92-100 bpm with quarter-note
  bass, one timpani stroke a bar, a soft kit (no sixteenth hats or snare
  rolls) and the leads turned down; the `-build` tracks are slower still
  (76-88). Only the `-boss` tracks drive (112-132). Keep new tracks inside
  that ladder.
- Check tracks with `node scripts/music-check.mjs [id]` (parses, fits,
  instrument ranges, key). Listen with `music.html` (play live or download a
  WAV); `lab.send(id)` + `node scripts/music-receive.mjs` saves a WAV into
  `samples/` (gitignored), and `afconvert -f m4af -d aac` makes a phone-sized
  m4a. Nobody can hear a track from a shell: the owner's ears decide.
