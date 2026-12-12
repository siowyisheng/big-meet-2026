// The TV board: the four Floors with each team's Position, whose Turn it is, and the running Turn.
import { useEffect } from 'react';
import { Link } from 'react-router';
import {
  FLOORS, TEAMS, TEAM_NAME, newTrapwordsGame, other, remainingMs, setTimer, timeUp, trapsNeeded,
  type TrapwordsGame,
} from './rules';
import { FLOOR_ART } from './floors';
import { Countdown, GuessDots, Reveal } from './TurnStatus';
import { EMBLEM, WORDS, useNow, useTrapwords } from './useTrapwords';
import './trapwords.css';

export function TvBoardPage() {
  const { game, storage, act } = useTrapwords();
  const now = useNow(!!game?.turn);

  // The TV ends a Turn when its time runs out.
  const turnStart = game?.turn?.startedAt;
  const expired = game?.turn ? remainingMs(game, now) === 0 : false;
  useEffect(() => {
    if (turnStart !== undefined && expired) act((g, t) => timeUp(g, turnStart, t, WORDS));
  }, [turnStart, expired, act]);

  if (!game) return <div className="tw-loading">Opening the Domain…</div>;

  const confirmNewGame = () => {
    if (window.confirm('Start a new Trapwords Game? Both teams go back to Floor 3.'))
      act((g) => newTrapwordsGame(WORDS, Math.random, g.timerSeconds));
  };

  return (
    <div className="tw-tv">
      <header className="tw-tv-top">
        <Link to="/" className="tw-home">← Big Meet</Link>
        <h1>Teyvat Trapwords</h1>
        <div className="tw-tv-actions">
          <span className="tw-timer-setting">
            Timer
            <button className="ghost" onClick={() => act((g) => setTimer(g, g.timerSeconds - 15))}>−</button>
            {game.timerSeconds}s
            <button className="ghost" onClick={() => act((g) => setTimer(g, g.timerSeconds + 15))}>+</button>
          </span>
          <button className="ghost" onClick={() => document.documentElement.requestFullscreen?.()}>Fullscreen</button>
          <button onClick={confirmNewGame}>New Game</button>
        </div>
      </header>

      <main className="tw-tower">
        {[...FLOORS].reverse().map((floor) => (
          <section key={floor} className={`tw-floor tw-floor-${floor}`}>
            <div className="tw-floor-label">
              <div className="tw-floor-name">Floor {floor}</div>
              <div className="tw-floor-traps">{floor} Traps</div>
            </div>
            <div className="tw-floor-teams">
              {TEAMS.filter((t) => game.positions[t] === floor).map((t) => (
                <div key={t} className={`tw-token tw-${t} ${game.guessing === t && !game.winner ? 'tw-active' : ''}`}>
                  <img src={EMBLEM[t]} alt="" />
                  {TEAM_NAME[t]}
                </div>
              ))}
            </div>
            <img className="tw-floor-art" src={FLOOR_ART[floor]} alt="" />
          </section>
        ))}
      </main>

      <aside className="tw-status">
        <StatusPanel game={game} now={now} />
        <p className="tw-rooms-hint">
          Team Rooms: <strong>{location.host}/trapwords/mondstadt</strong> · <strong>/trapwords/liyue</strong>
          {storage === 'this-browser' && <em> (server store not set up: only works in this browser)</em>}
        </p>
      </aside>
    </div>
  );
}

function StatusPanel({ game, now }: { game: TrapwordsGame; now: number }) {
  if (game.winner) {
    const names = game.winner === 'both' ? 'Both teams' : TEAM_NAME[game.winner];
    return (
      <div className="tw-victory">
        <img src={FLOOR_ART[12]} alt="" />
        <h2>{names} cleared the Abyss!</h2>
        {game.mondstadtFinalClearMs !== null && game.lastResult?.team === 'liyue' && (
          <p className="tw-decider">
            Floor 12 Clear Times: Team Mondstadt {Math.round(game.mondstadtFinalClearMs / 1000)}s ·{' '}
            {game.lastResult.clearTimeMs !== undefined
              ? `Team Liyue ${Math.round(game.lastResult.clearTimeMs / 1000)}s`
              : 'Team Liyue didn’t clear it'}
          </p>
        )}
        {game.lastResult && <Reveal result={game.lastResult} />}
      </div>
    );
  }

  const team = game.guessing;
  const turn = game.turn;
  const cluegiver = game.cluegivers[team];
  const judge = game.judges[team];
  const written = game.challenges[team].traps.length;
  const needed = trapsNeeded(game, team);

  return (
    <>
      <div className={`tw-now tw-${team}`}>
        <img src={EMBLEM[team]} alt="" />
        <div>
          <div className="tw-now-label">{turn ? 'Guessing now' : 'Up next'}</div>
          <div className="tw-now-team">{TEAM_NAME[team]}</div>
        </div>
      </div>
      {game.mondstadtFinalClearMs !== null && (
        <div className="tw-final-note">
          Mondstadt cleared Floor 12 in {(game.mondstadtFinalClearMs / 1000).toFixed(1)}s. Liyue must beat it!
        </div>
      )}
      {turn ? (
        <div className="tw-turn">
          <div className="tw-turn-cluegiver">Cluegiver: {turn.cluegiver}</div>
          <div className="tw-turn-judge">Judge: {judge ? judge.name : 'nobody yet!'}</div>
          <Countdown game={game} now={now} />
          <GuessDots used={turn.wrongGuesses} />
        </div>
      ) : (
        <ul className="tw-prep">
          <li className={cluegiver ? 'tw-done' : ''}>Cluegiver: {cluegiver ? cluegiver.name : 'waiting…'}</li>
          <li className={judge ? 'tw-done' : ''}>Judge from {TEAM_NAME[other(team)]}: {judge ? judge.name : 'waiting…'}</li>
          <li className={written >= needed ? 'tw-done' : ''}>
            Traps by {TEAM_NAME[other(team)]}: {written}/{needed}
          </li>
        </ul>
      )}
      {!turn && game.lastResult && <Reveal result={game.lastResult} />}
    </>
  );
}
