// A Team Room, on each player's phone. Players write Traps for the other team's Secret Word,
// judge the other team's Turn, and one of them can become their own team's Cluegiver.
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import {
  TEAM_NAME, addTrap, claimCluegiver, claimJudge, correctGuess, deleteTrap, other, releaseCluegiver, releaseJudge, remainingMs,
  rerollWord, startTurn, timeUp, trapped, trapsNeeded, trapsReady, wrongGuess,
  type TeamId, type TrapwordsGame,
} from './rules';
import { Countdown, GuessDots, Reveal } from './TurnStatus';
import { EMBLEM, WORDS, getDeviceId, useNow, useTrapwords } from './useTrapwords';
import './trapwords.css';

const NAME_KEY = 'trapwords:name';

export function TeamRoomPage() {
  const { team: param } = useParams();
  const team: TeamId | null = param === 'mondstadt' || param === 'liyue' ? param : null;
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? '');
  const [error, setError] = useState<string | null>(null);
  const { game, storage, act } = useTrapwords();
  const now = useNow(!!game?.turn);

  // Phones judging the running Turn also end it when time runs out (in case the TV is asleep).
  const turnStart = game?.turn?.startedAt;
  const expired = game?.turn ? remainingMs(game, now) === 0 : false;
  useEffect(() => {
    if (turnStart !== undefined && expired) act((g, t) => timeUp(g, turnStart, t, WORDS));
  }, [turnStart, expired, act]);

  if (!team) return <div className="tw-loading">No such Team Room. Try /trapwords/mondstadt or /trapwords/liyue.</div>;
  if (!name) return <NameGate team={team} onName={setName} />;
  if (!game) return <div className="tw-loading">Opening the Domain…</div>;

  const run = async (rule: Parameters<typeof act>[0]) => {
    const refusal = await act(rule);
    setError(refusal);
    return refusal;
  };
  const deviceId = getDeviceId();
  const amCluegiver = game.cluegivers[team]?.deviceId === deviceId;

  return (
    <div className={`tw-room tw-${team}`}>
      <header className="tw-room-top">
        <img src={EMBLEM[team]} alt="" />
        <div>
          <h1>{TEAM_NAME[team]}</h1>
          <div className="tw-room-sub">
            Floor {game.positions[team]} · you are {name}{' '}
            <button className="tw-link" onClick={() => setName('')}>change</button>
          </div>
        </div>
        <Link to="/" className="tw-home">Hub</Link>
      </header>
      {error && (
        <div className="tw-error" onClick={() => setError(null)}>
          {error}
        </div>
      )}
      {storage === 'this-browser' && <div className="tw-error">Server store not set up: this only syncs within one browser.</div>}
      {game.winner && (
        <div className="tw-card tw-win">
          {game.winner === 'both' ? 'It’s a tie!' : `${TEAM_NAME[game.winner]} wins!`}
        </div>
      )}
      {amCluegiver ? (
        <>
          <CluegiverView game={game} team={team} now={now} run={run} />
          <JudgePanel game={game} team={team} now={now} run={run} name={name} />
        </>
      ) : (
        <>
          <JudgePanel game={game} team={team} now={now} run={run} name={name} />
          <TrapWriter game={game} team={team} run={run} />
          <OwnTeamPanel game={game} team={team} name={name} run={run} />
          {!game.turn && game.lastResult && <Reveal result={game.lastResult} />}
        </>
      )}
    </div>
  );
}

type Run = (rule: (g: TrapwordsGame, now: number) => TrapwordsGame | string) => Promise<string | null>;
interface PanelProps {
  game: TrapwordsGame;
  team: TeamId;
  run: Run;
}

function NameGate({ team, onName }: { team: TeamId; onName: (n: string) => void }) {
  const [draft, setDraft] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = draft.trim().slice(0, 20);
    if (!n) return;
    localStorage.setItem(NAME_KEY, n);
    onName(n);
  };
  return (
    <form className={`tw-room tw-${team} tw-gate`} onSubmit={submit}>
      <img src={EMBLEM[team]} alt="" />
      <h1>{TEAM_NAME[team]}</h1>
      <label>
        Your name
        <input value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus maxLength={20} />
      </label>
      <button type="submit">Enter the Team Room</button>
    </form>
  );
}

function CluegiverView({ game, team, now, run }: PanelProps & { now: number }) {
  const turn = game.turn?.team === team ? game.turn : null;
  const ready = trapsReady(game, team);
  return (
    <section className="tw-card tw-cluegiver">
      <div className="tw-card-title">You are the Cluegiver. Your Secret Word:</div>
      <div className="tw-secret">{game.challenges[team].word}</div>
      {turn ? (
        <>
          <Countdown game={game} now={now} />
          <GuessDots used={turn.wrongGuesses} />
          <p className="tw-hint">Don’t say any Trap! {TEAM_NAME[other(team)]} is listening.</p>
        </>
      ) : game.guessing === team && !game.winner ? (
        <>
          <button className="tw-big" disabled={!ready} onClick={() => run((g, t) => startTurn(g, team, t))}>
            {ready
              ? 'Start Turn'
              : `Waiting for Traps ${game.challenges[team].traps.length}/${trapsNeeded(game, team)}`}
          </button>
          <button className="ghost" onClick={() => run((g) => releaseCluegiver(g, team))}>Step down</button>
        </>
      ) : (
        <>
          <p className="tw-hint">Waiting for {TEAM_NAME[other(team)]}’s Turn to finish.</p>
          <button className="ghost" onClick={() => run((g) => releaseCluegiver(g, team))}>Step down</button>
        </>
      )}
    </section>
  );
}

/**
 * The other team's Turn, seen from this Team Room. Exactly one player here is the Judge:
 * only their phone can record wrong guesses, a correct guess, or a Trap.
 */
function JudgePanel({ game, team, now, run, name }: PanelProps & { now: number; name: string }) {
  const [pickingTrap, setPickingTrap] = useState(false);
  const [busy, setBusy] = useState(false);
  const opponent = other(team);
  const turn = game.turn?.team === opponent ? game.turn : null;
  useEffect(() => setPickingTrap(false), [turn?.startedAt]);
  if (game.winner || (!turn && game.guessing !== opponent)) return null;

  const deviceId = getDeviceId();
  const judge = game.judges[opponent];
  const amJudge = judge?.deviceId === deviceId;
  const me = { name, deviceId };
  const judgeOnce = async (rule: Parameters<Run>[0]) => {
    if (busy) return;
    setBusy(true);
    await run(rule);
    setBusy(false);
  };

  return (
    <section className={`tw-card ${turn ? 'tw-judge' : ''}`}>
      <div className="tw-card-title">
        {turn ? (
          <>
            {TEAM_NAME[opponent]} is guessing <strong>{game.challenges[opponent].word}</strong> · Cluegiver {turn.cluegiver}
          </>
        ) : (
          <>{TEAM_NAME[opponent]} guesses next.</>
        )}
      </div>
      {turn && (
        <>
          <Countdown game={game} now={now} />
          <GuessDots used={turn.wrongGuesses} />
        </>
      )}

      {!judge && (
        <button onClick={() => run((g) => claimJudge(g, opponent, me))}>I’ll be the Judge</button>
      )}
      {judge && !amJudge && (
        <p className="tw-hint">
          Judge: <strong>{judge.name}</strong>{' '}
          <button
            className="tw-link"
            onClick={() =>
              window.confirm(`Take over judging from ${judge.name}?`) && run((g) => claimJudge(g, opponent, me, true))
            }
          >
            take over
          </button>
        </p>
      )}
      {amJudge && !turn && (
        <>
          <p className="tw-hint">You’re the Judge for their Turn. You’ll record their guesses.</p>
          <button className="ghost" onClick={() => run((g) => releaseJudge(g, opponent))}>Step down</button>
        </>
      )}
      {amJudge && turn && !pickingTrap && (
        <div className="tw-judge-buttons">
          <button
            className="tw-wrong"
            disabled={busy}
            onClick={() => judgeOnce((g) => wrongGuess(g, turn.startedAt, deviceId, turn.wrongGuesses, WORDS))}
          >
            Wrong guess
          </button>
          <button
            className="tw-correct"
            disabled={busy}
            onClick={() => judgeOnce((g, t) => correctGuess(g, turn.startedAt, deviceId, t, WORDS))}
          >
            Correct!
          </button>
          <button className="tw-trapped" disabled={busy} onClick={() => setPickingTrap(true)}>
            Trapped!
          </button>
        </div>
      )}
      {amJudge && turn && pickingTrap && (
        <>
          <div className="tw-card-title">Which Trap did they say?</div>
          <div className="tw-trap-pick">
            {game.challenges[opponent].traps.map((t) => (
              <button key={t} disabled={busy} onClick={() => judgeOnce((g) => trapped(g, turn.startedAt, deviceId, t, WORDS))}>
                {t}
              </button>
            ))}
          </div>
          <button className="ghost" onClick={() => setPickingTrap(false)}>Cancel</button>
        </>
      )}
    </section>
  );
}

function TrapWriter({ game, team, run }: PanelProps) {
  const [draft, setDraft] = useState('');
  const opponent = other(team);
  const challenge = game.challenges[opponent];
  const needed = trapsNeeded(game, opponent);
  const locked = game.turn?.team === opponent || !!game.winner;
  const full = challenge.traps.length >= needed;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft;
    setDraft('');
    run((g) => addTrap(g, opponent, text));
  };

  return (
    <section className="tw-card">
      <div className="tw-card-title">
        Traps for {TEAM_NAME[opponent]} (Floor {game.positions[opponent]}) · {challenge.traps.length}/{needed}
      </div>
      <div className="tw-secret tw-secret-small">{challenge.word}</div>
      {challenge.traps.length === 0 && !locked && (
        <button className="ghost" onClick={() => run((g) => rerollWord(g, opponent, WORDS))}>Too hard? Reroll word</button>
      )}
      <ul className="tw-trap-list">
        {challenge.traps.map((t) => (
          <li key={t}>
            {t}
            {!locked && (
              <button className="tw-delete" aria-label={`Delete ${t}`} onClick={() => run((g) => deleteTrap(g, opponent, t))}>
                ×
              </button>
            )}
          </li>
        ))}
      </ul>
      {!locked && !full && (
        <form className="tw-add-trap" onSubmit={submit}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a Trap" maxLength={30} />
          <button type="submit">Add</button>
        </form>
      )}
      {locked && !game.winner && <p className="tw-hint">Traps are locked while they guess.</p>}
    </section>
  );
}

function OwnTeamPanel({ game, team, name, run }: PanelProps & { name: string }) {
  const cluegiver = game.cluegivers[team];
  const ourTurn = game.turn?.team === team;
  return (
    <section className="tw-card">
      <div className="tw-card-title">
        Your team’s Turn: {ourTurn ? 'in progress!' : game.guessing === team ? 'next' : 'after theirs'}
      </div>
      {cluegiver ? (
        <p>Cluegiver: <strong>{cluegiver.name}</strong></p>
      ) : (
        !game.winner && (
          <button onClick={() => run((g) => claimCluegiver(g, team, { name, deviceId: getDeviceId() }))}>
            I’ll be the Cluegiver
          </button>
        )
      )}
    </section>
  );
}
