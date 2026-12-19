# Proposal

## Why

The timer shows how long the current game takes, but the time is lost as soon as the player starts another game. Players want to look back at the puzzles they have solved and how long each one took.

## What Changes

- When the player solves a game, the app adds a solved game to the solve history: the date and time it was solved, its puzzle, whether the puzzle was stock or custom, and the time on the timer.
- A game adds at most one solved game. Undoing and solving again does not add another; Reset or a new game starts a game that can add one.
- A puzzle counts as stock when it matches one of the 95 stock puzzles, and as custom otherwise. The game save does not change.
- The solve history is saved in local storage under its own key, apart from the game, so it survives new games, resets, and reloads.
- A history icon button at the left end of the timer row opens a "History" dialog. It lists solved games newest first, each with its date and time, a mini puzzle, a Stock or Custom mark, and its time. The list scrolls when it is longer than the dialog. With no solved games it says so.
- The History dialog holds the timer and the game ignores board keys while it is open, like the other dialogs.
- The Help dialog mentions the history button.
- GLOSSARY.md gains **solved game** and **solve history** (done during planning).

## Capabilities

### New Capabilities

- `solve-history`: recording a solved game when the board is solved, what a solved game holds, saving the solve history, and the History button and dialog.

### Modified Capabilities

- `game-timer`: "Open dialogs stop the timer" includes the History dialog.
- `cell-selection`: "A paused game ignores selection and highlight keys" includes the History dialog in its list of dialogs.
- `app-help`: "Help dialog" gains a scenario that the history button is explained.

## Impact

- New `src/hooks/solve-history.ts`, a `HistoryDialog` component, and small pure helpers (puzzle string from a board, stock lookup) in `src/util/`. `App.tsx` records the solved game and opens the dialog; `Timer.tsx` gains the history button.
- New local-storage key `soduko-solve-history`. The `soduko` and `soduko-timer` saves do not change, so no migration.
- `HelpDialog.tsx` text, the CLAUDE.md glossary table and architecture notes.
- New `e2e/solve-history.spec.ts`; visual baselines change because the timer row gains a button, plus new History dialog screenshots.
- Version bump to 0.15.0.
