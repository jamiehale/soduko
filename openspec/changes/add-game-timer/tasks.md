# Tasks

## 1. Time format and timer reducer

- [x] 1.1 Add `formatTime(ms)` in `src/util/time.ts` (`m:ss` under an hour, `h:mm:ss` from one hour, rounded down to whole seconds) with tests in `src/util/__tests__/time.test.ts` for 0, 59.9s, 75s, 59:59, and 1:02:03; verify `npx vitest run src/util/__tests__/time.test.ts` passes
- [x] 1.2 Add `timerReducer` and its action helpers (`tick`, `pause`, `resume`, `restart`, `stop`) in `src/hooks/timer.ts`, with types in `src/types.ts`; cover in `src/hooks/__tests__/timer.test.ts` that `pause`/`resume`/`tick` do nothing while stopped, `restart` clears `stopped` and `paused`, and the initial state is paused only when saved time is above zero and not stopped; verify `npx vitest run src/hooks/__tests__/timer.test.ts` and `npm run typecheck` pass

## 2. useTimer hook

- [x] 2.1 Add `useEventListener(target, type, handler)` beside `useWindowEvent` in `src/hooks/window-event.ts`, keeping `useWindowEvent` as the `window` case, and verify `npm run typecheck` passes with `document`/`'visibilitychange'` and the existing `keydown` use
- [x] 2.2 Add `useTimer({ isSolved, isHeld })` in `src/hooks/timer.ts`: load and save `{ elapsed, stopped }` under `soduko-timer`, count with a 1-second interval measured by `Date.now()` (adding the part-second on cleanup), stop when `isSolved` turns true, and pause on window `blur` and on `visibilitychange` to hidden; verify `npm run typecheck` and `npm run lint` pass

## 3. Wire the timer into the app

- [x] 3.1 Add a `Timer` component (time with `data-testid="timer"` in tabular numbers, pause/resume `IconButton` with `data-testid="pause"`, aria-labels "Pause"/"Resume", disabled when stopped) and place it as a right-aligned `Stack` item between the header and the board in `App.tsx`
- [x] 3.2 In `App.tsx`, call `restart` from `handleNewGame` and `handleReset`, pass `isHeld` as the open-dialog state, make `isPaused` cover the timer pause too, cancel auto-set on pause, and disable fill marks, undo, and redo while paused
- [x] 3.3 Give `Board` an `isPaused` prop and an `onResume` handler: blur the cells by 12px and cover them with a transparent overlay that resumes on click; check by eye in `npm start` that no digit or pencil mark can be read while paused
- [x] 3.4 Add `e2e/game-timer.spec.ts` covering each `game-timer` scenario with `page.clock` (display format, start on stock/custom/Reset, cancelled dialog keeps time, stop on solve and stay stopped after undo, pause and resume by button and by clicking the board, blur and disabled controls, auto-pause from `blur` and from `visibilitychange` with an overridden `document.visibilityState`, dialogs hold the timer, focus lost behind a dialog, reload mid-game, reload solved, save with no timer key); extend `e2e/helpers.ts` `open()` with an optional saved timer; verify `npx playwright test e2e/game-timer.spec.ts` passes
- [x] 3.5 Add the "Player paused" scenario to `e2e/board-editing.spec.ts` and the "Escape while player paused" scenario to `e2e/cell-selection.spec.ts` under their "while the game is paused" groups; verify `npx playwright test e2e/board-editing.spec.ts e2e/cell-selection.spec.ts` passes

## 4. Help, glossary, and docs

- [x] 4.1 Add a Help dialog paragraph saying the timer stops when the puzzle is solved, the pause button pauses the game and blurs the board, and the game pauses itself when the player switches to another tab, window, or app; add the "Timer explained" test to `e2e/app-help.spec.ts` and verify it passes
- [x] 4.2 Update `GLOSSARY.md` (widen **Paused**, add **Timer**) and the CLAUDE.md glossary table, architecture hook list (`timer.ts`), and the `localStorage` note (`soduko-timer`); verify the terms match those in the specs and on screen

## 5. Visual baselines and release

- [x] 5.1 In `e2e/visual.spec.ts`, install and pause Playwright's clock before each screenshot so the timer reads `0:00`, and add screenshots of a paused board and a solved timer; regenerate with `npx playwright test e2e/visual.spec.ts --update-snapshots=all`, review each PNG to confirm the only change to existing ones is the new timer row, and verify `npm run test:e2e` passes
- [x] 5.2 Bump `package.json` version to 0.14.0 and verify `npm run typecheck`, `npx vitest run`, `npm run lint`, and `npm run build` all pass

## Workflow follow-up

- Post before/after screenshots to the PR with the `pr-screenshots` skill.
- Archive the change after the PR merges.
