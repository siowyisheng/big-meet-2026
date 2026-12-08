// The Host writes every Clue and Response here. Behind a passcode, since it shows every Response.
import '@fontsource/bebas-neue';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { upload } from '@vercel/blob/client';
import { hashPasscode, isAuthored, type AuthoredClue, type ClueKind, type ClueSet } from './clues';
import { ROUNDS, VALUES, formatMora, type RoundNumber } from './rules';
import { playJingle } from './sounds';
import { useClueSet } from './useJeopardy';
import './jeopardy.css';

const UNLOCK_KEY = 'jeopardy:author-unlocked';

export function AuthorPage() {
  const { clueSet, update } = useClueSet(60_000);
  const [unlockedHash, setUnlockedHash] = useState(() => localStorage.getItem(UNLOCK_KEY));

  if (!clueSet) return <div className="jp-loading">Loading the Clues…</div>;
  if (!clueSet.passcodeHash || unlockedHash !== clueSet.passcodeHash) {
    return (
      <PasscodeGate
        settingNew={!clueSet.passcodeHash}
        expected={clueSet.passcodeHash}
        onUnlock={async (hash, isNew) => {
          if (isNew) await update((d) => (d ? { ...d, passcodeHash: hash } : 'Not loaded.'));
          localStorage.setItem(UNLOCK_KEY, hash);
          setUnlockedHash(hash);
        }}
      />
    );
  }
  return <Editor initial={clueSet} save={(next) => update(() => next)} />;
}

function PasscodeGate({ settingNew, expected, onUnlock }: { settingNew: boolean; expected: string | null; onUnlock: (hash: string, isNew: boolean) => void }) {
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
    <form className="jp-author-gate" onSubmit={submit}>
      <h1>Genshin Jeopardy: Clues</h1>
      <p>{settingNew ? 'Choose a passcode for this page. Contestants shouldn’t see the Responses!' : 'Enter the passcode.'}</p>
      <input type="password" value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
      {error && <p className="jp-warn">{error}</p>}
      <button type="submit">{settingNew ? 'Set passcode' : 'Unlock'}</button>
    </form>
  );
}

type SaveState = 'saved' | 'saving' | 'unsaved' | 'error';

function Editor({ initial, save }: { initial: ClueSet; save: (next: ClueSet) => Promise<string | null> }) {
  const [draft, setDraft] = useState(initial);
  const [round, setRound] = useState<RoundNumber>(1);
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Autosave shortly after the last edit.
  const change = (next: ClueSet) => {
    setDraft(next);
    setSaveState('unsaved');
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setSaveState('saving');
      setSaveState((await save(next)) ? 'error' : 'saved');
    }, 700);
  };
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => saveState !== 'saved' && e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saveState]);

  const setClue = (c: number, row: number, patch: Partial<AuthoredClue>) => {
    const rounds = { ...draft.rounds };
    rounds[round] = rounds[round].map((cat, ci) =>
      ci !== c ? cat : { ...cat, clues: cat.clues.map((cl, ri) => (ri === row ? { ...cl, ...patch } : cl)) },
    );
    change({ ...draft, rounds });
  };
  const setCategoryName = (c: number, name: string) => {
    const rounds = { ...draft.rounds };
    rounds[round] = rounds[round].map((cat, ci) => (ci === c ? { ...cat, name } : cat));
    change({ ...draft, rounds });
  };

  const done = draft.rounds[round].reduce((n, cat) => n + cat.clues.filter(isAuthored).length, 0);

  return (
    <div className="jp-author">
      <header className="jp-author-top">
        <Link to="/jeopardy" className="jp-home">← TV page</Link>
        <h1>Genshin Jeopardy: Clues</h1>
        <nav>
          {ROUNDS.map((r) => (
            <button key={r} className={round === r ? '' : 'ghost'} onClick={() => setRound(r)}>Round {r}</button>
          ))}
        </nav>
        <span className={`jp-save jp-save-${saveState}`}>
          {{ saved: 'All changes saved', saving: 'Saving…', unsaved: 'Unsaved changes', error: 'Couldn’t save. Try again.' }[saveState]}
        </span>
      </header>
      <p className="jp-author-progress">{done} of 30 Clues written in Round {round}.</p>

      <div className="jp-author-grid">
        {draft.rounds[round].map((cat, c) => (
          <section key={c} className="jp-author-category">
            <input className="jp-author-catname" value={cat.name} onChange={(e) => setCategoryName(c, e.target.value)} />
            {cat.clues.map((clue, row) => (
              <ClueEditor key={row} value={VALUES[round][row]} clue={clue} onChange={(patch) => setClue(c, row, patch)} />
            ))}
          </section>
        ))}
      </div>

      <section className="jp-author-jingle">
        <h2>Jingle</h2>
        <p>Plays during the 5-second buzz window. Leave empty to use the built-in tune.</p>
        <MediaField kind="audio" url={draft.jingleUrl} onUrl={(jingleUrl) => change({ ...draft, jingleUrl })} />
        <button className="ghost" onClick={() => playJingle(draft.jingleUrl)}>Test jingle</button>
      </section>
    </div>
  );
}

function ClueEditor({ value, clue, onChange }: { value: number; clue: AuthoredClue; onChange: (patch: Partial<AuthoredClue>) => void }) {
  return (
    <div className={`jp-author-clue ${isAuthored(clue) ? 'jp-authored' : ''}`}>
      <div className="jp-author-clue-head">
        <strong>{formatMora(value)}</strong>
        <span className="jp-kind-pick">
          {(['text', 'image', 'audio'] as ClueKind[]).map((k) => (
            <button key={k} className={clue.kind === k ? '' : 'ghost'} onClick={() => onChange({ kind: k })}>
              {k}
            </button>
          ))}
        </span>
      </div>
      {clue.kind === 'text' ? (
        <textarea placeholder="Clue text" value={clue.text} onChange={(e) => onChange({ text: e.target.value })} rows={3} />
      ) : (
        <MediaField kind={clue.kind} url={clue.mediaUrl} onUrl={(mediaUrl) => onChange({ mediaUrl })} />
      )}
      <input placeholder="Response" value={clue.response} onChange={(e) => onChange({ response: e.target.value })} />
    </div>
  );
}

function MediaField({ kind, url, onUrl }: { kind: 'image' | 'audio'; url: string; onUrl: (url: string) => void }) {
  const [status, setStatus] = useState('');
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setStatus('Uploading…');
    try {
      const blob = await upload(`jeopardy/${file.name}`, file, { access: 'public', handleUploadUrl: '/api/upload' });
      onUrl(blob.url);
      setStatus('');
    } catch (error) {
      setStatus(`Upload failed: ${(error as Error).message}. You can paste a URL instead.`);
    }
  };
  return (
    <div className="jp-media">
      <input placeholder={`Paste an ${kind} URL, or upload →`} value={url} onChange={(e) => onUrl(e.target.value.trim())} />
      <label className="jp-upload">
        Upload
        <input type="file" accept={`${kind}/*`} onChange={(e) => pick(e.target.files?.[0])} hidden />
      </label>
      {status && <p className="jp-warn">{status}</p>}
      {url && (kind === 'image' ? <img className="jp-media-preview" src={url} alt="" /> : <audio controls src={url} />)}
    </div>
  );
}
