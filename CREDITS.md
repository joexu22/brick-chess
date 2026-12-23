# Engines in Brick Chess

- **Stockfish 19 Lite** (Stockfish.js 19.0.2), GPLv3. (c) the Stockfish developers and Chess.com, LLC. Source: https://github.com/official-stockfish/Stockfish and https://github.com/nmrugg/stockfish.js . `stockfish.js` here has a shorter loader; the engine program is as published. How it was changed: `tools/wrap-stockfish.py.txt`.
- **Leela Chess Zero network 744706** (128 filters, 10 blocks), by the Leela Chess Zero project: https://lczero.org . From https://storage.lczero.org/files/networks-contrib/744706.pb.gz , converted by `tools/leela-convert.mjs.txt`. The evaluator and search that run it (`leela-net.js`, `leela-search.js`, `leela.js`) were written for this game; it is not the lc0 program.

The text of the GPL, version 3, is in `COPYING.txt`. Players read these credits from the title screen (`CREDITS` in `story.js`).
