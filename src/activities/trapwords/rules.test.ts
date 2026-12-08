import { describe, expect, it } from 'vitest';
import {
  addTrap, claimCluegiver, claimJudge, correctGuess, deleteTrap, newTrapwordsGame, releaseCluegiver, rerollWord,
  startTurn, timeUp, trapped, wrongGuess, type TeamId, type TrapwordsGame,
} from './rules';

const JUDGE = 'judge-phone';
const WORDS = Array.from({ length: 50 }, (_, i) => `Word${i}`);

function ok(result: TrapwordsGame | string): TrapwordsGame {
  if (typeof result === 'string') throw new Error(`Refused: ${result}`);
  return result;
}

/** Fills the Traps, claims a Cluegiver, and starts `team`'s Turn at time `now`. */
function begin(game: TrapwordsGame, team: TeamId, now = 1000): TrapwordsGame {
  for (let i = game.challenges[team].traps.length; i < game.positions[team]; i++) game = ok(addTrap(game, team, `trap${i}`));
  game = ok(claimCluegiver(game, team, { name: `${team}-cg`, deviceId: `${team}-phone` }));
  game = ok(claimJudge(game, team, { name: 'judge', deviceId: JUDGE }));
  return ok(startTurn(game, team, now));
}

const clear = (game: TrapwordsGame, team: TeamId, clearMs = 10_000) =>
  ok(correctGuess(begin(game, team, 1000), 1000, JUDGE, 1000 + clearMs, WORDS));
const fail = (game: TrapwordsGame, team: TeamId) => {
  let g = begin(game, team, 1000);
  for (let i = 0; i < 5; i++) g = ok(wrongGuess(g, 1000, JUDGE, i, WORDS));
  return g;
};

describe('a new Trapwords Game', () => {
  it('starts both teams on Floor 3, Mondstadt guessing, with different Secret Words', () => {
    const g = newTrapwordsGame(WORDS);
    expect(g.positions).toEqual({ mondstadt: 3, liyue: 3 });
    expect(g.guessing).toBe('mondstadt');
    expect(g.challenges.mondstadt.word).not.toBe(g.challenges.liyue.word);
  });
});

describe('Traps', () => {
  it('are capped at the Floor number and reject duplicates and the Secret Word', () => {
    let g = newTrapwordsGame(WORDS);
    const word = g.challenges.mondstadt.word;
    expect(addTrap(g, 'mondstadt', word.toUpperCase())).toMatch(/Secret Word/);
    g = ok(addTrap(g, 'mondstadt', 'Wind'));
    expect(addTrap(g, 'mondstadt', ' wind ')).toMatch(/already/);
    g = ok(addTrap(g, 'mondstadt', 'Bard'));
    g = ok(addTrap(g, 'mondstadt', 'Lyre'));
    expect(addTrap(g, 'mondstadt', 'Wine')).toMatch(/All Traps/);
    g = ok(deleteTrap(g, 'mondstadt', 'Bard'));
    expect(g.challenges.mondstadt.traps).toEqual(['Wind', 'Lyre']);
  });

  it('allow a reroll only before any Trap is written', () => {
    let g = newTrapwordsGame(WORDS);
    g = ok(rerollWord(g, 'liyue', WORDS));
    g = ok(addTrap(g, 'liyue', 'Rock'));
    expect(rerollWord(g, 'liyue', WORDS)).toMatch(/Delete all Traps/);
  });
});

describe('Turns', () => {
  it('cannot start until the Traps are all written and a Cluegiver is claimed', () => {
    let g = newTrapwordsGame(WORDS);
    expect(startTurn(g, 'mondstadt', 0)).toMatch(/Cluegiver/);
    g = ok(claimCluegiver(g, 'mondstadt', { name: 'Ying', deviceId: 'a' }));
    expect(claimCluegiver(g, 'mondstadt', { name: 'Kai', deviceId: 'b' })).toMatch(/Ying/);
    expect(startTurn(g, 'mondstadt', 0)).toMatch(/Traps/);
    expect(startTurn(g, 'liyue', 0)).toMatch(/Mondstadt/);
  });

  it('moves a team up a Floor when cleared, then hands over to the other team with a fresh word', () => {
    const start = newTrapwordsGame(WORDS);
    const g = clear(start, 'mondstadt');
    expect(g.positions.mondstadt).toBe(6);
    expect(g.guessing).toBe('liyue');
    expect(g.cluegivers.mondstadt).toBeNull();
    expect(g.challenges.mondstadt.word).not.toBe(start.challenges.mondstadt.word);
    expect(g.challenges.mondstadt.traps).toEqual([]);
    expect(g.lastResult).toMatchObject({ outcome: 'cleared', team: 'mondstadt', clearTimeMs: 10_000 });
  });

  it('fails on the 5th wrong guess and keeps the team on its Floor', () => {
    const g = fail(newTrapwordsGame(WORDS), 'mondstadt');
    expect(g.lastResult?.outcome).toBe('failed');
    expect(g.positions.mondstadt).toBe(3);
  });

  it('records the Trap that was said', () => {
    let g = begin(newTrapwordsGame(WORDS), 'mondstadt');
    g = ok(trapped(g, 1000, JUDGE, 'trap1', WORDS));
    expect(g.lastResult).toMatchObject({ outcome: 'trapped', trapSaid: 'trap1' });
  });

  it('ends on time up, but only once time has run out', () => {
    let g = begin(newTrapwordsGame(WORDS), 'mondstadt', 1000);
    expect(timeUp(g, 1000, 30_000, WORDS)).toMatch(/still time/);
    g = ok(timeUp(g, 1000, 61_000, WORDS));
    expect(g.lastResult?.outcome).toBe('failed');
    expect(timeUp(g, 1000, 62_000, WORDS)).toMatch(/already ended/);
  });

  it('lets only the Judge record guesses, and counts a double tap once', () => {
    let g = begin(newTrapwordsGame(WORDS), 'mondstadt', 1000);
    expect(claimJudge(g, 'mondstadt', { name: 'Hu', deviceId: 'other' })).toMatch(/already the Judge/);
    expect(wrongGuess(g, 1000, 'other', 0, WORDS)).toMatch(/Only the Judge/);
    expect(correctGuess(g, 1000, 'other', 2000, WORDS)).toMatch(/Only the Judge/);
    g = ok(wrongGuess(g, 1000, JUDGE, 0, WORDS));
    expect(wrongGuess(g, 1000, JUDGE, 0, WORDS)).toMatch(/already counted/);
    expect(g.turn?.wrongGuesses).toBe(1);
    g = ok(claimJudge(g, 'mondstadt', { name: 'Hu', deviceId: 'other' }, true));
    expect(g.judges.mondstadt?.name).toBe('Hu');
    g = ok(correctGuess(g, 1000, 'other', 2000, WORDS));
    expect(g.judges.mondstadt).toBeNull();
  });

  it('cannot release a Cluegiver mid-Turn', () => {
    const g = begin(newTrapwordsGame(WORDS), 'mondstadt');
    expect(releaseCluegiver(g, 'mondstadt')).toMatch(/mid-Turn/);
    expect(addTrap(g, 'mondstadt', 'late')).toMatch(/locked/);
  });
});

describe('winning on Floor 12', () => {
  const atTop = (liyueFloor: 3 | 6 | 9 | 12 = 12): TrapwordsGame => ({
    ...newTrapwordsGame(WORDS),
    positions: { mondstadt: 12, liyue: liyueFloor },
  });

  it('Mondstadt wins outright if Liyue is not also on Floor 12', () => {
    expect(clear(atTop(9), 'mondstadt').winner).toBe('mondstadt');
  });

  it('Liyue still gets its Turn when both are on Floor 12, and the faster Clear Time wins', () => {
    let g = clear(atTop(), 'mondstadt', 30_000);
    expect(g.winner).toBeNull();
    expect(g.guessing).toBe('liyue');
    expect(clear(g, 'liyue', 20_000).winner).toBe('liyue');
    expect(clear(g, 'liyue', 40_000).winner).toBe('mondstadt');
    expect(clear(g, 'liyue', 30_400).winner).toBe('both');
    expect(fail(g, 'liyue').winner).toBe('mondstadt');
  });

  it('Liyue wins if it clears Floor 12 after Mondstadt failed it', () => {
    let g = fail(atTop(), 'mondstadt');
    expect(clear(g, 'liyue').winner).toBe('liyue');
  });

  it('play continues if both fail Floor 12', () => {
    const g = fail(fail(atTop(), 'mondstadt'), 'liyue');
    expect(g.winner).toBeNull();
    expect(g.guessing).toBe('mondstadt');
  });
});
