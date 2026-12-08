import { useCallback, useEffect } from 'react';
import { useSharedDoc } from '../../shared/sharedDoc';
import { newClueSet, type ClueSet } from './clues';
import { newJeopardyGame, type JeopardyGame } from './rules';

/** The live game, shared by the TV and every Contestant's phone. Polled quickly so Buzzes feel live. */
export function useJeopardyGame(pollMs = 400) {
  const { doc, loaded, storage, update } = useSharedDoc<JeopardyGame>('jeopardy', pollMs);
  useEffect(() => {
    if (loaded && !doc) update((d) => d ?? newJeopardyGame());
  }, [loaded, doc, update]);
  const act = useCallback(
    (rule: (game: JeopardyGame, now: number) => JeopardyGame | string) =>
      update((d, now) => (d ? rule(d, now) : 'No game yet.')),
    [update],
  );
  return { game: doc, storage, act };
}

/** The Host's authored Clues. */
export function useClueSet(pollMs = 5000) {
  const { doc, loaded, update } = useSharedDoc<ClueSet>('jeopardy-clues', pollMs);
  useEffect(() => {
    if (loaded && !doc) update((d) => d ?? newClueSet());
  }, [loaded, doc, update]);
  return { clueSet: doc, update };
}

export const MORA_ICON = '/art/jeopardy/mora.webp';
