ST.tale.mode = "game"; await clock.wait(.4); g.level = 1; await hand.click(btn(/^Hints: Off$/)); check("hints come", await real(() => tips().length === 3, 30)); await clock.wait(.4);
check("three arrows", count("arrow") === 3); check("no engine is named", !/stockfish|leela|engine/i.test(screen())); await look("hints");
let turns = 0; for (; turns < 5; turns++) { const c = g.count; if (!await real(() => g.count === c && tips().length, 25)) break; await hand.click(tips()[0]); if (!await real(() => g.count >= c + 2 || btn(/Play again/), 15)) break; }
check("five hinted turns played", turns === 5); g.level = 0; g.white = me; g.black = null; g.round++; lay("e2e4 e7e5 f1c4 b8c6 d1h5 g8f6"); await clock.wait(.3);
check("mate in one comes first", await real(() => /Mate in 1/.test(tips()[0]?.text || ""), 30));
