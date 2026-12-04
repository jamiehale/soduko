# Design

## Context

`MarkedCell` renders every mark, struck or not, in `theme.colors.mark.text` (#3f51b5) and adds a red `line-through` for struck marks. The cell behind a mark can be white, peer (#ddf), related (#ffff44), selected (#aaf), or conflict red (#ff5252), so the struck digit has to stay readable on all of them.

## Goals / Non-Goals

**Goals:**
- A struck mark reads as clearly weaker than a pencil mark at a glance.
- The struck digit stays legible on every cell background.

**Non-Goals:**
- Changing the line's width or style, mark size, or layout.
- Changing pencil marks or values.

## Decisions

- **A fixed grey, not opacity.** Add `theme.colors.strike.text: '#9e9e9e'` (MUI grey 500) and use it for struck marks. A grey also changes hue, not just lightness, which helps tell the two apart. Opacity on the indigo would blend with each background and is harder to assert in tests (computed `color` stays indigo). A lighter indigo (#9fa8da) keeps the same hue, so it separates less.
- **Soften the line to #e57373 (MUI red 300), not remove it.** The line is what says "struck", so it stays red, but pure #ff0000 pulled the eye to marks the player has ruled out. A paler red (#ef9a9a) gets hard to see over the grey digit and on the peer and selected backgrounds.

## Risks / Trade-offs

- [Grey on the selected background (#aaf) has low contrast] → The selection is short-lived, and the line still marks the digit. If it proves too faint, darken the grey (e.g. #888) in a follow-up; only the theme value and baselines change.
- [Visual baseline changes] → Regenerate only `struck-marks.png` and check that no other snapshot changed.
