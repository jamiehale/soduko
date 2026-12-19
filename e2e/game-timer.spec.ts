import { test, expect, type Page } from '@playwright/test';
import {
  COLORS,
  EMPTY,
  PUZZLE,
  SOLUTION,
  open,
  cell,
  center,
  cellBackground,
  type GameOptions,
} from './helpers';

const START = new Date('2026-01-01T09:00:00').getTime();

const STOCK_PUZZLE_1 = '4.....8.5.3..........7......2.....6.....8.4......1.......6.3.7.5..2.....1.4......';

// One empty cell (40) away from solved
const NEARLY_SOLVED = `${SOLUTION.slice(0, 40)}.${SOLUTION.slice(41)}`;
const LAST_VALUE = SOLUTION[40];

// Opens the app with the clock paused at START, so the timer moves only when the test runs the clock
const openAtStart = async (page: Page, puzzle = PUZZLE, options: GameOptions = {}) => {
  await page.clock.install({ time: START - 1000 });
  await page.clock.pauseAt(START);
  await open(page, puzzle, options);
};

const timer = (page: Page) => page.getByTestId('timer');
const pauseButton = (page: Page) => page.getByTestId('pause');

// Jumps the clock, firing the timer's interval once: the timer measures time with Date.now, not by counting ticks
const run = (page: Page, seconds: number) => page.clock.fastForward(seconds * 1000);

const isBlurred = (page: Page) => page.getByTestId('board').evaluate((board) => {
  const cells = board.firstElementChild;
  return cells !== null && getComputedStyle(cells).filter.includes('blur');
});

const expectPaused = async (page: Page) => {
  await expect(pauseButton(page)).toHaveAccessibleName('Resume');
  await expect.poll(() => isBlurred(page)).toBe(true);
};

const expectRunning = async (page: Page) => {
  await expect(pauseButton(page)).toHaveAccessibleName('Pause');
  await expect.poll(() => isBlurred(page)).toBe(false);
};

const loseFocus = (page: Page) => page.evaluate(() => {
  window.dispatchEvent(new Event('blur'));
});

const setVisibility = (page: Page, state: DocumentVisibilityState) => page.evaluate((visibilityState) => {
  Object.defineProperty(document, 'visibilityState', { value: visibilityState, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
}, state);

const solve = async (page: Page) => {
  await cell(page, 40).click();
  await page.keyboard.press(LAST_VALUE);
  await expect(page.getByText('Solved', { exact: true })).toBeVisible();
};

const openHelp = async (page: Page) => {
  await page.getByTestId('help').click();
  await expect(page.getByRole('dialog')).toBeVisible();
};

const closeHelp = async (page: Page) => {
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Okay' }).click();
  await expect(dialog).toBeHidden();
};

test.describe('timer display', () => {
  test('reads m:ss under an hour', async ({ page }) => {
    await openAtStart(page);
    await run(page, 75);
    await expect(timer(page)).toHaveText('1:15');
  });

  test('reads h:mm:ss from one hour on', async ({ page }) => {
    await openAtStart(page, PUZZLE, { timer: { elapsed: (3600 + 2 * 60 + 3) * 1000, stopped: false } });
    await expect(timer(page)).toHaveText('1:02:03');
  });
});

test.describe('timer starts with each game', () => {
  test('starting a stock puzzle sets 0:00 and counts up', async ({ page }) => {
    await openAtStart(page, EMPTY);
    await run(page, 30);
    await page.getByRole('button', { name: 'New' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.locator('[aria-haspopup="listbox"]').click();
    // The menu's transitions need the clock to run; the dialog holds the timer meanwhile
    await run(page, 1);
    await page.getByRole('option').first().click();
    await run(page, 1);
    await dialog.getByRole('button', { name: 'Start' }).click();
    await expect(dialog).toBeHidden();
    await expect(timer(page)).toHaveText('0:00');
    await run(page, 1);
    await expect(timer(page)).toHaveText('0:01');
  });

  test('starting a custom puzzle sets 0:00 and counts up', async ({ page }) => {
    await openAtStart(page, EMPTY);
    await run(page, 30);
    await page.getByRole('button', { name: 'New' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('tab', { name: 'Custom' }).click();
    await dialog.getByRole('textbox').fill(STOCK_PUZZLE_1);
    await dialog.getByRole('button', { name: 'Start' }).click();
    await expect(dialog).toBeHidden();
    await expect(timer(page)).toHaveText('0:00');
    await run(page, 1);
    await expect(timer(page)).toHaveText('0:01');
  });

  test('resetting a paused game clears the blur and sets 0:00', async ({ page }) => {
    await openAtStart(page, PUZZLE, { timer: { elapsed: 250_000, stopped: false } });
    await expect(timer(page)).toHaveText('4:10');
    await expectPaused(page);
    await page.getByRole('button', { name: 'Reset' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Reset' }).click();
    await expect(dialog).toBeHidden();
    await expectRunning(page);
    await expect(timer(page)).toHaveText('0:00');
    await run(page, 1);
    await expect(timer(page)).toHaveText('0:01');
  });

  test('a cancelled new game keeps the time and counts on', async ({ page }) => {
    await openAtStart(page);
    await run(page, 120);
    await page.getByRole('button', { name: 'New' }).click();
    const dialog = page.getByRole('dialog');
    await run(page, 60);
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    await expect(timer(page)).toHaveText('2:00');
    await run(page, 1);
    await expect(timer(page)).toHaveText('2:01');
  });
});

test.describe('timer stops when solved', () => {
  test('stays at the solving time with pause disabled', async ({ page }) => {
    await openAtStart(page, NEARLY_SOLVED);
    await run(page, 9 * 60 + 41);
    await solve(page);
    await run(page, 60);
    await expect(timer(page)).toHaveText('9:41');
    await expect(pauseButton(page)).toBeDisabled();
  });

  test('does not start again after undo', async ({ page }) => {
    await openAtStart(page, NEARLY_SOLVED);
    await run(page, 9 * 60 + 41);
    await solve(page);
    await page.getByTestId('undo').click();
    await expect(page.getByText('Solved', { exact: true })).toBeHidden();
    await run(page, 60);
    await expect(timer(page)).toHaveText('9:41');
  });
});

test.describe('player pauses the game', () => {
  test('pause and resume continue from the paused time', async ({ page }) => {
    await openAtStart(page);
    await run(page, 180);
    await pauseButton(page).click();
    await expectPaused(page);
    await run(page, 60);
    await pauseButton(page).click();
    await expectRunning(page);
    await expect(timer(page)).toHaveText('3:00');
    await run(page, 1);
    await expect(timer(page)).toHaveText('3:01');
  });

  test('clicking a cell resumes without changing the selection', async ({ page }) => {
    await openAtStart(page);
    await cell(page, 0).click();
    await expect.poll(() => cellBackground(page, 0)).toBe(COLORS.selected);
    await pauseButton(page).click();
    await expectPaused(page);
    const point = await center(page, 40);
    await page.mouse.click(point.x, point.y);
    await expectRunning(page);
    await expect.poll(() => cellBackground(page, 0)).toBe(COLORS.selected);
    expect(await cellBackground(page, 40)).not.toBe(COLORS.selected);
  });

  test('a paused board shows no highlight', async ({ page }) => {
    await openAtStart(page);
    await cell(page, 0).click();
    await pauseButton(page).click();
    await expectPaused(page);
    expect(await cellBackground(page, 0)).toBe(COLORS.white);
  });
});

test.describe('a paused game ignores the board controls', () => {
  test('fill pencil marks, undo, and redo are disabled', async ({ page }) => {
    await openAtStart(page, PUZZLE, { values: { 0: 5 }, history: [{}], future: [{ values: { 0: 5, 2: 6 } }] });
    await expect(page.getByTestId('undo')).toBeEnabled();
    await expect(page.getByTestId('redo')).toBeEnabled();
    await pauseButton(page).click();
    await expect(page.getByTestId('fill-marks')).toBeDisabled();
    await expect(page.getByTestId('undo')).toBeDisabled();
    await expect(page.getByTestId('redo')).toBeDisabled();
  });

  test('help opens and closes, and the game stays paused', async ({ page }) => {
    await openAtStart(page);
    await pauseButton(page).click();
    await openHelp(page);
    await closeHelp(page);
    await expectPaused(page);
  });
});

test.describe('page pauses the game when it loses focus', () => {
  test('a hidden page stops the timer and stays paused when shown', async ({ page }) => {
    await openAtStart(page);
    await run(page, 10);
    await setVisibility(page, 'hidden');
    await run(page, 60);
    await setVisibility(page, 'visible');
    await expectPaused(page);
    await expect(timer(page)).toHaveText('0:10');
  });

  test('losing window focus pauses the game', async ({ page }) => {
    await openAtStart(page);
    await loseFocus(page);
    await expectPaused(page);
  });

  test('a solved game is not blurred', async ({ page }) => {
    await openAtStart(page, NEARLY_SOLVED);
    await solve(page);
    await loseFocus(page);
    await expect(pauseButton(page)).toBeDisabled();
    expect(await isBlurred(page)).toBe(false);
  });
});

test.describe('open dialogs stop the timer', () => {
  test('help holds the time and the timer counts on after it closes', async ({ page }) => {
    await openAtStart(page);
    await run(page, 120);
    await openHelp(page);
    await run(page, 60);
    await closeHelp(page);
    await expectRunning(page);
    await expect(timer(page)).toHaveText('2:00');
    await run(page, 1);
    await expect(timer(page)).toHaveText('2:01');
  });

  test('history holds the time and the timer counts on after it closes', async ({ page }) => {
    await openAtStart(page);
    await run(page, 120);
    await page.getByTestId('history').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await run(page, 60);
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
    await expectRunning(page);
    await expect(timer(page)).toHaveText('2:00');
    await run(page, 1);
    await expect(timer(page)).toHaveText('2:01');
  });

  test('focus lost behind a dialog pauses the game once it closes', async ({ page }) => {
    await openAtStart(page);
    await openHelp(page);
    await loseFocus(page);
    await closeHelp(page);
    await expectPaused(page);
  });
});

test.describe('playing time is saved', () => {
  test('a reload mid-game keeps the time and loads paused', async ({ page }) => {
    await openAtStart(page);
    await run(page, 5 * 60 + 30);
    await page.reload();
    await page.getByTestId('board').waitFor();
    await expect(timer(page)).toHaveText('5:30');
    await expectPaused(page);
  });

  test('a reload of a solved game keeps the time, unblurred and stopped', async ({ page }) => {
    await openAtStart(page, NEARLY_SOLVED);
    await run(page, 9 * 60 + 41);
    await solve(page);
    await page.reload();
    await page.getByTestId('board').waitFor();
    await expect(timer(page)).toHaveText('9:41');
    await expect(pauseButton(page)).toBeDisabled();
    expect(await isBlurred(page)).toBe(false);
  });

  test('a save with no timer loads at 0:00 and running', async ({ page }) => {
    await openAtStart(page, PUZZLE, { values: { 0: 5 } });
    await expectRunning(page);
    await expect(timer(page)).toHaveText('0:00');
    await run(page, 1);
    await expect(timer(page)).toHaveText('0:01');
  });
});
