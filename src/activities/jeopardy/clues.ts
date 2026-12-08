// The Host's authored Clues and Responses for both Clue Boards.
import { CATEGORY_COUNT, ROUNDS, VALUES, type RoundNumber } from './rules';

export type ClueKind = 'text' | 'image' | 'audio';

export interface AuthoredClue {
  kind: ClueKind;
  /** The Clue's text, for text Clues. */
  text: string;
  /** Image or audio URL, for image and audio Clues. */
  mediaUrl: string;
  response: string;
}

export interface AuthoredCategory {
  name: string;
  clues: AuthoredClue[];
}

export interface ClueSet {
  /** SHA-256 of the authoring passcode; null until the Host sets one. */
  passcodeHash: string | null;
  rounds: Record<RoundNumber, AuthoredCategory[]>;
  /** Optional replacement for the built-in jingle. */
  jingleUrl: string;
}

const CATEGORY_NAMES: Record<RoundNumber, string[]> = {
  1: ['Not in Your Party', 'Long Before You Arrived', 'Vision Wielders', 'Who Said It', 'When Elements Collide', 'Blades and Baubles'],
  2: ['Ooh Shiny', 'Sounds of Teyvat', 'Where in Teyvat', 'Drip Impact', 'Teyvat Companions', 'Things Trying to Kill You'],
};

const blankClue = (): AuthoredClue => ({ kind: 'text', text: '', mediaUrl: '', response: '' });

export function newClueSet(): ClueSet {
  const rounds = {} as Record<RoundNumber, AuthoredCategory[]>;
  for (const r of ROUNDS) {
    rounds[r] = Array.from({ length: CATEGORY_COUNT }, (_, i) => ({
      name: CATEGORY_NAMES[r][i],
      clues: VALUES[r].map(blankClue),
    }));
  }
  return { passcodeHash: null, rounds, jingleUrl: '' };
}

/** Looks up a Clue by its id, e.g. "2-1-0" (Round 2, Category 1, top row). */
export function findClue(set: ClueSet | null, id: string): { category: AuthoredCategory; clue: AuthoredClue } | null {
  const [r, c, row] = id.split('-').map(Number);
  const category = set?.rounds[r as RoundNumber]?.[c];
  const clue = category?.clues[row];
  return category && clue ? { category, clue } : null;
}

export const isAuthored = (clue: AuthoredClue) => (clue.kind === 'text' ? clue.text.trim() : clue.mediaUrl.trim()) !== '';

export async function hashPasscode(code: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`big-meet-jeopardy:${code.trim()}`));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
