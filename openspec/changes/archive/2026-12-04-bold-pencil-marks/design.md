# Design

## Context

`MarkedCell` renders pencil marks in `theme.colors.mark.text` (#3f51b5, same as player values) at normal weight, and struck marks in grey with a soft red line (from `reduce-struck-mark-contrast`).

## Goals / Non-Goals

**Goals:**
- Pencil marks read clearly on every cell background, and clearly apart from struck marks.

**Non-Goals:**
- Changing player values, given values, struck marks, mark size, or layout.

## Decisions

- **#283593 (indigo 800), weight 600.** Picked from five rendered options: current; indigo 800; indigo 900; current bold; indigo 800 bold. Bold dark indigo gives the widest gap from the thin grey struck marks and stays clear on the selected background (#aaf). Indigo 900 without bold reads as nearly black, close to given values.
- **Split pencil marks from player values.** Player values keep #3f51b5. Darkening them too would change every board screenshot, and the large digits don't need it; size already tells a player value from a pencil mark.
- **Weight only on pencil marks.** Struck marks stay at normal weight so the bold/thin difference adds to the color difference.

## Risks / Trade-offs

- [Bold marks could crowd a cell with all nine marks] → Checked on the `marks` baseline, which has a cell with all nine; they still fit the 3×3 layout.
- [Several visual baselines change] → Regenerate with `--update-snapshots=all` (mark-only changes fall under the 1% `maxDiffPixelRatio`) and confirm only screenshots showing pencil marks changed.
