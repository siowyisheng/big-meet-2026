// A Contestant's phone: one big button to Buzz, in their color, with their Score.
// Clues are read from the TV, so nothing else is shown here.
import '@fontsource/bebas-neue';
import { useEffect, useState, type CSSProperties } from 'react';
import { NameGate } from '../../shared/NameGate';
import { getDeviceId, setPlayerName, usePlayerName } from '../../shared/player';
import { serverNow } from '../../shared/sharedDoc';
import { buzz, timerMs, formatMora, join, type JeopardyGame } from './rules';
import { MORA_ICON, useJeopardyGame } from './useJeopardy';
import './jeopardy.css';

type ButtonState =
  | { kind: 'idle'; label: string }
  | { kind: 'ready' }
  | { kind: 'locked' }
  | { kind: 'answering'; secondsLeft: number }
  | { kind: 'queued'; place: number }
  | { kind: 'done'; label: string };

export function BuzzerPage() {
  const name = usePlayerName();
  const { game, storage, act } = useJeopardyGame(400);
  const deviceId = getDeviceId();
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(serverNow);

  useEffect(() => {
    const t = setInterval(() => setNow(serverNow()), 100);
    return () => clearInterval(t);
  }, []);

  // Join (or update this phone's name) once the game has loaded.
  const me = game?.contestants.find((c) => c.deviceId === deviceId);
  useEffect(() => {
    if (game && name && me?.name !== name) act((g) => join(g, deviceId, name));
  }, [game, name, me?.name, deviceId, act]);

  // After an early press, show the Lockout the server gave this phone.
  const serverLockout = game?.lockouts[deviceId] ?? 0;
  useEffect(() => {
    if (serverLockout > serverNow()) setLockedUntil(serverLockout);
  }, [serverLockout]);

  if (!name)
    return (
      <NameGate className="jp-phone-gate">
        <img src={MORA_ICON} alt="" width={80} />
        <h1 className="jp-phone-title">Genshin Jeopardy</h1>
      </NameGate>
    );
  if (!game || !me) return <div className="jp-loading">Joining…</div>;

  const state = buttonState(game, deviceId, Math.max(now, 0), lockedUntil);

  const press = async () => {
    navigator.vibrate?.(30);
    await act((g, t) => buzz(g, deviceId, t));
  };
  const pressable = state.kind === 'ready' || (state.kind === 'idle' && !!game.current && game.current.stage !== 'revealed');

  return (
    <div className="jp-phone" style={{ '--c': me.color } as CSSProperties}>
      <header className="jp-phone-top">
        <span className="jp-phone-name">{me.name}</span>
        <button className="jp-phone-change" onClick={() => setPlayerName('')}>change</button>
        <span className="jp-phone-score"><img src={MORA_ICON} alt="" /> {formatMora(me.score)}</span>
      </header>
      {storage === 'this-browser' && <p className="jp-warn">Server store not set up.</p>}
      <button
        className={`jp-buzzer jp-buzzer-${state.kind}`}
        disabled={!pressable}
        onPointerDown={(e) => {
          e.preventDefault();
          if (pressable) press();
        }}
      >
        {state.kind === 'ready' && 'BUZZ'}
        {state.kind === 'idle' && state.label}
        {state.kind === 'locked' && 'Too early!'}
        {state.kind === 'answering' && (
          <>
            <span>Answer now!</span>
            <span className="jp-buzzer-count">{state.secondsLeft}</span>
          </>
        )}
        {state.kind === 'queued' && `You’re #${state.place}`}
        {state.kind === 'done' && state.label}
      </button>
    </div>
  );
}

function buttonState(game: JeopardyGame, me: string, now: number, lockedUntil: number): ButtonState {
  const clue = game.current;
  if (lockedUntil > now) return { kind: 'locked' };
  if (!clue) return { kind: 'idle', label: 'Waiting for the next Clue' };
  if (clue.stage === 'revealed') {
    return clue.correctBy === me
      ? { kind: 'done', label: `Correct! +${formatMora(clue.value)}` }
      : { kind: 'done', label: 'Waiting for the next Clue' };
  }
  if (clue.wrong.includes(me)) return { kind: 'done', label: 'Already answered' };
  if (clue.stage === 'reading') return { kind: 'idle', label: 'Wait for START…' };
  const place = clue.buzzes.indexOf(me);
  if (clue.stage === 'answering' && place === 0) {
    return { kind: 'answering', secondsLeft: Math.max(0, Math.ceil((clue.buzzedAt! + timerMs(game) - now) / 1000)) };
  }
  if (place > 0) return { kind: 'queued', place: place + 1 };
  return { kind: 'ready' };
}
