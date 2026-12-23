// The twelve brick-built pieces, in meters, feet at y 0, looking to -z. kind as in rules.js, navy or pirates.
export const SKIN = [.83, .115, 82], GOLD = [.8, .145, 86], INK = [.2, .015, 260], IVORY = [.95, .015, 90], WOOD = [.5, .085, 55], STEEL = [.62, .015, 250], STONE = [.76, .02, 250];
const SIDE = { navy: { coat: [.5, .17, 258], dark: [.33, .11, 262], trim: IVORY, base: [.93, .02, 240], hair: [.45, .08, 55] }, pirates: { coat: [.52, .2, 27], dark: [.24, .02, 30], trim: [.3, .02, 30], base: [.3, .04, 25], hair: [.22, .02, 40] } };
export const plastic = (g, c, rough = .3) => g.color(...c).metalness(0).roughness(rough);
export const metal = (g, c, rough = .28) => g.color(...c).metalness(.3).roughness(rough);
export const brick = (g, x, y, z, w, h, d, bevel = .022) => g.box([x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], bevel);
const stud = (g, x, y, z, r = .075, h = .05) => g.lathe([[0, y + h], [r - .012, y + h], [r, y + h - .012], [r, y]].map(([a, b]) => [a, b]), 16) && 0;
function studAt(g, x, y, z, r, h) { g.save(); g.translate(x, 0, z); stud(g, 0, y, 0, r, h); g.restore(); }
export function base(g, s) {
  plastic(g, s.base, .35);
  g.lathe([[0, .1], [.33, .1], [.36, .07], [.36, 0], [0, 0]], 32);
  plastic(g, s.coat, .3); g.lathe([[0, .13], [.29, .13], [.305, .115], [.305, .1], [0, .1]], 32);
}
export function face(g, y, { beard, patch, hair } = {}) {
  plastic(g, SKIN, .34); brick(g, 0, y, 0, .3, .27, .28, .06);
  plastic(g, INK, .2);
  g.cylinder([-.065, y + .16, -.137], [-.065, y + .16, -.15], .02, .02, 12);
  if (patch) { brick(g, .065, y + .115, -.142, .085, .08, .02, .008); brick(g, 0, y + .2, -.137, .29, .018, .018, .004); }
  else g.cylinder([.065, y + .16, -.137], [.065, y + .16, -.15], .02, .02, 12);
  if (beard) { plastic(g, beard, .6); brick(g, 0, y - .07, -.135, .25, .14, .07, .025); }
  else brick(g, 0, y + .07, -.14, .1, .018, .015, .004);
  if (hair) { plastic(g, hair, .6); brick(g, 0, y + .06, .13, .3, .2, .07, .025); }
}
export function body(g, s, { tall = 1, sash, buttons } = {}) {
  const leg = .2 * tall, top = .13 + leg;
  plastic(g, s.dark); brick(g, -.085, .13, 0, .15, leg, .2); brick(g, .085, .13, 0, .15, leg, .2);
  plastic(g, s.coat);
  const y = top, h = .3 * tall;
  g.hull([[-.2, y, -.11], [.2, y, -.11], [.2, y, .11], [-.2, y, .11], [-.15, y + h, -.1], [.15, y + h, -.1], [.15, y + h, .1], [-.15, y + h, .1]]);
  if (sash) { plastic(g, sash); brick(g, 0, y + .01, 0, .42, .055, .24, .01); }
  if (buttons) { metal(g, GOLD); for (const u of [.12, .2, .28]) g.sphere([0, y + u * tall, -.115], .018, 10); }
  return y + h;
}
// two arms from the shoulders; each hand's place comes back
export function arms(g, s, y, left = [-.27, -.2, -.1], right = [.27, -.2, -.1]) {
  for (const [x, hand] of [[-.18, left], [.18, right]]) {
    plastic(g, s.coat); g.tube([[x, y - .05, 0], [(x + hand[0]) / 2 + Math.sign(x) * .03, y + hand[1] / 2 - .02, hand[2] * .3], [hand[0], y + hand[1], hand[2]]], [.055, .055, .048], 12);
    plastic(g, SKIN); g.sphere([hand[0], y + hand[1], hand[2]], .055, 14);
  }
}
const tricorn = (g, y, color, trim) => {
  plastic(g, color, .5); g.lathe([[0, y + .13], [.1, y + .12], [.14, y + .02], [.14, y], [0, y]], 20);
  g.hull([[-.25, y, -.13], [.25, y, -.13], [0, y, .27], [-.27, y + .09, -.15], [.27, y + .09, -.15], [0, y + .09, .3], [-.21, y, -.1], [.21, y, -.1]]);
  metal(g, trim); g.tube([[-.27, y + .095, -.15], [.27, y + .095, -.15], [0, y + .095, .3]], .013, 8, true);
};
const crown = (g, y, r, points, high) => {
  metal(g, GOLD, .22); g.lathe([[r - .03, y + .07], [r, y + .07], [r, y], [r - .03, y]], 28);
  for (let i = 0; i < points; i++) { const a = i / points * Math.PI * 2, x = Math.sin(a) * (r - .015), z = Math.cos(a) * (r - .015); g.cylinder([x, y + .06, z], [x * 1.12, y + high, z * 1.12], .028, .006, 8); g.sphere([x * 1.12, y + high, z * 1.12], .022, 10); }
};

const PARTS = {
  1(g, s, navy) { // a deckhand
    const y = body(g, s, { tall: .8, sash: navy ? null : IVORY }); arms(g, s, y); face(g, y, { patch: false });
    if (navy) { plastic(g, IVORY, .5); g.lathe([[0, y + .37], [.13, y + .37], [.17, y + .33], [.15, y + .29], [.165, y + .25], [0, y + .25]], 24); plastic(g, s.coat); g.lathe([[.166, y + .285], [.166, y + .255], [.15, y + .255], [.15, y + .285]], 24); }
    else { plastic(g, s.coat, .5); g.lathe([[0, y + .34], [.09, y + .325], [.16, y + .27], [.172, y + .2], [.15, y + .2]], 20); g.sphere([.13, y + .22, .12], .045, 10); g.hull([[.13, y + .22, .14], [.2, y + .1, .2], [.12, y + .08, .22]].flatMap(([a, b, c]) => [[a, b, c], [a + .02, b, c + .02]])); }
  },
  2(g, s, navy) { // a horse of bricks
    const coat = navy ? IVORY : [.36, .06, 45], mane = navy ? s.coat : INK;
    plastic(g, coat, .38);
    brick(g, 0, .13, .06, .34, .2, .42, .04);
    g.hull([[-.13, .3, -.1], [.13, .3, -.1], [.14, .3, .24], [-.14, .3, .24], [-.105, .78, -.12], [.105, .78, -.12], [.1, .84, .12], [-.1, .84, .12]]);
    g.hull([[-.1, .66, -.05], [.1, .66, -.05], [.1, .92, .06], [-.1, .92, .06], [-.075, .62, -.4], [.075, .62, -.4], [.075, .75, -.41], [-.075, .75, -.41]]);
    for (const x of [-.065, .065]) g.cylinder([x, .88, .03], [x * 1.25, 1.03, .02], .04, .008, 8);
    plastic(g, mane, .55); for (let i = 0; i < 5; i++) brick(g, 0, .36 + i * .115, .235 - i * .035, .1, .1, .11, .02); brick(g, 0, .9, -.04, .09, .09, .12, .02);
    plastic(g, INK, .15); for (const x of [-.1, .1]) g.sphere([x, .81, -.1], .026, 12); for (const x of [-.045, .045]) g.sphere([x, .71, -.408], .015, 8);
    plastic(g, s.coat); g.tube([[-.092, .66, -.24], [-.092, .815, -.22], [.092, .815, -.22], [.092, .66, -.24]], .016, 8, true); brick(g, 0, .3, -.115, .3, .1, .05, .012);
    metal(g, GOLD); g.sphere([0, .35, -.145], .035, 12);
  },
  3(g, s, navy) { // a chaplain in a tall split hat, a sea-witch-doctor's hood for the pirates
    plastic(g, navy ? IVORY : s.dark, .5); g.lathe([[0, .62], [.13, .62], [.17, .5], [.24, .13], [0, .13]], 24);
    plastic(g, s.coat); brick(g, 0, .2, -.2, .1, .36, .04, .01);
    const y = .6; arms(g, s, y, [-.25, -.18, -.12], [.29, -.12, -.14]); face(g, y, { beard: navy ? null : [.75, .01, 80], hair: s.hair });
    plastic(g, navy ? IVORY : s.coat, .4);
    for (const x of [-1, 1]) g.hull([[x * .018, y + .26, -.12], [x * .15, y + .26, -.08], [x * .15, y + .26, .08], [x * .018, y + .26, .12], [x * .16, y + .4, 0], [x * .018, y + .42, -.09], [x * .018, y + .42, .09], [x * .02, y + .6, 0]]);
    metal(g, GOLD); g.lathe([[.165, y + .3], [.172, y + .3], [.172, y + .255], [.15, y + .255]], 24); g.sphere([0, y + .61, 0], .035, 12);
    g.cylinder([.29, .13, -.16], [.29, .98, -.16], .018, .018, 10); g.torus([.29, 1.05, -.16], [0, 0, 1], .065, .016, 20);
  },
  4(g, s, navy) { // a tower with a gun
    const wall = navy ? STONE : WOOD;
    for (let r = 0; r < 5; r++) { const w = .5 - r * .012, y = .13 + r * .12; g.color(wall[0] + (r % 2 ? .035 : -.02), wall[1], wall[2]).metalness(0).roughness(.5); brick(g, 0, y, 0, w, .115, w, .014); }
    plastic(g, s.coat); brick(g, 0, .73, 0, .6, .07, .6, .014);
    plastic(g, wall, .5); for (const x of [-.22, 0, .22]) for (const z of [-.22, 0, .22]) if (x || z) { brick(g, x, .8, z, .13, .12, .13, .014); studAt(g, x, .92, z, .04, .03); }
    plastic(g, INK, .4); brick(g, 0, .3, -.243, .2, .2, .03, .01); metal(g, navy ? GOLD : STEEL, .35); g.cylinder([0, .4, -.2], [0, .42, -.42], .07, .055, 18); g.torus([0, .42, -.42], [0, 0, 1], .055, .016, 18);
    plastic(g, WOOD); g.cylinder([0, .8, 0], [0, 1.28, 0], .018, .018, 8); plastic(g, navy ? s.coat : INK); brick(g, .13, 1.1, 0, .24, .16, .022, .006); plastic(g, IVORY); if (navy) { brick(g, .13, 1.165, 0, .24, .03, .03, .004); brick(g, .13, 1.1, 0, .03, .16, .03, .004); } else { g.sphere([.13, 1.19, 0], [.042, .042, .02], 12); brick(g, .13, 1.13, 0, .06, .03, .034, .004); }
  },
  5(g, s, navy) { // a queen
    plastic(g, s.coat, .35); g.lathe([[0, .72], [.12, .72], [.115, .56], [.2, .36], [.29, .13], [0, .13]], 32);
    plastic(g, navy ? IVORY : INK, .4); g.lathe([[.285, .2], [.3, .13], [.27, .13], [.26, .2]], 32); brick(g, 0, .56, 0, .26, .045, .24, .012);
    const y = .74; arms(g, s, y, [-.24, -.2, -.14], [.24, -.2, -.14]); plastic(g, navy ? [.72, .13, 75] : INK, .5); brick(g, 0, y - .1, .12, .34, .42, .12, .05); face(g, y, {});
    plastic(g, navy ? [.72, .13, 75] : INK, .5); brick(g, 0, y + .22, .02, .33, .09, .3, .035);
    crown(g, y + .29, .16, 7, .2); plastic(g, s.coat, .15); g.sphere([0, y + .4, 0], .07, 16);
    metal(g, GOLD); g.torus([0, y - .02, 0], [0, 1, 0], .115, .018, 24);
  },
  6(g, s, navy) { // a king; the pirates' wears a captain's hat under his crown
    plastic(g, navy ? [.42, .17, 25] : INK, .55); g.hull([[-.2, .8, .1], [.2, .8, .1], [.31, .14, .2], [-.31, .14, .2], [-.2, .8, .14], [.2, .8, .14], [.31, .14, .25], [-.31, .14, .25]]);
    const y = body(g, s, { tall: 1.35, sash: GOLD, buttons: true }); plastic(g, IVORY, .6); g.torus([0, y - .01, 0], [0, 1, 0], .15, .045, 20);
    arms(g, s, y, [-.27, -.22, -.12], [.31, -.16, -.15]); face(g, y, { beard: navy ? [.92, .01, 80] : [.2, .02, 40], patch: !navy, hair: navy ? [.92, .01, 80] : s.hair });
    let top = y + .26; if (!navy) { tricorn(g, top, INK, GOLD); top += .11; }
    crown(g, top, navy ? .165 : .12, 6, .16); plastic(g, s.coat, .4); g.sphere([0, top + .05, 0], [.12, .09, .12], 16);
    metal(g, GOLD, .22); brick(g, 0, top + .13, 0, .04, .2, .04, .008); brick(g, 0, top + .21, 0, .14, .04, .04, .008);
    metal(g, STEEL, .2); g.hull([[.31, y - .12, -.17], [.33, y - .12, -.17], [.31, y - .12, -.13], [.33, y - .12, -.13], [.32, y + .42, -.2]]); metal(g, GOLD); brick(g, .32, y - .14, -.15, .13, .03, .06, .008);
  },
};
export const TALL = [0, 1.0, 1.05, 1.3, 1.3, 1.3, 1.6];
export function figure(g, kind, navy) { const s = navy ? SIDE.navy : SIDE.pirates; base(g, s); PARTS[kind](g, s, navy); }
export const COLORS = { 1: [SIDE.navy.coat, SIDE.navy.dark, IVORY, SKIN, GOLD], [-1]: [SIDE.pirates.coat, SIDE.pirates.dark, WOOD, SKIN, GOLD] };
