// The word list for Vowel Thief: every word is an ordinary English word with a
// short clue written for this game. The thief steals the vowels (A, E, I, O, U)
// out of a word and drops them in the loot bag; the clue is the only hint the
// player gets about which word the bare consonants belong to.
export const WORDS = [
  { word: 'GARDEN', clue: 'Where flowers grow in tidy rows.', shelf: 'Outdoors' },
  { word: 'MEADOW', clue: 'A grassy field dotted with wildflowers.', shelf: 'Outdoors' },
  { word: 'HARBOR', clue: 'Where ships rest safe from the storm.', shelf: 'Journeys' },
  { word: 'LANTERN', clue: 'A little cage of light for dark paths.', shelf: 'Home' },
  { word: 'PLANET', clue: 'A world circling a distant star.', shelf: 'Wonders' },
  { word: 'COMPASS', clue: 'Its needle always finds the north.', shelf: 'Journeys' },
  { word: 'VOYAGE', clue: 'A long journey, often across the sea.', shelf: 'Journeys' },
  { word: 'THUNDER', clue: 'The sky’s drumroll after lightning.', shelf: 'Outdoors' },
  { word: 'PUZZLE', clue: 'A game that makes your brain itch.', shelf: 'Home' },
  { word: 'RAINBOW', clue: 'An arch of colour after the rain.', shelf: 'Outdoors' },
  { word: 'TREASURE', clue: 'Riches buried where X marks the spot.', shelf: 'Wonders' },
  { word: 'WANDER', clue: 'To walk with no destination at all.', shelf: 'Journeys' },
  { word: 'GALLOP', clue: 'A horse at full, joyful speed.', shelf: 'Outdoors' },
  { word: 'VELVET', clue: 'Cloth as soft as a rose petal.', shelf: 'Home' },
  { word: 'HORIZON', clue: 'Where the sea shakes hands with the sky.', shelf: 'Wonders' },
  { word: 'MELODY', clue: 'A tune you catch yourself humming.', shelf: 'Home' },
  { word: 'ORCHARD', clue: 'Fruit trees standing in neat rows.', shelf: 'Outdoors' },
  { word: 'SAPPHIRE', clue: 'A jewel the colour of deep water.', shelf: 'Wonders' },
  { word: 'WHISPER', clue: 'Talking so softly the walls lean in.', shelf: 'Home' },
  { word: 'QUIVER', clue: 'To tremble slightly, like a leaf.', shelf: 'Outdoors' },
  { word: 'EMERALD', clue: 'A green jewel from deep underground.', shelf: 'Wonders' },
  { word: 'FALCON', clue: 'A swift hunter with sharp wings.', shelf: 'Outdoors' },
  { word: 'BANQUET', clue: 'A feast with a table full of dishes.', shelf: 'Home' },
  { word: 'CARNIVAL', clue: 'A festival of music, masks and dancing.', shelf: 'Wonders' },
  { word: 'TAPESTRY', clue: 'A picture woven from coloured thread.', shelf: 'Home' },
  { word: 'LABYRINTH', clue: 'A maze of passages that twist and turn.', shelf: 'Wonders' },
  { word: 'BAMBOO', clue: 'A tall grass that pandas love to munch.', shelf: 'Outdoors' },
  { word: 'OCTOPUS', clue: 'Eight arms and a very clever head.', shelf: 'Wonders' },
  { word: 'JOURNEY', clue: 'A trip from here to somewhere far away.', shelf: 'Journeys' },
  { word: 'HARVEST', clue: 'Gathering the crops when they are ripe.', shelf: 'Outdoors' },
];

/** The vowels the thief can steal: only A, E, I, O and U ever leave a word. */
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

/** True when the letter is one the thief steals. */
export function isStolenVowel(letter) {
  return VOWELS.includes(letter);
}

/** The vowels of a word, in the order they appear in it. */
export function vowelsOf(word) {
  return [...word].filter(isStolenVowel);
}

/** How hard a word is to restore: more stolen vowels, then longer words. */
export function wordDifficulty(entry) {
  return vowelsOf(entry.word).length * 10 + entry.word.length;
}
