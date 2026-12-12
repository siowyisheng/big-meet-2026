// The TV: the Clue Board, each Clue as it is played, and every Contestant's Score.
// The Host runs everything from here (mouse or keyboard: Space START, C CORRECT, W WRONG, Esc back).
import '@fontsource/bebas-neue';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { serverNow } from '../../shared/sharedDoc';
import { findClue, isAuthored, type ClueSet } from './clues';
import {
  ANSWER_MS, CATEGORY_COUNT, TIMER_CHOICES, setTimerSeconds, timerMs, VALUES, adjustScore, backToBoard, clueId, formatMora, goToRound,
  judgeCorrect, judgeWrong, newJeopardyGame, pickClue, reopenClue, setShowFinal, start, timeUp, undoJudgement,
  type Contestant, type JeopardyGame, type OpenClue,
} from './rules';
import { playBuzz, playJingle, playTimeUp } from './sounds';
import { MORA_ICON, useClueSet, useJeopardyGame } from './useJeopardy';
import './jeopardy.css';

type Act = ReturnType<typeof useJeopardyGame>['act'];

export function JeopardyTvPage() {
  const { game, storage, act } = useJeopardyGame(300);
  const { clueSet } = useClueSet(4000);
  const now = useTicker(game?.current?.stage === 'open' || game?.current?.stage === 'answering');
  useTvSounds(game, clueSet);

  // The TV ends a buzz window nobody buzzed in.
  const openedAt = game?.current?.stage === 'open' ? game.current.openedAt : undefined;
  const expired = !!game && openedAt !== undefined && now >= openedAt + timerMs(game);
  useEffect(() => {
    if (openedAt !== undefined && expired) act((g, t) => timeUp(g, openedAt, t));
  }, [openedAt, expired, act]);

  useHostKeys(game, act);

  if (!game) return <div className="jp-loading">Preparing the stage…</div>;

  return (
    <div className="jp-tv">
      <HostBar game={game} act={act} storage={storage} />
      <main className="jp-stage">
        {game.showFinal ? (
          <FinalScores game={game} />
        ) : game.current ? (
          <ClueView key={game.current.id} game={game} clue={game.current} clueSet={clueSet} now={now} act={act} />
        ) : (
          <ClueBoard key={`board-${game.round}`} game={game} clueSet={clueSet} act={act} />
        )}
      </main>
      <ScoreBar game={game} act={act} />
    </div>
  );
}

/** A server-aligned clock that ticks while timers are on screen. */
function useTicker(running: boolean) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(serverNow()), 100);
    return () => clearInterval(t);
  }, [running]);
  return running ? now : serverNow();
}

function useTvSounds(game: JeopardyGame | null, clueSet: ClueSet | null) {
  const previous = useRef<OpenClue | null>(null);
  const stopJingle = useRef<(() => void) | null>(null);
  const clue = game?.current ?? null;
  const key = clue ? `${clue.id}|${clue.stage}|${clue.openedAt}` : 'none';
  useEffect(() => {
    const prev = previous.current;
    previous.current = clue;
    const stop = () => {
      stopJingle.current?.();
      stopJingle.current = null;
    };
    if (!clue) return stop();
    const sameClue = prev?.id === clue.id;
    const isAudioClue = findClue(clueSet, clue.id)?.clue.kind === 'audio';
    if (clue.stage === 'open' && !(sameClue && prev?.stage === 'open' && prev.openedAt === clue.openedAt)) {
      stop();
      if (!isAudioClue) stopJingle.current = playJingle(clueSet?.jingleUrl ?? '', timerMs(game!));
    }
    if (clue.stage === 'answering' && prev?.stage !== 'answering') {
      stop();
      playBuzz();
    }
    if (clue.stage === 'revealed' && sameClue && prev?.stage === 'open') {
      stop();
      playTimeUp();
    }
    if (clue.stage === 'revealed' || clue.stage === 'reading') stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

function useHostKeys(game: JeopardyGame | null, act: Act) {
  const stage = game?.current?.stage;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === ' ' && stage === 'reading') {
        e.preventDefault();
        act((g, t) => start(g, t));
      } else if (e.key.toLowerCase() === 'c' && stage === 'answering') act((g) => judgeCorrect(g));
      else if (e.key.toLowerCase() === 'w' && stage === 'answering') act((g, t) => judgeWrong(g, t));
      else if (e.key === 'Escape' && stage) act((g) => backToBoard(g));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, act]);
}

// ---------- Host controls ----------

function HostBar({ game, act, storage }: { game: JeopardyGame; act: Act; storage: string | null }) {
  const confirmNewGame = () => {
    if (window.confirm('Start a new game? All Scores go back to 0 and every Clue becomes available again.'))
      act((g) => newJeopardyGame(g.contestants, g.timerSeconds));
  };
  return (
    <header className="jp-hostbar">
      <Link to="/" className="jp-home">← Big Meet</Link>
      <span className="jp-title">Genshin Jeopardy</span>
      {storage === 'this-browser' && <span className="jp-warn">Server store not set up: phones can’t connect</span>}
      <span className="jp-join">Join at <strong>{location.host}/jeopardy/buzz</strong></span>
      <nav>
        {([1, 2] as const).map((r) => (
          <button key={r} className={game.round === r && !game.showFinal ? '' : 'ghost'} onClick={() => act((g) => goToRound(g, r))}>
            Round {r}
          </button>
        ))}
        <button className={game.showFinal ? '' : 'ghost'} onClick={() => act((g) => setShowFinal(g, !g.showFinal))}>
          Final Scores
        </button>
        <button className="ghost" disabled={!game.beforeLastJudgement} onClick={() => act((g) => undoJudgement(g))}>
          Undo
        </button>
        <span className="jp-timer-setting" title="Seconds to buzz in. Answering is always 5 seconds.">
          Buzz timer
          {TIMER_CHOICES.map((s) => (
            <button key={s} className={timerMs(game) === s * 1000 ? '' : 'ghost'} onClick={() => act((g) => setTimerSeconds(g, s))}>
              {s}s
            </button>
          ))}
        </span>
        <button className="ghost" onClick={() => document.documentElement.requestFullscreen?.()}>Fullscreen</button>
        <button className="ghost" onClick={confirmNewGame}>New Game</button>
      </nav>
    </header>
  );
}

// ---------- The Clue Board ----------

function ClueBoard({ game, clueSet, act }: { game: JeopardyGame; clueSet: ClueSet | null; act: Act }) {
  const categories = clueSet?.rounds[game.round];
  const values = VALUES[game.round];
  return (
    <div className="jp-board jp-slide-from-left">
      {Array.from({ length: CATEGORY_COUNT }, (_, c) => (
        <div key={`h${c}`} className="jp-tile jp-category" style={{ gridColumn: c + 1, gridRow: 1 }}>
          {categories?.[c]?.name ?? ''}
        </div>
      ))}
      {values.map((value, row) =>
        Array.from({ length: CATEGORY_COUNT }, (_, c) => {
          const id = clueId(game.round, c, row);
          const used = game.used.includes(id);
          return (
            <button
              key={id}
              className={`jp-tile jp-value ${used ? 'jp-used' : ''}`}
              style={{ gridColumn: c + 1, gridRow: row + 2 }}
              onClick={() => !used && act((g) => pickClue(g, id, value))}
              onContextMenu={(e) => {
                e.preventDefault();
                if (used && window.confirm('Re-open this Clue?')) act((g) => reopenClue(g, id));
              }}
              title={used ? 'Played. Right-click to re-open.' : undefined}
            >
              {!used && (
                <>
                  <img src={MORA_ICON} alt="" />
                  {formatMora(value)}
                </>
              )}
            </button>
          );
        }),
      )}
    </div>
  );
}

// ---------- One Clue ----------

function ClueView({ game, clue, clueSet, now, act }: { game: JeopardyGame; clue: OpenClue; clueSet: ClueSet | null; now: number; act: Act }) {
  const found = findClue(clueSet, clue.id);
  const byId = (id: string) => game.contestants.find((c) => c.deviceId === id);
  const responder = clue.stage === 'answering' ? byId(clue.buzzes[0]) : undefined;
  const others = clue.stage === 'answering' ? clue.buzzes.slice(1).map(byId).filter(Boolean) as Contestant[] : [];
  const isImage = found?.clue.kind === 'image' && clue.stage !== 'revealed';
  const winner = clue.correctBy ? byId(clue.correctBy) : undefined;

  return (
    <div className={`jp-clue jp-slide-from-right ${isImage ? 'jp-clue-image' : ''}`}>
      <div className="jp-clue-head">
        {found?.category.name} · <img src={MORA_ICON} alt="" /> {formatMora(clue.value)}
      </div>

      <div className="jp-clue-body">
        {!found || (!isAuthored(found.clue) && clue.stage !== 'revealed') ? (
          <p className="jp-clue-text">This Clue hasn’t been written yet.</p>
        ) : clue.stage === 'revealed' ? (
          <div className="jp-response">
            <div className="jp-response-label">{winner ? `${winner.name} got it! +${formatMora(clue.value)}` : 'Nobody got it.'}</div>
            <div className="jp-response-text">{found.clue.response || '(no Response written)'}</div>
          </div>
        ) : found.clue.kind === 'text' ? (
          <p className="jp-clue-text">{found.clue.text}</p>
        ) : found.clue.kind === 'image' ? (
          <img className="jp-clue-img" src={found.clue.mediaUrl} alt="" />
        ) : (
          <AudioClue url={found.clue.mediaUrl} />
        )}
      </div>

      {clue.stage === 'open' && <BurnoutLight key={clue.openedAt} startedAt={clue.openedAt!} durationMs={timerMs(game)} />}

      {responder && (
        <div className="jp-responder" style={{ '--c': responder.color } as CSSProperties}>
          <span className="jp-responder-name">{responder.name}</span>
          <span className="jp-responder-time">{Math.max(0, Math.ceil((clue.buzzedAt! + ANSWER_MS - now) / 1000))}</span>
        </div>
      )}
      {others.length > 0 && (
        <ol className="jp-also-buzzed">
          {others.map((c) => (
            <li key={c.deviceId} style={{ '--c': c.color } as CSSProperties}>{c.name}</li>
          ))}
        </ol>
      )}

      <div className="jp-controls">
        {clue.stage === 'reading' && <button className="jp-start" onClick={() => act((g, t) => start(g, t))}>START</button>}
        {clue.stage === 'answering' && (
          <>
            <button className="jp-correct" onClick={() => act((g) => judgeCorrect(g))}>CORRECT</button>
            <button className="jp-wrong" onClick={() => act((g, t) => judgeWrong(g, t))}>WRONG</button>
          </>
        )}
        <button className="ghost" onClick={() => act((g) => backToBoard(g))}>Back to board</button>
      </div>
    </div>
  );
}

function AudioClue({ url }: { url: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    ref.current?.play().catch(() => {});
  }, [url]);
  return (
    <div className="jp-audio">
      <div className="jp-audio-icon">♪</div>
      <audio ref={ref} src={url} />
      <button
        onClick={() => {
          if (!ref.current) return;
          ref.current.currentTime = 0;
          ref.current.play();
        }}
      >
        Play again
      </button>
    </div>
  );
}

/**
 * A line of light around the blue Clue box that burns away over the buzz window, starting from the
 * middle of the top edge and winding clockwise. How far along it starts is worked out once, when it
 * appears: changing animation-delay on a running animation would make the browser count the time twice.
 */
function BurnoutLight({ startedAt, durationMs }: { startedAt: number; durationMs: number }) {
  const [elapsed] = useState(() => Math.min(durationMs, Math.max(0, serverNow() - startedAt)));
  const svg = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const timing = { animationDuration: `${durationMs}ms`, animationDelay: `-${elapsed}ms` };
  // Top middle → top-right → bottom-right → bottom-left → top-left → back to top middle.
  const d = size && `M ${size.w / 2} 0 H ${size.w} V ${size.h} H 0 V 0 Z`;
  return (
    <svg ref={svg} className="jp-burnout" aria-hidden>
      {d && (
        <>
          <path className="jp-burn-glow" d={d} pathLength={1000} style={timing} />
          <path className="jp-burn-core" d={d} pathLength={1000} style={timing} />
        </>
      )}
    </svg>
  );
}

// ---------- Scores ----------

function ScoreBar({ game, act }: { game: JeopardyGame; act: Act }) {
  const step = game.current?.value ?? 1;
  if (game.contestants.length === 0) return <footer className="jp-scores jp-empty">Contestants: open {location.host}/jeopardy/buzz to join</footer>;
  return (
    <footer className="jp-scores">
      {game.contestants.map((c) => (
        <div key={c.deviceId} className="jp-score" style={{ '--c': c.color } as CSSProperties}>
          <span className="jp-score-name">{c.name}</span>
          <span className="jp-score-value">
            <img src={MORA_ICON} alt="" /> {formatMora(c.score)}
          </span>
          <span className="jp-score-adjust">
            <button onClick={() => act((g) => adjustScore(g, c.deviceId, -step))}>−{formatMora(step)}</button>
            <button onClick={() => act((g) => adjustScore(g, c.deviceId, step))}>+{formatMora(step)}</button>
          </span>
        </div>
      ))}
    </footer>
  );
}

function FinalScores({ game }: { game: JeopardyGame }) {
  // Equal Scores share a place (1, 1, 3), so a tie never looks like a loss.
  const sorted = [...game.contestants].sort((a, b) => b.score - a.score);
  const ranked = sorted.map((c) => ({ c, place: sorted.findIndex((x) => x.score === c.score) + 1 }));
  const at = (place: number) => ranked.filter((r) => r.place === place).map((r) => r.c);
  const rest = ranked.filter((r) => r.place > 3);
  return (
    <div className="jp-final jp-slide-from-right">
      <h2>Final Scores</h2>
      <div className="jp-podium">
        {[2, 1, 3].map((place) => {
          const group = at(place);
          return group.length === 0 ? (
            <div key={place} />
          ) : (
            <div key={place} className={`jp-step jp-step-${place}`} style={{ '--c': group[0].color } as CSSProperties}>
              {group.map((c) => (
                <div key={c.deviceId} className="jp-step-entry" style={{ '--c': c.color } as CSSProperties}>
                  <div className="jp-step-name">{c.name}</div>
                  <div className="jp-step-score"><img src={MORA_ICON} alt="" /> {formatMora(c.score)}</div>
                </div>
              ))}
              <div className="jp-step-block">{place}</div>
            </div>
          );
        })}
      </div>
      {rest.length > 0 && (
        <ol className="jp-rest">
          {rest.map(({ c, place }) => (
            <li key={c.deviceId} value={place} style={{ color: c.color }}>{c.name}: {formatMora(c.score)}</li>
          ))}
        </ol>
      )}
    </div>
  );
}
