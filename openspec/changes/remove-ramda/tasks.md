# Tasks

Unless a task says otherwise, "checks pass" means `npm run typecheck`, `npx vitest run`, and `npm run lint` all succeed. "Assertions unchanged" means `git diff` on the test file shows changes only to imports and the lines that build test data or call a function whose signature changed, never to an `expect(…)` matcher or its expected value. Pushing, opening PRs, and merging need the user's go-ahead at the time.

## 1. Cell utils

- [x] 1.1 Add `src/util/range.ts` exporting `range(start, end)` (end excluded) with a unit test in `src/util/__tests__/range.test.ts` covering `range(1, 10)`, `range(0, 0)`, and `range(3, 6)`. Verify the test passes.
- [x] 1.2 Rewrite `src/util/cell.ts` without Ramda or currying (design Decisions 1–2): `makeCell` as an overloaded `function` with no `as` cast; `withoutStrikes` by rest destructuring; `sortedUnique` with `Set` and `toSorted`. Update `src/util/__tests__/cell.test.ts` only where it partly applied a function. Verify checks pass with assertions unchanged, and `git grep -n "ramda\| as " src/util/cell.ts` prints nothing.

## 2. Board, decoder, saved-game utils

- [x] 2.1 Rewrite `src/util/board.ts` without Ramda or currying: internal partial applications become arrows; `boardWithToggled` takes `(mark, cell)` edits and returns a plain three-argument function; `findBoxSingles` keeps lowest digit per cell and sorts by cell index without `uniqBy`/`sortBy`. Add `sameCell`/`sameBoard` (design Decision 4) with unit tests in `src/util/__tests__/board.test.ts` for equal boards, a changed mark, a changed value, and missing vs empty `strikes`. Verify checks pass and existing assertions are unchanged.
- [x] 2.2 Rewrite `src/util/decoder.ts` and `src/util/saved-game.ts` with string and array methods. Verify checks pass with `decoder.test.ts` and `saved-game.test.ts` untouched.
- [x] 2.3 Remove Ramda from `src/util/__tests__/board.test.ts` (design Decision 5: `range`, `Array(n).fill`, `flat`, `with`, `forEach` with index, `R.compose` chains as nested calls or a local helper). Verify checks pass, assertions unchanged, and `git grep -n ramda src/util` prints nothing.

## 3. Hooks

- [x] 3.1 Rewrite `src/hooks/board.ts`: `sameBoard` in place of `R.equals`, spread in place of `R.prepend`, `slice(1)` for `R.tail`, `Array(81).fill('.')` for the first-run board. Replace Ramda in `src/hooks/__tests__/board.test.ts`. Verify checks pass with assertions unchanged.
- [x] 3.2 Rewrite `src/hooks/selection.ts`: rest destructuring in place of `R.dissoc`, a conditional spread in place of `R.pick` so `highlightDigit` stays absent when unset, and the direct one-cell comparison for deselect (design Decision 4). Replace Ramda in `src/hooks/__tests__/selection.test.ts`. Verify checks pass with assertions unchanged.
- [x] 3.3 Rewrite `src/hooks/game.ts` around the 27 units (design Decision 3), keeping the `findErrorCells` export. Replace Ramda in `src/hooks/__tests__/game.test.ts`, and add a test where one cell conflicts in its row and its box at once and appears once in `errorCells`. Verify checks pass with existing assertions unchanged, and `npx playwright test e2e/game-status.spec.ts` passes.
- [x] 3.4 Rewrite `src/hooks/highlight.ts`, `border.ts`, and `auto-set.ts` with built-ins (`=== undefined` for `R.isNil`). Replace Ramda in `src/hooks/__tests__/highlight.test.ts`. Verify checks pass with assertions unchanged, and `git grep -n ramda src/hooks` prints nothing.

## 4. Components and dependency removal

- [x] 4.1 Rewrite `src/App.tsx` (`event.code.match(…)?.[1]`, `includes`, `length`), `src/Board.tsx` (arrows in place of `R.thunkify`), `src/MarkedCell.tsx`, and `src/NewGameDialog.tsx` with built-ins. Verify checks pass and `git grep -n ramda src` prints nothing.
- [x] 4.2 Remove `ramda` and `@types/ramda` with `npm uninstall ramda @types/ramda`. Verify `git grep -n ramda -- ':!openspec' ':!CLAUDE.md'` prints nothing, `npm ci` succeeds, checks pass, and `npm run build` succeeds.
- [x] 4.3 Update `CLAUDE.md`: drop "Ramda 0.32" from Project; in Types, remove the `@types/ramda` sentence; in Board model, drop "curried Ramda-style"; replace the Conventions paragraph with the plain functional style (pure functions that return new values, built-in array methods, no currying, `range` from `src/util/range.ts`). Verify `git grep -n -i "ramda\|point-free\|curr" CLAUDE.md` prints nothing.

## 5. Integration

- [x] 5.1 Run `npm run test:e2e`. Verify it passes with no snapshot updates and no new files under `e2e/visual.spec.ts-snapshots/`.

## Workflow follow-up

- Archive the change after the PR merges.
