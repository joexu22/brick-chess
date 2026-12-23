// A mark on a square: 1 picked up, 2 can go here, 3 can capture here, 4 the last move, 5 a king in check.
import { build, material } from "lib/mesh";
export { attributes } from "lib/mesh";
export const schema = { kind: "u8" };
export const local = true;
export const shader = material({}, {}, 0);
const plate = (g, c, glow, inner) => { g.color(...c).roughness(.5).emissive(...c, glow); const o = .485, i = inner; for (const [a, b, x, y] of [[-o, -o, o, -i], [-o, i, o, o], [-o, -i, -i, i], [i, -i, o, i]]) g.box([a, 0, b], [x, .016, y], 0); };
export function mesh(m, lod, thing) {
  const kind = thing.mark.kind;
  build(m, (g) => {
    if (kind === 1) plate(g, [.86, .17, 92], .5, .4);
    else if (kind === 2) { g.color(.8, .19, 145).roughness(.4).emissive(.8, .19, 145, .45); g.cylinder([0, 0, 0], [0, .05, 0], .15, .13, 24); }
    else if (kind === 3) { g.color(.68, .21, 35).roughness(.4).emissive(.68, .21, 35, .6); g.torus([0, .02, 0], [0, 1, 0], .43, .035, 40); }
    else if (kind === 4) plate(g, [.8, .13, 205], .25, .44);
    else if (kind === 5) plate(g, [.62, .24, 27], .9, .37);
  }, {}, {}, lod);
}
