// The score: a calm tune while the sides form up, a battle tune once enough pieces have fallen, and the place's own air under both.
import { sound } from "lib/sound";
const SCORES = [
  { calm: "cdn/music-jaunty-nautical-sea-shanty-concertina-fiddle-acoustic-guitar-hand-drum-instrumental-loop.mp3", battle: "cdn/music-heroic-naval-battle-orchestral-sea-shanty-snare-drums-brass-fiddle-instrumental-loop.mp3", air: "cdn/sfx-gentle-ocean-waves-lapping-on-a-wooden-dock-loop.mp3" },
  { calm: "cdn/music-easygoing-western-acoustic-guitar-harmonica-banjo-soft-hand-percussion-desert-trail-instrumental-loop.mp3", battle: "cdn/music-epic-western-showdown-galloping-drums-twangy-guitar-trumpet-whistling-strings-instrumental-loop.mp3", air: "cdn/sfx-gentle-desert-wind-with-crickets-loop.mp3" },
];
const LOUD = .6, FADE = 1.6; // the music's full gain, and seconds to cross from one track to the other
export const score = { on: true, battle: false, set: 0, camp: false, low: false }; // camp: at the storyteller's fire. low: he may be talking
const FIRE = "cdn/sfx-crackling-campfire-with-night-crickets-loop.mp3"; let hush = 1;
storage.read("music").then((kept) => { if (kept === "off") score.on = false; }).catch(() => {});
export function toggle() { score.on = !score.on; storage.write("music", score.on ? "on" : "off").catch(() => {}); }
const tracks = SCORES.flatMap((s, set) => [{ file: s.calm, set, battle: false, now: null, level: 0 }, { file: s.battle, set, battle: true, now: null, level: 0 }]);
let air = null, airOf = "";
export function conduct(dt) {
  const place = score.camp ? FIRE : SCORES[score.set].air;
  if (airOf !== place) { air?.stop(0); airOf = place; air = sound(place, undefined, { gain: score.camp ? .16 : .05, loop: true }); }
  hush += ((score.low ? .3 : 1) - hush) * (1 - Math.exp(-dt * 3));
  for (const t of tracks) {
    const want = score.on && score.set === t.set && score.battle === t.battle ? 1 : 0;
    if (want && !t.now) t.now = sound(t.file, undefined, { gain: 0, loop: true, group: "music" });
    if (!t.now) continue;
    t.level += Math.max(-dt / FADE, Math.min(dt / FADE, want - t.level));
    t.now.gain = LOUD * hush * Math.sin(t.level * Math.PI / 2);
    if (!want && t.level <= 0) { t.now.stop(0); t.now = null; }
  }
}
