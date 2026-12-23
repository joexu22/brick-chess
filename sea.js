// The sea: one flat sheet whose ripples are only in how it takes the light.
export const schema = "bool";
export const local = true;
export const bounds = [1200, 2, 1200];
export function mesh(m) { m.vertex(-.5, 0, -.5); m.vertex(.5, 0, -.5); m.vertex(.5, 0, .5); m.vertex(-.5, 0, -.5); m.vertex(.5, 0, .5); m.vertex(-.5, 0, .5); }
export const shader = `
fn fragment(c: VertexOutput) -> Lit {
  let p = c.at.xz; let t = camera.time; let far = length(c.at - camera.at);
  let calm = 1. / (1. + far * far * .0006);
  var slope = vec2f(0.);
  slope += vec2f(.8, .6) * cos(dot(p, vec2f(.8, .6)) * .9 + t * .9) * .05;
  slope += vec2f(-.5, .86) * cos(dot(p, vec2f(-.5, .86)) * 1.7 + t * 1.3) * .05;
  slope += vec2f(.96, -.28) * cos(dot(p, vec2f(.96, -.28)) * 3.1 - t * 1.7) * .04;
  slope += vec2f(.2, .98) * cos(dot(p, vec2f(.2, .98)) * 5.3 + t * 2.3) * .03;
  let n = normalize(vec3f(-slope.x * calm, 1., -slope.y * calm));
  let deep = smoothstep(6., 60., length(p));
  let color = mix(vec3f(.012, .2, .25), vec3f(.004, .06, .16), deep);
  return Lit(color, c.at, n, .3, 0., vec3f(0.));
}
fn castShadow(c: VertexOutput) -> bool { return false; }
`;
