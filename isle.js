// What lies round the board: brick islands with palms, a fort for the navy and a ship for the pirates.
import { build, material } from "lib/mesh";
export { attributes } from "lib/mesh";
export const schema = { kind: "u8" };
export const shader = material({}, {}, 0);
function palm(g, x, y, z, h, lean) {
  g.color(.5, .07, 60).roughness(.7);
  for (let i = 0; i < 7; i++) { const t = i / 7; g.cylinder([x + lean * t * t, y + h * t, z], [x + lean * (t + .14) ** 2, y + h * (t + .143), z], .2 - t * .06, .15 - t * .05, 10); }
  g.color(.6, .16, 142).roughness(.5);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), X = x + lean, Y = y + h; g.hull([[X, Y + .1, z], [X, Y - .02, z], [X + c * .9 - s * .28, Y + .3, z + s * .9 + c * .28], [X + c * .9 + s * .28, Y + .3, z + s * .9 - c * .28], [X + c * 1.9, Y - .35, z + s * 1.9], [X + c * .9, Y + .42, z + s * .9]]); }
  g.color(.4, .07, 50); for (const a of [0, 2, 4]) g.sphere([x + lean + Math.cos(a) * .2, y + h - .15, z + Math.sin(a) * .2], .15, 12);
}
export function mesh(m, lod, thing) {
  const kind = thing.isle.kind;
  build(m, (g) => {
    const box = (x, y, z, w, h, d, b = .04) => g.box([x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], b);
    if (kind === 1 || kind === 2) {
      g.color(.86, .075, 85).roughness(.85); box(0, -.5, 0, 9, .8, 6.4); box(.6, -.5, -.5, 6.4, 1.2, 7.8); g.color(.82, .085, 82); box(.3, .7, 0, 5, .4, 4.4);
      g.color(.62, .15, 140).roughness(.6); box(.2, 1.1, .1, 3.8, .35, 3.4); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) g.cylinder([-1.35 + i * .78, 1.45, -1.1 + j * .78], [-1.35 + i * .78, 1.53, -1.1 + j * .78], .2, .2, 12);
      palm(g, -1, 1.4, .4, 3.4, .9); palm(g, 1.2, 1.4, -.7, 2.6, -.7);
    }
    if (kind === 1) { // the fort
      for (let r = 0; r < 6; r++) { g.color(.74 + (r % 2) * .04, .02, 250).roughness(.6); box(3, .6 + r * .5, 1.2, 2.2, .48, 2.2); }
      g.color(.5, .17, 258); box(3, 3.6, 1.2, 2.6, .25, 2.6); g.color(.8, .02, 250); for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || z) box(3 + x, 3.85, 1.2 + z, .5, .45, .5);
      g.color(.5, .08, 55); g.cylinder([3, 3.8, 1.2], [3, 6.4, 1.2], .07, .06, 10); g.color(.5, .17, 258); box(3.75, 5.5, 1.2, 1.4, .85, .06, .01); g.color(.95, .01, 90); box(3.75, 5.83, 1.2, 1.4, .18, .08, .01); box(3.75, 5.5, 1.2, .18, .85, .08, .01);
    }
    if (kind === 2) { g.color(.45, .08, 50).roughness(.6); box(2.8, .7, 1, 1.1, .6, .8); g.color(.8, .145, 86).metalness(.3).roughness(.3); box(2.8, 1.3, 1, 1, .1, .7); for (let i = 0; i < 7; i++) g.sphere([2.45 + (i % 4) * .22, 1.42, .85 + (i % 3) * .18], .11, 10); g.metalness(0); }
    if (kind === 3) { // the pirates' ship
      g.color(.42, .08, 45).roughness(.6);
      g.hull([[-4, 1.4, -1.3], [-4, 1.4, 1.3], [3.4, 1.2, -1.3], [3.4, 1.2, 1.3], [5.6, 1.9, 0], [-3.4, -.8, -.7], [-3.4, -.8, .7], [3.4, -.8, -.5], [3.4, -.8, .5]]);
      g.color(.5, .085, 55); box(-3, 1.4, 0, 2.2, 1.1, 2.6); g.color(.52, .2, 27); box(0, 1.25, 0, 7.6, .22, 2.9); box(-3, 2.5, 0, 2.5, .2, 2.9);
      g.color(.5, .08, 55); for (const [x, h] of [[-1.4, 6.2], [1.7, 7]]) { g.cylinder([x, 1, 0], [x, h + 1, 0], .13, .08, 12); g.cylinder([x, h, -1.9], [x, h, 1.9], .07, .07, 8); g.cylinder([x, h - 3.2, -2.1], [x, h - 3.2, 2.1], .07, .07, 8); }
      g.cylinder([4.8, 1.6, 0], [7, 2.7, 0], .1, .05, 10);
      for (const [x, h] of [[-1.4, 6.2], [1.7, 7]]) for (let i = 0; i < 6; i++) { if (i % 2) g.color(.93, .02, 90); else g.color(.52, .2, 27); g.roughness(.8); const y = h - 3.15 + i * .52, bow = (t) => .75 * Math.sin((t) * Math.PI); g.hull([[x + .1 + bow(i / 6), y, -1.85], [x + .1 + bow(i / 6), y, 1.85], [x + .1 + bow((i + 1) / 6), y + .52, -1.85], [x + .1 + bow((i + 1) / 6), y + .52, 1.85], [x + .16 + bow(i / 6), y, -1.85], [x + .16 + bow((i + 1) / 6), y + .52, 1.85]]); }
      g.color(.2, .01, 260); box(1.2, 7.4, 0, 1.1, .65, .05, .01); g.color(.95, .01, 90); g.sphere([1.2, 7.78, 0], [.17, .16, .07], 14);
      for (const z of [-1.35, 1.35]) for (const x of [-1.6, 0, 1.6]) { g.color(.2, .01, 260); g.cylinder([x, .75, z * .8], [x, .75, z * 1.25], .16, .13, 12); }
    }
  }, {}, {}, lod);
}
