// Teyvat Circuit Standings on the Hub: everyone sees them; the organiser edits them behind a passcode.
import { useEffect, useState, type FormEvent } from 'react';
import { useSharedDoc } from '../shared/sharedDoc';
import {
  addPerson, addPrimogems, hashPasscode, movePerson, newStandings, ranked, removePerson, renamePerson, setPrimogems,
  undoLast, type Person, type Standings,
} from './standings';

const UNLOCK_KEY = 'standings:unlocked';
const PRIMOGEM = '/art/hub/primogem.webp';

export function StandingsPanel() {
  const { doc, loaded, update } = useSharedDoc<Standings>('standings', 10_000);
  useEffect(() => {
    if (loaded && !doc) update((d) => d ?? newStandings());
  }, [loaded, doc, update]);
  const [editing, setEditing] = useState(false);
  const [unlockedHash, setUnlockedHash] = useState(() => localStorage.getItem(UNLOCK_KEY));
  const [error, setError] = useState('');

  const act = async (rule: (s: Standings) => Standings | string) => {
    const refusal = await update((d) => (d ? rule(d) : 'Not loaded yet.'));
    setError(refusal && refusal !== 'No change.' ? refusal : '');
  };

  const unlocked = !!doc?.passcodeHash && unlockedHash === doc.passcodeHash;

  return (
    <aside className="standings">
      <h2>Teyvat Circuit Standings</h2>
      {!doc ? (
        <p className="standings-empty">Loading…</p>
      ) : editing && unlocked ? (
        <Editor standings={doc} act={act} />
      ) : editing ? (
        <PasscodeForm
          settingNew={!doc.passcodeHash}
          expected={doc.passcodeHash}
          onUnlock={async (hash, isNew) => {
            if (isNew) await update((d) => (d ? { ...d, passcodeHash: hash } : 'Not loaded yet.'));
            localStorage.setItem(UNLOCK_KEY, hash);
            setUnlockedHash(hash);
          }}
        />
      ) : (
        <Board people={doc.people} />
      )}
      {error && <p className="standings-error">{error}</p>}
      <button className="hub-link standings-toggle" onClick={() => { setEditing(!editing); setError(''); }}>
        {editing ? 'Done' : 'Edit'}
      </button>
    </aside>
  );
}

function Primogems({ n }: { n: number }) {
  return (
    <span className="standings-gems">
      <img src={PRIMOGEM} alt="Primogems" />
      {n < 0 ? `−${Math.abs(n)}` : n}
    </span>
  );
}

function Board({ people }: { people: Person[] }) {
  if (people.length === 0) return <p className="standings-empty">No one on the Standings yet.</p>;
  return (
    <ol className="standings-list">
      {ranked(people).map(({ person, place }) => (
        <li key={person.id} className={`standings-place-${place}`}>
          <span className="standings-rank">{place}</span>
          <span className="standings-name">{person.name}</span>
          <Primogems n={person.primogems} />
        </li>
      ))}
    </ol>
  );
}

function PasscodeForm({ settingNew, expected, onUnlock }: { settingNew: boolean; expected: string; onUnlock: (hash: string, isNew: boolean) => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (code.trim().length < 3) return setError('Use at least 3 characters.');
    const hash = await hashPasscode(code);
    if (!settingNew && hash !== expected) return setError('Wrong passcode.');
    onUnlock(hash, settingNew);
  };
  return (
    <form className="standings-form" onSubmit={submit}>
      <label>
        {settingNew ? 'Choose a passcode for editing the Standings' : 'Passcode'}
        <input type="password" value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
      </label>
      {error && <p className="standings-error">{error}</p>}
      <button type="submit">{settingNew ? 'Set passcode' : 'Unlock'}</button>
    </form>
  );
}

type Act = (rule: (s: Standings) => Standings | string) => void;

function Editor({ standings, act }: { standings: Standings; act: Act }) {
  const [newName, setNewName] = useState('');
  const people = standings.people;
  return (
    <div className="standings-editor">
      {people.map((p, i) => (
        <PersonEditor key={p.id} person={p} first={i === 0} last={i === people.length - 1} act={act} />
      ))}
      <form
        className="standings-add"
        onSubmit={(e) => {
          e.preventDefault();
          act((s) => addPerson(s, newName));
          setNewName('');
        }}
      >
        <input placeholder="Add a person" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button type="submit" disabled={!newName.trim()}>Add</button>
      </form>
      <button className="ghost" disabled={!standings.before} onClick={() => act(undoLast)}>Undo last change</button>
    </div>
  );
}

function PersonEditor({ person, first, last, act }: { person: Person; first: boolean; last: boolean; act: Act }) {
  const [name, setName] = useState(person.name);
  const [gems, setGems] = useState(String(person.primogems));
  // Follow changes made elsewhere (another device, or Undo).
  useEffect(() => setName(person.name), [person.name]);
  useEffect(() => setGems(String(person.primogems)), [person.primogems]);

  const commitGems = () => {
    const n = Number(gems.replace('−', '-'));
    if (gems.trim() !== '' && Number.isInteger(n)) act((s) => setPrimogems(s, person.id, n));
    else setGems(String(person.primogems));
  };
  const remove = () => {
    if (window.confirm(`Remove ${person.name} and their ${person.primogems} Primogems? Undo brings them back.`))
      act((s) => removePerson(s, person.id));
  };

  return (
    <div className="standings-person">
      <input
        className="standings-name-input"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => act((s) => renamePerson(s, person.id, name))}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
      />
      <span className="standings-person-tools">
        <button className="ghost" disabled={first} onClick={() => act((s) => movePerson(s, person.id, -1))} title="Move up">↑</button>
        <button className="ghost" disabled={last} onClick={() => act((s) => movePerson(s, person.id, 1))} title="Move down">↓</button>
        <button className="ghost" onClick={remove} title="Remove">✕</button>
      </span>
      <span className="standings-stepper">
        {[-5, -1].map((d) => (
          <button key={d} className="ghost" onClick={() => act((s) => addPrimogems(s, person.id, d))}>{d}</button>
        ))}
        <input
          className="standings-gems-input"
          inputMode="numeric"
          value={gems}
          onChange={(e) => setGems(e.target.value)}
          onBlur={commitGems}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        />
        {[1, 5].map((d) => (
          <button key={d} className="ghost" onClick={() => act((s) => addPrimogems(s, person.id, d))}>+{d}</button>
        ))}
      </span>
    </div>
  );
}
