// Hands on Vowel Thief: one delegated click handler and one key handler turn
// mouse and keyboard moves into game-state calls, then redraw the scene. The
// view object holds the interface-only choices (which loot vowel is picked up,
// whether the rules overlay is open) that are not part of the game state.
import {
  PHASE_END, PHASE_PLAY, PHASE_START, clearGap, clearLastFilled, createGame,
  nextRound, placeVowelInGap, startGame, typeVowel,
} from './thief.js';
import { render } from './render.js';
import { isStolenVowel } from './words.js';

/** Fresh interface-only choices for a new game. */
export function freshView() {
  return { selectedBag: -1, showRules: false };
}

/**
 * Wire the page: clicks anywhere in #app and keys anywhere on the page.
 * `redraw` is called after every move that changes the game.
 */
export function wireInput(state, view, redraw) {
  document.getElementById('app').addEventListener('click', (event) => {
    const bagButton = event.target.closest('[data-bag]');
    if (bagButton !== null) {
      view.selectedBag = Number(bagButton.dataset.bag);
      redraw();
      return;
    }
    const gapButton = event.target.closest('[data-gap]');
    if (gapButton !== null) {
      const gapIndex = Number(gapButton.dataset.gap);
      const gap = state.gaps[gapIndex];
      if (gap !== undefined && gap.answer !== null && !gap.locked && gap.filled !== null) {
        clearGap(state, gapIndex);
        view.selectedBag = -1;
      } else if (view.selectedBag !== -1) {
        const vowel = state.bag[view.selectedBag];
        if (vowel !== undefined && placeVowelInGap(state, vowel, gapIndex)) view.selectedBag = -1;
      }
      redraw();
      return;
    }
    const actionButton = event.target.closest('[data-action]');
    if (actionButton === null) return;
    const action = actionButton.dataset.action;
    if (action === 'start') {
      startGame(state);
    } else if (action === 'next') {
      nextRound(state);
      view.selectedBag = -1;
      view.showRules = false;
    } else if (action === 'restart') {
      // A new game deals fresh words: bump the seed so the case is new.
      const fresh = createGame(state.seed + 1);
      startGame(fresh);
      Object.assign(state, fresh);
      view.selectedBag = -1;
      view.showRules = false;
    } else if (action === 'rules') {
      view.showRules = true;
    } else if (action === 'close-rules') {
      view.showRules = false;
    }
    redraw();
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (state.phase === PHASE_START && event.key === 'Enter') {
      startGame(state);
      redraw();
      return;
    }
    if (state.phase === PHASE_END && event.key === 'Enter') {
      const fresh = createGame(state.seed + 1);
      startGame(fresh);
      Object.assign(state, fresh);
      redraw();
      return;
    }
    if (state.phase !== PHASE_PLAY) return;
    if (event.key === 'Escape') {
      view.showRules = false;
      view.selectedBag = -1;
      redraw();
      return;
    }
    if (event.key === 'Enter' && state.solved) {
      nextRound(state);
      view.selectedBag = -1;
      redraw();
      return;
    }
    const vowel = event.key.toUpperCase();
    if (isStolenVowel(vowel) && vowel.length === 1) {
      view.selectedBag = -1;
      typeVowel(state, vowel);
      redraw();
      return;
    }
    if (event.key === 'Backspace') {
      clearLastFilled(state);
      view.selectedBag = -1;
      redraw();
    }
  });
}
