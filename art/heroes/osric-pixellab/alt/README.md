Osric's walk toward us (front): the owner picked B ("Osric b"), now IN frames/front. Two options for the owner's note "make Osric's mace have a bit of movement
in walking towards you animations" (2026-12-15). Not in the game: the game still uses frames/front.
- front-mace-a: frames/front with the fist and mace cut out (x 24-35, y 25-52) and shifted dy -1,0,+1,0 x2,
  lagging his body's bob; only his own pixels (a Sonnet artist).
- front-mace-b: PixelLab character 0fbcaeed, animation group af861840 "walkfront-mace": the same front-walk
  poses (hips and chest 0) plus the right hand swinging forward / back with the steps (3 generations). The mace
  swings in and out ~3 px; the rest of the walk is PixelLab's redraw.
To put one in: copy its frames over frames/front, rerun the lighting map for "front", rebuild.
