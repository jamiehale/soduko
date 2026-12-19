import { test, expect, type Locator, type Page } from '@playwright/test';
import type { SolvedGame } from '../src/types';
import stockPuzzles from '../src/puzzles/top95';
import {
  COLORS,
  EMPTY,
  PUZZLE,
  SOLUTION,
  open,
  cell,
  center,
  cellState,
  click,
} from './helpers';

// In PUZZLE, given 8 sits at cells 1 and 42; cell 9 is a given 3 in row 1.
// Cell 2 is a peer of cell 1, and cell 70 is not.

const highlightOptions = {
  values: { 13: 5, 50: 8 },
  marks: { 2: [6, 8], 70: [1, 8], 72: [2, 3] },
};

const START = new Date('2026-01-01T09:00:00').getTime();

const STOCK_PUZZLE_1 = '4.....8.5.3..........7......2.....6.....8.4......1.......6.3.7.5..2.....1.4......';
const STOCK_PUZZLE_3 = stockPuzzles[2];

// The clock stays paused so the timer reads 0:00. Each step runs it just long
// enough for a frame and pending timeouts, well under the timer's 1-second tick.
const pauseClock = async ({ page }: { page: Page }) => {
  await page.clock.install({ time: START - 1000 });
  await page.clock.pauseAt(START);
};

const step = (page: Page) => page.clock.runFor(50);

const clickCell = async (page: Page, i: number) => {
  await cell(page, i).click();
  await step(page);
};

const dragCells = async (page: Page, cells: number[]) => {
  const start = await center(page, cells[0]);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  for (const i of cells.slice(1)) {
    const point = await center(page, i);
    await page.mouse.move(point.x, point.y, { steps: 2 });
  }
  await page.mouse.up();
  await step(page);
};

// An open dialog holds the timer, so the clock can run its transitions out
const openDialog = async (page: Page, button: Locator) => {
  await button.click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await page.clock.runFor(1000);
  return dialog;
};

test.describe('board screenshots', () => {
  test.beforeEach(pauseClock);

  test('empty board', async ({ page }) => {
    await open(page, EMPTY);
    await expect(page).toHaveScreenshot('empty-board.png');
  });

  test('puzzle with no selection', async ({ page }) => {
    await open(page, PUZZLE, highlightOptions);
    await expect(page).toHaveScreenshot('puzzle.png');
  });

  test('single selection with peer, value, and related highlighting', async ({ page }) => {
    await open(page, PUZZLE, highlightOptions);
    await clickCell(page, 1);
    await expect(page).toHaveScreenshot('single-selection.png');
  });

  test('multi-cell selection', async ({ page }) => {
    await open(page, PUZZLE, highlightOptions);
    await dragCells(page, [18, 19, 20, 21]);
    await expect(page).toHaveScreenshot('multi-selection.png');
  });

  test('pencil marks', async ({ page }) => {
    await open(page, PUZZLE, {
      marks: {
        0: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        2: [1, 5, 9],
        3: [2, 4, 6, 8],
        5: [7],
      },
    });
    await expect(page).toHaveScreenshot('marks.png');
  });

  test('struck marks', async ({ page }) => {
    // Selecting the given 8 makes 70 related and 71, with a struck 8, a peer
    await open(page, PUZZLE, {
      ...highlightOptions,
      strikes: { 70: [5], 71: [4, 8], 72: [7] },
    });
    await clickCell(page, 1);
    await expect(page).toHaveScreenshot('struck-marks.png');
  });

  test('digit highlight', async ({ page }) => {
    await open(page, PUZZLE, highlightOptions);
    await page.keyboard.press('8');
    await step(page);
    await expect(page).toHaveScreenshot('digit-highlight.png');
  });

  test('conflict', async ({ page }) => {
    await open(page, PUZZLE, { values: { 13: 3 } });
    await expect(page).toHaveScreenshot('conflict.png');
  });

  test('solved', async ({ page }) => {
    const puzzle = `${SOLUTION.slice(0, 40)}.${SOLUTION.slice(41)}`;
    await open(page, puzzle, { values: { 40: Number(SOLUTION[40]) } });
    await expect(page.getByText('Solved', { exact: true })).toBeVisible();
    await expect(page).toHaveScreenshot('solved.png');
  });

  test('paused', async ({ page }) => {
    await open(page, PUZZLE, { ...highlightOptions, timer: { elapsed: 250_000, stopped: false } });
    await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
    await expect(page).toHaveScreenshot('paused.png');
  });

  test('solved timer', async ({ page }) => {
    const puzzle = `${SOLUTION.slice(0, 40)}.${SOLUTION.slice(41)}`;
    await open(page, puzzle, { values: { 40: Number(SOLUTION[40]) }, timer: { elapsed: 581_000, stopped: true } });
    await expect(page.getByTestId('pause')).toBeDisabled();
    await expect(page).toHaveScreenshot('solved-timer.png');
  });
});

test.describe('dialog screenshots', () => {
  test.beforeEach(pauseClock);

  test('new game, stock tab', async ({ page }) => {
    await open(page, PUZZLE);
    await openDialog(page, page.getByRole('button', { name: 'New' }));
    await expect(page).toHaveScreenshot('new-game-stock.png');
  });

  test('new game, stock puzzle list', async ({ page }) => {
    await open(page, PUZZLE);
    const dialog = await openDialog(page, page.getByRole('button', { name: 'New' }));
    await dialog.locator('[aria-haspopup="listbox"]').click();
    await page.getByRole('option').first().waitFor();
    await page.clock.runFor(1000);
    // Keep the pointer off the list so no option shows a hover state
    await page.mouse.move(790, 890);
    await expect(page).toHaveScreenshot('new-game-stock-list.png');
  });

  test('new game, custom tab', async ({ page }) => {
    await open(page, PUZZLE);
    const dialog = await openDialog(page, page.getByRole('button', { name: 'New' }));
    await dialog.getByRole('tab', { name: 'Custom' }).click();
    await dialog.getByRole('textbox').fill(PUZZLE);
    await page.clock.runFor(1000);
    await expect(page).toHaveScreenshot('new-game-custom.png');
  });

  test('reset confirmation', async ({ page }) => {
    await open(page, PUZZLE);
    await openDialog(page, page.getByRole('button', { name: 'Reset' }));
    await expect(page).toHaveScreenshot('reset-confirmation.png');
  });

  test('help, version masked', async ({ page }) => {
    await open(page, PUZZLE);
    const dialog = await openDialog(page, page.getByTestId('help'));
    // Replace the version with a placeholder so version bumps don't change the image
    await dialog.getByText(/^soduko v/).evaluate((el) => {
      el.textContent = 'soduko vX.Y.Z';
    });
    await expect(page).toHaveScreenshot('help.png');
  });
});

test.describe('history screenshots', () => {
  test.use({ locale: 'en-US', timezoneId: 'America/Toronto' });
  test.beforeEach(pauseClock);

  test('new game, stock puzzle list with solved puzzles', async ({ page }) => {
    const solveHistory: SolvedGame[] = [
      { solvedAt: new Date('2026-12-19T15:42:00-05:00').getTime(), puzzle: STOCK_PUZZLE_3, source: 'stock', elapsed: 3_723_000 },
      { solvedAt: new Date('2026-09-30T20:05:00-04:00').getTime(), puzzle: STOCK_PUZZLE_1, source: 'stock', elapsed: 581_000 },
    ];
    await open(page, PUZZLE, { solveHistory });
    const dialog = await openDialog(page, page.getByRole('button', { name: 'New' }));
    await dialog.locator('[aria-haspopup="listbox"]').click();
    await page.getByRole('option').first().waitFor();
    await page.clock.runFor(1000);
    // Keep the pointer off the list so no option shows a hover state
    await page.mouse.move(790, 890);
    await expect(page).toHaveScreenshot('new-game-stock-list-solved.png');
  });

  test('history with solved games', async ({ page }) => {
    const solveHistory: SolvedGame[] = [
      { solvedAt: new Date('2026-12-19T15:42:00-05:00').getTime(), puzzle: PUZZLE, source: 'custom', elapsed: 3_723_000 },
      { solvedAt: new Date('2026-12-18T20:05:00-05:00').getTime(), puzzle: STOCK_PUZZLE_1, source: 'stock', elapsed: 581_000 },
      { solvedAt: new Date('2026-12-17T08:30:00-05:00').getTime(), puzzle: EMPTY, source: 'custom', elapsed: 45_000 },
    ];
    await open(page, PUZZLE, { solveHistory });
    await openDialog(page, page.getByTestId('history'));
    await expect(page).toHaveScreenshot('history.png');
  });

  test('history, empty', async ({ page }) => {
    await open(page, PUZZLE);
    await openDialog(page, page.getByTestId('history'));
    await expect(page).toHaveScreenshot('history-empty.png');
  });
});

test.describe('cell state colors', () => {
  test('text color follows content, background follows state', async ({ page }) => {
    await open(page, PUZZLE, { ...highlightOptions, values: { ...highlightOptions.values, 17: 1 } });
    await click(page, 1);
    const states: Record<number, Awaited<ReturnType<typeof cellState>>> = {};
    for (const i of [1, 42, 50, 2, 70, 13, 80, 16, 17]) {
      states[i] = await cellState(page, i);
    }
    // Selected given value, same-value given value, same-value player value
    expect(states[1]).toMatchObject({ background: COLORS.selected, color: COLORS.black });
    expect(states[42]).toMatchObject({ background: COLORS.selected, color: COLORS.black });
    expect(states[50]).toMatchObject({ background: COLORS.selected, color: COLORS.indigo });
    // Peer with the matching mark stays a peer
    expect(states[2]).toMatchObject({ background: COLORS.peer });
    // Related mark
    expect(states[70]).toMatchObject({ background: COLORS.related });
    // A filled cell is blocked for the selected value, but keeps its text color
    expect(states[13]).toMatchObject({ background: COLORS.peer, color: COLORS.indigo });
    // Unhighlighted empty cell
    expect(states[80]).toMatchObject({ background: COLORS.white });
    // Conflicting given and player values (both 1 in row 1) keep their text colors
    expect(states[16]).toMatchObject({ background: COLORS.error, color: COLORS.black });
    expect(states[17]).toMatchObject({ background: COLORS.error, color: COLORS.indigo });
  });

  test('pencil marks are dark indigo and bold', async ({ page }) => {
    await open(page, EMPTY, { marks: { 0: [5] } });
    const style = await page.locator('[data-cell="0"] p').first().evaluate((el) => {
      const s = getComputedStyle(el);
      return { color: s.color, weight: s.fontWeight };
    });
    expect(style).toEqual({ color: COLORS.mark, weight: '600' });
    expect((await cellState(page, 0)).background).toBe(COLORS.white);
  });
});
