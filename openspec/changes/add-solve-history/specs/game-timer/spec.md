# Spec Delta

## MODIFIED Requirements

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
