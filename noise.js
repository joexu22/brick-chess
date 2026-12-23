// The game's few sounds, made here: a wooden click, a clatter of bricks, a chime.
let ctx = null;
const wake = () => { try { ctx ??= new AudioContext(); } catch { ctx = null; } return ctx; };
function tone(freq, at, long, gain, type = "triangle", bend = 1) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t); if (bend !== 1) o.frequency.exponentialRampToValueAtTime(freq * bend, t + long);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + long);
  o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + long);
}
export function play(what) {
  if (!wake()) return;
  if (what === "pick") tone(620, 0, .06, .08);
  if (what === "put") { tone(190, 0, .09, .3, "triangle", .6); tone(1150, 0, .03, .07, "square", .7); }
  if (what === "smash") { tone(110, 0, .22, .35, "triangle", .5); for (let i = 0; i < 14; i++) tone(700 + ((i * 577) % 1500), .02 + i * .035 + (i % 3) * .012, .04, .07, "square", .7); }
  if (what === "check") { tone(740, .1, .18, .14); tone(988, .22, .3, .14); }
  if (what === "win") [523, 659, 784, 1047].forEach((f, i) => tone(f, .25 + i * .13, .45, .15));
  if (what === "end") [523, 440, 349].forEach((f, i) => tone(f, .25 + i * .18, .5, .13));
}
