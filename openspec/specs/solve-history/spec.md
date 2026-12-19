# solve-history Specification

## Purpose

Keeps a record of every game the player solves, with its puzzle and time, and lets the player look back through that record.

## Requirements

### Requirement: Solving a game adds a solved game
When the board becomes solved while the player plays, the app SHALL add a solved game to the solve history. It SHALL hold the date and time the board was solved, the puzzle (the given values), whether the puzzle is stock or custom, and the time the timer stopped at.

#### Scenario: Solve a stock puzzle
- **WHEN** the player starts stock puzzle 1 and enters the last correct value at `9:41`
- **THEN** the solve history holds one solved game with puzzle 1's given values, marked Stock, with time `9:41` and the current date and time

#### Scenario: Solve by auto-set
- **WHEN** an auto-set places the last value of the board
- **THEN** the solve history holds one new solved game

### Requirement: One solved game per game
A game SHALL add at most one solved game. Once the timer has stopped because the board was solved, making the board unsolved and solved again SHALL NOT add another. Reset and starting a new game begin a game that can add one. Loading a saved game whose board is already solved SHALL NOT add one.

#### Scenario: Undo and solve again
- **WHEN** the player solves the board, clicks undo, and enters the same value again
- **THEN** the solve history holds one solved game for it

#### Scenario: Reset and solve again
- **WHEN** the player solves the board, confirms Reset, and solves it again
- **THEN** the solve history holds two solved games for that puzzle

#### Scenario: Reload a solved game
- **WHEN** the board was solved and the player reloads the page
- **THEN** no solved game is added

#### Scenario: Solved save from an earlier release
- **WHEN** local storage holds a solved game but no saved time and no solve history
- **THEN** the solve history stays empty

### Requirement: Stock or custom
A solved game SHALL be marked Stock when its puzzle has the same given values as one of the 95 stock puzzles, and Custom otherwise, however the game was started.

#### Scenario: Custom puzzle
- **WHEN** the player solves a custom puzzle that is not a stock puzzle
- **THEN** its solved game is marked Custom

#### Scenario: Custom puzzle typed the same as a stock one
- **WHEN** the player enters stock puzzle 1's 81 characters as a custom puzzle and solves it
- **THEN** its solved game is marked Stock

#### Scenario: Board with no given cells
- **WHEN** the player fills the empty default board and solves it
- **THEN** its solved game is marked Custom and its mini puzzle shows no digits

### Requirement: Solve history is saved
The app SHALL save the solve history in browser local storage, apart from the game. Starting a new game, resetting, and reloading SHALL keep it. When the saved solve history is missing or cannot be read, the app SHALL start with an empty solve history and keep working.

#### Scenario: New game keeps the solve history
- **WHEN** the solve history holds a solved game and the player starts a new game
- **THEN** the solve history still holds it

#### Scenario: Reload
- **WHEN** the solve history holds two solved games and the player reloads the page
- **THEN** the History dialog shows the same two solved games

#### Scenario: Corrupt solve history
- **WHEN** the saved solve history is not valid JSON
- **THEN** the History dialog shows no solved games and the next solve adds one

### Requirement: History button
A history icon button, labelled "History", SHALL sit at the left end of the timer row. Clicking it SHALL open the History dialog. It SHALL work while the game is paused and after the board is solved.

#### Scenario: Open history
- **WHEN** the player clicks the history button
- **THEN** a dialog titled "History" opens

#### Scenario: Open while paused
- **WHEN** the player pauses the game and clicks the history button
- **THEN** the History dialog opens, and after it closes the game is still paused

### Requirement: History dialog lists solved games
The History dialog SHALL list every solved game, newest first. Each SHALL show the date and time it was solved, in the browser's locale with hours and minutes; a mini puzzle of its puzzle; a "Stock" or "Custom" mark; and its time in the timer's format. When the list is taller than the dialog, the list SHALL scroll inside the dialog. "Close", or dismissing the dialog, SHALL close it and leave the game unchanged.

#### Scenario: Newest first
- **WHEN** the player solved custom puzzle A yesterday and stock puzzle B today, then opens History
- **THEN** B's entry comes first and A's second

#### Scenario: Entry contents
- **WHEN** a stock puzzle was solved on 19 December 2026 at 3:42 PM with time `1:02:03`, in an `en-US` browser
- **THEN** its entry shows `Dec 19, 2026, 3:42 PM`, the puzzle's given values in a mini puzzle, `Stock`, and `1:02:03`

#### Scenario: Long list scrolls
- **WHEN** the solve history holds 30 solved games and the player opens History
- **THEN** the dialog fits in the window and the player can scroll to the oldest solved game

#### Scenario: Empty solve history
- **WHEN** no game has been solved and the player opens History
- **THEN** the dialog says "No solved games yet."

#### Scenario: Close
- **WHEN** the History dialog is open and the player clicks Close
- **THEN** the dialog closes and the board, selection, and timer are as before
