await clock.wait(.8); check("starts at the title", mode() === "title" && btn(/^Story$/) && btn(/^Quick Play$/)); await look("title");
await hand.click(btn(/^Credits$/)); await clock.wait(.5); check("credits name the engines, their license and the source", /Stockfish[\s\S]*gpl-3.0[\s\S]*Leela[\s\S]*brick-chess/.test(screen())); await look("credits"); await hand.click(btn(/^Back$/)); await clock.wait(.5);
await hand.click(btn(/^Story$/)); await clock.wait(.6); check("he talks", mode() === "tell" && /Come closer/.test(screen())); await hand.click(btn(/^Skip$/)); await clock.wait(.5);
check("six chapters", all().filter((t) => /^\d\. /.test(t.text)).length === 6); await hand.click(btn(/^1\. /)); await clock.wait(.4); await hand.click(btn(/^Play$/)); await clock.wait(1);
check("chapter 1 begins", mode() === "game" && g.chapter === 1 && g.white === me); lay("e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7"); await clock.wait(1.2);
check("a win is kept and praised", (tl.won & 1) === 1 && /jam on his collar/.test(screen()) && btn(/Next chapter/)); await look("won");
await hand.click(btn(/^☰/)); await clock.wait(.5); await hand.click(btn(/^Quick Play$/)); await clock.wait(.8); check("quick play leaves the story", mode() === "game" && !g.chapter && g.count === 0);
