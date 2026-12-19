# Proposal

## Why

The utils and hooks are written in curried, point-free Ramda. Readers who don't know Ramda or point-free style have to learn both before they can follow how a mark is set or a conflict is found. Much of the currying and composition is there only because Ramda works that way, not because the code needs it. Modern JavaScript (`Array.prototype.with`, `flatMap`, `Set`, `includes`, spread and rest) covers nearly everything Ramda is used for here.

## What Changes

- Remove `ramda` and `@types/ramda` from `package.json`. No file imports Ramda after this change.
- Replace each Ramda call with built-in JavaScript, or with a small local helper where the built-in is hard to read (`range`).
- Drop `R.curry` everywhere. Functions take all their arguments at once. Where code passed a partly applied function (for example `setMark(mark)` or `cellHasMark(mark)`), it now passes an arrow (`(cell) => setMark(mark, cell)`).
- Replace `R.compose` pipelines with plain statements or nested calls.
- Rewrite conflict and solved checks in `hooks/game.ts` as a direct walk over rows, columns, and boxes, instead of the group-by-value structure Ramda's `groupBy` shaped.
- Replace `R.equals` (deep equality) with a typed `sameBoard` check in the board reducer and with direct comparisons elsewhere.
- Unit tests stop using Ramda too, so the dependency can go.
- Update `CLAUDE.md`: drop Ramda from the stack, and replace the "point-free/functional style with Ramda" convention with a plain functional one (pure functions, built-in array methods, no currying).

Nothing a player sees changes. The saved-game format stays the same, including that `strikes` and `highlightDigit` are absent, not `undefined`, when empty.

## Capabilities

### New Capabilities
_None._

### Modified Capabilities
_None._ This is a refactor with no change in behavior, so the change sets `skip_specs: true`. The existing unit tests (with their assertions unchanged) and the e2e and visual suites are the check that behavior did not change.

## Impact

- **Code:** `src/util/{board,cell,decoder,saved-game}.ts`; `src/hooks/{auto-set,board,border,game,highlight,selection}.ts`; `src/{App,Board,MarkedCell,NewGameDialog}.tsx`; a new `src/util/range.ts`.
- **Tests:** `src/util/__tests__/board.test.ts`, `src/hooks/__tests__/{board,game,highlight,selection}.test.ts` (only how test data is built; assertions stay).
- **Dependencies:** remove `ramda` (runtime) and `@types/ramda` (dev). The production bundle gets smaller.
- **Exported API:** curried exports (`makeCell`, `setMark`, `cellHasMark`, `boardWithToggledMark`, …) no longer accept partial application. All current callers already pass every argument except the internal ones this change rewrites.
- **Docs:** `CLAUDE.md` (Project, Types, Board model, Conventions).
- **Not affected:** behavior, the saved-game format, visual baselines, CI and deploy workflows, `tsconfig` targets.
