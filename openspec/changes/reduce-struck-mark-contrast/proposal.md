# Proposal

## Why

A struck mark uses the same indigo (#3f51b5) as a pencil mark, and only a thin red line sets it apart. At pencil-mark size, players can't easily tell a struck mark from a pencil mark at a glance, and the pure red (#ff0000) line draws more attention than a ruled-out digit deserves.

## What Changes

- Show the digit of a struck mark in a light grey (#9e9e9e) instead of the pencil-mark indigo, so it recedes and the pencil marks stand out.
- Soften the line through it from pure red (#ff0000) to a lighter red (#e57373). Keep its position and size.
- Pencil marks don't change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `board-appearance`: the "Struck marks are struck out" requirement changes the struck digit's color from the pencil-mark color to a lower-contrast grey, and the line from #ff0000 to #e57373.

## Impact

- `src/theme.js` (new struck-digit color, softer line color) and `src/MarkedCell.jsx` (use it for struck marks).
- `e2e/board-editing.spec.js`: the struck-mark drawing test checks the digit and line colors.
- `e2e/visual.spec.js-snapshots/struck-marks.png` needs a new baseline.
- No saved-game or behavior changes.
