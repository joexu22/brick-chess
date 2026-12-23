// The desert: one flat sheet, its ripples of sand only in how it takes the light.
export const schema = "bool";
export const local = true;
export const bounds = [1200, 2, 1200];
export { mesh } from "./sea.js";
export const shader = `
fn grain(p: vec2f) -> f32 { let i = floor(p); let f = fract(p); let u = f * f * (3. - 2. * f); let h = vec2f(127.1, 311.7);
  return mix(mix(fract(sin(dot(i, h)) * 43758.5), fract(sin(dot(i + vec2f(1., 0.), h)) * 43758.5), u.x), mix(fract(sin(dot(i + vec2f(0., 1.), h)) * 43758.5), fract(sin(dot(i + vec2f(1., 1.), h)) * 43758.5), u.x), u.y); }
fn fragment(c: VertexOutput) -> Lit {
  let p = c.at.xz; let far = length(c.at - camera.at); let calm = 1. / (1. + far * far * .0009);
  let wander = grain(p * .12) * 5.; let w = p.x * .55 + p.y * 2.1 + wander;
  let slope = vec2f(.25, .95) * cos(w * 1.9) * .1 * calm;
  let n = normalize(vec3f(-slope.x, 1., -slope.y));
  let patches = grain(p * .07) * .6 + grain(p * .31) * .4;
  let near = mix(vec3f(.36, .175, .075), vec3f(.47, .26, .115), patches);
  let color = mix(near, vec3f(.46, .29, .19), smoothstep(30., 260., length(p)));
  return Lit(color, c.at, n, .95, 0., vec3f(0.));
}
fn castShadow(c: VertexOutput) -> bool { return false; }
`;
