// Drawing Vowel Thief: every screen is plain HTML the browser renders, so the
// words, the feedback and the rules stay readable at a glance. render() redraws
// the whole scene from the game state after every move; input.js owns the
// clicks and keys that change the state.
import { PHASE_END, PHASE_PLAY, PHASE_START, ROUNDS_PER_GAME, starsForWord } from './thief.js';

const STAR_FULL = '★';
const STAR_EMPTY = '☆';

/** Stars still at stake this round: three, dimmed by every mistake so far. */
function stakeStars(state) {
  const kept = starsForWord(state.mistakes);
  return STAR_FULL.repeat(kept) + STAR_EMPTY.repeat(3 - kept);
}

/** One tile of the word: a fixed consonant, an open gap, or a placed vowel. */
function wordTile(gap, index) {
  if (gap.answer === null) {
    return `<span class="tile letter" data-gap="${index}">${gap.letter}</span>`;
  }
  if (gap.locked) {
    return `<span class="tile gap locked" data-gap="${index}">${gap.filled}</span>`;
  }
  if (gap.filled !== null) {
    return `<button type="button" class="tile gap filled" data-gap="${index}" aria-label="Return ${gap.filled} to the bag">${gap.filled}</button>`;
  }
  return `<button type="button" class="tile gap open" data-gap="${index}" aria-label="Empty gap ${index + 1}">?</button>`;
}

/** The loot bag: every stolen vowel the thief dropped, waiting to go home. */
function lootBag(state, view) {
  if (state.bag.length === 0) return '<p class="bag-empty">The bag is empty — every vowel is home.</p>';
  return state.bag.map((vowel, index) => (
    `<button type="button" class="tile loot${view.selectedBag === index ? ' selected' : ''}" data-bag="${index}" aria-label="Pick up ${vowel}">${vowel}</button>`
  )).join('');
}

/** The rules panel: the same words on the start screen and in the overlay. */
function rulesPanel() {
  return `
  <section class="rules" aria-label="How to play">
    <h2>How to play</h2>
    <p class="twist"><strong>The twist:</strong> a thief stole every vowel out of the word and
    dumped them in a loot bag. Each stolen vowel belongs in exactly one gap —
    put them all back where they came from.</p>
    <ol>
      <li>Read the clue. The bare consonants are all that is left of the word.</li>
      <li>Click a vowel in the loot bag, then click a gap — or just type the vowels.</li>
      <li>When every gap is full, the word is judged at once: right vowels lock in
      green, wrong ones bounce back to the bag and cost a star.</li>
      <li>Restore all ${ROUNDS_PER_GAME} words. Three stars a word, fifteen in all.</li>
    </ol>
    <p class="controls"><strong>Controls:</strong> mouse — click a loot vowel, then a gap;
    click a placed vowel to take it back. Keyboard — type A, E, I, O or U;
    Backspace takes the last vowel back; Enter moves on.</p>
  </section>`;
}

function startScreen() {
  return `
  <main class="screen start">
    <p class="eyebrow">A word-restoring caper in ${ROUNDS_PER_GAME} rounds</p>
    <h1 class="title">VOWEL<br>THIEF</h1>
    <p class="tagline">The thief took every vowel. Put them all back.</p>
    ${rulesPanel()}
    <button type="button" class="big-button" data-action="start">Open the case</button>
  </main>`;
}

function playScreen(state, view) {
  const entry = state.words[state.roundIndex];
  return `
  <main class="screen play">
    <header class="hud">
      <span class="hud-title">VOWEL THIEF</span>
      <span class="hud-round">Round ${state.roundIndex + 1} / ${ROUNDS_PER_GAME}</span>
      <span class="hud-score">Score ${state.score}</span>
      <span class="hud-stars" title="Stars at stake this round">${stakeStars(state)}</span>
    </header>
    <section class="clue-card">
      <p class="clue-shelf">${entry.shelf} · restore this word</p>
      <p class="clue">${entry.clue}</p>
    </section>
    <section class="board" aria-label="Word skeleton">${state.gaps.map(wordTile).join('')}</section>
    <p class="message${state.solved ? ' solved' : ''}" role="status">${state.message}</p>
    ${view.selectedBag !== -1 && state.bag[view.selectedBag] !== undefined
      ? `<p class="picked-hint">${state.bag[view.selectedBag]} in hand — now click a gap.</p>`
      : ''}
    <section class="bag" aria-label="Loot bag">
      <p class="bag-label">LOOT BAG — stolen vowels</p>
      <div class="bag-tiles">${lootBag(state, view)}</div>
    </section>
    <footer class="actions">
      ${state.solved
        ? `<button type="button" class="big-button" data-action="next">${state.roundIndex + 1 >= ROUNDS_PER_GAME ? 'Close the case' : 'Next word'}</button>`
        : '<button type="button" class="small-button" data-action="rules">How to play</button>'}
      <button type="button" class="small-button" data-action="restart">New game</button>
    </footer>
    ${view.showRules ? `<div class="overlay" data-action="close-rules"><div class="overlay-card">${rulesPanel()}<button type="button" class="big-button" data-action="close-rules">Back to the word</button></div></div>` : ''}
  </main>`;
}

function endScreen(state) {
  const total = state.stars.reduce((sum, stars) => sum + stars, 0);
  const recap = state.words.map((entry, index) => (
    `<li aria-label="${entry.word}, ${state.stars[index]} of 3 stars"><span class="recap-word">${entry.word}</span><span class="recap-stars">${STAR_FULL.repeat(state.stars[index])}${STAR_EMPTY.repeat(3 - state.stars[index])}</span></li>`
  )).join('');
  return `
  <main class="screen end">
    <p class="eyebrow">All ${ROUNDS_PER_GAME} words restored</p>
    <h1 class="title small">CASE<br>CLOSED</h1>
    <p class="final-stars" aria-label="${total} of ${ROUNDS_PER_GAME * 3} stars">${STAR_FULL.repeat(total)}${STAR_EMPTY.repeat(ROUNDS_PER_GAME * 3 - total)}</p>
    <p class="final-score">Score ${state.score} · ${total} of ${ROUNDS_PER_GAME * 3} stars</p>
    <ul class="recap">${recap}</ul>
    <button type="button" class="big-button" data-action="restart">Play again</button>
  </main>`;
}

/** Draw the whole scene for the current phase into #app. */
export function render(state, view) {
  const app = document.getElementById('app');
  if (state.phase === PHASE_START) app.innerHTML = startScreen();
  else if (state.phase === PHASE_PLAY) app.innerHTML = playScreen(state, view);
  else if (state.phase === PHASE_END) app.innerHTML = endScreen(state);
  document.title = state.phase === PHASE_PLAY
    ? `Vowel Thief — Round ${state.roundIndex + 1} of ${ROUNDS_PER_GAME}`
    : 'Vowel Thief';
}
