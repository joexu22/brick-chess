// Local first-person view. look steers it, own is the player. follow.js creates and places it.
export const schema = { look: "aim", own: "thing" };
export const local = true;
const STEEP = 1.45; // radians it looks up and down at the most, short of straight
const wide = () => me?.fov || (canvas.width < canvas.height ? 1.3 : canvas.height < 480 ? .95 : 1.1);
export const view = { eye: {}, camera: wide(), at: [1, 0, 1.62, 0], rotation: [0, 0, 0] };
export function step(eye) {
  if (!me) return;
  const e = eye.eye, look = e.look;
  if (e.own === null || e.own.player !== me) { let own = null; for (const t of having("walk", "player")) if (t.player === me) { own = t; break; } if (own === null) return; e.own = own; }
  if (look.tilt > STEEP) look.tilt = STEEP; else if (look.tilt < -STEEP) look.tilt = -STEEP;
  const own = e.own, turn = Math.fround(look.turn);
  if (own.rotation !== undefined && own.at?.parent === null && own.rotation.y !== turn) own.rotation.y = turn;
  eye.camera = wide();
}
