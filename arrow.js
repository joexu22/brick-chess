// An engine's advice on the board: 1 Stockfish, 2 Leela, 3 both agree. long: its length in tenths of a square.
import { build, material } from "lib/mesh";
export { attributes } from "lib/mesh";
export const schema = { kind: "u8", long: "u8" };
export const local = true;
export const shader = material({}, {}, 0);
export const HUES = [null, [.68, .16, 150], [.62, .2, 305], [.82, .16, 88]];
export function mesh(m, lod, thing) {
  const c = HUES[thing.arrow.kind], long = thing.arrow.long / 10;
  build(m, (g) => {
    if (!c || !long) return; const w = .085, h = .24, z = -(long - .12), n = z + .42;
    g.color(...c).roughness(.4).emissive(...c, .55);
    g.save(); g.rotate(-Math.PI / 2, 0, 0); // drawn flat: x across, y along the board
    g.extrude([[-w, .2], [w, .2], [w, -n], [h, -n], [0, -z], [-h, -n], [-w, -n]].reverse(), .05, .012);
    g.restore();
  }, {}, {}, lod);
}
