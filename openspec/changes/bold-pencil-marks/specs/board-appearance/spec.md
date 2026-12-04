## MODIFIED Requirements

### Requirement: Cell state colors
A cell's text color SHALL depend only on its content: given values black, player values #3f51b5, and pencil marks a darker indigo (#283593) in bold. Its background SHALL depend only on its state, in this order of precedence:

| State | Background |
|---|---|
| Error | #ff5252 |
| Selected (or same value as the single selection) | #aaf |
| Peer | #ddf |
| Related mark | #ffff44 |
| None | white |

Highlighting and errors SHALL NOT change text color. Interactive controls SHALL keep their existing colors.

#### Scenario: Error color
- **WHEN** a given cell is in conflict
- **THEN** its background is #ff5252 and its text stays black

#### Scenario: Peer color
- **WHEN** a single cell is selected
- **THEN** its non-selected peers have background #ddf

#### Scenario: Player value text
- **WHEN** a cell holding a player value is selected
- **THEN** its text stays #3f51b5 on the #aaf background

#### Scenario: Pencil mark text
- **WHEN** an empty cell has pencil mark 5
- **THEN** the 5 is shown bold in #283593

### Requirement: Struck marks are struck out
A struck mark SHALL be shown in its digit's pencil-mark position, at pencil-mark size, in a light grey (#9e9e9e) at normal weight, with a soft red (#e57373) horizontal line through it. Pencil marks SHALL be bold #283593 and have no line. A cell may show pencil marks and struck marks together.

#### Scenario: Struck-out digit
- **WHEN** an empty cell has struck mark 5
- **THEN** a 5 is shown in the center position of the cell's 3×3 mark layout, colored #9e9e9e, with a #e57373 line through it

#### Scenario: Mixed marks
- **WHEN** an empty cell has pencil marks 1 and 9 and struck mark 4
- **THEN** 1 and 9 are shown bold in #283593 without a line, and 4 is shown in #9e9e9e with a #e57373 line through it
