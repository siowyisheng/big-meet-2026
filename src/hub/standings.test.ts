import { describe, expect, it } from 'vitest';
import {
  addPerson, addPrimogems, movePerson, newStandings, ranked, removePerson, renamePerson, setPrimogems, undoLast,
  type Standings,
} from './standings';

function ok(r: Standings | string): Standings {
  if (typeof r === 'string') throw new Error(`Refused: ${r}`);
  return r;
}

const three = () => ok(addPerson(ok(addPerson(ok(addPerson(newStandings(), 'Ying', 'y')), 'Hu', 'h')), 'Kai', 'k'));

describe('Teyvat Circuit Standings', () => {
  it('adds, renames, reorders and removes people, refusing duplicate names', () => {
    let s = three();
    expect(addPerson(s, ' hu ')).toMatch(/already/);
    s = ok(renamePerson(s, 'h', 'Hu Tao'));
    s = ok(movePerson(s, 'k', -1));
    expect(s.people.map((p) => p.name)).toEqual(['Ying', 'Kai', 'Hu Tao']);
    expect(movePerson(s, 'y', -1)).toMatch(/move/);
    s = ok(removePerson(s, 'k'));
    expect(s.people.map((p) => p.id)).toEqual(['y', 'h']);
  });

  it('adds or sets Primogems, which may go negative', () => {
    let s = ok(addPrimogems(three(), 'y', 5));
    s = ok(addPrimogems(s, 'h', -1));
    s = ok(setPrimogems(s, 'k', 12));
    expect(s.people.map((p) => p.primogems)).toEqual([5, -1, 12]);
    expect(addPrimogems(s, 'y', 1.5)).toMatch(/Whole/);
  });

  it('undoes the last change, including bringing back a removed person', () => {
    const s = ok(addPrimogems(three(), 'k', 4));
    const removed = ok(removePerson(s, 'k'));
    const back = ok(undoLast(removed));
    expect(back.people.find((p) => p.id === 'k')?.primogems).toBe(4);
    expect(undoLast(back)).toMatch(/Nothing/);
  });

  it('ranks highest first with shared places', () => {
    let s = ok(addPrimogems(three(), 'h', 3));
    s = ok(addPrimogems(s, 'k', 3));
    expect(ranked(s.people).map((r) => [r.person.name, r.place])).toEqual([['Hu', 1], ['Kai', 1], ['Ying', 3]]);
  });
});
