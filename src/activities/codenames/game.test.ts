import { describe, expect, it } from 'vitest';
import { BOARD_SIZE, isGame, kindCounts, newGame, swapWord } from './game';
import { EVERYDAY_WORDS, GENSHIN_WORDS, TRAPWORDS_WORDS, WORD_LIST } from './wordList';

describe('Word List', () => {
  it('has 244 Genshin and 100 everyday words, all distinct', () => {
    expect(GENSHIN_WORDS).toHaveLength(244);
    expect(EVERYDAY_WORDS).toHaveLength(100);
    expect(new Set(WORD_LIST.map((w) => w.toLowerCase())).size).toBe(344);
  });

  it('has only one-word Genshin words', () => {
    expect(GENSHIN_WORDS.filter((w) => /\s/.test(w))).toEqual([]);
  });

  it('marks distinct Genshin words as suitable for Trapwords, one-word ones taken from the Word List', () => {
    const oneWord = TRAPWORDS_WORDS.filter((w) => !/\s/.test(w));
    expect(oneWord.filter((w) => !GENSHIN_WORDS.includes(w))).toEqual([]);
    expect(new Set(TRAPWORDS_WORDS).size).toBe(TRAPWORDS_WORDS.length);
  });
});

describe('newGame', () => {
  it('draws 25 distinct words and a Key with the standard counts', () => {
    for (let i = 0; i < 50; i++) {
      const game = newGame(WORD_LIST);
      expect(isGame(game)).toBe(true);
      expect(new Set(game.words).size).toBe(BOARD_SIZE);
      const counts = kindCounts(game.startingTeam);
      for (const kind of ['red', 'blue', 'neutral', 'assassin'] as const) {
        expect(game.key.filter((k) => k === kind)).toHaveLength(counts[kind]);
      }
      expect(counts[game.startingTeam]).toBe(9);
    }
  });

  it('picks either team to start', () => {
    const starters = new Set(Array.from({ length: 100 }, () => newGame(WORD_LIST).startingTeam));
    expect(starters).toEqual(new Set(['red', 'blue']));
  });
});

describe('swapWord', () => {
  it('replaces only that Word Card, with a word not already on the Board, keeping the Key', () => {
    const game = newGame(WORD_LIST);
    const swapped = swapWord(game, 7, WORD_LIST);
    expect(swapped.words[7]).not.toBe(game.words[7]);
    expect(new Set(swapped.words).size).toBe(BOARD_SIZE);
    expect(swapped.words.filter((w, i) => w !== game.words[i])).toHaveLength(1);
    expect(swapped.key).toEqual(game.key);
    expect(swapped.id).toBe(game.id);
  });
});
