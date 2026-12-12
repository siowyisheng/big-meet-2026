// Genshin Jeopardy: the live game. Every change is a pure function (game, ...) => new game | refusal.

export type RoundNumber = 1 | 2;
export const ROUNDS: readonly RoundNumber[] = [1, 2];

/** Clue Values in millions of Mora, top row to bottom row. */
export const VALUES: Record<RoundNumber, readonly number[]> = {
  1: [1, 2, 3, 4, 5],
  2: [2, 4, 6, 8, 10],
};
export const CATEGORY_COUNT = 6;

/** Seconds the Host can choose for both the buzz window and the answer countdown. */
export const TIMER_CHOICES = [5, 10, 15, 30] as const;
export const DEFAULT_TIMER_SECONDS = 5;
/** Seconds to answer after buzzing in, whatever the buzz timer is. */
export const ANSWER_SECONDS = 5;
export const ANSWER_MS = ANSWER_SECONDS * 1000;
export const LOCKOUT_MS = 250;

/** Contestant colors, assigned in join order: the seven elements, then extras. */
export const PALETTE = ['#ef7a35', '#3fa9f5', '#4fd1a5', '#b07ce8', '#9ccb3b', '#8fdcef', '#f5b72e', '#ff7fb0', '#e8e2d4'];

export interface Contestant {
  deviceId: string;
  name: string;
  color: string;
  /** In millions of Mora. May be negative. */
  score: number;
}

export type Stage =
  | 'reading' // Clue on screen, timer not started: buzzing now earns a Lockout
  | 'open' // timer running: first Buzz wins
  | 'answering' // someone buzzed; Host judges
  | 'revealed'; // Response on screen

export interface OpenClue {
  id: string;
  value: number;
  stage: Stage;
  /** When the current buzz window opened (START, or restart after WRONG). */
  openedAt?: number;
  /** Device ids in Buzz order for the current window; the first one is responding. */
  buzzes: string[];
  buzzedAt?: number;
  /** Contestants who responded wrongly to this Clue. */
  wrong: string[];
  correctBy?: string;
}

export interface JeopardyGame {
  id: string;
  round: RoundNumber;
  contestants: Contestant[];
  /** Ids of Clues already picked. */
  used: string[];
  current: OpenClue | null;
  /** Device id -> time until which its button is disabled. */
  lockouts: Record<string, number>;
  showFinal: boolean;
  /** Length of the buzz window. Missing in games saved before it existed. */
  timerSeconds?: number;
  /** The game as it was just before the last CORRECT/WRONG, for undo. */
  beforeLastJudgement: Omit<JeopardyGame, 'beforeLastJudgement'> | null;
}

type Result = JeopardyGame | string;

export const clueId = (round: RoundNumber, category: number, row: number) => `${round}-${category}-${row}`;

/** Milliseconds for the buzz window. The answer countdown is always ANSWER_MS. */
export const timerMs = (game: Pick<JeopardyGame, 'timerSeconds'>) => (game.timerSeconds ?? DEFAULT_TIMER_SECONDS) * 1000;

export function setTimerSeconds(game: JeopardyGame, seconds: number): Result {
  if (!(TIMER_CHOICES as readonly number[]).includes(seconds)) return 'Pick 5, 10, 15 or 30 seconds.';
  if (game.current?.stage === 'open' || game.current?.stage === 'answering') return 'Change the timer between Clues.';
  return { ...game, timerSeconds: seconds };
}

export function newJeopardyGame(contestants: Contestant[] = [], timerSeconds = DEFAULT_TIMER_SECONDS): JeopardyGame {
  return {
    id: Math.random().toString(36).slice(2, 8) + Date.now().toString(36),
    round: 1,
    contestants: contestants.map((c) => ({ ...c, score: 0 })),
    used: [],
    current: null,
    lockouts: {},
    showFinal: false,
    timerSeconds,
    beforeLastJudgement: null,
  };
}

const contestant = (game: JeopardyGame, deviceId: string) => game.contestants.find((c) => c.deviceId === deviceId);

// ---------- Contestants ----------

export function join(game: JeopardyGame, deviceId: string, name: string): Result {
  const existing = contestant(game, deviceId);
  if (existing) {
    if (existing.name === name) return 'Already joined.';
    return { ...game, contestants: game.contestants.map((c) => (c.deviceId === deviceId ? { ...c, name } : c)) };
  }
  const taken = new Set(game.contestants.map((c) => c.color));
  const color = PALETTE.find((p) => !taken.has(p)) ?? PALETTE[game.contestants.length % PALETTE.length];
  return { ...game, contestants: [...game.contestants, { deviceId, name, color, score: 0 }] };
}

export function adjustScore(game: JeopardyGame, deviceId: string, delta: number): Result {
  if (!contestant(game, deviceId)) return 'No such Contestant.';
  return {
    ...game,
    contestants: game.contestants.map((c) => (c.deviceId === deviceId ? { ...c, score: c.score + delta } : c)),
  };
}

// ---------- Moving around the Clue Board ----------

export function pickClue(game: JeopardyGame, id: string, value: number): Result {
  if (game.current) return 'Finish the current Clue first.';
  if (game.used.includes(id)) return 'That Clue has been played.';
  return { ...game, current: { id, value, stage: 'reading', buzzes: [], wrong: [] }, used: [...game.used, id] };
}

export function backToBoard(game: JeopardyGame): Result {
  return { ...game, current: null };
}

export function reopenClue(game: JeopardyGame, id: string): Result {
  return { ...game, used: game.used.filter((u) => u !== id) };
}

export function goToRound(game: JeopardyGame, round: RoundNumber): Result {
  if (game.current) return 'Finish the current Clue first.';
  return { ...game, round, showFinal: false };
}

export function setShowFinal(game: JeopardyGame, showFinal: boolean): Result {
  return { ...game, showFinal, current: showFinal ? null : game.current };
}

// ---------- Playing a Clue ----------

export function start(game: JeopardyGame, now: number): Result {
  if (game.current?.stage !== 'reading') return 'Nothing to start.';
  return { ...game, current: { ...game.current, stage: 'open', openedAt: now, buzzes: [] } };
}

export function buzz(game: JeopardyGame, deviceId: string, now: number): Result {
  const clue = game.current;
  if (!contestant(game, deviceId)) return 'Join first.';
  if ((game.lockouts[deviceId] ?? 0) > now) return 'Locked out.';
  if (!clue || clue.stage === 'revealed') return 'No Clue to buzz on.';
  if (clue.stage === 'reading') {
    // Too early: the Host hasn't pressed START yet.
    return { ...game, lockouts: { ...game.lockouts, [deviceId]: now + LOCKOUT_MS } };
  }
  if (clue.wrong.includes(deviceId)) return 'You already answered this Clue.';
  if (clue.buzzes.includes(deviceId)) return 'Already buzzed.';
  if (clue.stage === 'open') {
    if (now > clue.openedAt! + timerMs(game)) return 'Too late.';
    return { ...game, current: { ...clue, stage: 'answering', buzzes: [deviceId], buzzedAt: now } };
  }
  // Someone is already answering: record this Buzz so the phone owner sees it worked.
  return { ...game, current: { ...clue, buzzes: [...clue.buzzes, deviceId] } };
}

/** Ends an unanswered buzz window. Does nothing (refuses) until the window has run out. */
export function timeUp(game: JeopardyGame, openedAt: number, now: number): Result {
  const clue = game.current;
  if (clue?.stage !== 'open' || clue.openedAt !== openedAt) return 'Not running.';
  if (now < openedAt + timerMs(game)) return 'There is still time.';
  return { ...game, current: { ...clue, stage: 'revealed' } };
}

const snapshot = (game: JeopardyGame) => {
  const { beforeLastJudgement: _ignored, ...rest } = game;
  return rest;
};

export function judgeCorrect(game: JeopardyGame): Result {
  const clue = game.current;
  if (clue?.stage !== 'answering') return 'Nobody is answering.';
  const responder = clue.buzzes[0];
  return {
    ...game,
    beforeLastJudgement: snapshot(game),
    contestants: game.contestants.map((c) => (c.deviceId === responder ? { ...c, score: c.score + clue.value } : c)),
    current: { ...clue, stage: 'revealed', correctBy: responder },
  };
}

export function judgeWrong(game: JeopardyGame, now: number): Result {
  const clue = game.current;
  if (clue?.stage !== 'answering') return 'Nobody is answering.';
  const responder = clue.buzzes[0];
  const wrong = [...clue.wrong, responder];
  const everyoneWrong = game.contestants.every((c) => wrong.includes(c.deviceId));
  return {
    ...game,
    // A wrong Response costs nothing: the Contestant just can't Buzz again on this Clue.
    beforeLastJudgement: snapshot(game),
    current: everyoneWrong
      ? { ...clue, stage: 'revealed', wrong, buzzes: [] }
      : { ...clue, stage: 'open', openedAt: now, wrong, buzzes: [], buzzedAt: undefined },
  };
}

export function undoJudgement(game: JeopardyGame): Result {
  if (!game.beforeLastJudgement) return 'Nothing to undo.';
  return { ...game.beforeLastJudgement, beforeLastJudgement: null };
}

// ---------- Display ----------

/** "3M", "−2M", "10M". Values are always whole millions. */
export const formatMora = (millions: number) => `${millions < 0 ? '−' : ''}${Math.abs(millions)}M`;
