// Boot Vowel Thief: read the seed and the screenshot scene from the address,
// build the game, wire the hands, draw the first screen. A plain visit opens
// the start screen; ?shot=how|play|end&seed=1 stages a fixed scene instead.
import { createGame } from './thief.js';
import { render } from './render.js';
import { freshView, wireInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = readSeed(params);
const shot = params.get('shot');

/** The seed from ?seed=, or 7 when it is missing or not a number. */
function readSeed(params) {
  const wanted = Number(params.get('seed'));
  return Number.isInteger(wanted) && wanted > 0 ? wanted : 7;
}

const state = buildInitialState(seed, shot);
const view = freshView();
if (shot === 'play') view.selectedBag = 0;

/** A fresh game, or the staged scene ?shot= names, at the given seed. */
function buildInitialState(seed, shot) {
  if (shot !== null) return stageShot(shot, seed);
  return createGame(seed);
}

wireInput(state, view, () => render(state, view));
render(state, view);
