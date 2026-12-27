// node art/maps/tools/drums.mjs <realm> ... : where the gate and the wall's towers stand on each board (for castle_run.py)
import { selectRealm } from "../../../src/data/maps.js"; import { PTS } from "../../../src/engine/path.js"; import { wallDrums } from "../../../src/data/castle.js";
const o = {}; for (const r of process.argv.slice(2)) { selectRealm(r); const gy = PTS[PTS.length - 1][1]; o[r] = [gy, wallDrums(gy)]; } console.log(JSON.stringify(o));
