import { describe, expect, it } from 'vitest';
import { BOARD_SIZE, isGame, kindCounts, newGame } from './game';
import { EVERYDAY_WORDS, GENSHIN_WORDS, WORD_LIST } from './wordList';

describe('Word List', () => {
  it('has 300 Genshin and 100 everyday words, all distinct', () => {
    expect(GENSHIN_WORDS).toHaveLength(300);
    expect(EVERYDAY_WORDS).toHaveLength(100);
    expect(new Set(WORD_LIST.map((w) => w.toLowerCase())).size).toBe(400);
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
