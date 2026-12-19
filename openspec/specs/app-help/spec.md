# app-help Specification

## Purpose

Gives players in-app instructions and shows which version they are running.

## Requirements

### Requirement: Help dialog
The help icon button SHALL open a dialog titled "soduko v<version>", where <version> is the current package version. The dialog explains how to use the app and credits the stock puzzles' source with a link to `http://norvig.com/top95.txt`. It SHALL call starting patterns "puzzles" (stock or custom), never "boards". "Okay", or dismissing the dialog, SHALL close it.

#### Scenario: Open help
- **WHEN** the player clicks the help icon
- **THEN** a dialog titled with the current version and the usage instructions is shown

#### Scenario: Struck marks explained
- **WHEN** the Help dialog is open
- **THEN** it explains that holding Shift and typing 1-9 strikes out that digit in the selected cells

#### Scenario: Digit highlight explained
- **WHEN** the Help dialog is open
- **THEN** it explains that typing 1-9 with nothing selected highlights that digit, and that toggling pencil marks or struck marks highlights that digit too

#### Scenario: Fill pencil marks explained
- **WHEN** the Help dialog is open
- **THEN** it explains that the pencil button fills every empty cell with the pencil marks its row, column, and box allow

#### Scenario: Puzzle wording
- **WHEN** the Help dialog is open
- **THEN** it refers to stock and custom puzzles, and does not use the word "board" for them

#### Scenario: Close help
- **WHEN** the player clicks Okay
- **THEN** the dialog closes and the game is unchanged

#### Scenario: Timer explained
- **WHEN** the Help dialog is open
- **THEN** it explains that the timer stops when the puzzle is solved, that the pause button pauses the game and blurs the board, and that the game pauses itself when the player switches to another tab, window, or app

#### Scenario: Solve history explained
- **WHEN** the Help dialog is open
- **THEN** it explains that the history button lists the solved puzzles, when each was solved, and how long each took
