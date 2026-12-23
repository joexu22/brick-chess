// The front of the game: a title, the storyteller and his chapters. All of it is this device's own; a chapter chosen becomes a game on the shared table.
import { box } from "lib/boxes/fit";
import { sound } from "lib/sound";
import { INTRO, CHAPTERS, LOST } from "./chapters.js";
import { SETS } from "./sets.js";
import { LEVELS } from "./brain.js";
import { score } from "./music.js";

const FONT = "font-family:ui-rounded,'SF Pro Rounded','Nunito',system-ui,sans-serif;font-weight:700;box-sizing:border-box;text-align:center;";
const HIDE = "display:none";
const KEY = (c = "#f2b72e", ink = "#3a2300", low = "#b57d0c") => FONT + `color:${ink};background:${c};border-radius:.6em;box-shadow:0 .2em 0 ${low};cursor:pointer;&:hover{filter:brightness(1.08)}&:active{transform:translateY(.12em)}`;
const PAPER = FONT + "color:#3b2412;background:#f6e6c4f2;border-radius:.8em;box-shadow:0 .2em 0 #a57f4b;padding:.7em 1.1em;line-height:1.35;";
const CREDITS = `Hints are worked out by two chess engines:

Stockfish 19 Lite, by the Stockfish developers and Chess.com, LLC, with a net by Chris Bao. Free software under the GNU GPL, version 3, with no warranty. Its loader was changed for this game.
Source: github.com/official-stockfish/Stockfish and github.com/nmrugg/stockfish.js
License: gnu.org/licenses/gpl-3.0.html

A neural network (744706) from the Leela Chess Zero project, run by this game's own code: lczero.org

This game's source: github.com/joexu22/brick-chess

Old Barnaby's voice, the music and the sounds were made with AI.`;

// mode: "title", "credits", "tell" (he is talking), "chapters", or "game" (the board, and nothing of this but his words)
export const tale = { mode: "title" };
const ui = { title: box("Brick Chess"), under: box("A game of kings, a long way from home"), story: box("Story", true), quick: box("Quick Play", true), go: box("Continue", true), name: box("Old Barnaby"), words: box(), next: box("Next", true), skip: box("Skip", true), credits: box("Credits", true), sheet: box(CREDITS), done: box("Back", true), head: box("Choose a tale"), back: box("Back", true), hear: box("Hear the intro", true), note: box(), cards: CHAPTERS.map(() => box("", true)) };

// ---- his voice
let lines = [], at = 0, then = null, speech = null, began = false, clock = 0, said = null;
const hush = () => { speech?.stop(.1); speech = null; };
function speak(l) { hush(); said = l; began = false; clock = 0; speech = sound(l.voice, undefined, { gain: 1, group: "voice" }); }
// Whether this line is over: its recording has played out, or, where none can be heard, there was time to read it.
function over() { if (speech?.playing) began = true; const long = said.say.length * .075 + 2.5; return (began && !speech?.playing) || clock > long + (began ? 8 : 0); }
export const talking = () => !!speech?.playing;
function tell(list, after) { lines = list; at = 0; then = after; tale.mode = "tell"; speak(lines[0]); }
function onward() { at++; if (at < lines.length) speak(lines[at]); else finish(); }
function finish() { hush(); said = null; const f = then; then = null; f?.(); }
export function toChapters() { hush(); said = null; tale.mode = "chapters"; }
export function toTitle() { hush(); said = null; tale.mode = "title"; }
let note = "", noted = 0;
export function openChapter(n, start) { tell([CHAPTERS[n - 1].tell], () => { tale.mode = "game"; if (!start(n)) { tale.mode = "chapters"; note = "A game is already being played at this table."; noted = 5; } }); }
// what he says over a chapter that has just ended
export function verdict(n, won) { speak(won ? CHAPTERS[n - 1].won : LOST); }
export function quiet() { hush(); said = null; }

// ---- the screen. hooks: { start(chapter) -> did it begin, quick(), going: is a game waiting, won: bits of the chapters won }
export function present(f, dt, hooks) {
  const small = !f.wide, mode = tale.mode, X = f.w / 2, put = (b, show, x, y, w, h, css, size) => f.put(b, x, y, w, h, show ? css : HIDE, size);
  clock += dt; noted -= dt; score.low = mode !== "game" || !!said;
  const thanks = mode === "credits", title = mode === "title", talk = mode === "tell", list = mode === "chapters";
  put(ui.title, title, X, small ? 92 : 74, small ? 380 : 620, 80, FONT + "color:#ffe9b0;font-weight:900;text-shadow:0 .06em 0 #7a3d12,0 .12em .3em #000a;pointer-events:none;", small ? 54 : 70);
  put(ui.under, title, X, small ? 142 : 128, 380, 26, FONT + "color:#fff3d6;text-shadow:0 1px 4px #000c;pointer-events:none;", 16);
  // Story and Quick Play, and before them the game left standing, if there is one
  const row = hooks.going ? [[ui.go, "#ff7a4d", "#3b0f00", "#ad4020"]] : []; if (!hooks.going) put(ui.go, false, 0, 0, 1, 1, "", 1);
  row.push([ui.story], [ui.quick, "#3fae8f", "#062b22", "#23705a"]);
  row.forEach(([b, c, ink, low], i) => { const k = i - (row.length - 1) / 2; put(b, title, small ? X : X + k * 222, small ? f.h - 60 - (row.length - 1 - i) * 72 : f.h - 66, small ? 270 : 206, small ? 58 : 60, KEY(c, ink, low), 24); });
  put(ui.credits, title, small ? 44 : 48, 24, 72, 28, FONT + "color:#fff3d6;background:#2a1408a0;border-radius:.6em;cursor:pointer;&:hover{background:#2a1408e0}", 13);
  put(ui.sheet, thanks, small ? (f.w - 50) / 2 : X, (f.h - 60) / 2, small ? f.w - 66 : 620, f.h - 84, PAPER + "white-space:pre-line;text-align:left;font-weight:600;overflow-wrap:anywhere;z-index:7;", small ? 14 : 15);
  put(ui.done, thanks, X, f.h - 34, 150, 42, KEY(), 16);
  // his words: under him while he tells a tale, at the top of the board when a chapter is over
  const w = Math.min(f.w - 24, talk ? 620 : 470), h = talk ? (small ? 150 : 100) : (small ? 104 : 80), y = talk ? f.h - (small ? 160 : 118) : small ? 142 : 130, speaks = (talk || mode === "game") && !!said;
  ui.words.text = said ? said.say : ""; put(ui.words, speaks, X, y, w, h, PAPER + "z-index:4;pointer-events:none;", talk ? (small ? 18 : 19) : 15);
  put(ui.name, speaks, X - w / 2 + 76, y - h / 2 - 2, 120, 26, FONT + "color:#fff3d6;background:#7a3d12;border-radius:.6em;z-index:5;pointer-events:none;", 14);
  ui.next.text = at + 1 < lines.length ? "Next" : then && lines.length === 1 ? "Play" : "Choose a tale";
  put(ui.next, talk, X + (small ? 68 : 72), f.h - 36, small ? 150 : 150, 42, KEY(), 16); put(ui.skip, talk && lines.length > 1, X - 88, f.h - 36, 110, 42, KEY("#5b6f80", "#fff", "#33434f"), 16);
  // six chapters: two rows of three, or a list on an upright phone
  put(ui.head, list, X, small ? 34 : 34, 300, 40, FONT + "color:#ffe9b0;font-weight:900;text-shadow:0 .08em 0 #7a3d12,0 .1em .3em #000a;pointer-events:none;", 28);
  ui.cards.forEach((b, i) => {
    const c = CHAPTERS[i], won = !!(hooks.won & 1 << i), names = SETS[c.set].names, tall = small ? 78 : 118, step = small ? Math.min(88, (f.h - 150) / 6) : 134;
    b.text = `${won ? "★ " : ""}${i + 1}. ${c.title}\n${names[c.side]} against ${names[-c.side]}\n${LEVELS[c.level].name}`;
    put(b, list, small ? (f.w - 50) / 2 : X + (i % 3 - 1) * 226, small ? 72 + step / 2 + i * step : 134 + Math.floor(i / 3) * step + 10, small ? f.w - 74 : 212, small ? Math.min(tall, step - 9) : tall, KEY(c.set ? "#f0c48a" : "#a9d8e6", "#2c1a0c", c.set ? "#a8713a" : "#4f8ea1") + "white-space:pre-line;line-height:1.35;" + (won ? "border:3px solid #f2b72e;" : ""), small ? 14 : 15);
  });
  put(ui.back, list, small ? X - 88 : X - 92, f.h - 34, 150, 42, KEY("#5b6f80", "#fff", "#33434f"), 16); put(ui.hear, list, small ? X + 88 : X + 92, f.h - 34, 164, 42, KEY(), 16);
  ui.note.text = note; put(ui.note, list && noted > 0, X, f.h - 76, Math.min(f.w - 16, 400), 32, PAPER + "padding:.3em;z-index:6;", 14);

  if (title && ui.story.press.pressed) return hooks.won ? toChapters() : tell(INTRO, toChapters);
  if (title && ui.credits.press.pressed) { tale.mode = "credits"; return; }
  if (thanks) { if (ui.done.press.pressed) toTitle(); return; }
  if (title && ui.go.press.pressed) { tale.mode = "game"; return; }
  if (title && ui.quick.press.pressed) { tale.mode = "game"; hooks.quick(); return; }
  if (talk) { if (ui.skip.press.pressed) finish(); else if (ui.next.press.pressed) onward(); else if (over() && lines.length > 1 && at + 1 < lines.length) onward(); return; }
  if (list) { if (ui.back.press.pressed) return toTitle(); if (ui.hear.press.pressed) return tell(INTRO, toChapters); ui.cards.forEach((b, i) => { if (b.press.pressed) openChapter(i + 1, hooks.start); }); }
}

// ---- the camp, far from the board: its own country, evening, and a fire
export const CAMP = [0, -1.25, 200];
let cast = null;
export function pitch() {
  const [x, y, z] = CAMP, add = (what, a = 0, dx = 0, dy = 0, dz = 0) => spawn({ ...what, at: [1, x + dx, y + dy, z + dz], rotation: [0, a, 0] });
  cast = { body: add({ barnaby: { part: 1 } }, .12), head: add({ barnaby: { part: 2 } }, .12, 0, 1.08, 0), camp: add({ barnaby: { part: 3 } }), fire: add({ barnaby: { part: 4 } }, 0, -.95, .1, -.75), glow: spawn({ mine: true, "light/lamp": { intensity: 5, range: 14, angle: 0, castShadow: true, steady: 5 }, color: [.8, .15, 62], at: [1, x - .95, y + .75, z - .85], rotation: [0, 0, 0] }) };
  return [...Object.values(cast), add({ isle: { kind: 7 } }, 1, 5.5, 0, 6), add({ isle: { kind: 6 } }, 2.6, -9, 0, 13), add({ isle: { kind: 4 } }, .4, 18, 0, 62), add({ isle: { kind: 4 } }, 2, -34, 0, 74), add({ isle: { kind: 7 } }, 3, -5.5, 0, 4)];
}
export function strike() { cast = null; }
export function perform(time, view) {
  if (!cast) return; const [x, y, z] = CAMP, talk = talking() ? 1 : 0, h = cast.head;
  if (h.rotation) { h.rotation.x = Math.sin(time * .7) * .03 + talk * Math.sin(time * 7.3) * .035 * (1 + Math.sin(time * 2.1)) * .7; h.rotation.y = .12 + Math.sin(time * .45) * .1 + talk * Math.sin(time * 1.7) * .1; h.rotation.z = Math.sin(time * .6) * .025 + talk * Math.sin(time * 2.9) * .03; h.at.y = y + 1.08 + talk * Math.abs(Math.sin(time * 7.3)) * .012; }
  const flick = 1 + .1 * Math.sin(time * 11) + .08 * Math.sin(time * 17.3 + 1) + .05 * Math.sin(time * 29);
  cast.fire.size.x = cast.fire.size.z = 1 + (flick - 1) * .5; cast.fire.size.y = flick; cast.fire.rotation.y = Math.sin(time * 1.3) * .4; cast.glow["light/lamp"].intensity = 5 * flick;
  // the camera looks at him from across the fire, drifting a little
  const tall = canvas.height > canvas.width, far = tall ? 5.4 : 4.1, a = Math.sin(time * .11) * .09, up = tall ? .75 : tale.mode === "title" ? 1.2 : .62;
  view.at.x = x + Math.sin(a) * far; view.at.y = y + 1.25; view.at.z = z - Math.cos(a) * far; view.rotation.x = Math.atan2(up - 1.25, far); view.rotation.y = Math.PI - a; view.rotation.z = 0;
}
