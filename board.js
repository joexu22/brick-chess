// The board: 64 smooth tiles in a studded frame, on a deck of planks.
import { build, material } from "lib/mesh";
export { attributes } from "lib/mesh";
export const schema = { west: "bool" };
export const local = true;
export const shader = material({}, {}, 0);
export function mesh(m, lod, thing) {
  const west = thing.board.west;
  build(m, (g) => {
    const box = (x, y, z, w, h, d, b) => g.box([x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], b);
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      if ((r + f) & 1) g.color(.9, .035, 88).roughness(.32); else if (west) g.color(.5, .115, 40).roughness(.4); else g.color(.46, .085, 48).roughness(.32);
      box(f - 3.5, -.12, 3.5 - r, .985, .12, .985, .014);
    }
    g.color(.3, .05, 45).roughness(.5); box(0, -.3, 0, 8.1, .19, 8.1, 0);
    g.color(.36, .075, 40).roughness(.38);
    for (const s of [-1, 1]) { box(0, -.3, s * 4.3, 9.2, .34, .6, .03); box(s * 4.3, -.3, 0, .6, .34, 7.98, .03); }
    const pin = (x, z) => g.cylinder([x, .04, z], [x, .1, z], .15, .145, 16);
    for (let i = 0; i < 18; i++) for (const s of [-1, 1]) { const u = (i - 8.5) * .52; if (i % 2 === 0 || Math.abs(u) > 4) { pin(u, s * 4.3); if (Math.abs(u) < 3.9) pin(s * 4.3, u); } }
    for (let i = 0; i < 14; i++) { const l = .56 + ((i * 7) % 5) * .018; g.color(l, .075, 62).roughness(.7); box((i - 6.5) * .9, -.62, 0, .87, .3, 12.4 - (i % 3) * .24, .03); }
    g.color(.4, .07, 50).roughness(.7); for (const z of [-5, 0, 5]) box(0, -.95, z, 12.8, .34, .5, .04);
    for (const x of [-5.9, 5.9]) for (const z of [-5.7, 5.7]) {
      g.color(.4, .07, 50).metalness(0).roughness(.7); g.cylinder([x, -1.7, z], [x, .65, z], .2, .17, 16);
      g.color(.8, .145, 86).metalness(.3).roughness(.3); g.cylinder([x, .65, z], [x, .75, z], .22, .22, 16); g.sphere([x, .85, z], .13, 16); g.metalness(0);
    }
    if (west) { // rails of round timber in place of the ropes
      for (const s of [-1, 1]) for (const y of [-.05, .4]) { g.color(.52, .08, 58).metalness(0).roughness(.75); g.cylinder([s * 5.9, y, -6.1], [s * 5.9, y, 6.1], .085, .085, 12); }
      return;
    }
    g.color(.78, .06, 80).roughness(.9);
    for (const s of [-1, 1]) { const hang = (a, b) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [a[0] + (b[0] - a[0]) * t, .5 - .5 * 4 * t * (1 - t) * .55, a[1] + (b[1] - a[1]) * t]; }); g.tube(hang([s * 5.9, -5.7], [s * 5.9, 5.7]), .045, 8); }
  });
}
