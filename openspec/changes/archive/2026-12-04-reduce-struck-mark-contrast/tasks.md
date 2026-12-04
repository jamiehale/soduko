# Tasks

## 1. Struck mark color

- [x] 1.1 Add `text: '#9e9e9e'` to `theme.colors.strike` and change its `line` to `#e57373` in `src/theme.js`, and use the grey for struck marks in `src/MarkedCell.jsx`, leaving pencil marks on `theme.colors.mark.text`; verify `npm run lint` passes
- [x] 1.2 Update the "draws the strike as a red line" test in `e2e/board-editing.spec.js` to expect color `rgb(158, 158, 158)` and line color `rgb(229, 115, 115)`, and add a check that a pencil mark in the same cell stays indigo; verify `npx playwright test e2e/board-editing.spec.js -g "strike"` passes
- [x] 1.3 Regenerate the `struck-marks.png` baseline with `npx playwright test e2e/visual.spec.js -g "struck marks" --update-snapshots=all` (the change is under the 1% `maxDiffPixelRatio`, so a plain update keeps the old image), review the PNG, and verify `npm run test:e2e` passes with no other snapshot changes

## Workflow follow-up

- Post before/after screenshots on the PR with the `pr-screenshots` skill.
- Archive the change after review.
