# They Said They'd Buy It

**English** | [한국어](README.ko.md)

A small browser game about finding out whether anyone would buy the odd thing on your stall.

![A stall in the morning with three things to choose from](images/morning-en.png)

## Play

**[Play in your browser](https://electronicguy97.github.io/they-said-theyd-buy-it/)**

To keep a copy:

1. On a computer, open [they-said-theyd-buy-it.html](they-said-theyd-buy-it.html) and press **Download raw file**.
2. Double-click the downloaded file. It opens in your browser.

That one file is the whole game. There is nothing to install and it works offline.

The game starts in English. The button at the top right switches to Korean, also in the middle of a day. Mouse, touch and keyboard all work.

## The game

1. **Morning.** Pick one of three things to sell.
2. **Noon.** Three customers come by. You choose one of two questions for each. The very first customer of a new game is the exception: there is only one question to ask. A question about what they did gets you an answer in their own words. A question that already holds the answer gets you a "Yes", and a gold card with your own words on it. From the second day on you can ask one customer again, once a day, and keep the answer you like better.
3. **Sunset.** Rent a shop, sell one cartload, or pack up. Each of the three is right on some days.
4. **Night.** The objection machine has up to two objections to your decision. Answer each with a card, or say nothing. It cuts gold cards apart. If a card speaks against your decision, you may change it once. That ends the night, so if you change it at the first objection, there is no second objection.
5. **Next month.** You see what happened, and why you got the stamp you got.

From the third day on you can check next door's plan once your day is over. Now you are the objection machine: press the card that gets in the way of their decision, or let it through. This part is not saved.

There are six things to sell, and each of them can turn out three ways. The stamp book keeps the stamps, the lines you put in a customer's mouth, and the 18 Wednesdays you got right.

![The machine cuts a gold card into your question and the customer's "Yes"](images/night-en.png)

## Saving

Your day and your stamp book are saved in the browser. Two tabs share one stamp book. Each keeps its own day until you close it, and a new tab picks up the day that was played last.

If the browser does not allow saving, or has no room left, and you could lose what you just played, a line at the top says so. It also says whether a reload would lose it or only closing the tab. Once saving works again, the game saves what is in the open tab. What was already lost does not come back.

The web page and a downloaded copy do not share a save.

## Controls

| | |
|---|---|
| Mouse or touch | Press a button or a card. In the morning you can also press the things on the stall. |
| Tab, Shift+Tab | Move between buttons |
| Enter or Space | Press the button |
| Esc | Close the stamp book |

A new screen ignores presses for the first 0.4 seconds, so a double click does not decide for you. If your system asks for reduced motion, the game does not animate.

## Change and test it

Open `index.html` to run the game from the source files. After a change, `node build.mjs` packs everything into `they-said-theyd-buy-it.html` again.

The tests need [Node.js](https://nodejs.org) 22 or later, Playwright, and Chrome, Edge or Chromium. The browser stays hidden.

```
npm install --no-save playwright-core
node test.mjs
```

This usually takes about a minute, and stops with an error after 150 seconds. It packs the single file again, plays through both versions, and puts screenshots in `shots/`.

The tests run on a computer, at phone sizes with imitated touch. The game has not been tried on a real phone or with a real screen reader.

| File | What is in it |
|---|---|
| `game.js` | Rules and saves |
| `items.js`, `words.js` | Texts in English and Korean |
| `ui.js`, `style.css` | Screens |
| `market.js`, `items-art.js` | Drawings |
| `build.mjs` | Packs the single file |
| `test.mjs` | Tests |

Every text is a pair, `["English", "Korean"]`. The tests fail if one side is missing.

## License

The game was made with AI bots.

[MIT](LICENSE). The pictures are drawn for this game by the code in `market.js` and `items-art.js`, and are under MIT too. So are the tab icon, drawn for this game as well, and `images/card.png`, a picture of the game's own screen. The game uses the fonts already on your device and has no sound.
