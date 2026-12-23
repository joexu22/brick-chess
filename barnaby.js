// The storyteller's camp. 1 Old Barnaby, seated; 2 his head; 3 the fire's stones and logs, his table and seat; 4 the flames.
import { build, material } from "lib/mesh";
import { GOLD, INK, IVORY, WOOD, STEEL, SKIN, plastic, metal, brick } from "./figures.js";
export { attributes } from "lib/mesh";
export const schema = { part: "u8" };
export const local = true;
export const shader = material({}, {}, 0);
const COAT = [.34, .07, 255], WOOL = [.6, .15, 30], SNOW = [.94, .008, 85], PANTS = [.42, .05, 60];
export function mesh(m, lod, thing) {
  const part = thing.barnaby.part;
  build(m, (g) => {
    if (part === 1) {
      plastic(g, PANTS, .6); for (const s of [-1, 1]) { g.tube([[s * .12, .5, .02], [s * .17, .53, -.3], [s * .19, .3, -.44], [s * .19, .1, -.46]], [.1, .095, .08, .075], 12); plastic(g, INK, .5); brick(g, s * .19, 0, -.52, .17, .13, .3, .04); plastic(g, PANTS, .6); }
      plastic(g, WOOL, .7); g.hull([[-.2, .46, -.15], [.2, .46, -.15], [.2, .46, .16], [-.2, .46, .16], [-.17, 1.02, -.13], [.17, 1.02, -.13], [.17, 1.02, .12], [-.17, 1.02, .12]]);
      for (let i = 0; i < 3; i++) { plastic(g, IVORY, .7); brick(g, 0, .56 + i * .14, -.005, .37 - i * .012, .045, .3, .01); }
      plastic(g, COAT, .6); for (const s of [-1, 1]) g.hull([[s * .09, .42, -.18], [s * .25, .42, -.16], [s * .25, .42, .19], [s * .02, .42, .2], [s * .1, 1.04, -.15], [s * .2, 1.04, -.13], [s * .2, 1.04, .14], [s * .02, 1.04, .15]]);
      metal(g, GOLD); for (const y of [.55, .7, .85]) g.sphere([.15, y, -.18], .022, 10);
      // one hand on his cane, one on his knee
      for (const [s, hand, mid] of [[1, [.34, .72, -.4], [.33, .78, -.12]], [-1, [-.19, .63, -.3], [-.32, .72, -.08]]]) { plastic(g, COAT, .6); g.tube([[s * .2, .97, 0], mid, hand], [.085, .078, .062], 12); plastic(g, SKIN, .35); g.sphere(hand, .068, 14); }
      plastic(g, WOOD, .5); g.cylinder([.34, 0, -.42], [.34, .8, -.4], .024, .024, 10); g.tube([[.34, .8, -.4], [.34, .87, -.42], [.34, .86, -.5], [.34, .8, -.52]], .024, 10);
      plastic(g, WOOL, .8); g.torus([0, 1.04, 0], [0, 1, 0], .125, .045, 20);
    }
    if (part === 2) { // about his neck
      plastic(g, SKIN, .34); brick(g, 0, 0, 0, .34, .32, .32, .07); g.sphere([0, .14, -.18], [.04, .035, .04], 12);
      plastic(g, INK, .2); for (const s of [-1, 1]) g.cylinder([s * .075, .19, -.157], [s * .075, .19, -.17], .021, .021, 12);
      metal(g, GOLD, .2); for (const s of [-1, 1]) g.torus([s * .075, .19, -.178], [0, 0, 1], .05, .008, 20); g.cylinder([-.025, .195, -.18], [.025, .195, -.18], .007, .007, 6);
      plastic(g, SNOW, .75); for (const s of [-1, 1]) { g.tube([[s * .03, .255, -.165], [s * .08, .27, -.17], [s * .125, .25, -.155]], [.018, .022, .012], 8); g.tube([[0, .095, -.18], [s * .07, .1, -.19], [s * .14, .05, -.165]], [.032, .034, .014], 10); brick(g, s * .165, .02, .02, .045, .24, .24, .018); }
      g.hull([[-.16, .07, -.14], [.16, .07, -.14], [.16, .07, .02], [-.16, .07, .02], [-.15, -.05, -.245], [.15, -.05, -.245], [-.11, -.16, -.24], [.11, -.16, -.24], [0, -.3, -.2], [0, -.2, -.08]]); brick(g, 0, .02, .15, .32, .24, .06, .025);
      plastic(g, COAT, .6); g.lathe([[0, .42], [.13, .415], [.2, .37], [.205, .32], [.18, .295], [0, .295]], 24); plastic(g, INK, .4); g.hull([[-.17, .3, -.12], [.17, .3, -.12], [-.13, .285, -.29], [.13, .285, -.29], [-.17, .32, -.12], [.17, .32, -.12], [-.13, .3, -.29], [.13, .3, -.29]]); metal(g, GOLD); g.torus([0, .325, 0], [0, 1, 0], .2, .013, 28); g.sphere([0, .365, -.19], .026, 10);
    }
    if (part === 3) {
      plastic(g, [.42, .07, 48], .8); g.cylinder([-.75, .22, .08], [.75, .22, .08], .23, .23, 16); plastic(g, [.7, .08, 65], .8); for (const s of [-1, 1]) g.cylinder([s * .75, .22, .08], [s * .765, .22, .08], .19, .19, 16);
      // the fire, before him and to his right
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; plastic(g, [.5 + (i % 3) * .05, .015, 60], .85); g.sphere([-.95 + Math.sin(a) * .4, .05, -.75 + Math.cos(a) * .4], [.12, .1, .11], 10); }
      plastic(g, [.33, .06, 45], .85); for (const a of [.2, 1.25, 2.3]) g.cylinder([-.95 + Math.sin(a) * .3, .06, -.75 + Math.cos(a) * .3], [-.95 - Math.sin(a) * .3, .15, -.75 - Math.cos(a) * .3], .055, .055, 8);
      // a barrel with the little chessboard on it
      plastic(g, WOOD, .6); g.save(); g.translate(1.02, 0, -.55); g.lathe([[0, .56], [.24, .56], [.29, .28], [.24, 0], [0, 0]], 20); metal(g, STEEL, .4); for (const y of [.1, .43]) g.torus([0, y, 0], [0, 1, 0], .268, .014, 24);
      plastic(g, [.36, .075, 40], .4); brick(g, 0, .56, 0, .58, .045, .58, .01);
      for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { plastic(g, (r + f) & 1 ? [.9, .035, 88] : [.46, .085, 48], .35); brick(g, (f - 3.5) * .064, .6, (3.5 - r) * .064, .063, .01, .063, 0); }
      const pawn = (f, r, c, h) => { plastic(g, c, .35); const x = (f - 3.5) * .064, z = (3.5 - r) * .064; g.cylinder([x, .61, z], [x, .61 + h * .7, z], .021, .01, 10); g.sphere([x, .61 + h * .78, z], .016, 10); };
      for (const [f, r, h] of [[0, 1, .06], [1, 1, .06], [4, 3, .06], [6, 1, .06], [7, 1, .06], [4, 0, .13], [3, 0, .11], [0, 0, .08], [5, 2, .09]]) pawn(f, r, [.5, .17, 258], h);
      for (const [f, r, h] of [[0, 6, .06], [2, 4, .06], [3, 5, .06], [6, 6, .06], [7, 6, .06], [4, 7, .13], [3, 7, .11], [7, 7, .08], [2, 5, .09]]) pawn(f, r, [.52, .2, 27], h); g.restore();
      // an old anchor, a long way from the sea
      metal(g, STEEL, .5); g.save(); g.translate(1.5, 0, .75); g.rotate(-.22, .3, .12); g.cylinder([0, .1, 0], [0, 1.35, 0], .05, .045, 12); g.torus([0, 1.45, 0], [0, 0, 1], .11, .028, 20); g.cylinder([-.28, 1.18, 0], [.28, 1.18, 0], .032, .032, 10); g.tube([[-.5, .48, 0], [-.36, .2, 0], [0, .06, 0], [.36, .2, 0], [.5, .48, 0]], .052, 10); for (const s of [-1, 1]) g.hull([[s * .5, .6, 0], [s * .38, .42, 0], [s * .6, .4, 0], [s * .49, .44, .06], [s * .49, .44, -.06]]); g.restore();
    }
    if (part === 4) for (const [x, z, r, h, c] of [[0, 0, .19, .72, [.72, .19, 50]], [.12, .05, .12, .5, [.8, .17, 70]], [-.11, -.05, .12, .46, [.66, .22, 38]], [0, -.08, .09, .38, [.92, .13, 95]]]) { g.color(...c).metalness(0).roughness(1).emissive(...c, 2); g.lathe([[0, h], [r * .3, h * .62], [r, h * .22], [r * .7, 0], [0, 0]].map(([a, b]) => [a, b]), 10); g.save(); g.translate(x, 0, z); g.cylinder([0, 0, 0], [x * .3, h * .9, 0], r * .8, .01, 10); g.restore(); }
  }, {}, {}, lod);
}
