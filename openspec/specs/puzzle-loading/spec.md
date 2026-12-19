# puzzle-loading Specification

## Purpose

Defines how a player starts a new game from one of the bundled stock puzzles or from a custom puzzle string they enter, and the format custom puzzles must use.

## Requirements

### Requirement: New Game dialog
Clicking New SHALL open a "New Game" dialog with two tabs, "Stock" and "Custom", with Stock selected first. Cancelling or dismissing the dialog SHALL leave the current game unchanged.

#### Scenario: Open and cancel
- **WHEN** the player clicks New and then Cancel
- **THEN** the dialog closes and the board, marks, and history are unchanged

### Requirement: Start a stock puzzle
The Stock tab SHALL offer 95 bundled puzzles, numbered 1–95, each with a miniature preview of the puzzle. Start SHALL stay disabled until a puzzle is chosen.

#### Scenario: Choose stock puzzle 1
- **WHEN** the player opens New, picks puzzle 1 in the Stock tab, and clicks Start
- **THEN** the board shows puzzle 1's given values and every other cell is an empty player cell

#### Scenario: Nothing chosen
- **WHEN** the Stock tab is open and no puzzle has been picked
- **THEN** Start is disabled

### Requirement: Solved stock puzzles are marked
In the Stock tab's list, each stock puzzle that has a solved game in the solve history SHALL show "Solved" and the day of its most recent solved game, as a medium date in the browser's locale and time zone, with no time of day. A solved game counts for a stock puzzle when it has the same given values, however the game was started. A stock puzzle with no solved game SHALL show no mark.

#### Scenario: Solved stock puzzle
- **WHEN** the solve history holds a solved game of stock puzzle 1 solved on 19 December 2026 at 3:42 PM, in an `en-US` browser, and the player opens the Stock list
- **THEN** puzzle 1 shows `Solved Dec 19, 2026` and no time of day

#### Scenario: Unsolved stock puzzle
- **WHEN** the solve history holds a solved game of stock puzzle 1 only, and the player opens the Stock list
- **THEN** puzzle 2 shows no solved mark

#### Scenario: Solved more than once
- **WHEN** stock puzzle 1 was solved on 17 December 2026 and again on 19 December 2026, in an `en-US` browser
- **THEN** puzzle 1 shows `Solved Dec 19, 2026` once

#### Scenario: Solved from the Custom tab
- **WHEN** the player entered stock puzzle 1's 81 characters as a custom puzzle and solved it
- **THEN** puzzle 1 in the Stock list shows the solved mark

#### Scenario: Custom puzzle solved
- **WHEN** the solve history holds only solved games of custom puzzles that are not stock puzzles
- **THEN** no stock puzzle shows a solved mark

#### Scenario: Day in local time
- **WHEN** stock puzzle 1 was solved at 11:30 PM on 19 December 2026 in the browser's time zone, in an `en-US` browser
- **THEN** puzzle 1 shows `Solved Dec 19, 2026`

#### Scenario: Empty solve history
- **WHEN** no game has been solved and the player opens the Stock list
- **THEN** no stock puzzle shows a solved mark

### Requirement: Custom puzzle format
A custom puzzle SHALL be 81 characters in row-major order, using `1`–`9` for given values and `.` or `0` for blanks. The input SHALL drop any other character as it is typed and SHALL accept at most 81 characters. Start SHALL be enabled only when exactly 81 characters are present.

#### Scenario: Valid custom puzzle
- **WHEN** the player enters `.8..4....3......1........2...5...4.69..1..8..2...........3.9....6....5.....2.....` and clicks Start
- **THEN** the board shows given 8 at row 1 column 2, given 4 at row 1 column 5, and so on, with empty player cells elsewhere

#### Scenario: Zeros are blanks
- **WHEN** the custom puzzle uses `0` instead of `.`
- **THEN** those cells are empty player cells

#### Scenario: Invalid characters dropped
- **WHEN** the player types `1a2 b3`
- **THEN** the field contains `123`

#### Scenario: Too short
- **WHEN** fewer than 81 characters are entered
- **THEN** Start is disabled

### Requirement: Starting a game resets history
Starting a new game SHALL populate the whole board from the chosen puzzle and clear undo/redo history.

#### Scenario: History cleared
- **WHEN** the player has made changes and starts a new game
- **THEN** undo and redo are disabled
