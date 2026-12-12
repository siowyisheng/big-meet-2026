import { describe, expect, it } from 'vitest';
import {
  LOCKOUT_MS, setTimerSeconds, timerMs, adjustScore, buzz, formatMora, join, judgeCorrect, judgeWrong, newJeopardyGame,
  pickClue, reopenClue, start, timeUp, undoJudgement, type JeopardyGame,
} from './rules';

function ok(result: JeopardyGame | string): JeopardyGame {
  if (typeof result === 'string') throw new Error(`Refused: ${result}`);
  return result;
}

function withPlayers(...names: string[]) {
  let g = newJeopardyGame();
  for (const n of names) g = ok(join(g, n, n));
  return g;
}

const score = (g: JeopardyGame, id: string) => g.contestants.find((c) => c.deviceId === id)!.score;

describe('joining', () => {
  it('gives each Contestant a different color and keeps re-joins idempotent', () => {
    const g = withPlayers('a', 'b', 'c');
    expect(new Set(g.contestants.map((c) => c.color)).size).toBe(3);
    expect(join(g, 'a', 'a')).toMatch(/Already/);
    expect(ok(join(g, 'a', 'Ayaka')).contestants[0].name).toBe('Ayaka');
  });
});

describe('a Clue', () => {
  const opened = () => ok(start(ok(pickClue(withPlayers('a', 'b', 'c'), '1-0-2', 3)), 1000));

  it('locks out a Contestant who buzzes before START, for a quarter second', () => {
    let g = ok(pickClue(withPlayers('a', 'b'), '1-0-0', 1));
    g = ok(buzz(g, 'a', 500));
    expect(g.lockouts.a).toBe(500 + LOCKOUT_MS);
    g = ok(start(g, 600));
    expect(buzz(g, 'a', 700)).toMatch(/Locked/);
    g = ok(buzz(g, 'a', 800));
    expect(g.current?.buzzes).toEqual(['a']);
  });

  it('lets the first Buzz respond and records later Buzzes in order', () => {
    let g = opened();
    g = ok(buzz(g, 'b', 1100));
    g = ok(buzz(g, 'a', 1200));
    g = ok(buzz(g, 'c', 1300));
    expect(g.current).toMatchObject({ stage: 'answering', buzzes: ['b', 'a', 'c'], buzzedAt: 1100 });
    expect(buzz(g, 'a', 1400)).toMatch(/Already/);
  });

  it('adds the Value on CORRECT and shows the Response', () => {
    const g = ok(judgeCorrect(ok(buzz(opened(), 'b', 1100))));
    expect(score(g, 'b')).toBe(3);
    expect(g.current).toMatchObject({ stage: 'revealed', correctBy: 'b' });
  });

  it('costs nothing on WRONG, reopens for the others, and bars the wrong Contestant', () => {
    let g = ok(buzz(opened(), 'b', 1100));
    g = ok(buzz(g, 'a', 1150));
    g = ok(judgeWrong(g, 2000));
    expect(score(g, 'b')).toBe(0);
    expect(g.current).toMatchObject({ stage: 'open', openedAt: 2000, buzzes: [], wrong: ['b'] });
    expect(buzz(g, 'b', 2100)).toMatch(/already answered/);
    g = ok(buzz(g, 'a', 2200));
    expect(g.current?.buzzes).toEqual(['a']);
  });

  it('reveals the Response once everyone has answered wrongly', () => {
    let g = ok(start(ok(pickClue(withPlayers('a', 'b'), '1-0-0', 1)), 0));
    g = ok(judgeWrong(ok(buzz(g, 'a', 100)), 200));
    g = ok(judgeWrong(ok(buzz(g, 'b', 300)), 400));
    expect(g.current?.stage).toBe('revealed');
  });

  it('reveals the Response when nobody buzzes in time, and refuses late Buzzes', () => {
    const g = opened();
    expect(timeUp(g, 1000, 1000 + 5000 - 1)).toMatch(/still time/);
    expect(buzz(g, 'a', 1000 + 5000 + 1)).toMatch(/Too late/);
    expect(ok(timeUp(g, 1000, 1000 + 5000)).current?.stage).toBe('revealed');
  });

  it('can undo the last judgement', () => {
    const before = ok(buzz(opened(), 'b', 1100));
    const g = ok(undoJudgement(ok(judgeWrong(before, 2000))));
    expect(score(g, 'b')).toBe(0);
    expect(g.current?.stage).toBe('answering');
  });

  it('marks Clues used when picked; the Host can reopen them', () => {
    const g = ok(pickClue(withPlayers('a'), '1-0-0', 1));
    expect(g.used).toContain('1-0-0');
    expect(ok(reopenClue(g, '1-0-0')).used).not.toContain('1-0-0');
  });
});

describe('Scores', () => {
  it('can be adjusted by hand and are shown in millions of Mora', () => {
    const g = ok(adjustScore(withPlayers('a'), 'a', -2));
    expect(formatMora(score(g, 'a'))).toBe('−2M');
    expect(formatMora(10)).toBe('10M');
  });
});

describe('the timer setting', () => {
  it('stretches the buzz window, is kept by New Game, and can only change between Clues', () => {
    const g = ok(setTimerSeconds(withPlayers('a'), 15));
    expect(timerMs(g)).toBe(15000);
    expect(newJeopardyGame(g.contestants, g.timerSeconds).timerSeconds).toBe(15);
    expect(setTimerSeconds(g, 7)).toMatch(/Pick/);
    const open = ok(start(ok(pickClue(g, '1-0-0', 1)), 1000));
    expect(setTimerSeconds(open, 5)).toMatch(/between Clues/);
    expect(timeUp(open, 1000, 1000 + 14000)).toMatch(/still time/);
    expect(ok(buzz(open, 'a', 1000 + 14000)).current?.stage).toBe('answering');
  });

  it('defaults to 5 seconds for games saved before the setting existed', () => {
    const { timerSeconds: _gone, ...old } = newJeopardyGame();
    expect(timerMs(old as JeopardyGame)).toBe(5000);
  });

  it('offers 30 seconds', () => {
    expect(timerMs(ok(setTimerSeconds(withPlayers('a'), 30)))).toBe(30000);
  });
});
