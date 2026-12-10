// Teyvat Circuit Standings: the event-wide tally of Primogems, kept by hand by the organiser.
// Every change is a pure function (standings, ...) => new standings | refusal.

export interface Person {
  id: string;
  name: string;
  primogems: number;
}

export interface Standings {
  /** SHA-256 of the editing passcode; empty until the first edit sets one. */
  passcodeHash: string;
  people: Person[];
  /** The people as they were before the last change, for Undo. */
  before: Person[] | null;
}

type Result = Standings | string;

export const newStandings = (): Standings => ({ passcodeHash: '', people: [], before: null });

const change = (s: Standings, people: Person[]): Standings => ({ ...s, people, before: s.people });

export function addPerson(s: Standings, name: string, id = Math.random().toString(36).slice(2, 10)): Result {
  const clean = name.trim().slice(0, 24);
  if (!clean) return 'Type a name.';
  if (s.people.some((p) => p.name.toLowerCase() === clean.toLowerCase())) return `${clean} is already on the Standings.`;
  return change(s, [...s.people, { id, name: clean, primogems: 0 }]);
}

export function renamePerson(s: Standings, id: string, name: string): Result {
  const clean = name.trim().slice(0, 24);
  if (!clean) return 'Type a name.';
  const person = s.people.find((p) => p.id === id);
  if (!person) return 'No such person.';
  if (person.name === clean) return 'No change.';
  if (s.people.some((p) => p.id !== id && p.name.toLowerCase() === clean.toLowerCase())) return `${clean} is already on the Standings.`;
  return change(s, s.people.map((p) => (p.id === id ? { ...p, name: clean } : p)));
}

export function removePerson(s: Standings, id: string): Result {
  if (!s.people.some((p) => p.id === id)) return 'No such person.';
  return change(s, s.people.filter((p) => p.id !== id));
}

export function movePerson(s: Standings, id: string, by: -1 | 1): Result {
  const i = s.people.findIndex((p) => p.id === id);
  const j = i + by;
  if (i < 0 || j < 0 || j >= s.people.length) return 'Can’t move there.';
  const people = [...s.people];
  [people[i], people[j]] = [people[j], people[i]];
  return change(s, people);
}

export function addPrimogems(s: Standings, id: string, delta: number): Result {
  if (!Number.isInteger(delta)) return 'Whole Primogems only.';
  if (!s.people.some((p) => p.id === id)) return 'No such person.';
  return change(s, s.people.map((p) => (p.id === id ? { ...p, primogems: p.primogems + delta } : p)));
}

export function setPrimogems(s: Standings, id: string, value: number): Result {
  if (!Number.isInteger(value)) return 'Whole Primogems only.';
  const person = s.people.find((p) => p.id === id);
  if (!person) return 'No such person.';
  if (person.primogems === value) return 'No change.';
  return change(s, s.people.map((p) => (p.id === id ? { ...p, primogems: value } : p)));
}

export function undoLast(s: Standings): Result {
  if (!s.before) return 'Nothing to undo.';
  return { ...s, people: s.before, before: null };
}

/** Highest first, with shared places for equal totals (1, 1, 3). Equal totals keep the organiser's order. */
export function ranked(people: Person[]): { person: Person; place: number }[] {
  const sorted = [...people].sort((a, b) => b.primogems - a.primogems);
  return sorted.map((person) => ({ person, place: sorted.findIndex((p) => p.primogems === person.primogems) + 1 }));
}

export async function hashPasscode(code: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`big-meet-standings:${code.trim()}`));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
