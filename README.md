# Genshin Big Meet 2026

Small pages for running the activities at Genshin Big Meet 2026. See `CONTEXT.md` for the vocabulary.

| Path | What |
| --- | --- |
| `/` | Hub: links to every Activity |
| `/codenames` | Codenames Board, for the shared laptop. Drag Cover Tiles from the tray onto Word Cards; drag them back or right-click to remove |
| `/codenames/key` | Codenames Key, for the Spymasters' phones. Always shows the live Game's Key and refreshes every 3 s |

## Develop

```bash
npm install
npm run dev     # http://localhost:5173
npm test
```

Locally there is no `/api`, so the live Game is saved in the browser only: open the Key in another tab of the same browser.

## Deploy on Vercel

1. Import this repository in Vercel. It detects Vite; no settings to change.
2. In the project, open **Storage** → **Create Database** → **Upstash for Redis** (free plan) and connect it to the project. This adds the `KV_REST_API_URL` and `KV_REST_API_TOKEN` environment variables.
3. Redeploy. The Board's tray hint stops saying "server store not set up" once it works.

## Editing

- Word List: `src/activities/codenames/wordList.ts` (keep 300 Genshin + 100 everyday, or update the test).
- Cover Tile art: `public/art/codenames/`, mapped in `src/activities/codenames/coverTiles.ts`. Images are from the Genshin Impact Fandom wiki; all characters and art belong to HoYoverse. Fan use only.
- New Activity: add a page under `src/activities/`, a route in `src/main.tsx`, and an entry in `ACTIVITIES` in `src/hub/Hub.tsx`.
