// What lies round the board. Sea: brick islands with palms (1 with a fort, 2 with a chest), 3 a ship. West: 4 a mesa, 5 a saloon, 6 a camp of tipis, 7 cacti.
import { build, material } from "lib/mesh";
export { attributes } from "lib/mesh";
export const schema = { kind: "u8" };
export const local = true;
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
    if (kind === 4) { // a mesa in bands of brick
      let w = 15, d = 11; for (let r = 0; r < 9; r++) { const c = [[.6, .12, 42], [.66, .115, 50], [.55, .125, 36], [.72, .1, 60]][r % 4]; g.color(...c).roughness(.85); if (r < 3) { w -= 2; d -= 1.5; } else { w -= .25; d -= .2; } box((r % 2) * .3, r * 1.5, 0, w, 1.48, d, .08); }
      g.color(.58, .12, 40); box(9, 0, 3, 3.4, 5.6, 3.2, .1); g.color(.66, .11, 50); box(9, 5.6, 3, 2.8, 2.4, 2.7, .1);
    }
    if (kind === 5) { // the saloon, with its porch, trough and water tower
      const wood = (l) => g.color(l, .075, 58).metalness(0).roughness(.7);
      for (let i = 0; i < 9; i++) { wood(.6 + (i % 2) * .04); box(0, i * .4, 0, 5.4, .39, 4, .03); }
      g.color(.55, .19, 26).roughness(.55); box(0, 3.6, 2.05, 5.9, 1.5, .25); box(0, 5.1, 2.05, 3.6, .5, .25); g.color(.95, .02, 90); box(0, 3.95, 2.2, 3.6, .75, .06, .02);
      g.color(.35, .06, 45); for (let i = 0; i < 6; i++) { box(-1.35 + i * .54, 4.12, 2.24, .3, .42, .05, .02); }
      wood(.45); box(0, 0, 3, 5.9, .25, 2, .03); box(0, 2.5, 3, 5.9, .16, 2.1, .03); for (const x of [-2.7, -.95, .95, 2.7]) g.cylinder([x, .2, 3.85], [x, 2.55, 3.85], .09, .09, 10);
      g.color(.3, .05, 45); box(0, .25, 2, 1.3, 2, .12); g.color(.62, .1, 55); for (const x of [-.32, .32]) box(x, .8, 2.1, .58, .95, .08, .02); g.color(.8, .08, 220).roughness(.2); for (const x of [-1.8, 1.8]) box(x, 1, 2, .95, 1, .1, .02);
      wood(.42); for (const x of [4.3, 5.9]) for (const z of [-1.8, -.2]) g.cylinder([x, 0, z], [x, 3, z], .1, .1, 8); wood(.56); g.cylinder([5.1, 3, -1], [5.1, 4.9, -1], 1.15, 1.1, 20); wood(.38); g.cylinder([5.1, 3.4, -1], [5.1, 3.5, -1], 1.18, 1.18, 20); g.cylinder([5.1, 4.4, -1], [5.1, 4.5, -1], 1.16, 1.16, 20); g.color(.5, .17, 26); g.cylinder([5.1, 4.9, -1], [5.1, 5.7, -1], 1.3, .05, 20);
      wood(.5); box(-3.8, 0, 3.2, 1.8, .55, .8); g.color(.65, .09, 220).roughness(.15); box(-3.8, .5, 3.2, 1.55, .08, .56, .01);
    }
    if (kind === 6) { // three tipis round a fire
      const tipi = (x, z, h, bands) => { const R = h * .36, r = (u) => R * (1 - u * .86); let a = 0; for (const [b, c] of bands) { g.color(...c).metalness(0).roughness(.75); g.save(); g.translate(x, 0, z); g.lathe([[0, b * h], [r(b), b * h], [r(a), a * h], [0, a * h]], 18); g.restore(); a = b; }
        g.color(.2, .02, 40); g.save(); g.translate(x, 0, z); g.rotate(0, Math.atan2(-x, -z) + Math.PI, 0); g.hull([[-R * .3, .02, -R * .97], [R * .3, .02, -R * .97], [0, h * .42, -R * .62], [-R * .3, .02, -R * 1.04], [R * .3, .02, -R * 1.04], [0, h * .42, -R * .69]]); g.restore();
        g.color(.45, .07, 50); for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2; g.cylinder([x + Math.sin(t) * R * .1, h * .97, z + Math.cos(t) * R * .1], [x - Math.sin(t) * R * .4, h * 1.2, z - Math.cos(t) * R * .4], .05, .035, 6); } };
      const H = [.8, .06, 78], C = [.62, .16, 35], T = [.56, .1, 195], Y = [.82, .14, 80];
      tipi(-3, -1.2, 5, [[.1, C], [.16, Y], [.7, H], [.76, C], [1, T]]); tipi(2.6, -2, 5.8, [[.12, T], [.17, H], [.22, C], [.72, H], [1, C]]); tipi(3.4, 3, 4.3, [[.1, Y], [.2, C], [.75, H], [1, T]]);
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; g.color(.6 + (i % 3) * .05, .015, 60).roughness(.85); g.sphere([Math.sin(a) * .8, .1, 1.4 + Math.cos(a) * .8], [.22, .18, .2], 10); }
      g.color(.38, .06, 45); for (const a of [0, 1.05, 2.1]) g.cylinder([Math.sin(a) * .6, .12, 1.4 + Math.cos(a) * .6], [-Math.sin(a) * .6, .22, 1.4 - Math.cos(a) * .6], .1, .1, 8);
      for (const [x, z, h, c] of [[0, 0, 1.1, [.72, .19, 50]], [.2, .12, .75, [.84, .17, 80]], [-.2, -.1, .8, [.65, .22, 35]]]) { g.color(...c).emissive(...c, 1.1); g.cylinder([x, .2, 1.4 + z], [x * 1.2, h, 1.4 + z], .2, .01, 8); } g.emissive(0, 0, 0, 0);
    }
    if (kind === 7) { // cacti and stones
      const cactus = (x, z, h) => { g.color(.55, .125, 148).metalness(0).roughness(.6); g.cylinder([x, 0, z], [x, h, z], .3, .28, 12); g.sphere([x, h, z], .28, 14); for (const [s, y, up] of [[1, .4, .42], [-1, .56, .34]]) { g.tube([[x, h * y, z], [x + s * .62, h * y, z], [x + s * .7, h * (y + .1), z], [x + s * .7, h * (y + up), z]], .17, 10); g.sphere([x + s * .7, h * (y + up), z], .17, 12); } g.color(.7, .19, 10); g.sphere([x, h + .28, z], .12, 10); };
      cactus(0, 0, 2.7); cactus(1.9, -.9, 1.7);
      for (const [x, z, r] of [[-1.1, .7, .4], [-.6, 1.2, .25], [1.4, .8, .33]]) { g.color(.6, .09, 45).roughness(.9); box(x, 0, z, r * 2.2, r * 1.1, r * 1.7, .08); }
    }
  }, {}, {}, lod);
}
