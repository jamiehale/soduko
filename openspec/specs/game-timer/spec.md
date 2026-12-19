# game-timer Specification

## Purpose

Shows the player how long the current game has taken, and lets them pause it without being able to keep solving while the clock is stopped.

## Requirements

### Requirement: Timer display
The app SHALL show the game's playing time above the board, right-aligned to the board, with a pause button beside it. The time SHALL read `m:ss` under one hour and `h:mm:ss` from one hour on.

#### Scenario: Under an hour
- **WHEN** the game has run for 75 seconds
- **THEN** the timer reads `1:15`

#### Scenario: Over an hour
- **WHEN** the game has run for 1 hour, 2 minutes, and 3 seconds
- **THEN** the timer reads `1:02:03`

### Requirement: Timer starts with each game
Starting a stock puzzle, starting a custom puzzle, or resetting the board SHALL set the timer to 0:00 and start it, even if the game was paused or solved before.

#### Scenario: Stock puzzle
- **WHEN** the player starts stock puzzle 1
- **THEN** the timer reads `0:00` and counts up

#### Scenario: Reset a paused game
- **WHEN** the game is paused at `4:10` and the player confirms Reset
- **THEN** the board is not blurred and the timer reads `0:00` and counts up

#### Scenario: Cancelled new game
- **WHEN** the player opens New Game at `2:00` and clicks Cancel
- **THEN** the timer keeps the game's time and counts on from there

### Requirement: Timer stops when solved
When the board becomes solved, the timer SHALL stop and keep its time. It SHALL NOT start again for that game, even if the board stops being solved; only a new game or Reset restarts it. While the timer is stopped, the pause button SHALL be disabled.

#### Scenario: Last value entered
- **WHEN** the player enters the last correct value at `9:41`
- **THEN** the timer stays at `9:41` and the pause button is disabled

#### Scenario: Undo after solving
- **WHEN** the board is solved at `9:41` and the player clicks undo and waits a minute
- **THEN** the timer still reads `9:41`

### Requirement: Player pauses the game
Clicking the pause button while the timer runs SHALL pause the game: the timer stops and the button becomes a resume button. Clicking resume, or clicking the board, SHALL end the pause and the timer SHALL count on from where it stopped. The click that ends the pause SHALL NOT change the selection.

#### Scenario: Pause and resume
- **WHEN** the player pauses at `3:00`, waits a minute, and clicks resume
- **THEN** the timer reads `3:00` and counts up again

#### Scenario: Resume by clicking the board
- **WHEN** the game is paused and the player clicks a cell
- **THEN** the game is no longer paused and the selection is unchanged

### Requirement: Paused board is blurred
While the player or the page has paused the game, the board's cells SHALL be blurred so that no value, pencil mark, or highlight can be read.

#### Scenario: Blurred while paused
- **WHEN** the player pauses the game
- **THEN** the board is blurred

#### Scenario: Clear after resume
- **WHEN** the player resumes the game
- **THEN** the board is no longer blurred

### Requirement: A paused game ignores the board controls
While the player or the page has paused the game, fill pencil marks, undo, and redo SHALL be disabled, and any auto-set still waiting SHALL be cancelled. New, Reset, and Help SHALL still work.

#### Scenario: Controls disabled
- **WHEN** the game is paused with undo history
- **THEN** the fill pencil marks, undo, and redo buttons are disabled

#### Scenario: Help while paused
- **WHEN** the game is paused and the player opens and closes Help
- **THEN** the game is still paused and the board is still blurred

### Requirement: Page pauses the game when it loses focus
When the page is hidden (another tab, a minimized window) or the window loses focus (another window or app), the game SHALL pause as if the player had clicked pause. It SHALL stay paused when the page comes back, until the player resumes it. This SHALL do nothing while the timer is stopped.

#### Scenario: Switch tab
- **WHEN** the timer runs and the page becomes hidden
- **THEN** the timer stops, and when the page is shown again the game is paused and the board is blurred

#### Scenario: Window loses focus
- **WHEN** the timer runs and the window loses focus
- **THEN** the game is paused

#### Scenario: Solved game
- **WHEN** the board is solved and the window loses focus
- **THEN** the board is not blurred

### Requirement: Open dialogs stop the timer
While a dialog (New Game, Reset, Help, or History) is open, the timer SHALL NOT count. When the dialog closes, the timer SHALL count again unless the game is paused by the player or the page, or the timer is stopped. A dialog alone SHALL NOT blur the board.

#### Scenario: Help dialog
- **WHEN** the timer reads `2:00` and the player keeps Help open for a minute, then closes it
- **THEN** the timer reads `2:00` and counts up

#### Scenario: History dialog
- **WHEN** the timer reads `2:00` and the player keeps History open for a minute, then closes it
- **THEN** the timer reads `2:00` and counts up

#### Scenario: Focus lost behind a dialog
- **WHEN** Help is open and the window loses focus, and then the player closes Help
- **THEN** the game is paused and the board is blurred

### Requirement: Playing time is saved
The app SHALL save the playing time, and whether the timer is stopped, in browser local storage as the timer runs and whenever it stops. When a game loads with saved time above zero and a timer that is not stopped, the game SHALL load paused. A saved game with no saved time SHALL load with the timer at 0:00 and running.

#### Scenario: Reload mid-game
- **WHEN** the timer reads `5:30` and the player reloads the page
- **THEN** the timer reads `5:30`, the game is paused, and the board is blurred

#### Scenario: Reload a solved game
- **WHEN** the board was solved at `9:41` and the player reloads the page
- **THEN** the timer reads `9:41`, the board is not blurred, and the pause button is disabled

#### Scenario: Save from an earlier release
- **WHEN** local storage holds a game but no saved time
- **THEN** the game loads as saved, not paused, and the timer reads `0:00` and counts up
