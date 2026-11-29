// DEV ONLY (builder P's lab, ovib-places.html): registers the beacon's slots for the "iron" set so the lab can show it
// before the lead's iron/wire.js combines the shared slots. Never imported by the game.
import { register } from "../index.js";
import * as P from "./places.js";
register("drawables", P.placeDrawables, "iron");
register("shadowExtras", P.placeShadowExtras, "iron");
register("groundMarks", P.placeGroundMarks, "iron");
register("key", P.placeKey, "iron");
