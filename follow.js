// Remove follow from world.yml to remove this camera. It moves after the player, in the same frame.
import { view } from "./eye.js";
spawn(view);
const EYES = .4; // of their height, how far over their middle their eyes are
// Keep the view continuous through portals and while boarding or leaving a vehicle.
let ride = null, yaw = 0, held = 0, turned = 0;
const W = new Float64Array(7);
on("frame", (now, dt) => {
  for (const eye of having("eye", "at", "rotation")) {
    const e = eye.eye, own = e.own, look = e.look, p = eye.at, r = eye.rotation;
    if (own === null || own.at === undefined || !worldPosition(own, W)) continue;
    const far = own["portal/turned"] ?? 0; if (far !== turned) { look.turn += far - turned; turned = far; }
    if (own.at.parent !== ride) { const is = yaw + look.turn - held; ride = own.at.parent; if (ride === null) { look.turn = is; yaw = held = 0; } else { yaw = is; held = look.turn; } }
    if (ride !== null) { const by = W[4] - own.rotation.y - yaw; yaw += Math.atan2(Math.sin(by), Math.cos(by)) * Math.min(1, 4 * dt); }
    p.space = W[0]; p.x = W[1]; p.y = W[2] + (own.size?.y ?? 0) * EYES; p.z = W[3]; r.x = look.tilt; r.y = yaw + look.turn - held;
  }
  if (ride === null) return "rest"; // until a tick, the hand or a write: whatever moved it, it is laid again
});
