import { test, expect, type Page } from '@playwright/test';
import {
  COLORS,
  EMPTY,
  SOLUTION,
  open,
  cell,
  click,
  cellBackground,
  settle,
  savedSolveHistory,
  type GameOptions,
} from './helpers';
import type { SolvedGame } from '../src/types';

test.use({ locale: 'en-US', timezoneId: 'America/Toronto' });

const START = new Date('2026-12-19T15:00:00-05:00').getTime();

const STOCK_PUZZLE_1 = '4.....8.5.3..........7......2.....6.....8.4......1.......6.3.7.5..2.....1.4......';
const STOCK_SOLUTION_1 = '417369825632158947958724316825437169791586432346912758289643571573291684164875293';

// One empty cell (40) away from solved, with every other cell given
const NEARLY_SOLVED = `${SOLUTION.slice(0, 40)}.${SOLUTION.slice(41)}`;

// Player values for every blank cell of a puzzle but one
const valuesExcept = (puzzle: string, solution: string, last: number) => Object.fromEntries(
  puzzle.split('').flatMap((ch, i) => (ch === '.' && i !== last ? [[i, Number(solution[i])]] : [])),
);

const solvedGame = (overrides: Partial<SolvedGame> = {}): SolvedGame => ({
  solvedAt: START,
  puzzle: NEARLY_SOLVED,
  source: 'custom',
  elapsed: 60_000,
  ...overrides,
});

const openAtStart = async (page: Page, puzzle: string, options: GameOptions = {}) => {
  await page.clock.install({ time: START - 1000 });
  await page.clock.pauseAt(START);
  await open(page, puzzle, options);
};

const run = (page: Page, seconds: number) => page.clock.fastForward(seconds * 1000);

const solvedBanner = (page: Page) => page.getByText('Solved', { exact: true });

const enter = async (page: Page, i: number, value: string) => {
  await cell(page, i).click();
  await page.keyboard.press(value);
};

const solveNearlySolved = async (page: Page) => {
  await enter(page, 40, SOLUTION[40]);
  await expect(solvedBanner(page)).toBeVisible();
};

const historyLength = async (page: Page) => (await savedSolveHistory(page) ?? []).length;

const openHistory = async (page: Page) => {
  await page.getByTestId('history').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  return dialog;
};

const rows = (page: Page) => page.getByRole('dialog').getByTestId('solved-game');

test.describe('solving a game adds a solved game', () => {
  test('solving a stock puzzle records its puzzle, mark, time, and date', async ({ page }) => {
    await openAtStart(page, STOCK_PUZZLE_1, { values: valuesExcept(STOCK_PUZZLE_1, STOCK_SOLUTION_1, 1) });
    await run(page, 9 * 60 + 41);
    await enter(page, 1, STOCK_SOLUTION_1[1]);
    await expect(solvedBanner(page)).toBeVisible();
    await expect.poll(() => historyLength(page)).toBe(1);
    const [entry] = await savedSolveHistory(page) ?? [];
    expect(entry.puzzle).toBe(STOCK_PUZZLE_1);
    expect(entry.source).toBe('stock');
    expect(Math.floor(entry.elapsed / 1000)).toBe(9 * 60 + 41);
    expect(entry.solvedAt).toBeGreaterThanOrEqual(START + 581_000);
    expect(entry.solvedAt).toBeLessThan(START + 583_000);
  });

  test('an auto-set that places the last value records a solved game', async ({ page }) => {
    const puzzle = `${SOLUTION.slice(0, 40)}..${SOLUTION.slice(42)}`;
    await open(page, puzzle, { marks: { 41: [Number(SOLUTION[41])] } });
    await enter(page, 40, SOLUTION[40]);
    await expect(solvedBanner(page)).toBeVisible();
    await expect.poll(() => historyLength(page)).toBe(1);
  });
});

test.describe('one solved game per game', () => {
  test('undo and solve again adds no second one', async ({ page }) => {
    await open(page, NEARLY_SOLVED);
    await solveNearlySolved(page);
    await page.getByTestId('undo').click();
    await expect(solvedBanner(page)).toBeHidden();
    // Cell 40 is still selected; clicking it again would deselect it
    await page.keyboard.press(SOLUTION[40]);
    await expect(solvedBanner(page)).toBeVisible();
    await settle(page);
    expect(await historyLength(page)).toBe(1);
  });

  test('reset and solve again adds a second one', async ({ page }) => {
    await open(page, NEARLY_SOLVED);
    await solveNearlySolved(page);
    await page.getByRole('button', { name: 'Reset' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Reset' }).click();
    await expect(dialog).toBeHidden();
    await solveNearlySolved(page);
    await expect.poll(() => historyLength(page)).toBe(2);
  });

  test('reloading a solved game adds nothing', async ({ page }) => {
    await open(page, NEARLY_SOLVED);
    await solveNearlySolved(page);
    await expect.poll(() => historyLength(page)).toBe(1);
    await page.reload();
    await page.getByTestId('board').waitFor();
    await settle(page);
    expect(await historyLength(page)).toBe(1);
  });

  test('a solved save from an earlier release adds nothing', async ({ page }) => {
    await open(page, SOLUTION);
    await expect(solvedBanner(page)).toBeVisible();
    await settle(page);
    expect(await historyLength(page)).toBe(0);
  });
});

test.describe('stock or custom', () => {
  test('a custom puzzle is marked Custom', async ({ page }) => {
    await open(page, NEARLY_SOLVED);
    await solveNearlySolved(page);
    await expect.poll(() => historyLength(page)).toBe(1);
    expect((await savedSolveHistory(page) ?? [])[0].source).toBe('custom');
  });

  test('a custom puzzle typed the same as a stock one is marked Stock', async ({ page }) => {
    await open(page, EMPTY);
    await page.getByRole('button', { name: 'New' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('tab', { name: 'Custom' }).click();
    await dialog.getByRole('textbox').fill(STOCK_PUZZLE_1);
    await dialog.getByRole('button', { name: 'Start' }).click();
    await expect(dialog).toBeHidden();
    for (const [i, ch] of STOCK_PUZZLE_1.split('').entries()) {
      if (ch === '.') {
        await enter(page, i, STOCK_SOLUTION_1[i]);
      }
    }
    await expect(solvedBanner(page)).toBeVisible();
    await expect.poll(() => historyLength(page)).toBe(1);
    expect((await savedSolveHistory(page) ?? [])[0].source).toBe('stock');
  });

  test('a board with no given cells is marked Custom with an empty mini puzzle', async ({ page }) => {
    await open(page, EMPTY, { values: valuesExcept(EMPTY, SOLUTION, 40) });
    await solveNearlySolved(page);
    await expect.poll(() => historyLength(page)).toBe(1);
    const dialog = await openHistory(page);
    await expect(rows(page).first().getByTestId('source')).toHaveText('Custom');
    await expect(dialog.getByTestId('mini-puzzle')).toHaveText('');
  });
});

test.describe('solve history is saved', () => {
  test('a new game keeps the solve history', async ({ page }) => {
    await open(page, NEARLY_SOLVED, { solveHistory: [solvedGame()] });
    await page.getByRole('button', { name: 'New' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('tab', { name: 'Custom' }).click();
    await dialog.getByRole('textbox').fill(STOCK_PUZZLE_1);
    await dialog.getByRole('button', { name: 'Start' }).click();
    await expect(dialog).toBeHidden();
    await openHistory(page);
    await expect(rows(page)).toHaveCount(1);
  });

  test('a reload keeps the solve history', async ({ page }) => {
    await open(page, NEARLY_SOLVED, { solveHistory: [solvedGame({ solvedAt: START + 1000 }), solvedGame()] });
    await page.reload();
    await page.getByTestId('board').waitFor();
    await openHistory(page);
    await expect(rows(page)).toHaveCount(2);
  });

  test('a corrupt solve history shows none and the next solve adds one', async ({ page }) => {
    await open(page, NEARLY_SOLVED, { solveHistory: '{not json' });
    const dialog = await openHistory(page);
    await expect(dialog).toContainText('No solved games yet.');
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
    await solveNearlySolved(page);
    await expect.poll(() => historyLength(page)).toBe(1);
  });
});

test.describe('history button', () => {
  test('opens a dialog titled History', async ({ page }) => {
    await open(page, NEARLY_SOLVED);
    await expect(page.getByTestId('history')).toHaveAccessibleName('History');
    const dialog = await openHistory(page);
    await expect(dialog.getByRole('heading', { name: 'History' })).toBeVisible();
  });

  test('opens while paused and the game stays paused', async ({ page }) => {
    await open(page, NEARLY_SOLVED);
    await page.getByTestId('pause').click();
    const dialog = await openHistory(page);
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId('pause')).toHaveAccessibleName('Resume');
  });
});

test.describe('history dialog lists solved games', () => {
  test('the newest solved game comes first', async ({ page }) => {
    const yesterday = solvedGame({ solvedAt: START - 24 * 60 * 60 * 1000, source: 'custom' });
    await openAtStart(page, STOCK_PUZZLE_1, {
      values: valuesExcept(STOCK_PUZZLE_1, STOCK_SOLUTION_1, 1),
      solveHistory: [yesterday],
    });
    await enter(page, 1, STOCK_SOLUTION_1[1]);
    await expect(solvedBanner(page)).toBeVisible();
    await openHistory(page);
    await expect(rows(page).getByTestId('source')).toHaveText(['Stock', 'Custom']);
  });

  test('an entry shows its date and time, mini puzzle, mark, and time', async ({ page }) => {
    const solvedAt = new Date('2026-12-19T15:42:00-05:00').getTime();
    await open(page, NEARLY_SOLVED, {
      solveHistory: [solvedGame({ solvedAt, puzzle: STOCK_PUZZLE_1, source: 'stock', elapsed: 3_723_000 })],
    });
    await openHistory(page);
    const row = rows(page).first();
    await expect(row.getByTestId('solved-at')).toHaveText('Dec 19, 2026, 3:42 PM');
    await expect(row.getByTestId('source')).toHaveText('Stock');
    await expect(row.getByTestId('elapsed')).toHaveText('1:02:03');
    await expect(row.getByTestId('mini-puzzle')).toHaveText(STOCK_PUZZLE_1.replace(/\./g, ''));
  });

  test('a long list fits in the window and scrolls to the oldest', async ({ page }) => {
    const solveHistory = Array.from({ length: 30 }, (_, i) => solvedGame({ solvedAt: START - i * 60_000, elapsed: (i + 1) * 1000 }));
    await open(page, NEARLY_SOLVED, { solveHistory });
    const dialog = await openHistory(page);
    await expect(rows(page)).toHaveCount(30);
    const box = await dialog.boundingBox();
    const viewport = page.viewportSize();
    expect(box && viewport && box.y + box.height <= viewport.height).toBe(true);
    const oldest = rows(page).last();
    await expect(oldest).not.toBeInViewport();
    await oldest.scrollIntoViewIfNeeded();
    await expect(oldest).toBeInViewport();
    await expect(oldest.getByTestId('elapsed')).toHaveText('0:30');
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeInViewport();
  });

  test('an empty solve history says so', async ({ page }) => {
    await open(page, NEARLY_SOLVED);
    const dialog = await openHistory(page);
    await expect(dialog).toContainText('No solved games yet.');
    await expect(rows(page)).toHaveCount(0);
  });

  test('Close leaves the board and selection as they were', async ({ page }) => {
    await open(page, NEARLY_SOLVED);
    await click(page, 40);
    const dialog = await openHistory(page);
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
    await settle(page);
    expect(await cellBackground(page, 40)).toBe(COLORS.selected);
    await expect(solvedBanner(page)).toBeHidden();
    await expect(page.getByTestId('pause')).toHaveAccessibleName('Pause');
  });
});
