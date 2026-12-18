# EMBER DUEL — Dragon Hoard Cards

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/candaraz/ember-duel-dragon-hoard-cards/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/candaraz/ember-duel-dragon-hoard-cards/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A dragon card duel built for the [make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

Pyraxis the ember wyrm guards its hoard, and it always shows its next move:
a telegraphed breath or claw with an element and a power. You answer with a
hand of five element cards — FLAME, TIDE, STONE and GALE, told apart by shape
and colour — spending ember each turn.

- **Counter the telegraph**: attack with the element that beats the wyrm's
  intent for double damage, or shield with it to negate the blow and reflect.
  TIDE drowns FLAME, FLAME melts STONE, STONE crushes GALE, GALE scatters TIDE.
- **Chain your cards**: every extra card of the same element in one turn adds
  +2 power, so the order you play your hand is the decision.
- **Read the wyrm's hand**: its four face-up cards are the moves it can pick,
  so you plan counters before the breath lands.

You have 30 HP, Pyraxis has 64. Bring the wyrm down before its breath brings
you down.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game 8080
```

Click a card (or press 1–5) to play it, Space ends your turn, M mutes.

## Layout

- `game/` — the static game: `index.html`, `style.css`, and `src/` modules
  (`cards.js` catalogue, `duel.js` rules, `render.js` table and screens,
  `fx.js` particles and synthesized sound, `main.js` input and loop).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the kit's `buildDossier`.
- `vendor/makefun-game.ts` — the make.fun kit library, copied unchanged.
- `screenshots/` — real renders of the game, cover first.
