// A tiny seeded random source so one seed always deals the same game: the same
// five words in the same order, the same shuffled loot bag, the same screenshots.

/** Mulberry32: a small seeded generator with a long, even sequence. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let scrambled = state;
    scrambled = Math.imul(scrambled ^ (scrambled >>> 15), scrambled | 1);
    scrambled ^= scrambled + Math.imul(scrambled ^ (scrambled >>> 7), scrambled | 61);
    return ((scrambled ^ (scrambled >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy of `items`, drawn from `random`, leaving the original alone. */
export function shuffled(items, random) {
  const deck = [...items];
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swap = randomInt(random, index + 1);
    [deck[index], deck[swap]] = [deck[swap], deck[index]];
  }
  return deck;
}

/** A whole number from 0 up to (not including) `exclusiveMax`, drawn from `random`. */
export function randomInt(random, exclusiveMax) {
  return Math.floor(random() * exclusiveMax);
}
