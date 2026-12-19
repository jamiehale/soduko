# Design

## Context

- `App.tsx` computes `isPaused = showNewGame || showReset || showHelp` and the `keydown` handler returns early while it is true. Nothing else knows about pausing.
- `useBoard` keeps the game in a reducer and saves it to the `soduko` key with an effect after every change. `useGame` derives `isSolved` from the board on each render.
- New game and Reset run through `handleNewGame` and `handleReset` in `App.tsx`, both after their dialog confirms.
- `useWindowEvent` listens on `window`, typed by `WindowEventMap`.
- Every visual test is a full-page screenshot, and `e2e/helpers.ts` `open()` seeds only the `soduko` key.

## Goals / Non-Goals

**Goals:**
- One pure, unit-tested reducer owns the timer, like `boardReducer` owns the game.
- Time is measured from `Date.now()` differences, so a slow or throttled interval never loses or gains time.
- Existing e2e tests keep working without changes to how they seed games.

**Non-Goals:**
- Syncing the timer across two open tabs.
- Best times, history of times, or showing the time in "Solved".
- A keyboard shortcut for pause.

## Decisions

**Timer reducer in `src/hooks/timer.ts`.** State is `{ elapsed, stopped, paused }` (`elapsed` in milliseconds). Actions: `tick` (adds a measured number of ms), `pause`, `resume`, `restart`, `stop`. `timerReducer` is exported for unit tests, with action-creator helpers as in `board.ts`. `useTimer({ isSolved, isHeld })` returns `{ elapsed, isStopped, isPaused, pause, resume, restart }`, where `isHeld` is "a dialog is open". The timer counts when `!stopped && !paused && !isHeld`.
- Alternative: keep time inside `Game`. Rejected: `Game` is the board plus undo history, every tick would go through `boardReducer` and its save, and `migrateSavedGame` would need a new field.

**Counting.** While counting, an effect starts a 1-second `setInterval` and remembers `Date.now()`. Each tick dispatches `tick` with the time since the last mark. The effect's cleanup dispatches the part-second since the last mark, so pausing at 3.7s keeps 3.7s, not 3s. Ticks only add time; they never read the clock into state, so the reducer stays pure.

**Saving.** A separate `soduko-timer` key holds `{ elapsed, stopped }`, written by an effect when either changes (once a second while counting), like `useBoard` does. `paused` is not saved: the reducer's initial `paused` is `elapsed > 0 && !stopped`. That gives "loads paused" for a game with time on it, and lets saves from earlier releases (and e2e seeds, which write no timer key) load at 0:00 and running. A save that cannot be read falls back to `{ elapsed: 0, stopped: false }`.
- Alternative: always load paused when a saved game exists. Rejected: almost every e2e test seeds a game and clicks a cell; a blurred board would swallow those clicks.

**Stopping when solved.** An effect in `useTimer` dispatches `stop` when `isSolved` turns true and the timer isn't stopped. The cleanup of the counting effect adds the last part-second first, so the final time is exact. Nothing dispatches `resume` or un-stops except `restart`, which gives "stays stopped after undo". `pause` and `resume` do nothing while stopped.

**Restart.** `handleNewGame` and `handleReset` call `restart`, which sets `{ elapsed: 0, stopped: false, paused: false }`. Cancelling a dialog does not touch the timer.

**Auto-pause.** `useWindowEvent('blur', …)` pauses. Switching tabs and minimizing also blur the window in desktop browsers, but not always on mobile (app switch, screen lock), so `visibilitychange` pauses too when `document.visibilityState === 'hidden'`. `visibilitychange` fires on `document`, so `useWindowEvent` grows a target: `useEventListener(target, type, handler)` typed by the target's event map, with `useWindowEvent` kept as the `window` case. Pausing while already paused or stopped does nothing, so a blur behind a dialog just sets `paused`, and the board is blurred once the dialog closes.
- Alternative: resume on `focus`. Rejected by the player: a glance at another window should not count, and a resume they didn't ask for would show the board.

**Paused in `App.tsx`.** `isPaused` becomes `timer.isPaused || isDialogOpen` (with `isDialogOpen` the old expression), so the `keydown` guard covers both kinds without change. `pause` cancels auto-set, since nothing should change a board the player can't see. Fill marks, undo, and redo get `disabled={timer.isPaused}`.

**Blur and click to resume.** `Board` gets an `isPaused` prop. Its container gets `position: relative`, and the cells sit in an inner grid with a `$paused` transient prop that adds `filter: blur(12px)`; at 8px some given digits on the 50px cells could still be made out, and at 12px none can. Blur alone leaves the selection, highlight, and conflict colors readable as blobs, so while paused `Board` also draws every cell without them; the selection itself is kept and shows again on resume. While paused, a transparent overlay covers the board and calls `onResume` on click. The overlay keeps mouse events away from the cells, so the resume click can't start or end a selection.
- Alternative: ignore cell mouse events in `App` while paused. Rejected: the `mouseUp` after the resuming `mouseDown` would still reach the selection reducer.

**Timer display.** A `Timer` component shows the formatted time (`data-testid="timer"`, tabular numbers so it doesn't jiggle) and a pause/resume `IconButton` (`data-testid="pause"`, `PauseIcon` / `PlayArrowIcon`, `aria-label` "Pause" / "Resume", disabled when stopped). It goes in a new `Stack` item between the header and the board, right-aligned. `formatTime(ms)` lives in `src/util/time.ts`, rounds down to whole seconds, and gives `m:ss` or `h:mm:ss`.
- Alternative: put the timer in the control row's center column. Rejected: that column already swaps between fill marks and "Solved", and a 150px column is tight for time, pause, and fill marks.

**Glossary.** "Paused" becomes: "The state where the timer stops and the game ignores keyboard input: while a dialog is open, after the player clicks pause, or after the page loses focus. In the last two the board is blurred." Add **Timer** ("The playing time of the current game. It starts at 0:00 with each new game or reset and stops for good when the board is solved"). CLAUDE.md's table gets `timer` → `useTimer`, `timerReducer`, `Timer`, and "paused" changes from `isPaused (computed, never saved)` to `isPaused`, `paused` in `useTimer`.

## Risks / Trade-offs

- [Full-page screenshots now include a ticking timer] → the visual suite installs Playwright's clock and pauses it before each screenshot, so the timer always reads `0:00`. Every baseline changes once for the new row; review that only the row was added.
- [Playwright reports the overlay as intercepting clicks on `data-cell` elements] → the e2e test for resuming clicks the overlay (or the board's `data-testid`) rather than a cell. Other tests never pause, so they are unaffected.
- [Headless Chromium may not fire `blur` or change `visibilityState` on its own] → e2e tests dispatch `blur` on `window`, and override `document.visibilityState` and dispatch `visibilitychange`, through `page.evaluate`.
- [App re-renders once a second while the timer counts] → 81 cells re-rendering per second is cheap. If it shows up in profiles, move the interval into `Timer` and keep only committed time in `App`.
- [Saving once a second to local storage] → one small `setItem` per second; fine for local storage.
- [Two tabs on the same origin each write `soduko-timer`] → the last write wins, the same as the game save today.

## Migration Plan

No data migration: the `soduko` save is unchanged and a missing `soduko-timer` key means 0:00. Deploy as usual; rollback is a revert, which leaves an unused `soduko-timer` key behind.
