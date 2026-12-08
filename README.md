# Genshin Big Meet 2026

Small pages for running the activities at Genshin Big Meet 2026. See `CONTEXT.md` for the vocabulary.

| Path | What |
| --- | --- |
| `/` | Hub: links to every Activity |
| `/codenames` | Codenames Board, for the shared laptop. Drag Cover Tiles from the tray onto Word Cards; drag them back or right-click to remove |
| `/codenames/key` | Codenames Key, for the Spymasters' phones. Always shows the live Game's Key and refreshes every 3 s |
| `/trapwords` | Teyvat Trapwords TV board, for the laptop on the TV: the four Floors, whose Turn it is, timer and guesses, the reveal after each Turn, timer length and New Game |
| `/trapwords/mondstadt`, `/trapwords/liyue` | Team Rooms, for phones: write Traps for the other team's Secret Word, judge their Turn, become your team's Cluegiver |

## Develop

```bash
npm install
npm run dev     # http://localhost:5173
npm test
```

`npm run dev` also serves `/api`. Without the Upstash variables set, the API answers "no store configured" and every page falls back to saving in the browser, so the pages only sync between tabs of one browser. To sync real devices locally, put `KV_REST_API_URL` and `KV_REST_API_TOKEN` for your Upstash database in your shell environment before `npm run dev`.

## Deploy on Vercel

1. Import this repository in Vercel. It detects Vite; no settings to change.
2. In the project, open **Storage** → **Create Database** → **Upstash for Redis** (free plan) and connect it to the project. This adds the `KV_REST_API_URL` and `KV_REST_API_TOKEN` environment variables.
3. Redeploy. The Board's tray hint stops saying "server store not set up" once it works.

## Editing

- Word List: `src/activities/codenames/wordList.ts` (Trapwords draws its Secret Words from `TRAPWORDS_WORDS`, the simpler Genshin words in the same file) (keep 300 Genshin + 100 everyday, or update the test).
- Cover Tile art: `public/art/codenames/`, mapped in `src/activities/codenames/coverTiles.ts`. Images are from the Genshin Impact Fandom wiki; all characters and art belong to HoYoverse. Fan use only.
- New Activity: add a page under `src/activities/`, a route in `src/main.tsx`, and an entry in `ACTIVITIES` in `src/hub/Hub.tsx`.
