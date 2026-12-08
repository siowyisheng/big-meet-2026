// The live Codenames Game, shared between the laptop (Board) and the Spymasters' phones (Key).
// Backed by Upstash Redis, added to the Vercel project from the Marketplace.
// Self-contained on purpose: Vercel compiles each file in /api on its own.
import { Redis } from '@upstash/redis';

const LIVE_GAME = 'codenames:live-game';
const KINDS = ['red', 'blue', 'neutral', 'assassin'];

function redis(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? new Redis({ url, token }) : null;
}

function isGame(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false;
  const g = value as Record<string, unknown>;
  return (
    typeof g.id === 'string' &&
    typeof g.createdAt === 'number' &&
    (g.startingTeam === 'red' || g.startingTeam === 'blue') &&
    Array.isArray(g.words) &&
    g.words.length === 25 &&
    g.words.every((w) => typeof w === 'string' && w.length <= 40) &&
    Array.isArray(g.key) &&
    g.key.length === 25 &&
    g.key.every((k) => KINDS.includes(k as string))
  );
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export async function GET(): Promise<Response> {
  const db = redis();
  if (!db) return json({ error: 'No store configured' }, 503);
  return json({ game: (await db.get(LIVE_GAME)) ?? null });
}

export async function PUT(request: Request): Promise<Response> {
  const db = redis();
  if (!db) return json({ error: 'No store configured' }, 503);
  const game = await request.json().catch(() => null);
  if (!isGame(game)) return json({ error: 'Not a valid Game' }, 400);
  await db.set(LIVE_GAME, game);
  return json({ game });
}
