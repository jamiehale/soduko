# Tasks

## 1. Pencil mark style

- [x] 1.1 Change `theme.colors.mark.text` to `#283593` in `src/theme.js` and make non-struck marks `font-weight: 600` in `src/MarkedCell.jsx`; verify `npm run lint` passes
- [x] 1.2 Add `COLORS.mark` to `e2e/helpers.js`; check pencil-mark color and weight in the struck-mark drawing test (`e2e/board-editing.spec.js`) and in `e2e/visual.spec.js` (replacing "pencil marks use the player-value color"); verify `npx playwright test e2e/board-editing.spec.js e2e/visual.spec.js -g "strike|pencil marks"` passes

## 2. Baselines

- [x] 2.1 Regenerate the visual baselines with `npx playwright test e2e/visual.spec.js --update-snapshots=all`, review each changed PNG, confirm only screenshots with pencil marks changed, and verify `npm run test:e2e` passes

## Workflow follow-up

- Archive `reduce-struck-mark-contrast` before this change, since this change's struck-mark delta builds on it.
