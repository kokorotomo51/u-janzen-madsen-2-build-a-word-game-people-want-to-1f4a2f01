// The rules of Vowel Thief, with no display code: a state machine the renderer
// draws and the input layer drives. A game is five rounds. Each round shows one
// word with its vowels stolen and a clue; the stolen vowels sit in the loot
// bag, and the player puts every one back in the gap it came from. A vowel put
// in the wrong gap bounces back to the bag and costs a star.
import { WORDS, isStolenVowel, vowelsOf, wordDifficulty } from './words.js';
import { seededRandom, shuffled } from './random.js';

export const ROUNDS_PER_GAME = 5;
export const STARTING_MESSAGE = 'Click a loot vowel, then a gap — or just type the vowels.';
export const PHASE_START = 'start';
export const PHASE_PLAY = 'play';
export const PHASE_END = 'end';

/** Stars a word earns: three for a clean restore, fewer with every mistake. */
export function starsForWord(mistakes) {
  return Math.max(1, 3 - mistakes);
}

/** Deal five words for one game: seeded, easiest first so rounds get harder. */
export function dealWords(seed) {
  const random = seededRandom(seed);
  const deck = shuffled(WORDS, random);
  return deck.slice(0, ROUNDS_PER_GAME).sort((a, b) => wordDifficulty(a) - wordDifficulty(b));
}

/** A fresh game that has not started yet: the start screen shows from it. */
export function createGame(seed) {
  return {
    seed,
    words: dealWords(seed),
    roundIndex: 0,
    phase: PHASE_START,
    gaps: [],
    bag: [],
    mistakes: 0,
    message: STARTING_MESSAGE,
    solved: false,
    stars: [],
    score: 0,
  };
}

/** Lay out one round: gaps where the vowels were, the loot bag shuffled. */
export function loadRound(state) {
  const entry = state.words[state.roundIndex];
  const random = seededRandom(state.seed * 31 + state.roundIndex * 7 + 3);
  state.gaps = [...entry.word].map((letter) => (
    isStolenVowel(letter)
      ? { answer: letter, filled: null, locked: false }
      : { answer: null, letter, filled: null, locked: true }
  ));
  state.bag = shuffled(vowelsOf(entry.word), random);
  state.mistakes = 0;
  state.solved = false;
  state.message = `Round ${state.roundIndex + 1} of ${ROUNDS_PER_GAME} · ${entry.shelf}: put every stolen vowel back.`;
}

/** Begin the game from the start screen: round one is laid out. */
export function startGame(state) {
  state.phase = PHASE_PLAY;
  loadRound(state);
  return state;
}

/** The first gap still waiting for a vowel, or -1 when the word is full. */
export function firstEmptyGap(state) {
  return state.gaps.findIndex((gap) => gap.answer !== null && !gap.locked && gap.filled === null);
}

/** True when every stolen vowel sits in a gap, right or wrong. */
export function allGapsFilled(state) {
  return state.gaps.every((gap) => gap.answer === null || gap.filled !== null);
}

/**
 * Judge the filled gaps: right vowels lock in green, wrong ones bounce back
 * to the bag. When every gap is right the round is solved and scored.
 */
export function checkRound(state) {
  let wrong = 0;
  for (const gap of state.gaps) {
    if (gap.answer === null || gap.locked) continue;
    if (gap.filled === gap.answer) {
      gap.locked = true;
    } else {
      state.bag.push(gap.filled);
      gap.filled = null;
      wrong += 1;
    }
  }
  if (wrong > 0) {
    state.mistakes += 1;
    state.message = wrong === 1
      ? 'One vowel landed in the wrong nest — it bounced back to the bag.'
      : `${wrong} vowels landed in the wrong nests — they bounced back to the bag.`;
    return state;
  }
  state.solved = true;
  const stars = starsForWord(state.mistakes);
  state.stars.push(stars);
  state.score += stars * 100;
  state.message = state.mistakes === 0
    ? `Word restored, clean as a whistle! ${stars} stars.`
    : `Word restored! ${stars} stars, after ${state.mistakes} slip${state.mistakes === 1 ? '' : 's'}.`;
  return state;
}

/**
 * Put a loot vowel into a gap. Returns false when the move is not allowed
 * (no such vowel in the bag, the gap is a fixed letter or already locked).
 * A full board is judged at once, so every guess gets visible feedback.
 */
export function placeVowelInGap(state, vowel, gapIndex) {
  if (state.phase !== PHASE_PLAY || state.solved) return false;
  const gap = state.gaps[gapIndex];
  if (!gap || gap.answer === null || gap.locked || gap.filled !== null) return false;
  const bagIndex = state.bag.indexOf(vowel);
  if (bagIndex === -1) return false;
  state.bag.splice(bagIndex, 1);
  gap.filled = vowel;
  if (allGapsFilled(state)) checkRound(state);
  else state.message = `Placed ${vowel}. ${state.bag.length} vowel${state.bag.length === 1 ? '' : 's'} left in the bag.`;
  return true;
}

/** Type a vowel: it drops into the first gap still waiting for one. */
export function typeVowel(state, vowel) {
  const gapIndex = firstEmptyGap(state);
  if (gapIndex === -1) return false;
  return placeVowelInGap(state, vowel, gapIndex);
}

/** Take a placed (unlocked) vowel out of a gap and back into the bag. */
export function clearGap(state, gapIndex) {
  if (state.phase !== PHASE_PLAY || state.solved) return false;
  const gap = state.gaps[gapIndex];
  if (!gap || gap.answer === null || gap.locked || gap.filled === null) return false;
  state.bag.push(gap.filled);
  gap.filled = null;
  state.message = 'Vowel returned to the bag.';
  return true;
}

/** Backspace: clear the most recently filled gap that is still unlocked. */
export function clearLastFilled(state) {
  for (let index = state.gaps.length - 1; index >= 0; index -= 1) {
    const gap = state.gaps[index];
    if (gap.answer !== null && !gap.locked && gap.filled !== null) return clearGap(state, index);
  }
  return false;
}

/** Move on: the next round, or the end screen when the fifth word is done. */
export function nextRound(state) {
  if (!state.solved) return state;
  state.roundIndex += 1;
  if (state.roundIndex >= ROUNDS_PER_GAME) {
    state.phase = PHASE_END;
    const total = state.stars.reduce((sum, stars) => sum + stars, 0);
    state.message = `Case closed: ${total} of ${ROUNDS_PER_GAME * 3} stars.`;
  } else {
    loadRound(state);
  }
  return state;
}
