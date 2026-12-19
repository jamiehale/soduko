import { test, expect } from '@playwright/test';
import { PUZZLE, open, boardValues } from './helpers';
import packageJson from '../package.json' with { type: 'json' };

const { version } = packageJson;

test('help shows the version and usage instructions', async ({ page }) => {
  await open(page);
  await page.getByTestId('help').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText(`soduko v${version}`);
  await expect(dialog).toContainText('Click to select a single cell. Click and drag to select multiple cells.');
  await expect(dialog).toContainText('type 1-9 to toggle pencil marks');
  await expect(dialog).toContainText('Hold Shift and type 1-9 to strike out that digit in the selected cells.');
  await expect(dialog).toContainText('With nothing selected, type 1-9 to highlight that digit. Toggling a pencil mark or struck mark also highlights that digit.');
  await expect(dialog).toContainText('Click the pencil button to fill every empty cell with the pencil marks its row, column, and box allow.');
  await expect(dialog).toContainText('Custom puzzles should be 81 characters long');
  await expect(dialog.getByRole('link', { name: 'http://norvig.com/top95.txt' }))
    .toHaveAttribute('href', 'http://norvig.com/top95.txt');
});

test('help calls starting patterns puzzles, not boards', async ({ page }) => {
  await open(page);
  await page.getByTestId('help').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Start a new game with a stock puzzle, or enter a custom puzzle.');
  await expect(dialog).toContainText('Stock puzzles were shamelessly stolen');
  // The pause text names the board itself, which is fine; only puzzles must not be called boards
  const text = (await dialog.textContent()) ?? '';
  expect(text.replace('blur the board', '')).not.toMatch(/board/i);
});

test('help explains the timer and pause', async ({ page }) => {
  await open(page);
  await page.getByTestId('help').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('The timer stops when the puzzle is solved.');
  await expect(dialog).toContainText('Click the pause button to pause the game and blur the board.');
  await expect(dialog).toContainText('The game also pauses itself when you switch to another tab, window, or app.');
});

test('help explains the solve history', async ({ page }) => {
  await open(page);
  await page.getByTestId('help').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Click the history button to see the puzzles you have solved, when you solved each one, and how long each took. The New Game list marks each stock puzzle you have solved, with the day you last solved it.');
});

test('okay closes help without changing the game', async ({ page }) => {
  await open(page, PUZZLE, { values: { 0: 5 } });
  const before = await boardValues(page);
  await page.getByTestId('help').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Okay' }).click();
  await expect(dialog).toBeHidden();
  expect(await boardValues(page)).toEqual(before);
});
