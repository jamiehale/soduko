# Proposal

## Why

The app, tests, and configs are plain JavaScript. The board model (cells, pencil marks, struck marks, the saved-game shape) is only described in prose in `CLAUDE.md`, so a slip such as a cell missing `type`, a mark stored as a string, or a reducer action with the wrong payload shows up only at run time or in an e2e failure. Types make that model checkable, and give the editor real completion for the curried Ramda helpers.

## What Changes

- Every source file in the repo moves to TypeScript with `strict: true`:
  - `src/**/*.js` → `.ts`, `src/**/*.jsx` → `.tsx`, unit tests included
  - `e2e/*.js` → `.ts` (specs, `helpers`, `capture-fixture`)
  - `vite.config.mjs`, `playwright.config.js`, `eslint.config.js` → `.ts`
- `package.json` gets `"type": "module"`, so configs and e2e files use `import`/`export` like the app.
- Shared domain types (cell, board, game, placement, reducer actions, selection state, saved game) live in one module and are used by the utils, hooks, and components.
- A new `npm run typecheck` (`tsc --noEmit`) runs in CI. Lint moves to `typescript-eslint`.
- Some point-free Ramda helpers become plain typed functions where `@types/ramda` can't infer them. Behavior stays the same; the existing unit tests prove it.
- The visual baselines folder moves with its spec (`e2e/visual.spec.js-snapshots/` → `e2e/visual.spec.ts-snapshots/`). The PNGs are not regenerated.
- `CLAUDE.md`, `README.md`, and the `pr-screenshots` skill are updated for the new file names and commands.

Nothing a player sees changes. The saved-game format in `localStorage` stays the same, so existing games, including the v0.2.2 fixture, still load.

## Capabilities

### New Capabilities
_None._

### Modified Capabilities
_None._ This is a tooling and source-language change with no change in behavior, so the change sets `skip_specs: true`. The existing e2e suite (one spec per capability, plus the visual suite) is the check that behavior did not change.

## Impact

- **Code:** every file under `src/` and `e2e/`, plus the three config files. New `tsconfig.json` (and any split configs) and a type-declaration file for the styled-components theme.
- **Dependencies (dev):** `typescript`, `typescript-eslint`, `@types/react`, `@types/react-dom`, `@types/ramda`, `@types/node`, and `jiti` (for ESLint's TypeScript config).
- **CI:** `.github/workflows/ci.yml` gains a typecheck step. Deploy is unchanged: it still ships `build/`.
- **Docs and tooling:** `CLAUDE.md`, `README.md`, `.claude/skills/pr-screenshots/`.
- **Not affected:** what the app does, the saved-game format, the visual baselines' pixels, `wrangler.jsonc`, and `deploy.yml`.
