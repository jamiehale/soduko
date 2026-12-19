# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Sudoku *helper* (not a solver or generator), served at soduko.me (deployed by GitHub Actions; see CI and deployment below). Vite with React 19, MUI 9 (`@mui/material`, Emotion engine), and styled-components 6. TypeScript with `strict: true`; `tsc` only type-checks, and Vite strips the types when it builds.

## Commands

Use npm (`package-lock.json`); Node version is pinned in `.nvmrc`.

- `npm start` — Vite dev server on http://localhost:3000
- `npm run build` — production build into `build/` (not Vite's default `dist/`; the deploy serves `build/`)
- `npm run preview` — serve the production build on :3000
- `npm test` — Vitest (watch mode in a terminal; runs once when `CI` is set)
- `npx vitest run` — unit tests once
- `npx vitest run src/hooks/__tests__/board.test.ts` — single unit test file
- `npx vitest run -t "name of test"` — unit tests matching a name
- `npm run lint` — ESLint 9 flat config (`eslint.config.ts`, loaded through `jiti`) with `typescript-eslint`, tuned to match the old CRA `react-app` rules. Stays on ESLint 9 until `eslint-plugin-react` supports ESLint 10
- `npm run typecheck` — `tsc -b` over `tsconfig.json`, which references one project per environment: `tsconfig.app.json` (`src/`), `tsconfig.e2e.json` (`e2e/`), `tsconfig.node.json` (the config files). Emits nothing; build info goes to `node_modules/.tmp/`
- `npm run test:e2e` — Playwright behavior + visual suite (Chromium); starts the dev server itself or reuses one already on :3000
- `npx playwright test e2e/board-editing.spec.ts` — single e2e spec; add `-g "test name"` to filter
- `npx playwright test --update-snapshots=all` — regenerate visual baselines. Plain `--update-snapshots` rewrites only failing screenshots, so it can keep a stale image. Only for an intended visual change or a confirmed environment-only diff (font/OS update); review the new PNGs and say why in the commit.

Source files containing JSX use `.tsx`; the rest use `.ts`. `package.json` sets `"type": "module"`, so every file uses `import`/`export`. The configs are TypeScript: `vite.config.ts` (Vite and Vitest), `playwright.config.ts`, `eslint.config.ts`.

## Tests

- **Unit** (`src/**/__tests__/`): pure `src/util/` functions, the exported `boardReducer`/`selectionReducer`, and `useGame`/`useHighlight` (plain functions, called directly). They use Vitest globals (`describe`/`it`/`expect`); none need a DOM, so Vitest runs in the `node` environment. Tests are type-checked like the app, so test data must be valid cells and actions.
- **E2E** (`e2e/*.spec.ts`): one spec per capability in `openspec/specs/`, plus `visual.spec.ts` (screenshots in `e2e/visual.spec.ts-snapshots/`, Linux/Chromium-specific; Playwright names the folder after the spec file, so renaming the spec means moving the folder with `git mv`). Screenshots compare with a per-pixel `threshold` of 0.05 (`playwright.config.ts`); Playwright's default 0.2 can't tell the peer (`#ddf`) and related (`#ffff44`) backgrounds from white. `maxDiffPixels` is 0, so any differing pixel fails: one changed digit is about 44 pixels, too few for a ratio-based tolerance to catch. These are the regression gate for dependency upgrades and must not depend on React/MUI internals.
- DOM hooks for tests: `data-testid="board"`, `data-cell="<index>"` on each cell, and `data-testid` `help`/`undo`/`redo`/`history` on the icon buttons, and `solved-game`/`mini-puzzle` in the History dialog. Keep them when refactoring components.
- `e2e/helpers.ts` seeds a game by writing the saved-game format to `localStorage` before load (`open(page, puzzle, { values, marks, history, future, timer, solveHistory })`; `timer` seeds `soduko-timer`, `solveHistory` seeds `soduko-solve-history` as a list or raw text; `savedSolveHistory(page)` reads it back) and reads cell value/marks/colors from the DOM. Assert highlight state through computed colors.
- `e2e/fixtures/saved-game-v0.2.2.json` is a real v0.2.2 save; never regenerate it. `e2e/capture-fixture.ts` exists only to capture fixtures for future formats; run it with `node e2e/capture-fixture.ts <name>` against `npm start` (Node strips the types, so it uses only erasable syntax).

## CI and deployment

- **`.github/workflows/ci.yml`** runs on every pull request except docs-only ones (the same `paths-ignore` list as `deploy.yml`) and is also called by the deploy workflow. It runs `npm ci`, `npm run typecheck`, `npx vitest run`, `npm run lint`, `npm run build`, and `npm run test:e2e`, then uploads `build/` as the `build` artifact (and the Playwright report on failure). Node comes from `.nvmrc`. It is pinned to `runs-on: ubuntu-24.04` because the visual baselines pass there; moving to a newer image is a deliberate change that needs the visual suite checked first.
- **`.github/workflows/deploy.yml`** runs on push to `main` and by hand (`workflow_dispatch`). Pushes that touch only `openspec/**`, `.claude/**`, `README.md`, `CLAUDE.md`, or `GLOSSARY.md` don't deploy (`paths-ignore`); a push that also touches anything else does. It runs CI, then deploys that exact `build` artifact without rebuilding, against the `production` environment (only `main` may deploy). Deploys queue; they never overlap.
- **Hosting:** a Cloudflare Worker with static assets, configured in `wrangler.jsonc` (no script; `assets.directory` is `./build`). The deploy job checks out only `wrangler.jsonc` and runs `wrangler deploy` through `cloudflare/wrangler-action`. Wrangler's version is pinned in `deploy.yml`, not in `package.json`; deploy by hand with `npx wrangler@<that version> deploy` after `npm run build`. Each deploy replaces the whole site at once.
- **Domain:** `soduko.me` is the Worker's custom domain (`routes` in `wrangler.jsonc`), and its DNS is in Cloudflare. `workers_dev` is off and `www` redirects to the root (a Cloudflare Redirect Rule), so the site has one origin: saved games (and the timer and solve history) live in `localStorage`, which is per origin.
- **Environment `production`:**
  - secret: `CLOUDFLARE_API_TOKEN` (limited to the account and the `soduko.me` zone: Workers Scripts Edit, Workers Routes Edit)
  - variable: `CLOUDFLARE_ACCOUNT_ID`
- **Rehearsal:** `npx wrangler@<pinned> deploy --dry-run` after a build reads the config and lists the assets without uploading.
- **Rollback:** revert the commit on `main`; the push redeploys the previous build. For an instant rollback, roll back to the previous version in the Cloudflare dashboard (or `wrangler rollback`), then still revert on `main`.
- **PR screenshots:** for UI changes, the `pr-screenshots` skill (`.claude/skills/pr-screenshots/`) posts a before/after table to the PR. Images live on the orphan `pr-screenshots` branch, which nothing deploys or merges.

## Glossary

`GLOSSARY.md` defines the domain words. Use them in specs, code, tests, on-screen text, and docs. This table maps each term to its names in code; add a row when you add a term there.

| Term | In code |
|---|---|
| puzzle | `puzzle`, `stockPuzzle`, `customPuzzle`, `MiniPuzzle`, `PuzzleEntry` (one decoded entry) |
| board | `board`, `Board` |
| cell | `cell`, `Cell`, index `0`–`80` |
| given cell, given value | `type: 'given'`, `isGivenCell`, `GivenCell` (type and component) |
| player cell, player value | `type: 'player'`, `isPlayerCell…`, `PlayerCell` (type and component), `PlayerCellWithValue`, `PlayerCellWithMarks` |
| value | `value` (a number) |
| pencil marks | `marks`, `value` as an array |
| struck mark | `strikes`, `setStrike`, `cellHasStrike` |
| row, column, box | `rowFromCount`, `columnFromCount`, `boxFromCount` |
| peer style | `'peer'`, `HighlightLevel`, `Highlight` (`highlightRows`, `highlightColumns`, `highlightBoxes`) |
| highlighted digit | `highlightValue` |
| digit highlight | `highlightDigit` |
| related | `'related'`, `HighlightLevel` |
| conflict | `errorCells` |
| auto-set | `useAutoSet`, `startAutoSet`, `cancelAutoSet` |
| trigger box | `box` in `useAutoSet`'s `start` |
| box single | `findBoxSingles` |
| bulk set | `nextBulkSet`, `setCellValues`, `'setMany'`, `Placement` |
| cascade | the `step` loop in `hooks/auto-set.ts` |
| selection | `selectedCells`, `SelectionState`, `SelectionAction` |
| game | `{ board, history, future }`, `Game`, `BoardAction` |
| paused | `isPaused`, `paused` in `useTimer` |
| timer | `useTimer`, `timerReducer`, `Timer` |
| solved game | `SolvedGame`, `PuzzleSource`, `puzzleSource` |
| solve history | `useSolveHistory`, `solvedGames`, `addSolvedGame`, `HistoryDialog` |

## Architecture

**Types.** `src/types.ts` holds the domain types (`Cell`, `Board`, `Game`, `BoardAction`, `SelectionState`, …) that the utils, hooks, and components share. `isGivenCell`, `isPlayerCell`, `isPlayerCellWithValue`, and `isPlayerCellWithMarks` are type guards, so callers narrow `value` without casts. An `as` cast needs a comment saying why.

**Board model.** A board is a flat array of 81 cells, indexed row-major (`row * 9 + column`). `src/util/board.ts` provides `rowFromCount`/`columnFromCount`/`boxFromCount` to derive position from an index. A cell is `{ type, value }`:
- `type: 'given'` — a given cell, populated from the puzzle; `value` is a number; immutable.
- `type: 'player'` — a player cell; `value` is either a number (a player value) or an array of pencil marks (sorted, unique). An empty player cell may also carry `strikes`, its struck marks (sorted, unique, never overlapping its pencil marks). The key is absent when there are none, so older saves need no migration; setting a value drops it.

Saves from before v0.4.0 used `'puzzle'`/`'user'`; `migrateSavedGame` (`src/util/saved-game.ts`) converts them when the game loads.

`src/util/cell.ts` holds the cell predicates/transforms; `src/util/board.ts` holds pure board transforms (`boardWith…` functions). Setting a value toggles it (same value clears it) and clears that mark from related cells in the same row/column/box.

**Puzzle input.** `src/util/decoder.ts` turns an 81-char string (`.` or `0` for blanks, whitespace ignored) into an array of numbers and `'.'`, which `makeBoard` converts into a board of given and player cells. Stock puzzles are strings in `src/puzzles/top95.ts`.

**State lives in hooks (`src/hooks/`), wired together in `App.tsx`:**
- `board.ts` — `useReducer` holding `{ board, history, future }` for undo/redo (history/future are stacks of whole boards). Persisted to `localStorage` under key `soduko` via `local-storage.ts` (`useLocalStorage<T>`), so changes to the state shape affect saved games: convert old saves in `migrateSavedGame`. Exports action-creator helpers (`setCellValue(dispatch, …)`, `undo(dispatch)`, etc.) rather than raw dispatches.
- `selection.ts` — mouse down/drag/up selection of cell indices; clicking the single selected cell again deselects.
- `game.ts` — derives `isSolved` and `errorCells` (conflicts) from the board each render.
- `highlight.ts` — derives which rows/columns/boxes/value to highlight from the selection.
- `timer.ts` — `useTimer({ isSolved, isHeld })`: a reducer holding `{ elapsed, stopped, paused }`. It counts with a 1-second interval measured by `Date.now()`, stops when solved, pauses on window `blur` and on the page going hidden, and holds (without pausing) while `isHeld` (a dialog is open). Saves `{ elapsed, stopped }` to `localStorage` under `soduko-timer`, apart from the game; `paused` is not saved, but a game with time on the clock loads paused. `timerReducer` is exported for unit tests.
- `solve-history.ts` — `useSolveHistory()`: the solved games, newest first, saved to `localStorage` under `soduko-solve-history`, apart from the game. `App.tsx` adds one when `timer.isStopped` turns true (once per game, since only a new game or Reset clears `stopped`), skipping the stop of a solved save that had no saved time. The puzzle comes from the board's given cells (`puzzleFromBoard`), and Stock or Custom from matching the stock list (`puzzleSource` in `util/puzzle.ts`).
- `confirmation.ts` — generic confirm-before-action dialog state.
- `window-event.ts` — `useWindowEvent(type, handler)`, typed by the event name (`keyof WindowEventMap`): one `window` listener per event type, latest handler read from a ref. Drives the keyboard input.
- `logging-reducer.ts` — debug wrapper for reducers (not used by default).

**Input semantics** (in `App.tsx`'s `keydown` handler, via `useWindowEvent`): a digit with one selected cell sets its value; with multiple cells selected (or while still dragging) it toggles that pencil mark across them. Shift plus a digit (matched by `event.code`, so any layout works) toggles that struck mark across the selected cells, however many. With nothing selected, a digit highlights that digit as if a cell holding it were selected (`highlightDigit` in the selection state); the same digit again, Escape, or a press on a cell clears it. Escape clears the selection.

**Rendering:** `Board` → `Cell`, which delegates to `MarkedCell` for pencil marks; `hooks/border.ts` computes the thicker box borders. While the player or the page has paused the game, `Board` blurs its cells, draws them without highlight or conflict colors, and covers them with an overlay (`data-testid="resume-overlay"`) that resumes on click. `MiniPuzzle` is the read-only puzzle preview in `NewGameDialog`. Board colors and styling tokens come from `src/theme.ts` via styled-components' `ThemeProvider`; `src/styled.d.ts` gives `DefaultTheme` the type of that theme, so a misspelled color in a styled template fails `npm run typecheck`; layout and dialogs use MUI.

**Styling layers.** Two engines coexist: MUI renders with Emotion, and the app's own styles (including overrides of MUI `Typography` in `Header`, `Cell`, `MarkedCell`) use styled-components. `src/index.tsx` wraps the app in `StyledEngineProvider injectFirst`, which injects Emotion's styles first so styled-components rules win; removing it breaks the board's fonts and colors. Pass custom props to styled DOM elements as `$`-prefixed transient props (as `Cell` and `MarkedCell` do) or through a prop-stripping wrapper (as `MiniPuzzle` does) — styled-components 6 forwards unknown props to the DOM.

**MUI theme (`src/mui-theme.ts`).** The app was designed on Material-UI v4, and the visual baselines lock that look in. The theme restores v4 defaults that later MUI versions changed: indigo/pink palette, `inherit`-colored buttons, `standard` text fields, pink tab indicator with inherited tab text, `hover`-only link underline, v4 tab sizing (160px min width from `sm` up — it sets the New Game dialog's width), and v4 dialog spacing (`DialogContent` padding, 12px below each `DialogContentText`). Don't remove an override without checking the visual suite.

**Layout.** `App.tsx` centers a `Stack` whose children stretch to the board's width (so the subtitle right-aligns to the board); `Header` is a fragment, so it's wrapped in a `div` to stay one Stack item. The `Timer` row sits between the header and the board: the history button (`data-testid="history"`) on the left, the time and pause button (`data-testid` `timer` and `pause`) on the right. `HistoryDialog` lists solved games (`data-testid="solved-game"`) with a `MiniPuzzle` each (`data-testid="mini-puzzle"`). The control row is a `Grid` with three `size={4}` columns.

## Conventions

Code is written in a plain functional style: pure functions that return new values, built-in array and string methods (`map`, `filter`, `flatMap`, `with`, `toSorted`, `Set`), and `range` from `src/util/range.ts`. Functions take all their arguments at once, and the code uses no utility library.
