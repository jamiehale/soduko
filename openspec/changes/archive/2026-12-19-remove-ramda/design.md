# Design

## Context

See proposal.md for why. The facts that shape the approach:

- About 40 distinct Ramda functions are used, 230-odd calls. The most common are `map`, `curry`, `range`, `repeat`, `includes`, `isEmpty`, `update`, and `compose`. Ten source files and five unit test files import Ramda.
- `R.curry` wraps 19 exports in `util/cell.ts` and `util/board.ts`. Only `util/board.ts` itself relies on partial application: `setMark(mark)`, `clearMark(mark)`, `cellHasMark(mark)`, `boxSingles(board)`, and the curried function `boardWithToggled` returns. Every other caller (components, hooks, tests) passes all arguments.
- `makeCell` needs an `as MakeCell` cast because `R.curry` can't carry overloads.
- `tsconfig.app.json` targets `ES2023`, so `Array.prototype.with`, `toSorted`, `findLast`, and `flatMap` are available; `Object.groupBy` (ES2024) is not.
- Key absence matters in two places. A player cell with no struck marks has no `strikes` key (`R.dissoc`), and selection state with no highlighted digit has no `highlightDigit` key (`R.dissoc`, `R.pick`). Unit tests check this with `toStrictEqual`, which treats `{ a: undefined }` and `{}` as different.
- `R.equals` is deep equality. The board reducer uses it to skip a history entry when an edit changes nothing. `hooks/game.ts` and `hooks/selection.ts` use it to compare number arrays.
- `R.isNil` checks `highlightDigit` and `highlightValue`, which are typed `number | undefined`. Nothing sets them to `null`.

## Goals / Non-Goals

**Goals:**
- No import of `ramda` anywhere; `ramda` and `@types/ramda` removed from `package.json`.
- Code a reader who knows modern JavaScript but not Ramda can follow.
- Unit test assertions stay as they are. Only the way tests build their data changes. Unit, e2e, and visual suites pass with no snapshot updates.

**Non-Goals:**
- Adding another utility library (lodash, remeda) in Ramda's place.
- Changing behavior, the saved-game format, module layout, or exported function names.
- Rewriting code into an imperative style for its own sake. Pure functions that return new values stay; small `for` loops are fine where they read better than a chain.

## Decisions

### 1. Built-ins first, one local helper

Map each Ramda call to the plain form:

| Ramda | Replacement |
|---|---|
| `R.map`, `R.filter`, `R.reduce`, `R.all`, `R.any`, `R.forEach` | the array method |
| `R.chain` | `flatMap` |
| `R.addIndex(R.forEach)` | `forEach((x, i) => …)` |
| `R.includes(x, xs)` | `xs.includes(x)` |
| `R.isEmpty(xs)`, `R.length(xs)` | `xs.length === 0`, `xs.length` |
| `R.isNil(x)` | `x === undefined` |
| `R.update(i, x, xs)` | `xs.with(i, x)` |
| `R.repeat(x, n)` | `Array(n).fill(x)` |
| `R.append`, `R.prepend` | spread |
| `R.tail(xs)` | `xs.slice(1)` |
| `R.uniq` | `[...new Set(xs)]` |
| `R.sort(R.comparator(R.lt), xs)` | `xs.toSorted((a, b) => a - b)` |
| `R.without`, `R.difference` | `filter` with `!includes` |
| `R.flatten` (tests) | `flat()` |
| `R.dissoc` | rest destructuring (`const { strikes, ...rest } = cell`) |
| `R.pick(['highlightDigit'], state)` | a conditional spread that omits the key when it is `undefined` |
| `R.propEq`, `R.is(Number, …)` | `cell.type === 'given'`, `typeof cell.value === 'number'` |
| `R.replace`, `R.split`, `R.match` | the string methods (`match(…)?.[1]`) |
| `R.thunkify(f)(i)` | `() => f(i)` |
| `R.compose(f, g)(x)` | `f(g(x))`, or named steps |

`range(start, end)` (end excluded, like `R.range`) is the one local helper, in `src/util/range.ts`. It appears 18 times, and `Array.from({ length: end - start }, (_, i) => start + i)` at each site would be harder to read than what it replaces.

*Alternatives:* a local mini-Ramda (`uniq`, `without`, `equals`, …) keeps call sites short but leaves readers learning a private library instead of a public one. Adopting `remeda` or lodash swaps one dependency for another.

### 2. No currying

Every function takes all its arguments at once: `setMark(mark, cell)`, `boardWithToggledMark(mark, cells, board)`. The few internal partial applications become arrows: `boardWithCandidateCells((cell) => setMark(mark, cell), cellIndices, board)`, `cells.every((cell) => cellHasMark(mark, cell))`.

`boardWithToggled(has, set, clear)` stays a function that builds the two toggles (it keeps them in step), but it returns a plain three-argument function. `set` and `clear` change from `(mark) => (cell) => …` to `(mark, cell) => …`, matching `setMark`/`clearMark`, so no curried shape is left.

`makeCell` becomes an overloaded `function` declaration (TypeScript overloads need one), which removes its `as` cast. Its single-argument overloads go, since nothing calls it that way.

*Alternative:* keep a hand-written curry for the exports. Rejected: nothing outside `board.ts` uses it, and currying is the main thing the proposal is trying to remove.

### 3. Rewrite `hooks/game.ts` around the 27 units

Today it builds `value → { byRow, byColumn, byBox }` with `R.groupBy`, then finds groups with more than one position, and checks solved by comparing sorted key lists. The shape exists because that's what Ramda's grouping produces.

The new version builds the 27 units (9 rows, 9 columns, 9 boxes) as lists of cell indices, using `range` and the existing `rowFromCount`/`columnFromCount`/`boxFromCount`. A cell is in conflict if another cell in one of its units holds the same value. The board is solved when every cell has a value and there are no conflicts. That is the same as today's test: each digit present in all 9 rows, columns, and boxes means 81 filled cells with no repeats, and the reverse holds too.

`errorCells` order may change. Nothing depends on it: the board and auto-set only use `includes` and `length`, and the unit tests that check more than one cell sort first.

*Alternative:* keep the structure with a local `groupBy`, or raise `lib` to `ES2024` for `Object.groupBy`. Both keep the hardest-to-read function in the codebase as it is.

### 4. `sameBoard` instead of `R.equals`

The board reducer's "did anything change?" check becomes `sameBoard(a, b)` in `util/board.ts`, built on a `sameCell` that compares `type`, `value` (number, or marks element by element), and `strikes` (missing counts as empty). It's typed to cells, so it's short and says what it compares.

In `selection.ts`, the deselect check compares two one-element arrays; it becomes `draggedCells.length === 1 && previous[0] === draggedCells[0]`.

*Alternatives:* `JSON.stringify` comparison depends on key order, which spreads can change. Making every `boardWith…` return the same board when nothing changes would let the reducer use `===`, but that touches every transform and is a behavior-level change to the utils.

### 5. Tests drop Ramda the same way

Test helpers like `withValue(index, value)` and the `R.compose(…)(emptyBoard)` chains become `board.with(…)` calls or a small `withCells(board, { 0: …, 8: … })` helper local to the test file. `R.reduce(boardReducer, state, actions)` becomes `actions.reduce(boardReducer, state)`. Assertions do not change, so the suite still proves the refactor kept behavior.

### 6. Order of work

Utils first (cell, then board, decoder, saved-game), then hooks, then components, then tests that still import Ramda, then remove the packages. Each step keeps `typecheck`, unit tests, and lint green. Tests for a file change in the same step only where the file's signature changed (currying) or where they use Ramda.

## Risks / Trade-offs

- [A built-in differs from Ramda at an edge (for example `R.isEmpty` on `undefined`, `R.equals` on missing vs empty `strikes`)] → Each replacement is typed, so `undefined` inputs show up in `typecheck`. `sameCell` treats missing `strikes` as empty on purpose. Unit assertions stay unchanged, and the e2e suite covers each capability.
- [Dropping currying breaks a caller that partly applies an export] → `typecheck` fails on any such call, since the new signatures require every argument.
- [The `game.ts` rewrite changes which cells count as conflicts] → The decision above argues equivalence; the existing `useGame` tests plus the `game-status` e2e spec check it. Add a unit test for a cell that conflicts in two units at once, so it appears once.
- [Key absence for `strikes`/`highlightDigit` slips (a key set to `undefined`)] → Existing `toStrictEqual` tests catch it; the saved-game e2e specs check what lands in `localStorage`.
- [Plain code is longer in places] → Accepted. The goal is code a newcomer can read, not the fewest characters.

## Migration Plan

One PR, no data migration. Rollback is a revert on `main`.
