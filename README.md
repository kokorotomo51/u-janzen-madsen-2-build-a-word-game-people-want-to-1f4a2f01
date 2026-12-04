[![Vowel Thief on make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kokorotomo51/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kokorotomo51/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Vowel Thief

A thief stole every vowel out of the words and dumped them in a loot bag.
Restore five words: read the clue, look at the bare consonants, and put each
stolen vowel back in the gap it came from. Every stolen vowel belongs in
exactly one gap. Wrong placements bounce back to the bag and cost a star.

## How to play

1. Read the clue. The consonants are all that is left of the word.
2. Click a vowel in the loot bag, then click a gap — or just type the vowels.
3. When every gap is full, the word is judged at once: right vowels lock in
   green, wrong ones bounce back to the bag and cost a star.
4. Restore all 5 words. Three stars a word, fifteen in all.

**Controls:** mouse — click a loot vowel, then a gap; click a placed vowel to
take it back. Keyboard — type A, E, I, O or U; Backspace takes the last vowel
back; Enter moves on.

## The twist

Most word games ask you to guess a whole word. Here the word is already on
the table — only its vowels are missing, and the missing vowels are handed to
you in a bag. The skill is placement, not recall: each stolen vowel fits
exactly one gap, the clue tells you which word the consonants belong to, and
every guess is judged in the open the moment the board is full.

## Run it

Serve `game/` with any static file server and open `index.html` in desktop
Chrome. No install, no network, no build step. For example:

```sh
python3 -m http.server --directory game 8080
```

Then open <http://localhost:8080>.

## Screenshots

The three screenshots in `screenshots/` are real renders of this game in
headless Chromium at 1280×720, staged through the game's own rules with
`?shot=` scenes: `1-play.jpg` is a round in progress with feedback showing,
`2-how.jpg` is the start screen with the rules, and `3-end.jpg` is the end of
a finished game. The scenes are deterministic at `?seed=1`; replay them with
`?shot=how|play|end&seed=1` while serving `game/`.

## Layout

- `game/index.html` — the page shell.
- `game/style.css` — the whole look.
- `game/src/words.js` — the word list and its clues.
- `game/src/random.js` — the seeded random source.
- `game/src/thief.js` — the rules: rounds, gaps, the loot bag, scoring.
- `game/src/render.js` — every screen, drawn from the game state.
- `game/src/input.js` — mouse and keyboard handling.
- `game/src/shots.js` — the three fixed scenes used for the screenshots.
- `game/src/main.js` — boot: seed, scene, wiring.
- `main.ts` — the entry program: copies `game/` and `screenshots/` and writes
  the dossier with the vendored make.fun library.
- `vendor/makefun-game.ts` — the dossier house's library, unchanged.

An entry for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
