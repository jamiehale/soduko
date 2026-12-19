# Proposal

## Why

Players want to see how long a puzzle takes them. A timer is only fair if it stops when they step away, and pausing must hide the board, or a player could pause and keep solving.

## What Changes

- A timer above the board shows the game's playing time (`m:ss`, `h:mm:ss` from one hour), with a pause button beside it.
- The timer starts from 0:00 when the player starts a stock or custom puzzle or resets the board.
- The timer stops for good when the board is solved. Undoing after that does not restart it; only Reset or a new game does.
- Clicking pause makes the game paused: the timer stops, the cells are blurred, and the board ignores keys and clicks. Clicking resume (the same button) or the blurred board ends the pause.
- The game pauses itself when the tab is hidden (`visibilitychange`) or the window loses focus (`blur`), for example when the player switches tab, window, or app. It does not resume by itself.
- The timer also stops while a dialog is open, and starts again when the dialog closes. The board is not blurred for that, since the dialog covers it.
- The playing time is saved in local storage. A game with time on the clock loads paused.
- "Paused" in GLOSSARY.md widens from "a dialog is open" to also cover the player's pause and the page's auto-pause.
- The Help dialog explains the timer and pause.

## Capabilities

### New Capabilities

- `game-timer`: the timer, when it runs, starts, and stops, the pause button, auto-pause, the blurred paused board, and saving the time.

### Modified Capabilities

- `board-editing`: "A paused game ignores board keys" covers the player's pause and auto-pause, not only open dialogs.
- `cell-selection`: "A paused game ignores selection and highlight keys" covers the same wider paused state.
- `app-help`: "Help dialog" gains a scenario that the timer and pause are explained.

## Impact

- New `src/hooks/timer.ts` (`useTimer`) and a `Timer` component; `App.tsx` wires it to New Game, Reset, the solved state, open dialogs, and window events; `Board.tsx` gets a blurred paused style.
- New local-storage key `soduko-timer`. The `soduko` game save does not change, so no migration. Saves without the new key load with 0:00 and a running timer.
- `HelpDialog.tsx` text, `GLOSSARY.md`, and the CLAUDE.md glossary table.
- New `e2e/game-timer.spec.ts`; visual baselines change because the timer row adds height above the board.
- Version bump to 0.14.0.
