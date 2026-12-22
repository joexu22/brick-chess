// lib/land. Name store maps in surfaces. lies(x, y, z, up, deep) gives each a share over the field. Their heights blend them.
import { noise2 } from "lib/noise";
export const surfaces = {};
function ease(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
// Level radius in meters.
const LEVEL = 8;
// Elevation in meters. A hill, a hollow, swells and distant, walkable mountains.
// Turn the range so it dips towards the sun.
// a crest is rounded by a tenth of a wave: a crease would ask every far cube for its finest form
function ridged(x, z) { const w = noise2(x, z), n = (1 - Math.sqrt(w * w + .01)) / .9; return n * n; }
export function column(east, south) {
  const x = .98 * east + .199 * south, z = .98 * south - .199 * east;
  const far = Math.sqrt(x * x + z * z), out = Math.max(far - LEVEL, 0);
  let high = (9 * noise2(x / 170 + 3.1, z / 170) + 4 * noise2(x / 67, z / 67 + 1.7)) * ease(7, 102, out) - 11 * ease(0, 67, out) + 10 * ease(67, 222, out);
  if (far > 400) high += ease(400, 1600, far) * (40 * noise2(x / 610, z / 610) + 16);
  if (far > 1400) high += ease(1400, 3800, far) * (1 - .85 * ease(.7, .98, -(.454 * x + .891 * z) / far)) * (ridged(x / 1500 + 3.7, z / 1500) * (150 + 330 * ridged(x / 5200, z / 5200 + 8.2)) + 80 * ridged(x / 430 + 1.4, z / 430));
  return high;
}
export function land(x, y, z, column) { return column - y; }
// Dry grass at the root. Land takes dye until the shader arrives.
const FIELD = [.084, .103, .029];
const turf = new Uint8Array(4096);
for (let i = 0, h = 9; i < turf.length; i++) { h = Math.imul(h, 1664525) + 1013904223; turf[i] = h >>> 24; }
export const textures = { turf: { source: turf, size: [64, 64], format: "r8unorm" } };
export const dye = FIELD;
export const shader = `
const field = vec3f(${FIELD}); const rockFar = vec3f(.13, .15, .13);
fn fragment(c: VertexOutput) -> Lit {
  faceNormal(vec3f());
  // Clumps and short blades fade below a pixel. Tall grass grows in geometry/scatter.js.
  let p = c.at.xz;
  let clump = textureSampleLevel(turf, repeatSampler, p / 16., 0.).r - .5;
  let tuft = textureSampleLevel(turf, repeatSampler, vec2f(p.x + p.y, .5 * (p.x - p.y)), 0.).r - .5;
  let px = length(fwidth(p));
  let roots = field * (1. + .65 * clump * saturate(1. - 4. * px) + 1.2 * tuft * saturate(1. - 64. * px));
  let s = groundOver(Surface(mix(roots, rockFar, smoothstep(70., 190., c.at.y)), normalize(c.normal), 1., 0., .5), c, 3.);
  return Lit(s.color, c.at, s.normal, s.roughness, s.metalness, vec3f());
}
// Let cliffs cast a shadow by removing this line.
fn castShadow(c: VertexOutput) -> bool { return false; }
`;
