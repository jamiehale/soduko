# Design

## Context

See proposal.md for why. The facts that shape the approach:

- About 6,000 lines across `src/` (utils, hooks, components, unit tests) and `e2e/` (specs, helpers, a fixture-capture script). Three config files: `vite.config.mjs`, `playwright.config.js` (CommonJS), `eslint.config.js` (CommonJS). `package.json` has no `"type"`, so it is CommonJS, which is why the Vite config is `.mjs`.
- The utils and hooks are curried, point-free Ramda (`R.curry`, `R.compose`, `R.addIndex(R.map)`, `R.evolve`). `@types/ramda` types these, but it often infers `unknown` or wide unions for long `compose` chains and for `addIndex`.
- A player cell's `value` is a number or a list of pencil marks; a given cell's `value` is always a number. `strikes` is present only when non-empty.
- `useBoard`'s first-run state includes `index: -1`, a leftover that nothing reads. It is saved to `localStorage` with the rest of the game.
- `Cell.jsx` strips its style props (`highlight`, `error`, `borderLeft`, …) through a wrapper component before they reach the DOM. `MarkedCell.jsx` already uses a transient prop (`$struck`).
- The visual baselines live in `e2e/visual.spec.js-snapshots/`. Playwright names that folder after the spec file.
- Node is 24 (`.nvmrc`), which runs `.ts` files directly by stripping types. Playwright and Vitest load `.ts` on their own.
- Current releases (checked 2026-12-12): TypeScript 7.0, `typescript-eslint` 8.75 (supports TypeScript `>=4.8.4 <6.1.0`, ESLint 9 and 10), `@types/ramda` 0.32 (matches Ramda 0.32).

## Goals / Non-Goals

**Goals:**
- Every source, test, and config file is TypeScript, and `tsc --noEmit` passes with `strict: true`.
- The domain model has one set of types that the reducers, utils, hooks, and components share.
- The rendered DOM, colors, and the saved-game format do not change. Unit, e2e, and visual suites pass with no snapshot updates.

**Non-Goals:**
- Changing how the app behaves, renaming domain terms, or restructuring modules.
- Runtime validation of `localStorage` data (a schema library). Saved data stays trusted after `migrateSavedGame`, as today.
- Moving off Ramda, or off ESLint 9.
- Typing beyond what `strict` asks for (no `exactOptionalPropertyTypes`, no branded cell indices).

## Decisions

### 1. TypeScript 6.0, not 7.0

Pin `typescript` to `~6.0` (6.0.3 today). `typescript-eslint` does not support 7.0 yet, and lint is a CI gate. Moving to 7.0 is a one-line bump once `typescript-eslint` widens its range.

*Alternative:* TypeScript 7.0 for `tsc` and the older line for lint. Two compilers that may disagree on the same code; not worth it here.

### 2. `"type": "module"` and TypeScript configs

Set `"type": "module"` in `package.json`. Then:
- `vite.config.ts` and `playwright.config.ts` are plain ESM, loaded by Vite and Playwright as they already do for `.ts`.
- `eslint.config.ts` is loaded by ESLint 9 through `jiti` (a dev dependency). ESLint's own docs name `jiti` as the way to load a TS config on ESLint 9.
- `e2e/capture-fixture.ts` runs as `node e2e/capture-fixture.ts`. Node 24 strips the types, so this file must use only erasable syntax (no `enum`, no parameter properties). `erasableSyntaxOnly` in its tsconfig enforces that.

*Alternative:* keep CommonJS and `require` in the e2e and config files. TypeScript and Node handle CJS `.ts` poorly (`.cts`, `import = require`), and the app is already ESM.

### 3. One tsconfig per environment, joined by references

- `tsconfig.json`: no files of its own; `references` to the three below. `npm run typecheck` runs `tsc -b`. Each project sets `noEmit` and its own `tsBuildInfoFile` under `node_modules/.tmp/`, as Vite's `react-ts` template does.
- `tsconfig.app.json`: `src/`. `lib: ["ES2023", "DOM", "DOM.Iterable"]`, `jsx: "react-jsx"`, `moduleResolution: "bundler"`, `types: ["vitest/globals"]` (unit tests use globals).
- `tsconfig.e2e.json`: `e2e/`. Node and DOM libs (helpers run code in the page through `page.evaluate`), `types: ["node"]`, `erasableSyntaxOnly`.
- `tsconfig.node.json`: the three config files. `types: ["node"]`.

All three: `strict: true`, `noEmit: true`, `isolatedModules: true`, `verbatimModuleSyntax: true`, `skipLibCheck: true`, `module: "ESNext"`, `moduleResolution: "bundler"`. Relative imports stay extensionless, as today: Vite, Vitest, and Playwright resolve them. `capture-fixture.ts` imports only packages, so Node's stricter ESM resolution doesn't affect it.

*Alternative:* one tsconfig with `DOM` and `node` types for everything. It would let app code call Node APIs and type-check cleanly; separate configs catch that.

### 4. Domain types in `src/types.ts`

One module holds the types the glossary names, and nothing else:

```ts
type GivenCell = { type: 'given'; value: number };
type PlayerCell = { type: 'player'; value: number | number[]; strikes?: number[] };
type Cell = GivenCell | PlayerCell;
type Board = Cell[];
type Game = { board: Board; history: Board[]; future: Board[] };
type Placement = { cellIndex: number; value: number };
type BoardAction = { type: 'newGame'; payload: { puzzle: PuzzleEntry[] } } | … ;
type SelectionState = { selectedCells: number[]; draggedCells: number[]; previouslySelectedCells?: number[]; isMouseDown?: boolean; highlightDigit?: number };
type SelectionAction = …;
type Highlight = { highlightRows?: number[]; … highlightValue?: number };
type HighlightLevel = 'selected' | 'peer' | 'related';
```

Values and marks stay `number`, not a `1 | … | 9` union: keyboard input, `parseInt`, and `R.range(1, 10)` all produce `number`, and narrowing at each of those points adds casts without catching real bugs. `PuzzleEntry` is `number | '.'`, what `decode` returns.

The reducers' `action` parameters become these discriminated unions, so `switch (action.type)` narrows each `payload`. The action-creator helpers take `Dispatch<BoardAction>` / `Dispatch<SelectionAction>`.

*Alternative:* types next to each module (`cell.ts` exports `Cell`). The types cross every layer (utils, hooks, components, e2e helpers), so one module is easier to find. The glossary table in `CLAUDE.md` adds each type name to its term's "In code" column.

### 5. Ramda: keep point-free where it types, rewrite where it doesn't

Keep `import * as R from 'ramda'` and the existing style. For each helper:
1. Add a type annotation to the exported name (for example `export const isGivenCell: (cell: Cell) => cell is GivenCell = …`).
2. If `@types/ramda` can't produce that type without `as`, write the helper as a plain arrow function that still uses Ramda inside. For example `getCellMarksOr`, `boardWithCandidateCells` (uses `R.addIndex`), and the `R.compose` pipelines in `hooks/game.js` (`collect`, `collectValues`).

Curried exports that callers use in both forms (`setMark(mark)` and `setMark(mark, cell)`) keep `R.curry`. Its types cover two- and three-argument functions well.

Type guards are worth having: `isGivenCell`, `isPlayerCell`, `isPlayerCellWithValue`, and `isPlayerCellWithMarks` become `cell is …` predicates, so callers narrow `value` to `number` or `number[]` without casts.

`as` casts are allowed only with a one-line comment saying why the types can't express it; the `typescript-eslint` rule `consistent-type-assertions` stays at its default, and reviewers look for them.

*Alternative:* rewrite the utils without Ramda. That goes against the project's stated style and is a much larger diff to review.

### 6. Saved data comes in as `unknown`

`useLocalStorage<T>` returns `T` but its parse result is `unknown` inside. `migrateSavedGame` takes a `LegacySavedGame` (cell `type` may also be `'puzzle'` or `'user'`) and returns `Game`. The board hook passes the parsed value through it, as now.

The leftover `index: -1` on the first-run state is dropped: it is not part of `Game`, nothing reads it, and a save with or without it loads the same. This is the only change to what gets written to `localStorage`, and it only affects a brand-new player's empty board.

### 7. Styled-components props and theme

- Add `src/styled.d.ts` that augments `DefaultTheme` with `typeof theme`, so `({ theme }) => theme.colors.peer.cell` is checked.
- `Cell`'s wrapper that strips `highlight`, `error`, `borderLeft`, … becomes transient props (`$highlight`, `$error`, `$borderLeft`, …) on `styled.div<…>`. CLAUDE.md already allows either way; transient props need no wrapper and type cleanly. The DOM output (classes, attributes) is the same, so the visual suite will show any slip.
- `Board`'s `styled(UnstyledCell)` keeps working because `Cell` accepts and forwards `className`.

### 8. Lint

`eslint.config.ts` uses `tseslint.config(...)` with `tseslint.configs.recommended` (not `recommendedTypeChecked`: type-aware lint slows every run, and `tsc` already gates types). The current rule set stays: `react/prop-types` off (TypeScript replaces it), the CRA-style `no-unused-vars` options move to `@typescript-eslint/no-unused-vars`, `no-empty` with `allowEmptyCatch`. File globs change from `{js,jsx}` to `{ts,tsx}`.

### 9. Order of work: configs first, then leaves to root

1. Tooling: dependencies, `"type": "module"`, tsconfigs, config files, ESLint, CI step — with `allowJs: true` so the unconverted files still build.
2. Convert `src/util/` and `src/types.ts`, then hooks, then components, then `index.tsx`. Each step runs `tsc`, unit tests, and lint.
3. Convert `e2e/`, moving the snapshot folder with `git mv`.
4. Remove `allowJs`; docs and skill.

Each step keeps the app building and the suites green, so a reviewer can follow the commits one at a time.

### 10. `pr-screenshots` skill

`capture.sh` copies a capture spec into `e2e/` as `zz-pr-screenshots.spec.js`. After this change `testMatch` is `*.spec.ts`, but the "before" run checks out a base ref that may still be JavaScript. `capture.sh` takes the spec's extension from the file it is given, and the skill's example becomes a `.ts` spec with ESM imports (reading `src/puzzles/top95.ts`). A before/after across this change itself needs two specs; the skill says so.

## Risks / Trade-offs

- [`@types/ramda` infers poorly, so the diff grows with rewrites] → Rewrite only where needed (Decision 5); keep each rewrite small, behavior-identical, and covered by the existing unit tests.
- [Transient-prop rename in `Cell` changes the CSS emitted or misses a prop] → The visual suite compares every highlight state at a tight threshold; it must pass with no snapshot updates.
- [Snapshot folder rename makes Playwright write new baselines and pass] → Move the folder with `git mv` in the same commit as the spec rename, and check that CI's run reports no "writing actual" messages and that `git status` shows no new PNGs.
- [`"type": "module"` breaks a tool that expects CommonJS] → Every file is converted in the same change; the CI run (lint, unit, build, e2e) covers each config.
- [TypeScript pinned behind the latest major] → Recorded in Decision 1; bump when `typescript-eslint` supports 7.
- [Dropping `index: -1` affects saves] → It is written only, never read; old saves with it still load because `migrateSavedGame` passes unknown keys through.

## Migration Plan

Merging to `main` deploys as usual; the shipped `build/` is plain JavaScript either way. Saved games are untouched (Decision 6). Rollback is a revert on `main`.
