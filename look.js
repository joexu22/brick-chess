// The sky shows a clear morning over a field of long grass. lib/sky draws sky. lib/light samples environment without disc or wisps. Indoors, give it windows, walls and ceiling by direction.
// lit combines sun (sun.yml), lamps, ambient light and haze. lit and sky tonemap their own light. For eye adaptation, glow or pixel art, list lib/tone and remove those tonemap calls. lib/tone calls it once.
// Noise for the cloud wisps.
const grain = new Uint8Array(128 * 128 * 4);
for (let i = 0, h = 7; i < grain.length; i++) { h = (Math.imul(h, 1664525) + 1013904223) | 0; grain[i] = h >>> 24; }
export const textures = { grain: { source: grain, size: [128, 128], format: "rgba8unorm" } };
export const shader = `
// The colors, each as light (1: the picture's white). The sky: overhead, a quarter of the way up, low, at its foot; round a low sun and near it; its wisps; under the horizon, where the ground sends its color up
const skyHigh = vec3f(.0212, .1746, .7605); const skyUp = vec3f(.0887, .3515, .8963); const skyLow = vec3f(.2961, .6038, .9647);
const skyFoot = vec3f(.552, .7157, .855); const skyWarm = vec3f(.956, .6445, .4564); const skyGlow = vec3f(1., .7605, .2874);
const skyWisp = vec3f(1., .807, .7305); const skyUnder = vec3f(.107, .131, .05); const skyBand = vec2f(.1, .38);
// the sun's disc, over white: an HDR screen shows it so
const sunDisc = vec3f(6., 6., 5.13);
// Haze colors. At airHalf meters the haze halves contrast.
const airFar = vec3f(.162, .4125, .807); const airWarm = vec3f(1., .6724, .305); const airHalf = 1650.;
fn grained(uv: vec2f) -> vec2f { return textureSampleLevel(grain, repeatSampler, uv, 0.).rg - .5; }
// how far a unit direction is from the sun's, 0 at it, heights doubled: warm round a low sun, widest at the horizon
fn sunOff(direction: vec3f) -> f32 { let sun = sunDirection(); return 1. - (dot(direction, sun) + 3. * direction.y * sun.y) * inverseSqrt((1. + 3. * direction.y * direction.y) * (1. + 3. * sun.y * sun.y)); }
fn environment(direction: vec3f) -> vec3f {
  if (direction.y <= -.2) { return skyUnder; } // well under the horizon: the ground alone
  return skyLight(direction, sunOff(direction));
}
// off: its sunOff. skyFoot is mixed in under skyBand.x, skyHigh over skyBand.y
fn skyLight(direction: vec3f, off: f32) -> vec3f {
  let up = direction.y;
  if (up < skyBand.x || up > skyBand.y) {
    if (up > skyBand.y) { return glowed(mix(mix(skyLow, skyUp, smoothstep(.07, .42, up)), skyHigh, skyEase((up - skyBand.y) / (1. - skyBand.y))), off); }
    if (up < 0.) { return mix(skyUnder, glowed(skyFoot, off), smoothstep(-.2, -.01, up)); }
    let foot = mix(skyFoot, skyLow, skyEase(up / skyBand.x));
    if (up < .07) { return glowed(foot, off); }
    return glowed(mix(foot, skyUp, skyEase((up - .07) / .35)), off);
  }
  return glowed(mix(skyLow, skyUp, skyEase((up - .07) / .35)), off);
}
fn skyEase(t: f32) -> f32 { return t * (t * (3. - 2. * t)); }
fn glowed(seen: vec3f, off: f32) -> vec3f { return mix(seen + (.92 * skyWarm - .92 * seen) * exp(-off / .05), skyGlow, exp(-off / .016)); }
fn sky(direction: vec3f) -> vec3f {
  let off = sunOff(direction); let toSun = dot(direction, sunDirection()); let seen = skyLight(direction, off);
  // the sun's glare, skipped where it adds nought; its disc: the sky's one light over 1.25
  if (toSun > .97) {
    let near = 1. - toSun; let risen = step(-.02, direction.y); let glare = .15 * exp(-near / .0014);
    if (near < .0016) { return tonemap(wisped(mix(seen, sunDisc, risen * max(glare, smoothstep(.00046, .00032, near))), direction, off)); }
    return tonemapSDR(wisped(mix(seen, sunDisc, risen * glare), direction, off));
  }
  return tonemapSDR(wisped(seen, direction, off));
}
// wisps of high cloud, combed out along the wind
fn wisped(light: vec3f, direction: vec3f, off: f32) -> vec3f {
  let p = direction.xz / (direction.y + .16); let q = vec2f(p.x * .838 + p.y * .547, p.y * .838 - p.x * .547);
  let drifts = grained(vec2f(q.x * .0055 + .31, q.y * .05));
  if (drifts.x > .02) {
    let thick = drifts.x + .5 * grained(vec2f(q.x * .011 + .1 * drifts.y, q.y * .13)).x;
    if (thick > .27) { return mix(light, mix(skyWisp, skyGlow, .7 * exp(-off / .08)), .7 * (smoothstep(.27, .45, thick) * smoothstep(.03, .16, direction.y) * smoothstep(.7, .4, direction.y))); }
  }
  return light;
}
struct Lit { color: vec3f, at: vec3f, normal: vec3f, roughness: f32, metalness: f32, emissive: vec3f }
fn lit(s: Lit) -> vec4f {
  // specular reflects lamps and environment by roughness and metalness. A rough nonmetal takes only matte light.
  if (s.roughness < 1. || s.metalness != 0.) { return vec4f(hazed(specular(s.at, s.normal, s.roughness, mix(vec3f(.04), s.color, s.metalness)) + matteOf(s.color * (1. - s.metalness), s.at, s.normal) + s.emissive, s.at), 1.); }
  return vec4f(hazed(matteOf(s.color, s.at, s.normal) + s.emissive, s.at), 1.);
}
fn matteOf(color: vec3f, at: vec3f, normal: vec3f) -> vec3f { return color * (sunlight(at, normal) + lamplight(at, normal) + ambient(at, normal)); }
fn hazed(color: vec3f, at: vec3f) -> vec3f {
  let way = at - camera.at; let d2 = dot(way, way); let to = max(dot(way, sunDirection()) * inverseSqrt(max(d2, 1e-6)), 0.);
  return tonemap(mix(color, mix(airFar, airWarm, exp(-(1. - to) / .02)), 1. - exp2(-d2 / (airHalf * airHalf))));
}
fn pbr(color: vec3f, at: vec3f, normal: vec3f, roughness: f32, metalness: f32, emissive: vec3f) -> vec3f { return lit(Lit(color, at, normal, roughness, metalness, emissive)).rgb; }
// tonemapSDR: the light as it is; over 0.8 it keeps its color nearing white, a tanh by an exp. An HDR screen shows what that lays at white over white, softly, by stops over 1.25, where light first reaches white; another's peak is 1. camera.peak, the same: the arm's first read keeps the arm
fn tonemap(color: vec3f) -> vec3f {
  let m = max(color.r, max(color.g, color.b)); if (m <= .8 && mainCamera.peak == 1.) { return color; }
  let bent = tonemapSDR(color); let peak = camera.peak; if (peak == 1.) { return bent; }
  let p = log2(peak); let s = log2(max(m / 1.25, 1.001));
  return bent * exp2(p * s * s / (s * s + p * p));
}
fn tonemapSDR(color: vec3f) -> vec3f { let m = max(color.r, max(color.g, color.b)); if (m <= .8) { return color; } let e = exp((.8 - m) / .1); return color * ((1. + .6 * e) / (m + m * e)); }
`;
