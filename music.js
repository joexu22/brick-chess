// The score: a calm shanty while the fleets form up, a battle shanty once enough pieces have fallen, waves under both.
import { sound } from "lib/sound";
const CALM = "cdn/music-jaunty-nautical-sea-shanty-concertina-fiddle-acoustic-guitar-hand-drum-instrumental-loop.mp3";
const BATTLE = "cdn/music-heroic-naval-battle-orchestral-sea-shanty-snare-drums-brass-fiddle-instrumental-loop.mp3";
const WAVES = "cdn/sfx-gentle-ocean-waves-lapping-on-a-wooden-dock-loop.mp3";
const LOUD = .6, FADE = 1.6; // the music's full gain, and seconds to cross from one track to the other
export const score = { on: true, battle: false };
storage.read("music").then((kept) => { if (kept === "off") score.on = false; }).catch(() => {});
export function toggle() { score.on = !score.on; storage.write("music", score.on ? "on" : "off").catch(() => {}); }
const tracks = [{ file: CALM, now: null, level: 0 }, { file: BATTLE, now: null, level: 0 }];
let waves = null;
export function conduct(dt) {
  waves ??= sound(WAVES, undefined, { gain: .05, loop: true });
  tracks.forEach((t, i) => {
    const want = score.on && score.battle === (i === 1) ? 1 : 0;
    if (want && !t.now) t.now = sound(t.file, undefined, { gain: 0, loop: true, group: "music" });
    if (!t.now) return;
    t.level += Math.max(-dt / FADE, Math.min(dt / FADE, want - t.level));
    t.now.gain = LOUD * Math.sin(t.level * Math.PI / 2);
    if (!want && t.level <= 0) { t.now.stop(0); t.now = null; }
  });
}
