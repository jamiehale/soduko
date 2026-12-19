# Proposal

## Why

The Stock list in the New Game dialog shows 95 puzzles with nothing to tell which ones the player has already solved. The solve history now records every solved puzzle, so the list can show it and the player can pick one they haven't done.

## What Changes

- Each stock puzzle in the Stock tab's list that has a solved game in the solve history shows "Solved" and the day it was last solved (for example `Solved Dec 19, 2026`), with no time of day.
- A stock puzzle solved more than once shows the most recent day.
- A stock puzzle counts as solved whenever a solved game has the same given values, including one started from the Custom tab (which the solve history already marks Stock).
- Unsolved stock puzzles look as they do today.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `puzzle-loading`: adds a requirement that each solved stock puzzle in the Stock list shows "Solved" and the day it was last solved.

## Impact

- `src/NewGameDialog.tsx` takes the solved games and renders the mark per stock puzzle.
- `src/App.tsx` passes `solvedGames` to `NewGameDialog`.
- A small pure helper (in `src/util/puzzle.ts`) maps each stock puzzle to its latest solve time, with unit tests.
- `e2e/puzzle-loading.spec.ts` gains scenarios; `e2e/visual.spec.ts` gains a stock-list screenshot with solved puzzles. Existing baselines should not change, since an empty solve history shows no marks.
- No change to the saved formats.
