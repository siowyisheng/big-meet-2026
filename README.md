# Genshin Big Meet 2026

Small pages for running the activities at Genshin Big Meet 2026. See `CONTEXT.md` for the vocabulary.

| Path | What |
| --- | --- |
| `/` | Hub: links to every Activity, and the Teyvat Circuit Standings at the side (below the Activities on phones). Press **Edit** under the Standings to add, rename, reorder or remove people and change their Primogems; the first edit sets a passcode, asked once per device |
| `/codenames` | Codenames Board, for the shared laptop. Drag Cover Tiles from the tray onto Word Cards; drag them back or right-click to remove |
| `/codenames/key` | Codenames Key, for the Spymasters' phones. Always shows the live Game's Key and refreshes every 3 s |
| `/trapwords` | Teyvat Trapwords TV board, for the laptop on the TV: the four Floors, whose Turn it is, timer and guesses, the reveal after each Turn, timer length and New Game |
| `/trapwords/mondstadt`, `/trapwords/liyue` | Team Rooms, for phones: write Traps for the other team's Secret Word, judge their Turn, become your team's Cluegiver |
| `/jeopardy` | Genshin Jeopardy TV, for the laptop on the TV. The Host picks Clues, presses START, and judges CORRECT / WRONG. Keys: Space = START, C = CORRECT, W = WRONG, Esc = back to the board. Right-click a used tile to re-open it; hover a Score to adjust it |
| `/jeopardy/buzz` | Buzzer, for each Contestant's phone |
| `/fontaine` | Fontaine Betting Battle TV, for the laptop on the TV. The Host moves each step on with the big button (or Space): Show Question, Show Guesses, Lock Bets, Reveal Answer, Next Question. Skip or Replace the Question while Guesses are open. Undo, New Game, and hover a Stash to adjust it |
| `/fontaine/play` | Fontaine Betting Battle phones: enter a Guess, then place two Bet Markers and stack Mora on them |
| `/fontaine/author` | Write the Questions and their whole-number Answers, behind a passcode (the first visit sets it). Each Battle plays the next 7 unplayed Questions, top to bottom |
| `/jeopardy/author` | Write the Clues, behind a passcode. The first visit sets the passcode. Each Clue is text, an image or audio. Upload a file or paste a URL. Saves as you type |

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
3. For Jeopardy uploads: **Storage** → **Create Database** → **Blob**, and connect it to the project. This adds `BLOB_READ_WRITE_TOKEN`. Without it, the author page can still use pasted image and audio URLs.
4. Redeploy. The Board's tray hint stops saying "server store not set up" once it works.

## Editing

- Word List: `src/activities/codenames/wordList.ts` (Trapwords draws its Secret Words from `TRAPWORDS_WORDS`, the simpler Genshin words in the same file) (keep 300 one-word Genshin + 100 everyday, or update the test).
- Cover Tile art: `public/art/codenames/`, mapped in `src/activities/codenames/coverTiles.ts`. Images are from the Genshin Impact Fandom wiki; all characters and art belong to HoYoverse. Fan use only.
- Jeopardy Categories and art: Category names start in `src/activities/jeopardy/clues.ts` and can be renamed on `/jeopardy/author`. Art is in `public/art/jeopardy/`.
- Player Name: set once per phone and shared by every Activity (`src/shared/player.ts`). Change it from the Hub.
- New Activity: add a page under `src/activities/`, a route in `src/main.tsx`, and an entry in `ACTIVITIES` in `src/hub/Hub.tsx`.
