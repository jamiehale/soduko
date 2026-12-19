# Tasks

## 1. Latest solve per puzzle

- [x] 1.1 Add `lastSolvedAt(solvedGames)` to `src/util/puzzle.ts`, returning a `Map` from the normalized puzzle to the largest `solvedAt`; test in `src/util/__tests__/puzzle.test.ts` an empty list, one stock solve, two solves of one puzzle (either order gives the later), and a stock puzzle saved with `0` blanks looked up by its `.` form; verify `npx vitest run src/util/__tests__/puzzle.test.ts` passes

## 2. Solved mark in the Stock list

- [x] 2.1 Give `NewGameDialog` a `solvedGames` prop and pass it from `App.tsx`; in each stock `MenuItem`, put the number and, when `lastSolvedAt` has the puzzle, a `Typography` `body2` `textSecondary` line `Solved <date>` (`data-testid="solved-mark"`, `toLocaleDateString(undefined, { dateStyle: 'medium' })`) under it; verify `npm run typecheck` and `npm run lint` pass
- [x] 2.2 Add a "Solved stock puzzles are marked" block to `e2e/puzzle-loading.spec.ts` (`locale: 'en-US'`, fixed `timezoneId`, seeded `solveHistory`) covering every scenario in the delta spec: solved, unsolved, solved twice, solved from Custom (seed `source: 'stock'` with `0` blanks), custom only, 11:30 PM local, empty; verify `npx playwright test e2e/puzzle-loading.spec.ts` passes
- [x] 2.3 Extend the Help dialog's history sentence to say solved stock puzzles are marked in the New Game list; add the check to `e2e/app-help.spec.ts` and verify `npx playwright test e2e/app-help.spec.ts` passes

## 3. Visual baselines and release

- [x] 3.1 In `e2e/visual.spec.ts`, add a "new game, stock puzzle list with solved puzzles" screenshot (en-US, fixed time zone, stock puzzles 1 and 3 solved); generate it with `npx playwright test e2e/visual.spec.ts --update-snapshots`, review the new PNG, and confirm the only existing baseline that changed is `help.png` (the new Help sentence from 2.3); verify `npm run test:e2e` passes
- [x] 3.2 Bump `package.json` version to 0.16.0 and verify `npm run typecheck`, `npx vitest run`, `npm run lint`, and `npm run build` pass

## Workflow follow-up

- Post before/after screenshots to the PR with the `pr-screenshots` skill.
- Archive the change after the PR merges.
