// Teyvat Trapwords: the rules. Every change is a pure function (state, ...) => new state | refusal message.

export type TeamId = 'mondstadt' | 'liyue';
export const TEAMS: readonly TeamId[] = ['mondstadt', 'liyue'];
export const TEAM_NAME: Record<TeamId, string> = { mondstadt: 'Team Mondstadt', liyue: 'Team Liyue' };
export const other = (team: TeamId): TeamId => (team === 'mondstadt' ? 'liyue' : 'mondstadt');

/** The Floors, bottom to top. A Floor's number is how many Traps a team faces on it. */
export const FLOORS = [3, 6, 9, 12] as const;
export type Floor = (typeof FLOORS)[number];
export const TOP_FLOOR: Floor = 12;

export const MAX_WRONG_GUESSES = 5;
export const DEFAULT_TIMER_SECONDS = 60;
const MAX_TRAP_LENGTH = 30;

export interface Cluegiver {
  name: string;
  deviceId: string;
}

/** The Secret Word a team must guess, and the Traps the other team wrote for it. */
export interface Challenge {
  word: string;
  traps: string[];
}

export interface Turn {
  team: TeamId;
  cluegiver: string;
  startedAt: number;
  wrongGuesses: number;
}

export type Outcome = 'cleared' | 'trapped' | 'failed';

export interface TurnResult {
  team: TeamId;
  floor: Floor;
  cluegiver: string;
  word: string;
  traps: string[];
  outcome: Outcome;
  trapSaid?: string;
  wrongGuesses: number;
  clearTimeMs?: number;
}

export type Winner = TeamId | 'both';

export interface TrapwordsGame {
  id: string;
  /** Which Floor each team is on. */
  positions: Record<TeamId, Floor>;
  /** The team whose Turn is next, or in progress. */
  guessing: TeamId;
  /** challenges[team] is what `team` must guess; the other team writes its Traps. */
  challenges: Record<TeamId, Challenge>;
  cluegivers: Record<TeamId, Cluegiver | null>;
  turn: Turn | null;
  lastResult: TurnResult | null;
  /** Set when Mondstadt cleared Floor 12 and Liyue, also on Floor 12, still gets its Turn this Round. */
  mondstadtFinalClearMs: number | null;
  winner: Winner | null;
  timerSeconds: number;
  usedWords: string[];
}

type Result = TrapwordsGame | string;

const same = (a: string, b: string) => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();

function drawWord(words: readonly string[], used: readonly string[], random: () => number): string {
  const fresh = words.filter((w) => !used.some((u) => same(u, w)));
  const pool = fresh.length > 0 ? fresh : words;
  return pool[Math.floor(random() * pool.length)];
}

function withNewChallenge(game: TrapwordsGame, team: TeamId, words: readonly string[], random: () => number): TrapwordsGame {
  const word = drawWord(words, game.usedWords, random);
  return {
    ...game,
    challenges: { ...game.challenges, [team]: { word, traps: [] } },
    usedWords: [...game.usedWords, word],
  };
}

export function newTrapwordsGame(words: readonly string[], random: () => number = Math.random, timerSeconds = DEFAULT_TIMER_SECONDS): TrapwordsGame {
  let game: TrapwordsGame = {
    id: Math.floor(random() * 36 ** 6).toString(36) + Date.now().toString(36),
    positions: { mondstadt: 3, liyue: 3 },
    guessing: 'mondstadt',
    challenges: { mondstadt: { word: '', traps: [] }, liyue: { word: '', traps: [] } },
    cluegivers: { mondstadt: null, liyue: null },
    turn: null,
    lastResult: null,
    mondstadtFinalClearMs: null,
    winner: null,
    timerSeconds,
    usedWords: [],
  };
  for (const team of TEAMS) game = withNewChallenge(game, team, words, random);
  return game;
}

/** How many Traps `team`'s Secret Word must have: its Floor number. */
export const trapsNeeded = (game: TrapwordsGame, team: TeamId) => game.positions[team];
export const trapsReady = (game: TrapwordsGame, team: TeamId) =>
  game.challenges[team].traps.length >= trapsNeeded(game, team);

const turnRunningFor = (game: TrapwordsGame, team: TeamId) => game.turn?.team === team;

// ---------- Writing Traps (done by the other team) ----------

export function addTrap(game: TrapwordsGame, team: TeamId, text: string): Result {
  const trap = text.trim().replace(/\s+/g, ' ');
  const challenge = game.challenges[team];
  if (game.winner) return 'The game is over.';
  if (turnRunningFor(game, team)) return 'Traps are locked while that Turn is running.';
  if (!trap) return 'Type a Trap first.';
  if (trap.length > MAX_TRAP_LENGTH) return `Keep Traps under ${MAX_TRAP_LENGTH} characters.`;
  if (same(trap, challenge.word)) return 'A Trap can’t be the Secret Word itself.';
  if (challenge.traps.some((t) => same(t, trap))) return `“${trap}” is already a Trap.`;
  if (challenge.traps.length >= trapsNeeded(game, team)) return 'All Traps are written. Delete one to change it.';
  return { ...game, challenges: { ...game.challenges, [team]: { ...challenge, traps: [...challenge.traps, trap] } } };
}

export function deleteTrap(game: TrapwordsGame, team: TeamId, trap: string): Result {
  const challenge = game.challenges[team];
  if (turnRunningFor(game, team)) return 'Traps are locked while that Turn is running.';
  return {
    ...game,
    challenges: { ...game.challenges, [team]: { ...challenge, traps: challenge.traps.filter((t) => t !== trap) } },
  };
}

export function rerollWord(game: TrapwordsGame, team: TeamId, words: readonly string[], random: () => number = Math.random): Result {
  if (turnRunningFor(game, team)) return 'That Turn is already running.';
  if (game.challenges[team].traps.length > 0) return 'Delete all Traps before rerolling the word.';
  return withNewChallenge(game, team, words, random);
}

// ---------- Cluegivers ----------

export function claimCluegiver(game: TrapwordsGame, team: TeamId, who: Cluegiver): Result {
  const current = game.cluegivers[team];
  if (current && current.deviceId !== who.deviceId) return `${current.name} is already the Cluegiver.`;
  return { ...game, cluegivers: { ...game.cluegivers, [team]: who } };
}

export function releaseCluegiver(game: TrapwordsGame, team: TeamId): Result {
  if (turnRunningFor(game, team)) return 'You can’t step down mid-Turn.';
  return { ...game, cluegivers: { ...game.cluegivers, [team]: null } };
}

// ---------- Turns ----------

export function startTurn(game: TrapwordsGame, team: TeamId, now: number): Result {
  if (game.winner) return 'The game is over.';
  if (game.turn) return 'A Turn is already running.';
  if (game.guessing !== team) return `It’s ${TEAM_NAME[game.guessing]}’s Turn.`;
  const cluegiver = game.cluegivers[team];
  if (!cluegiver) return 'Someone needs to be the Cluegiver first.';
  if (!trapsReady(game, team)) return `Waiting for ${TEAM_NAME[other(team)]} to finish the Traps.`;
  return { ...game, turn: { team, cluegiver: cluegiver.name, startedAt: now, wrongGuesses: 0 } };
}

export const remainingMs = (game: TrapwordsGame, now: number) =>
  game.turn ? Math.max(0, game.turn.startedAt + game.timerSeconds * 1000 - now) : 0;

export function wrongGuess(game: TrapwordsGame, turnStartedAt: number, words: readonly string[], random: () => number = Math.random): Result {
  if (game.turn?.startedAt !== turnStartedAt) return 'That Turn has already ended.';
  const wrongGuesses = game.turn.wrongGuesses + 1;
  const counted = { ...game, turn: { ...game.turn, wrongGuesses } };
  return wrongGuesses >= MAX_WRONG_GUESSES ? endTurn(counted, 'failed', words, random) : counted;
}

export function correctGuess(game: TrapwordsGame, turnStartedAt: number, now: number, words: readonly string[], random: () => number = Math.random): Result {
  if (game.turn?.startedAt !== turnStartedAt) return 'That Turn has already ended.';
  return endTurn(game, 'cleared', words, random, { clearTimeMs: now - game.turn.startedAt });
}

export function trapped(game: TrapwordsGame, turnStartedAt: number, trap: string, words: readonly string[], random: () => number = Math.random): Result {
  if (game.turn?.startedAt !== turnStartedAt) return 'That Turn has already ended.';
  return endTurn(game, 'trapped', words, random, { trapSaid: trap });
}

/** Ends the Turn if its time is up. Any device may call it; it does nothing if time remains. */
export function timeUp(game: TrapwordsGame, turnStartedAt: number, now: number, words: readonly string[], random: () => number = Math.random): Result {
  if (game.turn?.startedAt !== turnStartedAt) return 'That Turn has already ended.';
  if (remainingMs(game, now) > 0) return 'There is still time left.';
  return endTurn(game, 'failed', words, random);
}

function endTurn(
  game: TrapwordsGame,
  outcome: Outcome,
  words: readonly string[],
  random: () => number,
  extra: { clearTimeMs?: number; trapSaid?: string } = {},
): TrapwordsGame {
  const turn = game.turn!;
  const team = turn.team;
  const floor = game.positions[team];
  const result: TurnResult = {
    team,
    floor,
    cluegiver: turn.cluegiver,
    word: game.challenges[team].word,
    traps: game.challenges[team].traps,
    outcome,
    wrongGuesses: turn.wrongGuesses,
    ...extra,
  };

  let next: TrapwordsGame = {
    ...game,
    turn: null,
    lastResult: result,
    guessing: other(team),
    cluegivers: { ...game.cluegivers, [team]: null },
  };
  const cleared = outcome === 'cleared';

  if (floor === TOP_FLOOR) {
    if (team === 'mondstadt' && cleared && game.positions.liyue === TOP_FLOOR) {
      next.mondstadtFinalClearMs = extra.clearTimeMs!; // Liyue still gets its Turn this Round
    } else if (team === 'liyue' && game.mondstadtFinalClearMs !== null) {
      next.winner = !cleared ? 'mondstadt' : decideByClearTime(game.mondstadtFinalClearMs, extra.clearTimeMs!);
    } else if (cleared) {
      next.winner = team;
    }
  } else if (cleared) {
    next.positions = { ...game.positions, [team]: FLOORS[FLOORS.indexOf(floor) + 1] };
  }

  if (!next.winner) next = withNewChallenge(next, team, words, random);
  return next;
}

/** Clear Times equal to the second are a shared win. */
function decideByClearTime(mondstadtMs: number, liyueMs: number): Winner {
  const m = Math.round(mondstadtMs / 1000);
  const l = Math.round(liyueMs / 1000);
  return m === l ? 'both' : m < l ? 'mondstadt' : 'liyue';
}

export function setTimer(game: TrapwordsGame, seconds: number): Result {
  if (game.turn) return 'Change the timer between Turns.';
  if (seconds < 15 || seconds > 300) return 'Pick between 15 and 300 seconds.';
  return { ...game, timerSeconds: seconds };
}
