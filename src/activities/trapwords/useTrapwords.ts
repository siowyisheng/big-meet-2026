// The live Teyvat Trapwords Game, shared by the TV board and both Team Rooms.
import { useCallback, useEffect, useState } from 'react';
import { serverNow, useSharedDoc } from '../../shared/sharedDoc';
import { TRAPWORDS_WORDS } from '../codenames/wordList';
import { newTrapwordsGame, type TeamId, type TrapwordsGame } from './rules';

export const WORDS = TRAPWORDS_WORDS;
const DOC = 'trapwords';
const POLL_MS = 1200;

export const EMBLEM: Record<TeamId, string> = {
  mondstadt: '/art/trapwords/emblem-anemo.webp',
  liyue: '/art/trapwords/emblem-geo.webp',
};

export function useTrapwords() {
  const { doc, loaded, storage, update } = useSharedDoc<TrapwordsGame>(DOC, POLL_MS);

  // The first page to open creates the Game; compare-and-set makes sure only one is created.
  useEffect(() => {
    if (loaded && !doc) update((d) => d ?? newTrapwordsGame(WORDS));
  }, [loaded, doc, update]);

  /** Applies a rule (game, now) => game | refusal, on the live Game. */
  const act = useCallback(
    (rule: (game: TrapwordsGame, now: number) => TrapwordsGame | string) =>
      update((d, now) => (d ? rule(d, now) : 'No game yet.')),
    [update],
  );

  return { game: doc, storage, act };
}

/** Server-aligned clock that ticks while a Turn is running. */
export function useNow(running: boolean): number {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(serverNow()), 200);
    return () => clearInterval(t);
  }, [running]);
  return running ? now : serverNow();
}

export function getDeviceId(): string {
  let id = localStorage.getItem('trapwords:device');
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('trapwords:device', id);
  }
  return id;
}

export const formatSeconds = (ms: number) => `${Math.ceil(ms / 1000)}`;
