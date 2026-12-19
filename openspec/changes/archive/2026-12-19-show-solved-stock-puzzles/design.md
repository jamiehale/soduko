# Design

## Context

`NewGameDialog` builds one `MenuItem` per stock puzzle in `src/puzzles/top95.ts`: the number on the left, a `MiniPuzzle` on the right. It gets no solve history today. `useSolveHistory` in `App.tsx` already holds `solvedGames` (newest first), and each `SolvedGame.puzzle` is the board's given values from `puzzleFromBoard` (`.` for blanks). `puzzleSource` in `src/util/puzzle.ts` already matches puzzles against the stock list by their decoded given values.

## Goals / Non-Goals

**Goals:**
- Mark solved stock puzzles in the list with the day of the latest solve.

**Non-Goals:**
- Filtering or sorting the list by solved state.
- Showing the solve time, the count of solves, or anything for custom puzzles.
- Changing the saved solve history format.

## Decisions

**Pass `solvedGames` into `NewGameDialog` as a prop.** `App.tsx` already owns the hook; calling `useSolveHistory` a second time in the dialog would read `localStorage` again and could disagree with App's state. A prop keeps one source.

**Match by decoded given values, not by `source`.** Add `lastSolvedAt(solvedGames)` to `src/util/puzzle.ts`, returning a `Map` from the normalized puzzle (the same `decode(...).join('')` that `puzzleSource` uses) to the largest `solvedAt`. The dialog looks up each stock puzzle's normalized form. Using `Math.max` rather than "first one found" keeps it right even if the list order were ever different. Filtering on `source === 'stock'` is not needed: a custom puzzle can't match a stock key.

**Format the day with `toLocaleDateString(undefined, { dateStyle: 'medium' })`.** It matches the date half of the History dialog's `dateStyle: 'medium', timeStyle: 'short'`, so both dialogs show the same day text (`Dec 19, 2026` in `en-US`), in the browser's time zone.

**Show the mark under the number.** The left column becomes the number with a small secondary-colored line `Solved Dec 19, 2026` below it (MUI `Typography` `variant="body2"`, `color="textSecondary"`, `data-testid="solved-mark"`). The `MiniPuzzle` stays on the right, so each row keeps its height (the mini puzzle is taller than two lines of text) and unsolved rows look as they do now.

**Leave the selected value as MUI renders it.** The closed select shows the chosen `MenuItem`'s children, so a solved puzzle's mark also shows in the field. That tells the player what they picked, and needs no `renderValue`.

## Risks / Trade-offs

- [The dialog's width is set by the 160px tabs, and the date line could widen the list] → The longest medium dates (`Sep 30, 2026` style) are short; check the stock-list screenshot and the field at phone width.
- [Normalizing 95 puzzles each time the dialog renders] → 95 short strings is trivial; compute the map once per render with `useMemo` on `solvedGames` if it shows up at all.
