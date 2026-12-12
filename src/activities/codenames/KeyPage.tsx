// The Key: what the Spymasters see on their phones. Always shows the live Game's Key.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { KINDS, KIND_NAME, TEAM_NAME, kindCounts, type Game } from './game';
import { EMBLEM, artUrl } from './coverTiles';
import { fetchLiveGame, onLocalGameChange } from './liveGame';
import './codenames.css';

const POLL_MS = 3000;
const REVEALED_KEY = 'codenames:spymaster';

export function KeyPage() {
  const [game, setGame] = useState<Game | null | undefined>(undefined);
  const [revealed, setRevealed] = useState(() => sessionStorage.getItem(REVEALED_KEY) === 'yes');
  const [justChanged, setJustChanged] = useState(false);
  const lastId = useRef<string | null>(null);

  useEffect(() => {
    let alive = true;
    const refresh = async () => {
      const { game: live } = await fetchLiveGame();
      if (!alive) return;
      if (live && lastId.current && live.id !== lastId.current) {
        setJustChanged(true);
        setTimeout(() => setJustChanged(false), 4000);
      }
      lastId.current = live?.id ?? null;
      setGame(live);
    };
    refresh();
    const timer = setInterval(refresh, POLL_MS);
    const unsubscribe = onLocalGameChange(refresh);
    return () => {
      alive = false;
      clearInterval(timer);
      unsubscribe();
    };
  }, []);

  const setReveal = (value: boolean) => {
    sessionStorage.setItem(REVEALED_KEY, value ? 'yes' : 'no');
    setRevealed(value);
  };

  if (!revealed) {
    return (
      <div className="cn-key-page cn-gate">
        <img src={artUrl('assassin-ronova')} alt="" />
        <h1>Spymasters only</h1>
        <p>Guessers, look away!</p>
        <button onClick={() => setReveal(true)}>I'm a Spymaster: show the Key</button>
      </div>
    );
  }

  if (game === undefined) return <div className="cn-loading">Fetching the Key…</div>;
  if (game === null) return <div className="cn-loading">No Game yet. Open the Board on the laptop to start one.</div>;

  const counts = kindCounts(game.startingTeam);

  return (
    <div className="cn-key-page">
      <header className="cn-key-header">
        <div className={`cn-starter cn-${game.startingTeam}`}>
          <img src={EMBLEM[game.startingTeam]} alt="" />
          {TEAM_NAME[game.startingTeam]} goes first
        </div>
        <button className="ghost" onClick={() => setReveal(false)}>Hide</button>
      </header>
      {justChanged && <div className="cn-new-game">New Game! The Key has changed.</div>}
      <main className="cn-key-grid">
        {game.words.map((word, i) => (
          <div key={i} className={`cn-key-cell cn-${game.key[i]}`} style={{ '--len': Math.max(6, word.length) } as CSSProperties}>
            {word}
          </div>
        ))}
      </main>
      <footer className="cn-key-legend">
        {KINDS.map((k) => (
          <span key={k} className={`cn-chip cn-${k}`}>
            {KIND_NAME[k]} ×{counts[k]}
          </span>
        ))}
      </footer>
    </div>
  );
}
