// The Codenames domain: a Game is one Board (25 words) paired with one Key.

export type Team = 'red' | 'blue';
export type Kind = Team | 'neutral' | 'assassin';

export const KINDS: readonly Kind[] = ['red', 'blue', 'neutral', 'assassin'];
export const BOARD_SIZE = 25;

export interface Game {
  id: string;
  /** The 25 Word Cards, in Board order (row by row). */
  words: string[];
  /** The Key: the Kind of each Word Card, same order as `words`. */
  key: Kind[];
  startingTeam: Team;
  createdAt: number;
}

export const TEAM_NAME: Record<Team, string> = { red: 'Team Pyro', blue: 'Team Hydro' };
export const KIND_NAME: Record<Kind, string> = {
  red: 'Team Pyro',
  blue: 'Team Hydro',
  neutral: 'Neutral',
  assassin: 'Assassin',
};

/** How many Word Cards of each Kind a Game has: 9 for the Starting Team, 8 for the other, 7 Neutral, 1 Assassin. */
export function kindCounts(startingTeam: Team): Record<Kind, number> {
  return {
    red: startingTeam === 'red' ? 9 : 8,
    blue: startingTeam === 'blue' ? 9 : 8,
    neutral: 7,
    assassin: 1,
  };
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newGame(wordList: readonly string[], random: () => number = Math.random): Game {
  const unique = [...new Set(wordList)];
  if (unique.length < BOARD_SIZE) throw new Error(`Word List needs at least ${BOARD_SIZE} distinct words`);
  const startingTeam: Team = random() < 0.5 ? 'red' : 'blue';
  const counts = kindCounts(startingTeam);
  const kinds = KINDS.flatMap((k) => Array<Kind>(counts[k]).fill(k));
  return {
    id: Math.floor(random() * 36 ** 6).toString(36).padStart(6, '0') + Date.now().toString(36),
    words: shuffle(unique, random).slice(0, BOARD_SIZE),
    key: shuffle(kinds, random),
    startingTeam,
    createdAt: Date.now(),
  };
}

/** Replaces one Word Card's word with a random Word List word not already on the Board. The Key is unchanged. */
export function swapWord(game: Game, index: number, wordList: readonly string[], random: () => number = Math.random): Game {
  const onBoard = new Set(game.words);
  const candidates = [...new Set(wordList)].filter((w) => !onBoard.has(w));
  if (candidates.length === 0) return game;
  const words = [...game.words];
  words[index] = candidates[Math.floor(random() * candidates.length)];
  return { ...game, words };
}

export function isGame(value: unknown): value is Game {
  if (typeof value !== 'object' || value === null) return false;
  const g = value as Record<string, unknown>;
  return (
    typeof g.id === 'string' &&
    typeof g.createdAt === 'number' &&
    (g.startingTeam === 'red' || g.startingTeam === 'blue') &&
    Array.isArray(g.words) &&
    g.words.length === BOARD_SIZE &&
    g.words.every((w) => typeof w === 'string') &&
    Array.isArray(g.key) &&
    g.key.length === BOARD_SIZE &&
    g.key.every((k) => (KINDS as unknown[]).includes(k))
  );
}
