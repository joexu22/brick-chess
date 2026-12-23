// The Western set: cowboys (white) and Plains warriors (black). Built from the same parts as the sea set, in the same plastic.
// Everyone has the same yellow toy face; what they wear tells them apart.
import { GOLD, INK, IVORY, WOOD, STEEL, plastic, metal, brick, base, face, body, arms } from "./figures.js";
const TAN = [.68, .09, 68], HIDE = [.74, .085, 72], BROWN = [.4, .075, 48], TEAL = [.58, .105, 195], CORAL = [.64, .16, 35], SUN = [.83, .15, 80];
export const SIDES = {
  cowboys: { coat: [.55, .19, 26], dark: [.4, .1, 260], trim: IVORY, base: [.93, .03, 85], hair: [.42, .08, 50] },
  warriors: { coat: TEAL, dark: HIDE, trim: CORAL, base: [.3, .055, 200], hair: [.2, .015, 40] },
};
// a wide hat, dented on top and curled at the sides
function stetson(g, y, color, band, r = .27, high = .19) {
  plastic(g, color, .55);
  g.lathe([[0, y + high - .03], [.07, y + high], [.125, y + high - .02], [.15, y + .03], [r * .8, y + .012], [r * .8, y - .012], [0, y - .012]], 24);
  for (const s of [-1, 1]) g.hull([[s * .13, y - .012, -r], [s * .13, y - .012, r], [s * r, y + .075, -r * .62], [s * r, y + .075, r * .62], [s * .13, y + .018, -r], [s * .13, y + .018, r], [s * r, y + .1, -r * .6], [s * r, y + .1, r * .6]]);
  g.hull([[-.13, y - .012, -r - .03], [.13, y - .012, -r - .03], [-.13, y - .012, r + .02], [.13, y - .012, r + .02], [-.13, y + .015, -r - .03], [.13, y + .015, -r - .03], [-.13, y + .015, r + .02], [.13, y + .015, r + .02]]);
  plastic(g, band, .4); g.lathe([[.14, y + .07], [.156, y + .065], [.16, y + .022], [.14, y + .02]], 24);
}
const bandana = (g, y, color) => { plastic(g, color, .5); g.torus([0, y - .005, 0], [0, 1, 0], .13, .035, 18); g.hull([[-.12, y, -.13], [.12, y, -.13], [0, y - .15, -.16], [-.12, y, -.16], [.12, y, -.16], [0, y - .15, -.14]]); };
// one feather: from its quill at p, along the direction v, with a dark tip
function feather(g, p, v, wide = .04, tip = INK) {
  const at = (k, x) => [p[0] + v[0] * k + x * v[1], p[1] + v[1] * k - x * v[0], p[2] + v[2] * k], leaf = (a, b, wa, wb) => g.hull([[a, -wa], [a, wa], [b, -wb], [b, wb]].flatMap(([k, x]) => { const q = at(k, x / Math.hypot(v[0], v[1], .001)); return [[q[0], q[1], q[2] - .008], [q[0], q[1], q[2] + .008]]; }));
  plastic(g, IVORY, .6); leaf(0, .72, wide * .5, wide); plastic(g, tip, .6); leaf(.72, 1, wide, wide * .25);
}
const braids = (g, y, color, tie, long = .28) => { for (const s of [-1, 1]) { plastic(g, color, .6); g.tube([[s * .15, y + .14, .03], [s * .185, y, -.05], [s * .175, y - long, -.12]], [.045, .042, .03], 10); plastic(g, tie, .4); g.sphere([s * .175, y - long, -.12], .034, 10); } };
const hairOf = (g, y, color) => { plastic(g, color, .6); brick(g, 0, y + .04, .125, .31, .24, .07, .025); brick(g, 0, y + .245, .015, .32, .05, .3, .02); };
const headband = (g, y, color) => { plastic(g, color, .4); brick(g, 0, y + .195, 0, .325, .045, .31, .01); };
// a fringe of short strips round a hem
const fringe = (g, y, r, n, color) => { plastic(g, color, .6); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r; g.cylinder([x, y, z], [x * 1.05, y - .075, z * 1.05], .016, .01, 6); } };
const star = (g, x, y, z, r) => { metal(g, GOLD, .22); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, b = a + 1.9, c = a - 1.9, p = (t, k) => [x + Math.sin(t) * r * k, y + Math.cos(t) * r * k]; g.hull([p(a, 1), p(b, .42), p(c, .42)].flatMap(([u, v]) => [[u, v, z], [u, v, z - .022]])); } };

const PARTS = {
  1(g, s, cow) { // a cowhand; a young warrior
    const y = body(g, s, { tall: .8, sash: cow ? BROWN : CORAL }); arms(g, s, y); face(g, y, { hair: s.hair });
    if (cow) { bandana(g, y, IVORY); stetson(g, y + .27, TAN, BROWN, .24, .17); }
    else { fringe(g, y - .22, .19, 14, HIDE); hairOf(g, y, s.hair); headband(g, y, CORAL); braids(g, y, s.hair, CORAL, .16); feather(g, [.07, y + .24, .15], [.07, .27, .03]); }
  },
  2(g, s, cow) { // a saddled bay; a painted pony
    const coat = cow ? [.47, .1, 48] : IVORY, mane = cow ? INK : BROWN;
    plastic(g, coat, .38); brick(g, 0, .13, .06, .34, .2, .42, .04);
    g.hull([[-.13, .3, -.1], [.13, .3, -.1], [.14, .3, .24], [-.14, .3, .24], [-.105, .78, -.12], [.105, .78, -.12], [.1, .84, .12], [-.1, .84, .12]]);
    g.hull([[-.1, .66, -.05], [.1, .66, -.05], [.1, .92, .06], [-.1, .92, .06], [-.075, .62, -.4], [.075, .62, -.4], [.075, .75, -.41], [-.075, .75, -.41]]);
    for (const x of [-.065, .065]) g.cylinder([x, .88, .03], [x * 1.25, 1.03, .02], .04, .008, 8);
    if (cow) { plastic(g, IVORY, .4); brick(g, 0, .73, -.36, .06, .035, .12, .01); }
    else { plastic(g, [.5, .1, 45], .4); for (const [x, y, z, r] of [[.13, .4, .1, .1], [-.13, .52, .06, .09], [.11, .66, .02, .07], [-.12, .32, .17, .08], [.085, .8, -.08, .05]]) g.sphere([x, y, z], [.03, r, r * 1.15], 14); }
    plastic(g, mane, .55); for (let i = 0; i < 5; i++) brick(g, 0, .36 + i * .115, .235 - i * .035, .1, .1, .11, .02); brick(g, 0, .9, -.04, .09, .09, .12, .02);
    plastic(g, INK, .15); for (const x of [-.1, .1]) g.sphere([x, .81, -.1], .026, 12); for (const x of [-.045, .045]) g.sphere([x, .71, -.408], .015, 8);
    plastic(g, cow ? BROWN : s.coat); g.tube([[-.092, .66, -.24], [-.092, .815, -.22], [.092, .815, -.22], [.092, .66, -.24]], .016, 8, true);
    if (cow) { plastic(g, s.coat); brick(g, 0, .31, .1, .37, .05, .3, .015); plastic(g, BROWN, .45); brick(g, 0, .33, .27, .3, .13, .07, .025); g.cylinder([0, .36, -.13], [0, .45, -.16], .03, .04, 10); metal(g, GOLD); g.sphere([0, .35, -.145], .035, 12); }
    else { plastic(g, s.coat, .5); brick(g, 0, .3, .1, .37, .05, .3, .012); plastic(g, CORAL, .5); brick(g, 0, .302, .1, .38, .05, .1, .012); feather(g, [.09, .9, .06], [.12, .2, .06], .03); feather(g, [.09, .86, .08], [.17, .12, .08], .03, CORAL); }
  },
  3(g, s, cow) { // a travelling preacher with his book; an elder in a striped blanket with a feathered staff
    plastic(g, cow ? INK : s.coat, .55); g.lathe([[0, .62], [.13, .62], [.17, .5], [.24, .13], [0, .13]], 24);
    if (cow) { plastic(g, IVORY, .4); brick(g, 0, .52, -.15, .09, .09, .05, .01); plastic(g, [.38, .02, 50], .5); brick(g, 0, .16, -.215, .05, .32, .03, .008); }
    else for (const [y, r, c] of [[.2, .235, CORAL], [.27, .222, SUN], [.34, .208, IVORY], [.46, .187, CORAL]]) { plastic(g, c, .55); g.lathe([[r - .03, y + .045], [r, y + .045], [r + .009, y], [r - .03, y]], 24); }
    const y = .6, coat = cow ? { ...s, coat: INK } : s; arms(g, coat, y, cow ? [-.12, -.2, -.24] : [-.25, -.18, -.12], [.29, -.12, -.14]);
    face(g, y, { hair: cow ? [.8, .01, 80] : [.82, .01, 80], beard: cow ? [.8, .01, 80] : null });
    if (cow) { plastic(g, [.42, .13, 25], .4); brick(g, -.12, y - .24, -.29, .15, .19, .05, .01); metal(g, GOLD); brick(g, -.12, y - .19, -.317, .02, .1, .01, .002); brick(g, -.12, y - .13, -.317, .06, .02, .01, .002);
      plastic(g, INK, .5); g.lathe([[0, y + .5], [.13, y + .5], [.145, y + .48], [.155, y + .29], [.29, y + .285], [.29, y + .262], [0, y + .26]], 28); plastic(g, [.42, .13, 25]); g.lathe([[.14, y + .345], [.161, y + .34], [.163, y + .29], [.14, y + .288]], 24);
      plastic(g, WOOD); g.cylinder([.29, .13, -.16], [.29, .78, -.16], .02, .02, 10); metal(g, GOLD); g.sphere([.29, .8, -.16], .04, 12); }
    else { hairOf(g, y, [.82, .01, 80]); braids(g, y, [.82, .01, 80], CORAL, .24); headband(g, y, SUN); feather(g, [-.06, y + .24, .15], [-.08, .34, .03]); feather(g, [.06, y + .24, .15], [.08, .34, .03]);
      plastic(g, WOOD); g.cylinder([.29, .13, -.16], [.29, 1.1, -.16], .02, .018, 10); plastic(g, TEAL); g.torus([.29, 1.16, -.16], [0, 0, 1], .075, .018, 20); for (const x of [-.05, 0, .05]) feather(g, [.29 + x, 1.08, -.18], [x * .8, -.22, 0], .025, CORAL); }
  },
  4(g, s, cow) { // a timber stockade tower; a painted tipi
    if (cow) {
      for (let r = 0; r < 5; r++) { const w = .48, y = .13 + r * .12; g.color(WOOD[0] + (r % 2 ? .05 : -.01), WOOD[1], WOOD[2]).metalness(0).roughness(.6); for (const u of [-1, 1]) { g.cylinder([-.29, y + .06, u * w / 2], [.29, y + .06, u * w / 2], .058, .058, 10); g.cylinder([u * w / 2, y + .06, -.27], [u * w / 2, y + .06, .27], .055, .055, 10); } }
      plastic(g, INK, .5); brick(g, 0, .13, 0, .42, .58, .42, .01); plastic(g, [.36, .07, 45]); brick(g, 0, .13, -.29, .17, .32, .03, .01);
      plastic(g, s.coat); brick(g, 0, .73, 0, .62, .06, .62, .014); plastic(g, TAN, .6);
      for (let i = 0; i < 4; i++) for (const u of [-1, 1]) { const x = -.24 + i * .16; g.cylinder([x, .79, u * .25], [x, .93, u * .25], .06, .06, 10); g.cylinder([x, .93, u * .25], [x, .99, u * .25], .06, .008, 10); if (i % 3) { g.cylinder([u * .25, .79, x], [u * .25, .93, x], .06, .06, 10); g.cylinder([u * .25, .93, x], [u * .25, .99, x], .06, .008, 10); } }
      plastic(g, WOOD); g.cylinder([0, .79, 0], [0, 1.28, 0], .018, .018, 8); plastic(g, s.coat); brick(g, .13, 1.1, 0, .24, .16, .022, .006); star(g, .13, 1.18, -.013, .06); star(g, .13, 1.18, .035, .06);
    } else {
      const r = (y) => .3 - (y - .13) * .285, ring = (a, b, c) => { plastic(g, c, .6); g.lathe([[0, b], [r(b), b], [r(a), a], [0, a]], 14); };
      ring(.13, .24, CORAL); ring(.24, .29, IVORY); ring(.29, .72, HIDE); ring(.72, .78, SUN); ring(.78, 1.03, TEAL);
      plastic(g, INK, .6); g.hull([[-.1, .13, -.29], [.1, .13, -.29], [0, .52, -.18], [-.1, .13, -.315], [.1, .13, -.315], [0, .52, -.2]]);
      plastic(g, WOOD, .7); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); g.cylinder([x * .03, 1, z * .03], [-x * .12, 1.27, -z * .12], .014, .01, 6); }
      for (const [a, c] of [[1.2, CORAL], [2.4, TEAL], [3.9, CORAL], [5.1, TEAL]]) { plastic(g, c, .5); const q = r(.5) + .002; g.sphere([Math.sin(a) * q, .5, -Math.cos(a) * q], .06, 14); }
    }
  },
  5(g, s, cow) { // a rancher in a wide skirt; a warrior woman with a shield
    plastic(g, cow ? s.coat : HIDE, .45); g.lathe([[0, .72], [.12, .72], [.115, .56], [.2, .36], [.29, .13], [0, .13]], 32);
    if (cow) { plastic(g, IVORY, .4); g.lathe([[.285, .2], [.3, .13], [.27, .13], [.26, .2]], 32); g.lathe([[.245, .29], [.258, .26], [.24, .255], [.225, .29]], 32); } else { fringe(g, .25, .25, 22, IVORY); for (const [y, r, c] of [[.3, .226, CORAL], [.36, .203, TEAL]]) { plastic(g, c); g.lathe([[r - .03, y + .04], [r - .004, y + .04], [r + .012, y], [r - .03, y]], 28); } }
    plastic(g, cow ? BROWN : CORAL, .4); brick(g, 0, .56, 0, .26, .045, .24, .012); metal(g, GOLD); brick(g, 0, .555, -.122, .07, .055, .02, .008);
    const y = .74, hair = cow ? [.6, .13, 55] : s.hair; arms(g, cow ? { ...s, coat: IVORY } : { ...s, coat: HIDE }, y, [-.24, -.2, -.14], [.26, -.18, -.14]);
    plastic(g, hair, .5); brick(g, 0, y - .1, .12, .34, .42, .12, .05); face(g, y, {}); 
    if (cow) { bandana(g, y, SUN); stetson(g, y + .28, IVORY, s.coat, .29, .22); star(g, 0, y + .4, -.14, .05); metal(g, GOLD, .4); for (const k of [0, 1, 2]) g.torus([.3, y - .22 + k * .012, -.17], [0, 1, k * .15], .085, .014, 20); }
    else { hairOf(g, y, hair); braids(g, y, hair, SUN, .3); plastic(g, TEAL, .35); g.torus([0, y - .02, 0], [0, 1, 0], .13, .028, 22); plastic(g, CORAL, .35); g.torus([0, y - .055, 0], [0, 1, 0], .155, .022, 22); headband(g, y, SUN);
      for (const x of [-.09, 0, .09]) feather(g, [x, y + .24, .15], [x * 1.1, .36 - Math.abs(x), .03], .045, x ? TEAL : INK);
      plastic(g, HIDE, .5); g.cylinder([-.27, y - .2, -.17], [-.27, y - .2, -.205], .17, .16, 24); plastic(g, CORAL); g.torus([-.27, y - .2, -.2], [0, 0, 1], .155, .018, 24); plastic(g, TEAL); g.sphere([-.27, y - .2, -.2], [.07, .07, .03], 14); }
  },
  6(g, s, cow) { // the sheriff in his long coat; the chief in his war bonnet
    if (cow) { plastic(g, BROWN, .55); g.hull([[-.2, .8, .08], [.2, .8, .08], [.29, .16, .16], [-.29, .16, .16], [-.2, .8, .14], [.2, .8, .14], [.29, .16, .22], [-.29, .16, .22]]); for (const u of [-1, 1]) g.hull([[u * .13, .78, -.12], [u * .22, .78, -.1], [u * .28, .2, -.12], [u * .16, .2, -.17], [u * .22, .78, .12], [u * .29, .16, .2]]); }
    const y = body(g, cow ? s : { ...s, coat: HIDE, dark: BROWN }, { tall: 1.35, sash: cow ? INK : TEAL, buttons: cow });
    arms(g, { ...s, coat: cow ? BROWN : HIDE }, y, [-.27, -.22, -.12], [.31, -.16, -.15]); face(g, y, { hair: s.hair });
    if (cow) {
      metal(g, GOLD); brick(g, 0, y - .41, -.125, .09, .07, .02, .01); star(g, -.1, y - .12, -.118, .065); bandana(g, y, s.coat);
      plastic(g, s.hair, .6); for (const u of [-1, 1]) g.tube([[0, y + .095, -.15], [u * .06, y + .1, -.16], [u * .125, y + .05, -.15]], [.026, .026, .01], 8);
      stetson(g, y + .27, IVORY, INK, .33, .28); star(g, 0, y + .42, -.15, .075);
      plastic(g, WOOD); g.cylinder([.31, .13, -.17], [.31, y + .1, -.17], .022, .022, 10); metal(g, GOLD); g.sphere([.31, y + .13, -.17], .045, 12);
    } else {
      for (const [k, c] of [[.07, TEAL], [.12, IVORY], [.17, CORAL], [.22, IVORY]]) { plastic(g, c, .4); brick(g, 0, y - k, -.115, .24 - k * .3, .032, .035, .008); }
      for (const u of [-1, 1]) for (let i = 0; i < 5; i++) { plastic(g, IVORY, .6); g.cylinder([u * (.14 + i * .012), y - .3 - i * .05, -.12], [u * (.16 + i * .012), y - .38 - i * .05, -.13], .012, .008, 6); }
      hairOf(g, y, s.hair); braids(g, y, s.hair, CORAL, .3); plastic(g, CORAL, .4); brick(g, 0, y + .19, 0, .34, .07, .32, .012); plastic(g, TEAL, .4); for (const x of [-.1, 0, .1]) brick(g, x, y + .203, -.163, .045, .045, .012, .004);
      // the bonnet: a fan of feathers over the brow and two trails down the back
      for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 3.5, l = .4; feather(g, [Math.sin(a) * .15, y + .235 + Math.cos(a) * .02, .06], [Math.sin(a) * l, Math.cos(a) * l * .95 + .03, .08], .05, i % 2 ? INK : CORAL); }
      for (const u of [-1, 1]) { plastic(g, CORAL, .5); g.hull([[u * .06, y + .2, .17], [u * .15, y + .2, .17], [u * .06, .3, .25], [u * .16, .3, .25], [u * .06, y + .2, .19], [u * .15, y + .2, .19], [u * .06, .3, .27], [u * .16, .3, .27]]); for (let i = 0; i < 6; i++) feather(g, [u * .12, y + .1 - i * .13, .22 + i * .01], [u * .2, -.09, .03], .035); }
      plastic(g, WOOD); g.cylinder([.31, .13, -.17], [.31, y + .3, -.17], .02, .018, 10); plastic(g, SUN); g.sphere([.31, y + .32, -.17], .045, 12); feather(g, [.33, y + .24, -.19], [.07, -.24, 0], .03); feather(g, [.29, y + .24, -.19], [-.05, -.24, 0], .03, CORAL);
    }
  },
};
export function figure(g, kind, cow) { const s = cow ? SIDES.cowboys : SIDES.warriors; base(g, s); PARTS[kind](g, s, cow); }
export const COLORS = { 1: [SIDES.cowboys.coat, SIDES.cowboys.dark, TAN, IVORY, BROWN], [-1]: [TEAL, HIDE, CORAL, SIDES.warriors.base, IVORY] };
