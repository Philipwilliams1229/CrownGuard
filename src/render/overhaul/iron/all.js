// The Iron Marches' overhaul painters (art/briefs/overhaul-build-ironford.md), the set "iron" of
// ../index.js: a realm with `look: "overhaul"` and `ovhSet: "iron"` draws through them; Greenwood boards never do.
// Each builder's module registers with register(name, impl, "iron"); the LEAD adds a line here per module and
// combines shared slots in ./wire.js (imported last). Empty until the first builder lands: the stubs (today) run.
import "./water.js";
import "./bridges.js";
import "./trees.js";
import "./crags.js";
import "./places.js";
import "./storm.js";
import "./wire.js";
