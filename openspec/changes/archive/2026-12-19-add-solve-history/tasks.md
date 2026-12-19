# Tasks

## 1. Puzzle helpers and types

- [x] 1.1 Add `PuzzleSource` and `SolvedGame` to `src/types.ts`; verify `npm run typecheck` passes
- [x] 1.2 Add `puzzleFromBoard(board)` to `src/util/board.ts` (given digit, else `.`) with tests in `src/util/__tests__/board.test.ts` for a board with givens and player values, and one with no givens; verify `npx vitest run src/util/__tests__/board.test.ts` passes
- [x] 1.3 Add `puzzleSource(puzzle)` in `src/util/puzzle.ts`, comparing decoded given values against `src/puzzles/top95.ts`, with tests in `src/util/__tests__/puzzle.test.ts` for stock puzzle 1, the same puzzle with `0` blanks, a custom puzzle, and an all-blank puzzle; verify `npx vitest run src/util/__tests__/puzzle.test.ts` passes

## 2. Solve history storage

- [x] 2.1 Add `src/hooks/solve-history.ts` with `isSolvedGame`, `parseSolveHistory(raw)`, `withSolvedGame(list, entry)`, and `useSolveHistory()` returning `{ solvedGames, addSolvedGame }`, loading and saving under `soduko-solve-history` in `try` blocks; test in `src/hooks/__tests__/solve-history.test.ts` that missing, bad-JSON, and non-array data give `[]`, bad entries are dropped, and `withSolvedGame` prepends; verify `npx vitest run src/hooks/__tests__/solve-history.test.ts` and `npm run typecheck` pass

## 3. Record solved games

- [x] 3.1 In `App.tsx`, call `useSolveHistory`, and add an effect on `timer.isStopped` with a previous-value ref that starts at `timer.isStopped || isSolved`; on `false → true` add `{ solvedAt: Date.now(), puzzle: puzzleFromBoard(board), source: puzzleSource(…), elapsed: timer.elapsed }`; verify `npm run typecheck` and `npm run lint` pass
- [x] 3.2 Extend `e2e/helpers.ts`: an optional `solveHistory` seed in `open()` (first load only, like `seedTimer`) and `savedSolveHistory(page)`; add `e2e/solve-history.spec.ts` covering the "Solving a game adds a solved game", "One solved game per game", "Stock or custom", and "Solve history is saved" scenarios by reading `savedSolveHistory`; verify `npx playwright test e2e/solve-history.spec.ts` passes

## 4. History button and dialog

- [x] 4.1 Add the `HistoryIcon` button (`aria-label="History"`, `data-testid="history"`, enabled while paused or stopped) at the left of `Timer`, with an `onHistory` prop, and make the row `space-between`; check in `npm start` that the timer stays right-aligned to the board
- [x] 4.2 Add `src/HistoryDialog.tsx` (title "History", `scroll="paper"`, rows with `data-testid="solved-game"` showing medium date and short time, `Stock`/`Custom`, `formatTime(elapsed)`, and a `MiniPuzzle`; "No solved games yet." when empty; Close button); in `App.tsx` add `showHistory` state, include it in `isDialogOpen`, and render the dialog; verify `npm run typecheck` and `npm run lint` pass
- [x] 4.3 Add the "History button" and "History dialog lists solved games" scenarios to `e2e/solve-history.spec.ts` (fixed `locale: 'en-US'` and `timezoneId`, seeded solve histories for order, entry text, 30-entry scroll to the oldest, empty, Close, open while paused); add "History dialog" to `e2e/game-timer.spec.ts` and "Digit while History is open" to `e2e/cell-selection.spec.ts`; verify `npx playwright test e2e/solve-history.spec.ts e2e/game-timer.spec.ts e2e/cell-selection.spec.ts` passes

## 5. Help and docs

- [x] 5.1 Add a Help dialog paragraph saying the history button lists the puzzles you have solved, when each was solved, and how long each took; add "Solve history explained" to `e2e/app-help.spec.ts` and verify it passes
- [x] 5.2 Update CLAUDE.md: glossary table rows for **solved game** (`SolvedGame`, `PuzzleSource`) and **solve history** (`useSolveHistory`, `solvedGames`, `HistoryDialog`), the hook list (`solve-history.ts`), the `localStorage` keys note (`soduko-solve-history`), and the Layout note on the timer row's history button; verify the names match the code

## 6. Visual baselines and release

- [x] 6.1 In `e2e/visual.spec.ts`, add History dialog screenshots (three seeded solved games with fixed `solvedAt`, one Stock and two Custom; and empty); regenerate with `npx playwright test e2e/visual.spec.ts --update-snapshots=all`, review each PNG to confirm the only change to existing ones is the history button in the timer row, and verify `npm run test:e2e` passes
- [x] 6.2 Bump `package.json` version to 0.15.0 and verify `npm run typecheck`, `npx vitest run`, `npm run lint`, and `npm run build` all pass

## Workflow follow-up

- Post before/after screenshots to the PR with the `pr-screenshots` skill.
- Archive the change after the PR merges.
