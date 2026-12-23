// One loose brick of a captured piece, in its thing's color.
import { build, material } from "lib/mesh";
export { attributes } from "lib/mesh";
export const schema = "bool";
export const local = true;
export const shader = material({}, {}, 0);
export function mesh(m) {
  build(m, (g) => {
    g.color(null).roughness(.32); g.box([-.5, -.4, -.35], [.5, .2, .35], .05);
    for (const x of [-.25, .25]) g.cylinder([x, .2, 0], [x, .42, 0], .17, .17, 14);
  });
}
