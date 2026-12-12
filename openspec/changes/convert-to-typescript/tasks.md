# Tasks

Each group ends with the app building and every suite green. Unless a task says otherwise, "checks pass" means `npm run typecheck`, `npx vitest run`, `npm run lint`, and `npm run build` all succeed. Pushing, opening PRs, and merging need the user's go-ahead at the time.

## 1. Tooling

- [x] 1.1 Add dev dependencies: `typescript@~6.0`, `typescript-eslint`, `@types/react`, `@types/react-dom`, `@types/ramda`, `@types/node`, `jiti`. Verify `npm ci` succeeds from the new lock file and `npx tsc --version` prints 6.0.x.
- [x] 1.2 Add `"type": "module"` to `package.json`. Rename `vite.config.mjs` → `vite.config.ts`, `playwright.config.js` → `playwright.config.ts`, `eslint.config.js` → `eslint.config.ts`, converting each to ESM `import`/`export` (design Decision 2). In the same step, switch `e2e/*.js` from `require`/`module.exports` to `import`/`export` (still `.js`), since CommonJS no longer loads under `"type": "module"`. For now `playwright.config.ts` keeps `testMatch: '*.spec.js'`, and Vitest's `include` matches both `.js` and `.ts` tests. Verify `npx vitest run`, `npm run build`, and `npm run test:e2e` pass with no snapshot changes.
- [x] 1.3 Add `tsconfig.json`, `tsconfig.app.json`, `tsconfig.e2e.json`, `tsconfig.node.json` as in design Decision 3, with `allowJs: true` (and `checkJs: false`) in the app and e2e projects so unconverted files compile. Add `"typecheck": "tsc -b"` to `package.json`. Verify `npm run typecheck` passes and `git status` shows no emitted `.js` files or stray build info outside `node_modules/.tmp/`.
- [x] 1.4 Switch `eslint.config.ts` to `typescript-eslint` as in design Decision 8, with globs that cover both `.js/.jsx` and `.ts/.tsx` until the conversion ends. Verify `npm run lint` passes and reports the same rules as before on a deliberately unused variable (then remove it).
- [x] 1.5 Add a "Typecheck" step (`npm run typecheck`) to `.github/workflows/ci.yml` after "Install dependencies". Verify with `actionlint` (via `go run` or Docker, not installed into the repo).
- [x] 1.6 Update `CLAUDE.md`'s Project and Commands sections for the config renames, `"type": "module"`, and `npm run typecheck`, replacing the "`.mjs` because `package.json` is CommonJS" note. Verify every command listed there runs as written.

## 2. Domain types and utils

- [x] 2.1 Add `src/types.ts` with the domain types from design Decision 4 (`Cell`, `GivenCell`, `PlayerCell`, `Board`, `Game`, `Placement`, `PuzzleEntry`, `BoardAction`, `SelectionState`, `SelectionAction`, `Highlight`, `HighlightLevel`). Verify `npm run typecheck` passes.
- [x] 2.2 Convert `src/util/cell.js` → `cell.ts` and its test, following design Decision 5: type every export, make `isGivenCell`/`isPlayerCell`/`isPlayerCellWithValue`/`isPlayerCellWithMarks` type guards, rewrite only helpers `@types/ramda` can't type. Verify checks pass with no test changes beyond the rename and imports.
- [x] 2.3 Convert `src/util/board.js`, `decoder.js`, `saved-game.js`, and their tests, plus `src/puzzles/top95.js`. `migrateSavedGame` takes a legacy saved game and returns `Game` (design Decision 6). Verify checks pass and `git grep -n " as " src/util` shows only casts with a "why" comment.
- [x] 2.4 Update the `CLAUDE.md` glossary table: add each type name from `src/types.ts` to its term's "In code" column (for example `GivenCell` type under "given cell"), and fix any `.js` paths in the Architecture section for files converted so far. Verify every name in the table exists in `src/` (`git grep`).

## 3. Hooks and components

- [x] 3.1 Convert `src/hooks/board.js` and its test. Type `boardReducer` with `Game` and `BoardAction`, the action creators with `Dispatch<BoardAction>`, `useLocalStorage` as generic over its value. Drop the unused `index: -1` from the first-run state (design Decision 6). Verify checks pass and the e2e `game-persistence` and `puzzle-loading` specs pass (they still run as `.js`).
- [x] 3.2 Convert `selection.js`, `game.js`, `highlight.js`, `auto-set.js`, `border.js`, `confirmation.js`, `window-event.js`, `local-storage.js`, `logging-reducer.js`, and the hook tests. `useWindowEvent` is generic over the event type (`keyof WindowEventMap`). Verify checks pass.
- [x] 3.3 Add `src/styled.d.ts` augmenting styled-components' `DefaultTheme` with the type of `src/theme.ts`, and convert `theme.js` and `mui-theme.js`. Verify a typo such as `theme.colors.peer.cel` in any styled template fails `npm run typecheck` (then revert it).
- [x] 3.4 Convert the components to `.tsx`: `Cell` (style props become transient `$`-props, design Decision 7), `MarkedCell`, `Board`, `MiniPuzzle`, `Header`, `HelpDialog`, `ConfirmationDialog`, `NewGameDialog`, `GitHubLink`, `App`, then `index.jsx` → `index.tsx` and its `<script>` in `index.html`. Keep `data-testid` and `data-cell`. Verify checks pass and `npm run test:e2e` passes with no snapshot updates and no new files under the snapshot folder.
- [x] 3.5 Remove `allowJs`/`checkJs` from `tsconfig.app.json`, narrow Vitest's `include` and the `src` ESLint globs to `.ts`/`.tsx`. Verify `git ls-files 'src/*.js' 'src/*.jsx'` prints nothing and checks pass.
- [x] 3.6 Update `CLAUDE.md`'s Architecture and Tests sections for `.ts`/`.tsx` file names, `src/types.ts`, `src/styled.d.ts`, transient props in `Cell`, and replace "Source files containing JSX use `.jsx`; plain JS stays `.js`" with the `.tsx`/`.ts` rule. Remove "Plain JavaScript, no TypeScript". Verify every path named in `CLAUDE.md` exists.

## 4. End-to-end suite

- [ ] 4.1 Convert `e2e/helpers.js` → `helpers.ts` (ESM exports, typed `open(page, puzzle, options)` and readers; reuse types from `src/types.ts` for the saved-game shape). Verify `npm run typecheck` passes.
- [ ] 4.2 Rename every `e2e/*.spec.js` to `.spec.ts` with ESM imports, and in the same commit `git mv e2e/visual.spec.js-snapshots e2e/visual.spec.ts-snapshots`. Set `testMatch: '*.spec.ts'`. Verify `npm run test:e2e` passes, its output has no "writing actual" or "missing snapshot" lines, and `git status` shows only renames under the snapshot folder.
- [ ] 4.3 Convert `e2e/capture-fixture.js` → `capture-fixture.ts` with only erasable syntax. Verify `npm start` then `node e2e/capture-fixture.ts scratch-check` writes a fixture that matches the current saved-game shape, then delete that file. `e2e/fixtures/saved-game-v0.2.2.json` stays untouched (`git diff --quiet` on it).
- [ ] 4.4 Remove `allowJs` from `tsconfig.e2e.json` and the remaining `.js` globs from `eslint.config.ts`. Verify `git ls-files '*.js' '*.jsx' '*.mjs' '*.cjs'` lists nothing outside `public/` and checks pass.
- [ ] 4.5 Update `CLAUDE.md`'s Commands and Tests sections (`e2e/board-editing.spec.ts`, `e2e/visual.spec.ts-snapshots/`, `e2e/helpers.ts`, `node e2e/capture-fixture.ts`) and the README's commands. Verify every command listed runs as written.

## 5. pr-screenshots skill

- [ ] 5.1 Update `.claude/skills/pr-screenshots/capture.sh` to name the copied spec `zz-pr-screenshots.spec.<ext>` using the given file's extension, and `SKILL.md` to show a `.ts` capture spec with ESM imports reading `src/puzzles/top95.ts`, the new snapshot folder path, and a note that a base ref from before this change needs a `.js` spec (design Decision 10). Verify by running `capture.sh` with a one-state `.ts` spec against a base ref after this change (for example the branch's own `HEAD~1` once group 4 is in) and checking both PNGs look right.

## 6. Integration

- [ ] 6.1 Run the full CI sequence locally from a clean install: `npm ci`, `npm run typecheck`, `npx vitest run`, `npm run lint`, `npm run build`, `npm run test:e2e`. Verify all pass, and that `npm run preview` serves the app with a saved game from before this change (seed `localStorage` from `e2e/fixtures/saved-game-v0.2.2.json` and from a save taken on `main`) loading the same board.
- [ ] 6.2 With approval, push the branch and open a PR. Verify CI passes on `ubuntu-24.04`, including the new Typecheck step, with no visual snapshot changes in the diff.

## Workflow follow-up

- After merge, confirm the deploy ran and soduko.me loads with an existing saved game.
- Archive the change.
