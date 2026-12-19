// Shared helpers for the end-to-end suite. They depend only on the DOM hooks
// (`data-testid`, `data-cell`) and the saved-game format in local storage, so
// they keep working across framework and styling-library upgrades.

import type { Page } from '@playwright/test';
import type { Board, Cell, Game, SavedTimer, SolvedGame } from '../src/types';

const STORAGE_KEY = 'soduko';
const TIMER_KEY = 'soduko-timer';
const SOLVE_HISTORY_KEY = 'soduko-solve-history';

const COLORS = {
  white: 'rgb(255, 255, 255)',
  black: 'rgb(0, 0, 0)',
  indigo: 'rgb(63, 81, 181)',
  mark: 'rgb(40, 53, 147)',
  selected: 'rgb(170, 170, 255)',
  peer: 'rgb(221, 221, 255)',
  related: 'rgb(255, 255, 68)',
  error: 'rgb(255, 82, 82)',
};

// The README example puzzle
const PUZZLE = '.8..4....3......1........2...5...4.69..1..8..2...........3.9....6....5.....2.....';

// A valid completed grid: row r is the digits 1-9 shifted by 3r + floor(r / 3)
const SOLUTION = Array.from({ length: 81 }, (_, i) => {
  const row = Math.floor(i / 9);
  return String(((row * 3 + Math.floor(row / 3) + (i % 9)) % 9) + 1);
}).join('');

const EMPTY = '.'.repeat(81);

const index = (row: number, column: number) => row * 9 + column;

type BoardOptions = {
  values?: Record<number, number>;
  marks?: Record<number, number[]>;
  strikes?: Record<number, number[]>;
};

type BoardSnapshot = BoardOptions & { puzzle?: string };

export type GameOptions = BoardOptions & {
  history?: BoardSnapshot[];
  future?: BoardSnapshot[];
  timer?: SavedTimer;
  solveHistory?: SolvedGame[] | string;
};

// Builds a board in the saved-game format from an 81-character puzzle string
// ('.' or '0' blank), plus optional player values, marks, and strikes keyed by cell index.
const buildBoard = (puzzle: string, { values = {}, marks = {}, strikes = {} }: BoardOptions = {}): Board => puzzle.split('').map((ch, i): Cell => {
  if (ch !== '.' && ch !== '0') {
    return { type: 'given', value: Number(ch) };
  }
  if (values[i] !== undefined) {
    return { type: 'player', value: values[i] };
  }
  const cell: Cell = { type: 'player', value: marks[i] || [] };
  return strikes[i] ? { ...cell, strikes: strikes[i] } : cell;
});

const buildState = (puzzle: string, options: GameOptions = {}): Game => ({
  board: buildBoard(puzzle, options),
  history: (options.history || []).map((h) => buildBoard(h.puzzle || puzzle, h)),
  future: (options.future || []).map((f) => buildBoard(f.puzzle || puzzle, f)),
});

// Writes raw saved data before the app loads. Runs only on the first page load
// of the test, so reloads see whatever the app itself saved.
const seedRaw = async (page: Page, raw: string | null) => {
  const args: [string, string | null] = [STORAGE_KEY, raw];
  await page.addInitScript(([key, value]) => {
    if (!window.sessionStorage.getItem('__seeded')) {
      window.sessionStorage.setItem('__seeded', '1');
      if (value === null) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, value);
      }
    }
  }, args);
};

const seed = (page: Page, state: Game) => seedRaw(page, JSON.stringify(state));

// Writes a saved timer before the app loads, on the first page load only, like seedRaw
const seedTimer = async (page: Page, timer: SavedTimer) => {
  const args: [string, string] = [TIMER_KEY, JSON.stringify(timer)];
  await page.addInitScript(([key, value]) => {
    if (!window.sessionStorage.getItem('__seededTimer')) {
      window.sessionStorage.setItem('__seededTimer', '1');
      window.localStorage.setItem(key, value);
    }
  }, args);
};

// Writes a saved solve history (a list, or raw text) before the app loads, on the first page load only, like seedRaw
const seedSolveHistory = async (page: Page, solveHistory: SolvedGame[] | string) => {
  const args: [string, string] = [SOLVE_HISTORY_KEY, typeof solveHistory === 'string' ? solveHistory : JSON.stringify(solveHistory)];
  await page.addInitScript(([key, value]) => {
    if (!window.sessionStorage.getItem('__seededSolveHistory')) {
      window.sessionStorage.setItem('__seededSolveHistory', '1');
      window.localStorage.setItem(key, value);
    }
  }, args);
};

// Seeds a game, and a saved timer and solve history if given, and opens the app
const open = async (page: Page, puzzle = PUZZLE, options: GameOptions = {}) => {
  if (options.timer) {
    await seedTimer(page, options.timer);
  }
  if (options.solveHistory !== undefined) {
    await seedSolveHistory(page, options.solveHistory);
  }
  await seed(page, buildState(puzzle, options));
  await page.goto('/');
  await page.getByTestId('board').waitFor();
};

const cell = (page: Page, i: number) => page.locator(`[data-cell="${i}"]`);

// Reads what a cell shows: its value (number or null), its marks, its struck
// marks (told apart by a line-through), and its colors
const cellState = (page: Page, i: number) => cell(page, i).evaluate((el) => {
  const content = el.firstElementChild;
  const isMarks = content && content.children.length === 9;
  const text = (node: Element | null) => (node ? (node.textContent ?? '').trim() : '');
  const textNode = isMarks ? null : content;
  const isStruck = (node: Element) => getComputedStyle(node).textDecorationLine.includes('line-through');
  const digits = (struck: boolean) => (isMarks && content
    ? Array.from(content.children).filter((node) => isStruck(node) === struck).map(text).filter((t) => t !== '').map(Number)
    : []);
  return {
    value: isMarks || text(textNode) === '' ? null : Number(text(textNode)),
    marks: digits(false),
    strikes: digits(true),
    background: getComputedStyle(el).backgroundColor,
    color: textNode ? getComputedStyle(textNode).color : null,
  };
});

const cellValue = async (page: Page, i: number) => (await cellState(page, i)).value;
const cellMarks = async (page: Page, i: number) => (await cellState(page, i)).marks;
const cellStrikes = async (page: Page, i: number) => (await cellState(page, i)).strikes;
const cellBackground = async (page: Page, i: number) => (await cellState(page, i)).background;

// Waits for a frame plus a task, so React has re-rendered and run its effects
// (the keyboard listener picks up new selection state in an effect) before the
// next input. A person can't type within one frame of a click; a test can.
const settle = (page: Page) => page.evaluate(() => new Promise((resolve) => {
  requestAnimationFrame(() => setTimeout(resolve, 0));
}));

const center = async (page: Page, i: number) => {
  const box = await cell(page, i).boundingBox();
  if (!box) {
    throw new Error(`cell ${i} is not visible`);
  }
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

// Presses on the first cell, moves through each following cell's center, and
// releases on the last one
const drag = async (page: Page, cells: number[]) => {
  const start = await center(page, cells[0]);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  for (const i of cells.slice(1)) {
    const point = await center(page, i);
    await page.mouse.move(point.x, point.y, { steps: 2 });
  }
  await page.mouse.up();
  await settle(page);
};

const click = async (page: Page, i: number) => {
  await cell(page, i).click();
  await settle(page);
};

// Opens New Game on the Custom tab and returns its puzzle field. Type into it
// with pressSequentially, not fill(): fill() sends no keydown events.
const customPuzzleField = async (page: Page) => {
  await page.getByRole('button', { name: 'New' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('tab', { name: 'Custom' }).click();
  return dialog.getByRole('textbox');
};

const cancelNewGame = async (page: Page) => {
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await settle(page);
};

const savedState = (page: Page) => page.evaluate((key) => JSON.parse(window.localStorage.getItem(key) ?? 'null'), STORAGE_KEY);

const savedSolveHistory = (page: Page): Promise<SolvedGame[] | null> => page.evaluate((key) => JSON.parse(window.localStorage.getItem(key) ?? 'null'), SOLVE_HISTORY_KEY);

export {
  COLORS,
  PUZZLE,
  SOLUTION,
  EMPTY,
  index,
  buildBoard,
  buildState,
  seed,
  seedRaw,
  open,
  cell,
  cellState,
  cellValue,
  cellMarks,
  cellStrikes,
  cellBackground,
  settle,
  center,
  drag,
  click,
  customPuzzleField,
  cancelNewGame,
  savedState,
  savedSolveHistory,
};

// Reads every cell as [value or null, ...] in index order
const boardValues = (page: Page) => page.locator('[data-cell]').evaluateAll((els) => els.map((el) => {
  const content = el.firstElementChild;
  if (!content || content.children.length === 9) {
    return null;
  }
  return Number((content.textContent ?? '').trim());
}));

// The given values a puzzle string puts on the board, in the same shape as boardValues
const givenValues = (puzzle: string) => puzzle.split('').map((ch) => (ch === '.' || ch === '0' ? null : Number(ch)));

export { boardValues, givenValues };
