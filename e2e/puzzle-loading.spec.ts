import { test, expect, type Locator, type Page } from '@playwright/test';
import type { SolvedGame } from '../src/types';
import {
  PUZZLE,
  EMPTY,
  open,
  cellValue,
  click,
  boardValues,
  givenValues,
} from './helpers';

const STOCK_PUZZLE_1 = '4.....8.5.3..........7......2.....6.....8.4......1.......6.3.7.5..2.....1.4......';

const openNewGame = async (page: Page) => {
  await page.getByRole('button', { name: 'New' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('New Game');
  return dialog;
};

const startButton = (dialog: Locator) => dialog.getByRole('button', { name: 'Start' });

const chooseCustom = async (dialog: Locator, puzzle: string) => {
  await dialog.getByRole('tab', { name: 'Custom' }).click();
  await dialog.getByRole('textbox').fill(puzzle);
};

test.describe('new game dialog', () => {
  test('opens on the Stock tab', async ({ page }) => {
    await open(page, EMPTY);
    const dialog = await openNewGame(page);
    await expect(dialog.getByRole('tab', { name: 'Stock' })).toHaveAttribute('aria-selected', 'true');
    await expect(dialog.getByRole('tab', { name: 'Custom' })).toHaveAttribute('aria-selected', 'false');
  });

  test('cancel leaves the game unchanged', async ({ page }) => {
    await open(page, PUZZLE, { values: { 0: 5 }, marks: { 2: [1] }, history: [{}] });
    const dialog = await openNewGame(page);
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    const expected = givenValues(PUZZLE);
    expected[0] = 5;
    expect(await boardValues(page)).toEqual(expected);
    await expect(page.getByTestId('undo')).toBeEnabled();
  });
});

test.describe('stock puzzles', () => {
  test('offers 95 numbered puzzles with previews', async ({ page }) => {
    await open(page, EMPTY);
    const dialog = await openNewGame(page);
    await dialog.locator('[aria-haspopup="listbox"]').click();
    const options = page.getByRole('option');
    await expect(options).toHaveCount(95);
    await expect(options.first()).toContainText('1:');
    await expect(options.last()).toContainText('95:');
    await expect(options.first()).toContainText('4');
  });

  test('start is disabled until a puzzle is chosen', async ({ page }) => {
    await open(page, EMPTY);
    const dialog = await openNewGame(page);
    await expect(startButton(dialog)).toBeDisabled();
  });

  test('starts stock puzzle 1', async ({ page }) => {
    await open(page, EMPTY);
    const dialog = await openNewGame(page);
    await dialog.locator('[aria-haspopup="listbox"]').click();
    await page.getByRole('option').first().click();
    await expect(startButton(dialog)).toBeEnabled();
    await startButton(dialog).click();
    await expect(dialog).toBeHidden();
    expect(await boardValues(page)).toEqual(givenValues(STOCK_PUZZLE_1));
  });
});

test.describe('solved stock puzzles are marked', () => {
  test.use({ locale: 'en-US', timezoneId: 'America/Toronto' });

  const solved = (puzzle: string, when: string, source: SolvedGame['source'] = 'stock'): SolvedGame => ({
    solvedAt: new Date(when).getTime(),
    puzzle,
    source,
    elapsed: 60_000,
  });

  const openStockList = async (page: Page) => {
    const dialog = await openNewGame(page);
    await dialog.locator('[aria-haspopup="listbox"]').click();
    const options = page.getByRole('option');
    await expect(options).toHaveCount(95);
    return options;
  };

  const solvedMark = (option: Locator) => option.getByTestId('solved-mark');

  test('shows the day a stock puzzle was solved', async ({ page }) => {
    await open(page, EMPTY, { solveHistory: [solved(STOCK_PUZZLE_1, '2026-12-19T15:42:00-05:00')] });
    const options = await openStockList(page);
    await expect(solvedMark(options.first())).toHaveText('Solved Dec 19, 2026');
    await expect(options.first()).not.toContainText('3:42');
  });

  test('shows no mark on an unsolved stock puzzle', async ({ page }) => {
    await open(page, EMPTY, { solveHistory: [solved(STOCK_PUZZLE_1, '2026-12-19T15:42:00-05:00')] });
    const options = await openStockList(page);
    await expect(solvedMark(options.nth(1))).toHaveCount(0);
  });

  test('shows the most recent day once', async ({ page }) => {
    await open(page, EMPTY, {
      solveHistory: [
        solved(STOCK_PUZZLE_1, '2026-12-19T15:42:00-05:00'),
        solved(STOCK_PUZZLE_1, '2026-12-17T10:00:00-05:00'),
      ],
    });
    const options = await openStockList(page);
    await expect(solvedMark(options.first())).toHaveText('Solved Dec 19, 2026');
  });

  test('counts a stock puzzle solved from the Custom tab', async ({ page }) => {
    await open(page, EMPTY, { solveHistory: [solved(STOCK_PUZZLE_1.replace(/\./g, '0'), '2026-12-19T15:42:00-05:00')] });
    const options = await openStockList(page);
    await expect(solvedMark(options.first())).toHaveText('Solved Dec 19, 2026');
  });

  test('shows no marks when only custom puzzles were solved', async ({ page }) => {
    await open(page, EMPTY, { solveHistory: [solved(`1${STOCK_PUZZLE_1.slice(1)}`, '2026-12-19T15:42:00-05:00', 'custom')] });
    const options = await openStockList(page);
    await expect(page.getByTestId('solved-mark')).toHaveCount(0);
    await expect(options.first()).toBeVisible();
  });

  test('uses the local day', async ({ page }) => {
    await open(page, EMPTY, { solveHistory: [solved(STOCK_PUZZLE_1, '2026-12-19T23:30:00-05:00')] });
    const options = await openStockList(page);
    await expect(solvedMark(options.first())).toHaveText('Solved Dec 19, 2026');
  });

  test('shows no marks with an empty solve history', async ({ page }) => {
    await open(page, EMPTY);
    await openStockList(page);
    await expect(page.getByTestId('solved-mark')).toHaveCount(0);
  });
});

test.describe('custom puzzles', () => {
  test('starts a valid custom puzzle', async ({ page }) => {
    await open(page, EMPTY);
    const dialog = await openNewGame(page);
    await chooseCustom(dialog, PUZZLE);
    await startButton(dialog).click();
    await expect(dialog).toBeHidden();
    expect(await boardValues(page)).toEqual(givenValues(PUZZLE));
  });

  test('treats zeros as editable blanks', async ({ page }) => {
    await open(page, EMPTY);
    const dialog = await openNewGame(page);
    await chooseCustom(dialog, PUZZLE.replace(/\./g, '0'));
    await startButton(dialog).click();
    expect(await boardValues(page)).toEqual(givenValues(PUZZLE));
    await click(page, 0);
    await page.keyboard.press('5');
    expect(await cellValue(page, 0)).toBe(5);
  });

  test('drops invalid characters', async ({ page }) => {
    await open(page, EMPTY);
    const dialog = await openNewGame(page);
    await dialog.getByRole('tab', { name: 'Custom' }).click();
    const input = dialog.getByRole('textbox');
    await input.pressSequentially('1a2 b3');
    await expect(input).toHaveValue('123');
  });

  test('accepts at most 81 characters', async ({ page }) => {
    await open(page, EMPTY);
    const dialog = await openNewGame(page);
    await dialog.getByRole('tab', { name: 'Custom' }).click();
    const input = dialog.getByRole('textbox');
    await input.pressSequentially(`${PUZZLE}123`);
    await expect(input).toHaveValue(PUZZLE);
  });

  test('start is disabled when too short', async ({ page }) => {
    await open(page, EMPTY);
    const dialog = await openNewGame(page);
    await chooseCustom(dialog, PUZZLE.slice(0, 80));
    await expect(startButton(dialog)).toBeDisabled();
  });
});

test('starting a game clears undo and redo history', async ({ page }) => {
  await open(page, EMPTY, { values: { 0: 5 }, history: [{}], future: [{}] });
  await expect(page.getByTestId('undo')).toBeEnabled();
  const dialog = await openNewGame(page);
  await chooseCustom(dialog, PUZZLE);
  await startButton(dialog).click();
  await expect(page.getByTestId('undo')).toBeDisabled();
  await expect(page.getByTestId('redo')).toBeDisabled();
});
