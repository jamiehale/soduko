# Design

## Context

- `useGame` derives `isSolved` from the board each render. `useTimer` stops when `isSolved` turns true: the counting effect's cleanup adds the last part-second, then a `stop` action lands, so the final `elapsed` and `stopped: true` arrive together in the next render.
- `stopped` is saved under `soduko-timer` and only `restart` clears it (New Game, Reset). That already gives "once per game": it is the timer's own record that this game has been solved.
- The game save (`soduko`) holds only `{ board, history, future }`. It does not know the puzzle string or whether it was stock or custom; the given cells of the board are the puzzle.
- `MiniPuzzle` takes an 81-character puzzle string and is already used in `NewGameDialog`.
- The word "history" already means a game's undo/redo stacks (`Game.history`). The new list is the **solve history**, and one entry a **solved game** (GLOSSARY.md).

## Goals / Non-Goals

**Goals:**
- Record each solved game once, with the timer's final time.
- Keep the solve history apart from the game save, so New Game and Reset never touch it.
- No change to the `soduko` or `soduko-timer` formats.

**Non-Goals:**
- Deleting solved games or clearing the solve history.
- Stats (best time, averages), sorting, or filtering.
- Starting a game again from a solved game.
- Storing which stock puzzle number it was, or the player's final board.
- A cap on the number of solved games. Each is about 150 bytes, so thousands fit in local storage.

## Decisions

### A solved game's shape

```ts
type PuzzleSource = 'stock' | 'custom';
type SolvedGame = { solvedAt: number; puzzle: string; source: PuzzleSource; elapsed: number };
```

`solvedAt` is `Date.now()` in ms, like `elapsed`; formatting waits until display so the locale and time zone are the viewer's. `puzzle` is the 81-character string (`1`–`9`, `.`), the same form `MiniPuzzle` and the stock list use. `source` is worked out once, when the game is solved, so the entry stays the same if the stock list ever changes.

Types go in `src/types.ts`.

### Puzzle and source come from the board

`puzzleFromBoard(board)` in `src/util/board.ts` maps given cells to their digit and every other cell to `.`. `puzzleSource(puzzle)` (new `src/util/puzzle.ts`) returns `'stock'` when a stock puzzle has the same given values, comparing through `decode` so a `0` in either string still matches.

Alternative: save how the game was started in the game save. Rejected (decided with the user): it needs a new field in `soduko` and a fallback for older saves, and the only case it gets "more right" is a custom puzzle typed identical to a stock one.

### `useSolveHistory` hook

`src/hooks/solve-history.ts` owns the list under the key `soduko-solve-history`, newest first. It returns `{ solvedGames, addSolvedGame }`; `addSolvedGame` prepends. Loading validates with an `isSolvedGame` type guard, like `isSavedTimer`: anything that is not an array becomes `[]`, and entries that fail the guard are dropped. Saving is wrapped in `try`, like `saveTimer`.

The pure parts (`parseSolveHistory(raw)` and `withSolvedGame(list, entry)`) are exported for unit tests.

### When to record: the timer's stop

`App.tsx` records in an effect that watches `timer.isStopped`. It keeps a ref of the previous value and records only on a `false → true` change, with `timer.elapsed` from that same render.

A second ref, `stopsOnLoad`, starts as `isSolved && !timer.isStopped` from the first render and skips the first such change. That covers a save from before the timer: the board loads solved with no saved time, so the timer loads running and stops on its first effect pass. Without it, that stop would record a 0:00 solved game for a game the player solved long ago. (Seeding the previous-value ref with `|| isSolved` does not work: the first effect pass overwrites it before the stop lands.)

Why the stop and not `isSolved` itself:
- `isSolved` flips back and forth with undo/redo; `stopped` flips to true once per game and only `restart` clears it. Watching it gives "one solved game per game" with no extra state.
- `elapsed` is final only after the stop lands. Recording on `isSolved` would read the time a part-second early.

Alternative: give `useTimer` an `onStop(elapsed)` callback. Rejected: the timer would need to know about the board's puzzle, or App would pass a closure that reads the board through a ref. The effect in App keeps the timer unaware of the solve history.

### History button in the timer row

`Timer` gains an `onHistory` prop and draws an `IconButton` (`HistoryIcon`, `aria-label="History"`, `data-testid="history"`) at the left; the row becomes `justify-content: space-between`. It stays enabled while paused or stopped. Decided with the user over a fourth icon in the control row, which is already full at `size={4}`.

### History dialog

`src/HistoryDialog.tsx`, an MUI `Dialog` with `scroll="paper"` so the list scrolls inside `DialogContent` while the title and the Close button stay put. Each solved game is a row (`data-testid="solved-game"`): left, a column with the date and time (`toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })`), the mark `Stock` or `Custom`, and `formatTime(elapsed)`; right, `<MiniPuzzle puzzle={…} />`. Rows are split by `Divider`s. An empty list shows `DialogContentText` "No solved games yet.". The row's React key is `solvedAt` plus its index, since two solves can share a millisecond only in tests.

`showHistory` joins `isDialogOpen` in `App.tsx`, so the timer holds and keys are ignored with no further work.

### Tests

- Unit: `puzzleFromBoard`, `puzzleSource` (stock, custom, `0` vs `.`, no givens), `parseSolveHistory` (missing, bad JSON, non-array, bad entries dropped), `withSolvedGame` (prepends).
- E2E `e2e/solve-history.spec.ts`: one test per `solve-history` scenario, using `page.clock` for times and a fixed `locale: 'en-US'` and `timezoneId` for the entry text. `e2e/helpers.ts` `open()` gains an optional `solveHistory` seed and a `savedSolveHistory(page)` reader. A board one value from solved is seeded with `SOLUTION` minus a cell.
- E2E additions in `game-timer.spec.ts` ("History dialog"), `cell-selection.spec.ts` ("Digit while History is open"), `app-help.spec.ts` ("Solve history explained").
- Visual: existing baselines change (the new button); add screenshots of the History dialog with a few solved games and empty.

## Risks / Trade-offs

- [The recording effect misses or doubles a solve when React batches the stop differently] → The effect lives in a component, so no unit test reaches it; the e2e "Undo and solve again", "Reload a solved game", and "Solved save from an earlier release" scenarios pin the edges.
- [Two tabs on the same origin each write the whole list and one overwrites the other's new entry] → Accepted; the game save already has the same last-writer-wins behaviour.
- [Locale-formatted dates make the e2e text depend on the browser] → Tests set `locale` and `timezoneId`; the visual screenshots seed fixed `solvedAt` values.
- [A long history makes the dialog slow to open, with one `MiniPuzzle` of 81 cells per entry] → Fine for hundreds; revisit with virtualization only if it is felt.

## Migration Plan

No migration: the new key starts empty. Rollback by reverting; the extra key is left in local storage and ignored.
