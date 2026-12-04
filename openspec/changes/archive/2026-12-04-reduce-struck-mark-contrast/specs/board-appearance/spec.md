## MODIFIED Requirements

### Requirement: Struck marks are struck out
A struck mark SHALL be shown in its digit's pencil-mark position, at pencil-mark size, in a light grey (#9e9e9e) rather than the pencil-mark color, with a soft red (#e57373) horizontal line through it. Pencil marks SHALL keep the pencil-mark color (#3f51b5) and have no line. A cell may show pencil marks and struck marks together.

#### Scenario: Struck-out digit
- **WHEN** an empty cell has struck mark 5
- **THEN** a 5 is shown in the center position of the cell's 3×3 mark layout, colored #9e9e9e, with a #e57373 line through it

#### Scenario: Mixed marks
- **WHEN** an empty cell has pencil marks 1 and 9 and struck mark 4
- **THEN** 1 and 9 are shown in #3f51b5 without a line, and 4 is shown in #9e9e9e with a #e57373 line through it
