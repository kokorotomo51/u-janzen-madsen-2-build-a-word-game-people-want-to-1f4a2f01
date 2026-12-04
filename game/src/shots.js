// The three scenes behind ?shot=how|play|end: each one plays the real rules
// forward from a fresh game with a fixed seed, so a screenshot is what a short
// game really looks like and the same seed always gives the same frame. No
// scene ever edits the display directly; every move goes through thief.js.
import {
  PHASE_END, createGame, nextRound, placeVowelInGap, startGame, typeVowel,
} from './thief.js';
import { vowelsOf } from './words.js';

/** True when a word's vowels are not all the same: a wrong swap exists for it. */
function hasVariedVowels(entry) {
  const vowels = vowelsOf(entry.word);
  return !vowels.every((vowel) => vowel === vowels[0]);
}

/**
 * True when two neighbouring vowels of a word match: rotating the vowels
 * then locks at least one gap, so the scene shows a locked green vowel.
 */
function hasAdjacentEqualVowels(entry) {
  const vowels = vowelsOf(entry.word);
  return vowels.some((vowel, index) => index > 0 && vowel === vowels[index - 1]);
}

/** Fill every gap with the next gap's vowel, so the whole board is judged wrong. */
function swapAllVowels(state) {
  const answers = state.gaps.filter((gap) => gap.answer !== null).map((gap) => gap.answer);
  const placed = answers.map((_, index) => answers[(index + 1) % answers.length]);
  let order = 0;
  for (let index = 0; index < state.gaps.length; index += 1) {
    const gap = state.gaps[index];
    if (gap.answer === null) continue;
    placeVowelInGap(state, placed[order], index);
    order += 1;
  }
}

/** Fill every gap with its own vowel, solving the round, mistakes aside. */
function solveRound(state) {
  for (const gap of state.gaps) {
    if (gap.answer !== null && !gap.locked) typeVowel(state, gap.answer);
  }
}

/**
 * Fill all but the last gap with their own vowels, leaving one gap open and
 * its vowel in the bag: a round caught mid-restore, after a judged mistake.
 */
function nearlySolveRound(state) {
  // Only gaps still waiting count: locked gaps are already home, and filling
  // the last waiting gap would judge the board and solve the round.
  const open = state.gaps.map((gap, index) => ({ gap, index }))
    .filter(({ gap }) => gap.answer !== null && !gap.locked && gap.filled === null);
  for (const { gap, index } of open.slice(0, -1)) {
    placeVowelInGap(state, gap.answer, index);
  }
  state.message = 'One vowel landed in the wrong nest — it bounced back to the bag.';
}

/**
 * Solve a round with exactly one judged mistake: swap the vowels once so the
 * board is judged wrong, then put every vowel where it belongs.
 */
function solveRoundWithOneMistake(state) {
  swapAllVowels(state);
  solveRound(state);
}

/**
 * Set `state` to the named scene (how, play or end; any other name is how)
 * and return it. The play scene is round two, mid-restore with one mistake
 * already judged; the end scene is the finished game with its stars.
 */
export function stageShot(name, seed) {
  const state = createGame(seed);
  if (name !== 'play' && name !== 'end') return state;
  startGame(state);
  if (name === 'play') {
    solveRound(state);
    nextRound(state);
    // Play the scene on a round whose vowels can both go wrong and lock one
    // gap green: solve forward past rounds that cannot show either.
    while (state.roundIndex < 4) {
      const entry = state.words[state.roundIndex];
      if (hasVariedVowels(entry) && hasAdjacentEqualVowels(entry)) break;
      solveRound(state);
      nextRound(state);
    }
    swapAllVowels(state);
    nearlySolveRound(state);
    return state;
  }
  let mistakeMade = false;
  for (let round = 0; round < 5; round += 1) {
    const entry = state.words[state.roundIndex];
    if (!mistakeMade && round > 0 && hasVariedVowels(entry)) {
      solveRoundWithOneMistake(state);
      mistakeMade = true;
    } else {
      solveRound(state);
    }
    if (state.solved) nextRound(state);
  }
  if (state.phase !== PHASE_END) {
    // A round that never solved would leave the scene half played; say so loudly.
    throw new Error(`stageShot(end): game did not finish, phase is ${state.phase}`);
  }
  return state;
}
