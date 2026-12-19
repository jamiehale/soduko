# Spec Delta

## ADDED Requirements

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
