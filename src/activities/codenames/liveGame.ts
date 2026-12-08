// Reads and replaces the live Game. Uses the server store (/api/game) when it is
// available; otherwise falls back to this browser's localStorage, which still lets
// a Key tab on the same laptop follow along (handy for local development).
import { isGame, type Game } from './game';

const LOCAL_KEY = 'codenames:live-game';

export type Storage = 'server' | 'this-browser';

function readLocal(): Game | null {
  try {
    const value = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? 'null');
    return isGame(value) ? value : null;
  } catch {
    return null;
  }
}

async function callApi(init?: RequestInit): Promise<Game | null | undefined> {
  try {
    const res = await fetch('/api/game', { cache: 'no-store', ...init });
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return undefined;
    const body = (await res.json()) as { game?: unknown };
    return isGame(body.game) ? body.game : null;
  } catch {
    return undefined; // undefined = server store unavailable
  }
}

export async function fetchLiveGame(): Promise<{ game: Game | null; storage: Storage }> {
  const game = await callApi();
  if (game !== undefined) return { game, storage: 'server' };
  return { game: readLocal(), storage: 'this-browser' };
}

export async function publishGame(game: Game): Promise<Storage> {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(game));
  const saved = await callApi({
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(game),
  });
  return saved === undefined ? 'this-browser' : 'server';
}

/** Calls `onChange` when another tab of this browser publishes a Game. */
export function onLocalGameChange(onChange: () => void): () => void {
  const listener = (e: StorageEvent) => e.key === LOCAL_KEY && onChange();
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}
