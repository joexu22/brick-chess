// lib/geometry scatters each mesh(g) from ground level. Spacing is in meters. where gives density. Solids hide what's underneath.
// For a forest import { tree } from "lib/mesh/trees" and shape the crown of each species in mesh(g).
import { noise2 } from "lib/noise";
// The colors, each lightness, chroma and hue
const GRASS = [.5, .096, 127], PETAL = [.984, .013, 97.5], HEART = [.854, .157, 87.9];
const dice = () => Math.random();
// fresh growth above the dry grass
function grass(g) {
  for (let i = 0; i < 24; i++) {
    g.save(); g.translate((dice() - .5) * .5, 0, (dice() - .5) * .5); g.rotate(0, dice() * 6.28, 0);
    const tall = i < 5 ? .5 + .35 * dice() : .2 + .3 * dice(), wide = .009 + .011 * dice();
    g.color(GRASS[0] * (.92 + .16 * dice()), GRASS[1], GRASS[2] + 18 * (tall - .45)); g.tri([-wide, 0, 0], [wide, 0, 0], [0, tall, tall * (.25 + .5 * dice())]);
    g.restore();
  }
}
// a daisy: a stem, eight petals and a heart, its face leaning over
function daisy(g) {
  const tall = .45 + .2 * dice();
  g.color(GRASS[0] * .9, GRASS[1], GRASS[2]); g.tri([-.01, 0, 0], [.01, 0, 0], [0, tall, 0]);
  g.save(); g.translate(0, tall, 0); g.rotate(.5 + .3 * dice(), 0, 0);
  g.color(...PETAL);
  for (let k = 0; k < 8; k++) { const a = k * .785, b = a + .6; g.tri([0, 0, 0], [Math.cos(a) * .09, .02, Math.sin(a) * .09], [Math.cos(b) * .09, .02, Math.sin(b) * .09]); }
  g.color(...HEART); for (let k = 0; k < 5; k++) { const a = k * 1.257; g.tri([0, .035, 0], [Math.cos(a) * .033, .02, Math.sin(a) * .033], [Math.cos(a + 1.257) * .033, .02, Math.sin(a + 1.257) * .033]); }
  g.restore();
}
// The grass stands where the ground is no cliff, thins up a mountain, and stands where no surface of the land lies over the field (land/ground.js `lies`) but one named for grass, taller and lighter in drifts; daisies in patches of it. Both lean with the wind
const green = /grass|turf|lawn|meadow/i;
const open = (x, y, z, up, lies) => { let share = up > .35 ? Math.min(Math.max((190 - y) / 120, 0), 1) : 0; for (const name in lies) if (!green.test(name)) share = Math.min(share, 1 - lies[name]); return share; };
export const scatter = {
  grass: { mesh: grass, spacing: .36, light: [.84, 1.16], sway: .25, where: (x, y, z, up, lies) => ({ density: open(x, y, z, up, lies), size: 1 + .25 * noise2(x / 11, z / 11), light: 1 + .25 * noise2(x / 60 + 7, z / 60), hue: .012 * noise2(x / 35, z / 35) }) },
  daisies: { mesh: daisy, spacing: .6, sway: .2, where: (x, y, z, up, lies) => open(x, y, z, up, lies) * Math.max(0, .7 * noise2(x / 13, z / 13)) },
};
