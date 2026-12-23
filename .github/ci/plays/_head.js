// Put before every play: what is on the screen, and how to wait. A play's own clock can run many times faster than real time,
// and the hint engines work in real time, so wait for them with real().
const ST = await import("./story.js"), A = await import("./advisor.js");
let mineA, g, tl; await clock.until(() => { for (const t of having("advice", "player")) if (t.player === me) mineA = t.advice; return mineA; }, 10);
for (const t of having("match")) g = t.match; for (const t of having("tale", "player")) if (t.player === me) tl = t.tale;
const shows = (t) => t && t.text && !/display:none/.test(t.style || ""), all = () => { const o = []; for (const t of having("text")) if (shows(t)) o.push(t); return o; };
const btn = (re) => all().find((t) => t.press && re.test(t.text)), screen = () => all().map((t) => t.text).join("|"), mode = () => ST.tale.mode;
const tips = () => all().filter((t) => t.press && /^\S+  (\d+%|Mate)/.test(t.text)), count = (what) => { let n = 0; for (const t of having(what)) n++; return n; };
const real = async (f, seconds) => { const end = Date.now() + seconds * 1000; let v; while (!(v = await f()) && Date.now() < end) await clock.wait(.05); return v; };
const sq = (n) => (n.charCodeAt(1) - 49) * 8 + n.charCodeAt(0) - 97, mv = (x) => sq(x.slice(0, 2)) | sq(x.slice(2, 4)) << 6;
const lay = (text) => { g.count = 0; const l = text.split(" "); l.forEach((m, i) => { g.moves[i] = mv(m); }); g.count = l.length; };
