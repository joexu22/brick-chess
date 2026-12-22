// Camera-relative movement. Light stick pressure or Shift walks. Releasing early shortens the jump.
import { move } from "lib/motion/move";
export const schema = { move: "stick", jump: "button", slow: "button" };
export const starts = { jump: ["Space", "PadA"], slow: ["ShiftLeft", "PadL3"] };
const RUN = 4.6; // m/s
const EASE = 7; // response per second
const LEAP = 6.8; // takeoff speed, m/s
const HEAVY = 11.2; // extra gravity, m/s²
const LATE = .1; // jump buffer and coyote time, seconds
const SOFT = 3, HARD = 12; // landing feedback thresholds, m/s
// wants and stood are the remaining buffer and coyote times.
let pad = null, asked = false, wants = 0, stood = 0;
export function step(own, dt) {
  if (!me || own.player !== me) return;
  const go = own.motion.move;
  // Stop when riding or leaving a game.
  if (dt === 0 || own.at.parent !== null) { if (go.x !== 0 || go.z !== 0) go.x = go.z = 0; return; }
  const hand = own.walk, push = Math.max(1, Math.hypot(hand.move.right, hand.move.forward)) * (hand.slow.held ? 2.6 : 1), right = hand.move.right / push, forward = hand.move.forward / push;
  if (pointer.touch && !asked) { asked = true; import("./pad.js").then((file) => { pad = file; }); }
  if (pad?.pressed() || hand.jump.pressed) wants = LATE; else if (wants > 0) wants -= dt;
  if (!go.airborne) stood = LATE; else if (stood > 0) stood -= dt;
  if (wants <= 0 && right === 0 && forward === 0 && go.x === 0 && go.z === 0 && !go.airborne) return;
  const turn = mainCamera?.rotation?.y || 0, sin = Math.sin(turn), cos = Math.cos(turn);
  const wx = (right * cos - forward * sin) * RUN, wz = (-right * sin - forward * cos) * RUN, gain = 1 - Math.exp(-dt * EASE);
  const vx = go.x + (wx - go.x) * gain, vz = go.z + (wz - go.z) * gain;
  go.x = Math.abs(wx - vx) < .01 ? wx : vx; go.z = Math.abs(wz - vz) < .01 ? wz : vz;
  if (wants > 0 && stood > 0) { go.vy = LEAP; wants = 0; stood = 0; }
  else if (go.airborne) { if (go.vy > 0 && hand.jump.released) go.vy *= .5; go.vy -= HEAVY * dt; }
  const fell = go.airborne ? -go.vy : 0;
  move(own, dt);
  if (fell > SOFT && !go.airborne) haptic(fell > HARD ? "heavy" : "soft");
}
