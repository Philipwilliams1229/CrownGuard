Cloth-motion options (2026-12-16, owner: Ysolde's cloak should move like Hale's). Not in the game yet.
Each folder holds walk (south-east), front (south), back (north) and idle frames + a manifest for those clips.
PixelLab character ee2a26a3-bfde-466a-a38b-54f55c93284f:
- clothA: pixminimax template "walking" (group 0a02832b-4d93-467e-8dc9-ed8655efbdf5) + pixminimax idle "gentle breeze"
  (group 7b714396-ee1a-46e3-808c-74792d5bbe1b). Weak: front walk's staff shaft breaks up in frames 1-4.
- clothB: pixminimax written walk naming cape, robe, hair and the staff's parts (group 76cb0dce-8b99-4856-b245-6d4d6dbeb9c4)
  + pixminimax idle "storm wind" (group 970a1028-b650-48fe-b335-02c16e53b8d4).
To put a pick in: copy its frames over frames/<clip>/, keep the manifest's ms and "anchor": "cycle", redo that clip's
lighting map (scripts/hero-normals.mjs), node scripts/build-pixellab-hero.mjs ysolde.
