ST.tale.mode = "game"; await clock.wait(.4); await hand.click(btn(/^Set: Sea/)); await clock.wait(.4); await hand.click(btn(/^Cowboys & Warriors/)); await clock.wait(1.2);
let n = 0; for (const t of having("piece")) if (t.piece.set === 1) n++; check("32 western figures", n === 32 && g.set === 1); await look("west");
g.level = 0; g.white = me; lay("e2e4 d7d5"); await clock.wait(1); g.moves[2] = mv("e4d5"); g.count = 3; await clock.wait(.12); g.set = 0; await clock.wait(1); check("changing sets in mid-capture leaves 31", count("piece") === 31);
g.moves[3] = mv("d8d5"); g.count = 4; await clock.wait(.1); g.count = 0; g.round++; await clock.wait(1); check("a new game in mid-capture has 32", count("piece") === 32);
