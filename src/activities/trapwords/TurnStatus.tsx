// Shared pieces: the running Turn's countdown and guesses, and the reveal of the last Turn.
import { MAX_WRONG_GUESSES, TEAM_NAME, remainingMs, type TrapwordsGame, type TurnResult } from './rules';
import { formatSeconds } from './useTrapwords';

export function Countdown({ game, now }: { game: TrapwordsGame; now: number }) {
  const left = remainingMs(game, now);
  return <div className={`tw-countdown ${left < 10_000 ? 'tw-urgent' : ''}`}>{formatSeconds(left)}</div>;
}

export function GuessDots({ used }: { used: number }) {
  return (
    <div className="tw-guesses" aria-label={`${used} of ${MAX_WRONG_GUESSES} wrong guesses`}>
      {Array.from({ length: MAX_WRONG_GUESSES }, (_, i) => (
        <span key={i} className={i < used ? 'tw-guess-used' : ''} />
      ))}
    </div>
  );
}

const OUTCOME_TEXT = { cleared: 'Cleared!', trapped: 'Trapped!', failed: 'Failed' } as const;

export function Reveal({ result }: { result: TurnResult }) {
  return (
    <div className={`tw-reveal tw-outcome-${result.outcome}`}>
      <div className="tw-reveal-head">
        {TEAM_NAME[result.team]} · Floor {result.floor} · <strong>{OUTCOME_TEXT[result.outcome]}</strong>
        {result.clearTimeMs !== undefined && <> in {(result.clearTimeMs / 1000).toFixed(1)}s</>}
      </div>
      <div className="tw-reveal-word">{result.word}</div>
      <ul className="tw-trap-chips">
        {result.traps.map((t) => (
          <li key={t} className={t === result.trapSaid ? 'tw-said' : ''}>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
