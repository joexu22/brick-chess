// A chessman on this device's board. game.js makes and moves them from the shared list of moves.
import { build, material } from "lib/mesh";
import { figure } from "./figures.js";
export { attributes } from "lib/mesh";
export const schema = { kind: "u8", navy: "bool" };
export const local = true;
export const shader = material({}, {}, 0);
export function mesh(m, lod, thing) {
  const kind = thing.piece.kind, navy = thing.piece.navy;
  build(m, (g) => { if (kind) figure(g, kind, navy); }, {}, {}, lod);
}
