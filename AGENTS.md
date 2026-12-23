# Brick Chess

## How to work on it

Everything happens in the GitHub checkout (github.com/joexu22/brick-chess). Do not push to Spawn's own git remote or edit in the build room: the next deploy would stop on it.

1. Edit the files and run `./dev check`.
2. Commit on `main`, then run `./dev ship`. GitHub tests it and puts it in the private build room, and the command waits for the result.
3. Run `./dev play` to test the build room by script. Look at the pictures it lists. Add a play in `.github/ci/plays/` for a new feature.

`./dev publish "notes"` releases it to all players. Run it only when the owner asks for a release. `./dev` needs `bun`, `gh` signed in, and `spawn` signed in (`spawn login`).

# A Spawn game

This folder is the game. Install `spawn` with `bun add -g https://www.spawn.co/agent/spawnco-client.tgz`. Use SPAWN_TOKEN or `spawn login`.

- For new illustrated 2D games and screens use `spawn starter board` and `spawn ref read basics boxes screens`. Edit board.js. Its fields save per player. For art and controls in either 2D or 3D, import `{fit,box,art}` from `lib/boxes/fit`. For a lit model or material use `spawn starter studio` and `spawn ref read basics boxes modeling light`. Replace subject.js, keep the orbit. For shared 2D worlds use `spawn starter flat`, for a custom view `spawn starter empty`. Otherwise keep the walkable 3D world. For edits read the files and topics involved. Add `drawing` for shaders. `spawn ref ls` lists topics. `spawn ref` includes bindless compute and a worked example. Without the client, read `page` from GET https://www.spawn.co/core/_/page.
- Spawn 7 (also called Spawn7 or S7) is a thin layer of typed multiplayer memory, JavaScript and WGSL shaders. Write a field in JS and read it directly in a shader. Spawn syncs changes between players. The standard library is optional. Use a part, edit it or write your own. Games draw on Spawn’s WebGPU canvas. You can write vertex, fragment and compute shaders, but game code has no DOM, WebGL or direct navigator.gpu access. Anchor labels and buttons with fit().put or position:absolute. Pad in em or px. Percentage padding uses the parent width. In 3D, players use their Spawn avatar by default. Use lib/mesh curves and bevels. Split moving parts. Instance repeats. Use mesh(m) with build(m, fn) for automatic detail. Bake pixel math in a static GPU Pixel pass (`spawn ref read drawing`). Vary finishes by field. Keep what works, including saved fields. Test the original and new actions in portrait and landscape. Reuse one literal `cdn/sprite-<style-view-subject>.png` per design. For sets, use `cdn/sprite-<style>-<cols>x<rows>-grid-of-<pieces>.png` on square boxes. `box()` makes the thing. `art(file)` or `art(sheet,i,cols,rows)` returns CSS for `put(b,cx,cy,w,h,css)`. Check the painted order. For `cdn/texture-<material>.png.pbr.json`, see `spawn ref read assets` for common names. `g.surface(name,meters).color(l,c,h)` multiplies the map in linear light. White keeps its color. Then raise roughness for a dry finish. A push starts making missing art. Check it when it appears. SVG files can stay in Git. Keep each binary out of Git. `spawn upload <file>...` puts it in Spawn's store and prints the name your code writes for it.
- `spawn preview --check` compiles. Play local edits with `spawn preview` in a WebGPU browser. In the game frame, `__core.edges.drew` marks the first draw. For art, wait for `__core.edges.whole > 0` on load. New images can arrive later. Push to main to share. `spawn look` and `spawn play` test the pushed game. `spawn` lists commands and links to Spawn Desktop.
- Run `spawn doing "<task>"` when you start or switch tasks. The build room shows it.

Notes about this game go below.

- Brick Chess: `match.js` on the one shared `table` holds the list of moves, which is the whole game. `rules.js` (rules) and `brain.js` (computer) draw nothing and run under bun. `game.js` turns moves into pieces, taps into moves, and draws the controls. `figures.js` models the twelve pieces.
- All art is original. Do not add LEGO's name, logo or files from the 1998 game.
- Engine advice: `advisor.js` runs `stockfish.js` (Stockfish 19 Lite, GPLv3) and `leela.js` (own PUCT search over the Leela network 744706 through `leela-search.js` and `leela-net.js`) as threads. Their data are two zips in Spawn's store. `tools/` holds how they were made. Keep the licence notes in `stockfish.js` and `CREDITS.md`.
- Two sets, chosen by `match.set` and listed in `sets.js`: the sea (`figures.js`) and the West (`west.js`). `game.js` `dress()` puts down the board, country and figures on each device. Warriors are told apart by dress, never by skin color, and are called Warriors on screen.
- Story: `story.js` is the title, Old Barnaby's camp and the chapter list, on each device for itself (`tale.mode`). `chapters.js` holds his words and their recordings (made once with a `job = { voice }`; change a line and it needs a new recording). `match.chapter` marks a game as a chapter; `tale.won` on `you` keeps the wins.
- Players see one feature, Hints, and no engine names. `advise()` in `advisor.js` blends the two engines into one list. The engines are credited on the title screen's Credits page, and the GPL requires that: keep it.
