// A chessman on this device's board. game.js makes and moves them from the shared list of moves.
import { build, material } from "lib/mesh";
import { SETS } from "./sets.js";
export { attributes } from "lib/mesh";
export const schema = { kind: "u8", white: "bool", set: "u8" };
export const local = true;
export const shader = material({}, {}, 0);
export function mesh(m, lod, thing) {
  const { kind, white, set } = thing.piece;
  build(m, (g) => { if (kind) SETS[set].figure(g, kind, white); }, {}, {}, lod);
}
