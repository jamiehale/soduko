# Proposal

## Why

`reduce-struck-mark-contrast` made struck marks recede, but pencil marks are still thin #3f51b5 at pencil-mark size. They should stand out more, both on their own and next to struck marks.

## What Changes

- Pencil marks become a darker indigo (#283593), in bold.
- Player values keep #3f51b5, so pencil marks no longer share the player-value color.
- Struck marks don't change: grey (#9e9e9e) at normal weight, with a #e57373 line.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `board-appearance`:
  - "Cell state colors": pencil marks become bold #283593.
  - "Struck marks are struck out": the pencil-mark color it refers to changes to bold #283593.

## Impact

- `src/theme.js` (`mark.text`) and `src/MarkedCell.jsx` (bold pencil marks).
- `e2e/helpers.js` (new `COLORS.mark`), `e2e/board-editing.spec.js`, and `e2e/visual.spec.js` (the "pencil marks use the player-value color" test checks the new style).
- Visual baselines that show pencil marks need regenerating.
- No saved-game or behavior changes.
- This change's delta for "Struck marks are struck out" builds on `reduce-struck-mark-contrast`'s, so archive that change first.
