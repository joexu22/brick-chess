// The sky over the board, and what shiny plastic reflects of it.
export const shader = `
fn evening() -> f32 { return 1. - smoothstep(.2, .5, sunDirection().y); }
fn air(d: vec3f) -> vec3f {
  let up = max(d.y, 0.); let late = evening();
  let blue = mix(vec3f(.42, .7, .92), vec3f(.05, .24, .68), smoothstep(0., .6, up));
  let dusk = mix(mix(vec3f(.95, .42, .16), vec3f(.42, .16, .3), smoothstep(0., .22, up)), vec3f(.035, .045, .16), smoothstep(.15, .6, up));
  let warm = pow(max(dot(d, sunDirection()), 0.), 12.);
  return mix(mix(blue, dusk, late), vec3f(1., .93, .78), .35 * warm * (1. - .6 * late));
}
fn puffs(d: vec3f) -> f32 {
  if (d.y < .02) { return 0.; }
  let p = d.xz / (d.y + .12) * 1.4; var v = 0.;
  for (var i = 0; i < 4; i++) { let f = f32(i); v += sin(p.x * (1.1 + f * .9) + f * 2.1 + .01 * camera.time) * sin(p.y * (1.3 + f * .8) + f * 4.7) / (1.2 + f); }
  return smoothstep(.45, .8, v) * smoothstep(.02, .15, d.y);
}
fn sky(d: vec3f) -> vec3f { return mix(air(d), mix(vec3f(.97, .98, 1.), vec3f(.75, .34, .27), evening()), .85 * puffs(d)); }
fn environment(d: vec3f) -> vec3f { let k = mix(1., .42, evening()); return k * around(d); }
fn around(d: vec3f) -> vec3f { if (d.y < 0.) { return .55 * mix(vec3f(.42, .6, .7), vec3f(.2, .22, .2), smoothstep(0., .3, -d.y)); } return .55 * mix(air(d), vec3f(.8, .78, .72), .45); }
`;
