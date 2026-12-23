// Brick Chess. The shared list of moves (match.js) is the game. This file reads it into pieces, and a player's tap into the next move.
import { orbit } from "lib/camera/orbit";
import { fit, box } from "lib/boxes/fit";
import { replay, from, to, promo, PAWN, KING, QUEEN, ROOK, BISHOP, KNIGHT } from "./rules.js";
import { think, LEVELS } from "./brain.js";
import { TALL } from "./figures.js";
import { SETS } from "./sets.js";
import { play } from "./noise.js";
import { fish, leela, ask, tend, tip, written } from "./advisor.js";
import { score, toggle, conduct } from "./music.js";
import { tale, present, pitch, strike, perform, verdict, quiet, openChapter, toChapters, toTitle } from "./story.js";
import { CHAPTERS } from "./chapters.js";

const MOST = 598;
let NAMES = SETS[0].names, set = -1, place = []; // the set this device shows, and the things it stands in
const xOf = (q) => (q & 7) - 3.5, zOf = (q) => 3.5 - (q >> 3);
const facing = (side) => side > 0 ? 0 : Math.PI;
export const view = spawn({ view: { yaw: .5, tilt: .5, zoom: 1 }, camera: .6, at: [1, 0, 9, 14], rotation: [0, 0, 0] });

// ---- who plays
const table = () => { for (const t of having("match")) return t; return null; };
const here = (p) => { for (const t of having("guest", "player")) if (t.player === p) return true; return false; };
const seat = (g, side) => side > 0 ? g.white : g.black;
const mine = (g) => !me ? 0 : g.white === me ? 1 : g.black === me ? -1 : 0;
const others = () => { let n = 0; for (const t of having("guest", "player")) if (t.player !== me) n++; return n; };
// A side is mine to move when I sit there, or when the seat is free and nobody else is waiting to take it.
function may(g, side) {
  if (!me) return false;
  const who = seat(g, side); if (who === me) return true;
  if (who !== null && here(who)) return false;
  const have = mine(g);
  if (g.level > 0) return have === 0 && !(seat(g, -side) !== null && here(seat(g, -side)));
  return have === 0 || others() === 0;
}
// the person across the board, if there is one
const m0 = (g) => { const m = mine(g), p = m ? seat(g, -m) : null; return p !== null && p !== me && here(p) ? p : null; };
const runsGame = (g) => mine(g) !== 0 || !((g.white !== null && here(g.white)) || (g.black !== null && here(g.black)));
const botSide = (g) => { if (!g.level) return 0; const m = mine(g); return m ? -m : 0; };

// ---- the engines' advice
const ADVICE = ["Engine: Off", "Stockfish", "Leela", "Both engines"], CHOICES = { engine: ["No engine", "Stockfish", "Leela", "Both engines"], level: ["Two players", "Easy", "Medium", "Hard"], set: SETS.map((s) => s.title) };
const own = () => { for (const t of having("advice", "player")) if (t.player === me) return t.advice; return null; };
const helpOf = (p) => { for (const t of having("advice", "player")) if (t.player === p) return t.advice.engine; return 0; };
let arrows = [], drawn = "";
// Each engine asked for, with what it says of the position on the board: only when the next move is mine to make.
function counsel(g) {
  const want = own()?.engine || 0; if (!want || !me || now.over || g.resigned || shown !== g.count || now.s.turn === botSide(g) || !may(g, now.s.turn)) return [];
  const id = g.round * 1000 + g.count + 1; let moves = null; const can = new Set(now.can);
  return [[1, fish], [2, leela]].filter(([bit]) => want & bit).map(([bit, e]) => {
    if (e.id !== id || e.state === "") { moves ??= Array.from({ length: g.count }, (_, i) => g.moves[i]); ask(e, id, moves); }
    const said = tip(e, id); return { bit, e, best: said ? said.best.filter((b) => can.has(b.move)) : [] };
  });
}
// One engine shows its three choices, the first one bold. Two show their first choice each.
function point(all) {
  const by = new Map(); all.forEach(({ bit, best }) => best.slice(0, all.length > 1 ? 1 : 3).forEach((b, i) => { const was = by.get(b.move); by.set(b.move, { kind: (was?.kind || 0) | bit, thin: i > 0 }); }));
  const key = [...by].map(([m, a]) => m + ":" + a.kind + a.thin).join(";"); if (key === drawn) return; drawn = key; for (const a of arrows) destroy(a);
  arrows = [...by].map(([m, { kind, thin }], i) => { const x = xOf(from(m)), z = zOf(from(m)), dx = xOf(to(m)) - x, dz = zOf(to(m)) - z; return spawn({ arrow: { kind, thin, long: Math.round(Math.hypot(dx, dz) * 10) }, at: [1, x, .05 - i * .012, z], rotation: [0, Math.atan2(-dx, -dz), 0] }); });
}

// ---- the board as this device shows it
let now = replay([], 0), round = -1, shown = -1, ready = false;
let men = [], chips = [], marks = [], picked = -1, asking = null, flash = 0;
function man(q, p) {
  const kind = Math.abs(p), side = Math.sign(p);
  return { q, kind, side, t: spawn({ piece: { kind, white: side > 0, set }, at: [1, xOf(q), .005, zOf(q)], rotation: [0, facing(side), 0] }), go: null };
}
// Put down the set the game is played with: its board, its country and its figures. The game itself does not change.
let camp = null;
function dress(want, story) {
  if (want === set && story === camp) return; const other = want !== set; set = want; camp = story; const s = SETS[set]; NAMES = s.names; score.set = story ? 1 : set; score.camp = story;
  for (const t of place) destroy(t); strike();
  const west = story || set === 1;
  place = [spawn({ mine: true, "light/sun": { intensity: story ? .62 : 1.75, angle: .03 }, rotation: story ? [-.16, 2.5, 0] : [-.85, .75, 0], color: story ? [.85, .075, 60] : [.98, .05, 80] }), spawn({ [west ? "desert" : "sea"]: true, at: [1, 0, -1.25, 0], size: [1200, 1, 1200] })];
  if (story) place.push(...pitch());
  else place.push(spawn({ board: { west }, at: [1, 0, 0, 0] }), ...s.round.map(([kind, x, y, z, a]) => spawn({ isle: { kind }, at: [1, x, y, z], rotation: [0, a, 0] })));
  if (ready && other) { lay(); remark(); }
}
function lay() {
  for (const m of men) { destroy(m.t); if (m.hits) destroy(m.hits.victim.t); } men = []; // and one about to be taken
  for (let q = 0; q < 64; q++) if (now.s.b[q]) men.push(man(q, now.s.b[q]));
}
const at = (q) => men.find((m) => m.q === q);
function slide(m, q, wait = 0) { m.go = { x: xOf(m.q), z: zOf(m.q), t: -wait, long: .32 + .035 * Math.hypot(xOf(q) - xOf(m.q), zOf(q) - zOf(m.q)), hop: m.kind === KNIGHT ? 1.5 : .55 }; m.q = q; }
function smash(m, dx, dz) {
  const paint = SETS[set].colors[m.side], x = m.t.at.x, z = m.t.at.z; destroy(m.t);
  const n = Math.round(20 * Math.min(1, detail)) + m.kind * 2;
  for (let i = 0; i < n; i++) {
    const a = i * 2.399, out = .6 + (i * 37 % 11) / 7, y = .15 + TALL[m.kind] * (i / n), s = .13 + (i % 3) * .03, c = paint[i % paint.length];
    chips.push({ t: spawn({ chip: true, at: [1, x + Math.cos(a) * .15, y, z + Math.sin(a) * .15], size: [s * 1.5, s, s], rotation: [a, a * 2, 0], color: c }), vx: Math.cos(a) * out + dx * 1.8, vy: 2 + (i * 53 % 13) / 5, vz: Math.sin(a) * out + dz * 1.8, spin: 5 - (i % 11), age: 0, s });
  }
}
// Show one move: before is the board it was played on.
function show(m, before) {
  const a = from(m), t = to(m), who = at(a); if (!who) return lay();
  let victim = at(t);
  if (who.kind === PAWN && !victim && (a & 7) !== (t & 7)) victim = at(t - 8 * who.side);
  const len = Math.hypot(xOf(t) - xOf(a), zOf(t) - zOf(a)) || 1;
  slide(who, t); who.becomes = promo(m);
  if (victim) { men.splice(men.indexOf(victim), 1); who.hits = { victim, dx: (xOf(t) - xOf(a)) / len, dz: (zOf(t) - zOf(a)) / len }; }
  if (who.kind === KING && Math.abs(t - a) === 2) { const r = at(t > a ? a + 3 : a - 4); if (r) slide(r, t > a ? a + 1 : a - 1, .12); }
}
function remark() {
  for (const m of marks) destroy(m); marks = [];
  const put = (q, kind, y) => marks.push(spawn({ mark: { kind }, at: [1, xOf(q), y, zOf(q)] }));
  if (now.played) { put(from(now.last), 4, .002); put(to(now.last), 4, .002); }
  if (now.check) put(now.s.kings[now.s.turn > 0 ? 0 : 1], 5, .006);
  if (picked >= 0) { put(picked, 1, .01); const done = new Set(); for (const m of now.can) if (from(m) === picked && !done.has(to(m))) { done.add(to(m)); put(to(m), now.s.b[to(m)] || (Math.abs(now.s.b[picked]) === PAWN && (to(m) & 7) !== (picked & 7)) ? 3 : 2, .012); } }
}
// Bring this device up to the shared list of moves.
function follow(g) {
  if (g.round === round && g.count === shown) return;
  const next = g.round === round && g.count === shown + 1, old = now;
  now = replay(g.moves, Math.min(g.count, MOST)); round = g.round; shown = g.count; picked = -1; asking = null; job = null;
  if (next && ready && now.played === shown) {
    show(now.last, old);
    const m = mine(g);
    if (now.over || g.resigned) play(now.winner && (!m || now.winner === m) ? "win" : "end"); else if (now.check) play("check");
  } else lay();
  ready = true; remark();
}

// ---- moves
function commit(g, m) {
  if (g.count >= MOST || now.over || g.resigned || !now.can.includes(m)) return;
  g.moves[g.count] = m; g.count = g.count + 1;
}
function sit(g, side) { if (seat(g, side) !== me && mine(g) === 0) { if (side > 0) g.white = me; else g.black = me; } }
function tap(g, q) {
  const side = now.s.turn;
  if (now.over || g.resigned || shown !== g.count || !may(g, side)) { picked = -1; remark(); return; }
  if (picked >= 0) {
    const ways = now.can.filter((m) => from(m) === picked && to(m) === q);
    if (ways.length) { sit(g, side); if (ways.length > 1) { asking = ways; return; } commit(g, ways[0]); return; }
  }
  const own = q >= 0 && now.s.b[q] * side > 0;
  picked = own && q !== picked ? q : -1; if (picked >= 0) play("pick"); remark();
}
function fresh(g, side) { g.count = 0; g.resigned = 0; g.white = side > 0 ? me : null; g.black = side < 0 ? me : null; g.round = g.round + 1; }
// The square under a ray: the nearest piece it meets, else the board itself.
function under(o, d) {
  // a piece that can move wins over one in front of it that cannot
  const useful = new Set(now.can.map(from)); let best = Infinity, hit = -1, good = false;
  for (const m of men) {
    const x = xOf(m.q), z = zOf(m.q), r = .33, h = TALL[m.kind]; let a = 0, b = Infinity;
    for (const [p, v, low, high] of [[o.x, d.x, x - r, x + r], [o.y, d.y, 0, h], [o.z, d.z, z - r, z + r]]) {
      if (Math.abs(v) < 1e-9) { if (p < low || p > high) b = -1; continue; }
      const u = (low - p) / v, w = (high - p) / v; a = Math.max(a, Math.min(u, w)); b = Math.min(b, Math.max(u, w));
    }
    const can = useful.has(m.q); if (a < b && (can === good ? a < best : can)) { best = a; hit = m.q; good = can; }
  }
  const k = -o.y / d.y, f = Math.floor(o.x + d.x * k + 4), r = Math.floor(4 - (o.z + d.z * k));
  const flat = d.y < 0 && f >= 0 && f < 8 && r >= 0 && r < 8 ? r * 8 + f : -1;
  // with a piece picked up, a marked square behind another piece's hat is still the one meant
  if (picked >= 0 && flat >= 0 && now.can.some((m) => from(m) === picked && to(m) === flat)) return flat;
  return hit >= 0 ? hit : flat;
}

// ---- the screen
const FONT = "font-family:ui-rounded,'SF Pro Rounded','Nunito',system-ui,sans-serif;font-weight:700;box-sizing:border-box;text-align:center;";
const CARD = FONT + "color:#fff8e6;background:#12304ce8;border-radius:.7em;box-shadow:0 .18em 0 #0b1f33;";
const KEY = (c = "#f2b72e", ink = "#3a2300", low = "#b57d0c") => FONT + `color:${ink};background:${c};border-radius:.6em;box-shadow:0 .2em 0 ${low};cursor:pointer;&:hover{filter:brightness(1.08)}&:active{transform:translateY(.12em);box-shadow:0 .08em 0 ${low}}`;
const ui = { state: box(), score: box(), fresh: box("New game", true), level: box("", true), invite: box("Invite friend", true), swap: box("", true), pick: box("Promote to"), q: box("Queen", true), n: box("Knight", true), r: box("Rook", true), b: box("Bishop", true), again: box("Play again", true), music: box("♫", true), engine: box("", true), set: box("", true), menu: box("☰", true), heads: [box(), box()], tips: Array.from({ length: 6 }, () => box("", true)), options: Array.from({ length: 4 }, () => box("", true)) };
let menu = ""; // the open list: "", "engine", "level" or "set"
const HIDE = "display:none";
const GLYPH = ["", "♟", "♞", "♝", "♜", "♛"], VALUE = [0, 1, 3, 3, 5, 9];
const haul = (side) => [...now.taken[side]].sort((a, b) => b - a).map((k) => GLYPH[k]).join("");
function words(g) {
  const side = now.s.turn, m = mine(g), bot = botSide(g);
  if (g.resigned) return `${NAMES[-g.resigned]} win`;
  if (now.over === "checkmate") return `Checkmate! ${NAMES[now.winner]} win`;
  if (now.over) return `Draw: ${now.over}`;
  const check = now.check ? "Check! " : "";
  if (bot === side) return check + `${NAMES[side]} are thinking…`;
  if (may(g, side)) return check + (now.played ? `${m === side ? "Your move" : `${NAMES[side]} to move`}` : `Tap a ${SETS[set].one[side]} piece to start`);
  const who = seat(g, side); return check + (who ? `${who.name || NAMES[side]} to move` : `Waiting for ${NAMES[side]}`);
}
let turn = null, down = null, home = 0, spun = false;
function screen(g) {
  const f = fit(canvas.width > canvas.height ? 560 : 400), small = !f.wide, end = !!(now.over || g.resigned), runs = runsGame(g);
  const top = 30, low = f.h - 30;
  const text = words(g); ui.state.text = text; f.put(ui.state, small ? 226 : f.w / 2, top, small ? 268 : 290, 38, CARD + "pointer-events:none;", small ? 15 : 17);
  f.put(ui.menu, small ? 24 : 30, top, small ? 36 : 40, 38, KEY("#fff4d8", "#12304c", "#bfae84"), 20);
  const a = haul(1), b = haul(-1), sum = (s) => now.taken[s].reduce((n, k) => n + VALUE[k], 0), lead = sum(1) - sum(-1);
  const foe = m0(g), helped = foe && helpOf(foe) ? `${foe.name || "Your opponent"} is using ${["", "Stockfish", "Leela", "both engines"][helpOf(foe)]}` : "";
  ui.score.text = helped && Math.floor(time.now / 4) % 2 ? helped : a || b ? `${NAMES[1]} ${a || "–"}   ${NAMES[-1]} ${b || "–"}${lead ? `   ${NAMES[Math.sign(lead)]} +${Math.abs(lead)}` : ""}` : helped;
  f.put(ui.score, f.w / 2, top + 36, Math.min(f.w - 16, 390), 24, a || b || helped ? FONT + "color:#fff;text-shadow:0 1px 3px #0009;pointer-events:none;white-space:pre;" : HIDE, 13);
  const row = small ? [f.w / 2 - 131, f.w / 2, f.w / 2 + 131] : [f.w / 2 - 207, f.w / 2 - 69, f.w / 2 + 207], wide = small ? 123 : 130;
  f.put(ui.fresh, row[0], low, wide, 40, runs ? KEY() : HIDE, 15);
  ui.fresh.text = g.chapter ? "Start over" : "New game"; ui.level.text = g.chapter ? `Chapter ${g.chapter}` : g.level ? `Computer: ${LEVELS[g.level].name}` : "Two players"; f.put(ui.level, row[1], low, wide, 40, runs ? KEY("#fff4d8", "#12304c", "#bfae84") : HIDE, 12);
  f.put(ui.invite, row[2], low, wide, 40, KEY("#3fae8f", "#062b22", "#23705a"), 15);
  const m = mine(g), free = !m && [1, -1].find((s) => seat(g, s) === null || !here(seat(g, s)));
  const swap = g.chapter && !now.played ? "" : m && g.level && !now.played ? `Play as ${NAMES[-m]}` : !m && !now.played && g.level && runs ? `Play as ${NAMES[-1]}` : free && !runs ? `Join as ${NAMES[free]}` : m && now.played && !end ? "Resign" : "";
  ui.swap.text = swap; f.put(ui.swap, small ? row[2] : f.w - 66, small ? low - 48 : top, small ? 123 : 118, 34, swap ? KEY("#12304ce0", "#fff8e6", "#0b1f33") : HIDE, 13);
  const help = own()?.engine || 0; ui.engine.text = ADVICE[help];
  f.put(ui.engine, small ? row[0] : f.w / 2 + 69, small ? low - 48 : low, small ? 123 : 130, small ? 34 : 40, KEY(help ? "#8f6be8" : "#e3dcf7", help ? "#fff" : "#2b1c55", help ? "#5a3fa6" : "#a79ac9"), small ? 12 : 14);
  ui.set.text = `Set: ${SETS[set].short}`; f.put(ui.set, small ? row[1] : 160, small ? low - 48 : top, small ? 123 : 112, small ? 34 : 38, runs && !g.chapter ? KEY("#fff4d8", "#12304c", "#bfae84") : HIDE, small ? 12 : 13);
  const said = counsel(g); point(said);
  // Each engine's name and its three best moves: a column at the left, or a row each on an upright phone.
  [0, 1].forEach((i) => {
    const waits = !said.length && mine(g) !== 0 && !now.over && !g.resigned ? [[1, fish], [2, leela]].filter(([bit]) => help & bit)[i] : null;
    const c = said[i] || (waits && { bit: waits[0], e: waits[1], best: [], idle: true }), y = small ? 84 + i * 62 : 76 + i * 146, tone = c?.bit === 1 ? ["#2f9e6b", "#1c6644"] : ["#8f4fd0", "#5c2e8c"];
    ui.heads[i].text = !c ? "" : c.idle ? `${c.e.title}: waiting for your turn` : c.best.length ? `${c.e.title}: pick a move` : `${c.e.title} ${c.e.state === "failed" ? "could not start" : c.e.state === "loading" ? "is loading…" : "is thinking…"}`;
    const mid = small ? (f.w - 56) / 2 : 98, step = (f.w - 62) / 3; // an upright phone keeps clear of Spawn's own buttons at the right
    f.put(ui.heads[i], mid, y, small ? 300 : 172, 20, c ? FONT + "color:#fff;text-shadow:0 1px 3px #000b;pointer-events:none;" : HIDE, 13);
    for (let k = 0; k < 3; k++) {
      const b = ui.tips[i * 3 + k], o = c?.best[k]; b.text = o ? `${written(now.s, now.can, o.move)}  ${o.score}` : "";
      f.put(b, small ? mid + (k - 1) * step : 98, small ? y + 28 : y + 30 + k * 38, small ? step - 6 : 172, 34, o ? KEY(tone[0], "#fff", tone[1]) + "white-space:pre;" + (k ? "opacity:.86;" : "") : HIDE, small ? 13 : 15);
    }
  });
  if (small && menu === "level") for (const b of [ui.engine, ui.set, ui.swap]) f.put(b, 0, 0, 1, 1, HIDE);
  // An open list stands over the button that opened it.
  if ((menu === "level" || menu === "set") && !runs) menu = "";
  const list = menu ? CHOICES[menu] : [], chosen = menu === "engine" ? help : menu === "set" ? set : g.level, wideList = menu === "set" ? 178 : 150;
  const mx = Math.max(wideList / 2 + 8, small ? row[menu === "engine" ? 0 : 1] : menu === "engine" ? f.w / 2 + 69 : menu === "set" ? 160 : row[1]), up = small && menu !== "level" ? low - 48 : low;
  // the set's button is at the top of a wide screen, so its list hangs under it
  ui.options.forEach((b, i) => { const o = list[i]; b.text = o ? (i === chosen ? "✓ " : "") + o : ""; f.put(b, mx, menu === "set" && !small ? top + 48 + i * 44 : up - 48 - (list.length - 1 - i) * 44, wideList, 40, o ? KEY(i === chosen ? "#f2b72e" : "#fff4d8", "#12304c", i === chosen ? "#b57d0c" : "#bfae84") + "z-index:5;" : HIDE, menu === "set" ? 14 : 15); });
  f.put(ui.pick, f.w / 2, f.h / 2 - 48, 330, 116, asking ? CARD + "align-items:flex-start;padding-top:.6em;z-index:2;" : HIDE, 17);
  [ui.q, ui.n, ui.r, ui.b].forEach((x, i) => f.put(x, f.w / 2 - 117 + i * 78, f.h / 2 - 30, 72, 46, asking ? KEY() + "z-index:3;" : HIDE, 15));
  ui.again.text = !g.chapter ? "Play again" : m && (now.winner === m || g.resigned === -m) ? (g.chapter < CHAPTERS.length ? "Next chapter" : "The tales") : "Try again";
  f.put(ui.again, f.w / 2, small ? low - 104 : low - 52, 150, 44, end && runs ? KEY("#ff7a4d", "#3b0f00", "#ad4020") : HIDE, 18);
  f.put(ui.music, small ? 66 : 77, top, small ? 36 : 40, 38, (score.on ? KEY("#f2b72e") : KEY("#5b6f80", "#1c2b38", "#33434f")) + (score.on ? "" : "text-decoration:line-through;"), 20);
  return { swap, free, said };
}

const every = () => Object.values(ui).flat();
let judged = -1, met = false;
// Begin a chapter on the shared table, if it is free. It is a game like any other, with its set, side and opponent chosen.
function begin(g, n) {
  if (!runsGame(g)) return false; const c = CHAPTERS[n - 1];
  g.set = c.set; g.level = c.level; g.chapter = n; fresh(g, c.side); spun = false; return true;
}
// A chapter that ends while it is watched gets the old man's word, and a win is kept.
function judge(g, first) {
  const m = mine(g), end = now.over || g.resigned; if (!end) { if (judged === g.round) { judged = -1; quiet(); } return; }
  if (judged === g.round) return; judged = g.round; if (first || !g.chapter || !m) return;
  const won = g.resigned ? g.resigned === -m : now.winner === m, lost = g.resigned ? g.resigned === m : now.winner === -m;
  if (won) for (const t of having("tale", "player")) if (t.player === me) t.tale.won |= 1 << g.chapter - 1;
  if (won || lost) verdict(g.chapter, won);
}
export function step(dt) {
  const t = table(); if (!t || !me) return;
  const g = t.match, first = !met; if (first) { met = true; if (!runsGame(g)) tale.mode = "game"; }
  dress(SETS[g.set] ? g.set : 0, tale.mode !== "game"); follow(g); judge(g, first);
  let won = 0; for (const y of having("tale", "player")) if (y.player === me) won = y.tale.won;
  const was = tale.mode, f = fit(canvas.width > canvas.height ? 560 : 400);
  present(f, dt, { won, going: (g.count > 0 || (g.chapter > 0 && mine(g) !== 0)) && !now.over && !g.resigned, start: (n) => begin(g, n), quick: () => { if (runsGame(g) && (g.chapter || g.count)) { if (g.chapter) g.level = 2; g.chapter = 0; fresh(g, 1); } } });
  if (was !== "game" || tale.mode !== "game") { down = null; menu = ""; point([]); for (const b of every()) f.put(b, 0, 0, 1, 1, HIDE); return; }
  const s = screen(g), m = mine(g);
  if (ui.menu.press.pressed) return toTitle();
  if (ui.again.press.pressed && g.chapter && runsGame(g)) { quiet(); if (ui.again.text === "Next chapter") openChapter(g.chapter + 1, (n) => begin(g, n)); else if (ui.again.text === "The tales") toChapters(); else fresh(g, CHAPTERS[g.chapter - 1].side); return; }
  if (ui.level.press.pressed && g.chapter) return toChapters();
  if (ui.fresh.press.pressed || ui.again.press.pressed) { quiet(); fresh(g, g.chapter ? CHAPTERS[g.chapter - 1].side : m || 1); }
  if (ui.music.press.pressed) toggle();
  score.battle = !now.over && !g.resigned && now.taken[1].length + now.taken[-1].length >= 8;
  const list = menu; ui.options.forEach((b, i) => { if (list && b.press.pressed) { if (list === "level") g.level = i; else if (list === "set") g.set = i; else { const a = own(); if (a) a.engine = i; } menu = ""; } });
  if (ui.engine.press.pressed) menu = list === "engine" ? "" : "engine";
  if (ui.set.press.pressed) menu = list === "set" ? "" : "set";
  if (ui.level.press.pressed) menu = list === "level" ? "" : "level";
  ui.tips.forEach((b, i) => { const o = b.press.pressed && shown === g.count && s.said[Math.floor(i / 3)]?.best[i % 3]; if (o) { sit(g, now.s.turn); commit(g, o.move); } });
  if (ui.invite.press.pressed) { if (runsGame(g) && g.level) { g.level = 0; g.chapter = 0; } open("spawn:invite"); }
  if (ui.swap.press.pressed) {
    if (s.swap === "Resign") g.resigned = m;
    else if (s.swap.startsWith("Join")) { if (g.level) g.level = 0; g.chapter = 0; if (s.free > 0) g.white = me; else g.black = me; }
    else fresh(g, m ? -m : -1);
  }
  if (asking) for (const [b, k] of [[ui.q, QUEEN], [ui.n, KNIGHT], [ui.r, ROOK], [ui.b, BISHOP]]) if (b.press.pressed) { const x = asking.find((w) => promo(w) === k); asking = null; if (x) commit(g, x); break; }
  // a tap is a press let go where it began; anything longer turns the view
  if (pointer.down && !pointers[1]?.down) {
    if (!down) down = { x: pointer.x, y: pointer.y, far: 0, q: under(pointer.origin, pointer.direction), button: pointer.buttons };
    down.far = Math.max(down.far, Math.hypot(pointer.x - down.x, pointer.y - down.y));
  } else if (pointer.down && down) down.far = 99;
  else if (down) { if (down.far < 9 && !(down.button & 2)) { if (menu) menu = ""; else if (asking) { asking = null; picked = -1; remark(); } else tap(g, down.q); } down = null; }
}

// ---- every frame: the camera, the pieces in the air, and the computer's thinking
turn = orbit(view, (e, drag, pinch) => {
  if (drag && (!down || down.far >= 9)) {
    const unit = Math.PI / Math.min(canvas.width, canvas.height); spun = true;
    e.yaw -= 1.4 * unit * pointer.dx; e.tilt = Math.max(.22, Math.min(1.5, e.tilt + .8 * unit * pointer.dy));
  }
  if (pinch || pointer.wheel) e.zoom = Math.max(.6, Math.min(3, e.zoom * (pinch || 1) * Math.exp(-pointer.wheel / 900)));
  return false;
});
let job = null, wait = 0;
const EASE = (u) => u * u * (3 - 2 * u);
on("frame", (time, dt) => {
  tend(); dt = Math.min(dt, .05); conduct(dt);
  if (tale.mode !== "game") perform(time, view);
  const e = view.view, tall = canvas.height > canvas.width, t = table();
  if (t && me) { // sit behind your own pieces
    const want = mine(t.match) < 0 ? Math.PI : 0;
    if (want !== home) { home = want; spun = false; }
    if (!spun) { e.yaw += (home + (tall ? 0 : .22) - e.yaw) * (1 - Math.exp(-dt * 3)); e.tilt += ((tall ? .95 : .57) - e.tilt) * (1 - Math.exp(-dt * 3)); }
  }
  if (tale.mode === "game") turn(e, 0, tall ? 0 : -.1, 0, 20, tall ? 5.2 : 6.4, tall ? 6 : 5.9, pointer, pointers[1]);

  for (const m of men) {
    const p = m.t.at; if (!p) continue;
    if (m.go) {
      const g = m.go; g.t += dt; const u = Math.min(1, Math.max(0, g.t / g.long)), k = EASE(u);
      p.x = g.x + (xOf(m.q) - g.x) * k; p.z = g.z + (zOf(m.q) - g.z) * k; p.y = .005 + g.hop * 4 * u * (1 - u);
      if (m.hits && u > .82) { smash(m.hits.victim, m.hits.dx, m.hits.dz); m.hits = null; play("smash"); }
      if (u === 1) { m.go = null; play("put"); if (m.becomes) { destroy(m.t); const up = man(m.q, m.becomes * m.side); m.t = up.t; m.kind = up.kind; m.becomes = 0; } }
    } else { const y = m.q === picked ? .22 + .03 * Math.sin(time * 5) : .005; p.y += (y - p.y) * (1 - Math.exp(-dt * 16)); }
  }
  for (let i = chips.length - 1; i >= 0; i--) {
    const c = chips[i], p = c.t.at; c.age += dt; if (c.age > 2.4 || !p) { destroy(c.t); chips.splice(i, 1); continue; }
    c.vy -= 9.8 * dt; p.x += c.vx * dt; p.y += c.vy * dt; p.z += c.vz * dt;
    const deck = Math.abs(p.x) < 6.3 && Math.abs(p.z) < 6.2, floor = c.s * .5;
    if (deck && p.y < floor && c.vy < 0) { p.y = floor; c.vy *= -.38; c.vx *= .6; c.vz *= .6; c.spin *= .5; }
    c.t.rotation.x += c.spin * dt; c.t.rotation.z += c.spin * .7 * dt;
    if (c.age > 2) { const s = c.s * Math.max(.02, (2.4 - c.age) / .4); c.t.size.x = s * 1.5; c.t.size.y = s; c.t.size.z = s; }
  }

  // The computer plays from the device of whoever sits across from it.
  if (!t || !me) return; const g = t.match;
  if (now.over || g.resigned || shown !== g.count || botSide(g) !== now.s.turn) { job = null; return; }
  if (!job) { job = { think: think(replay(g.moves, g.count).s, g.level, () => Date.now()), move: 0, count: g.count, round: g.round }; wait = .7; }
  wait -= dt;
  if (!job.move) { const end = Date.now() + 5; do { const r = job.think.next(); if (r.done) { job.move = r.value; break; } } while (Date.now() < end); }
  if (job.move && wait <= 0 && job.count === g.count && job.round === g.round) { const m = job.move; job = null; commit(g, m); }
});
