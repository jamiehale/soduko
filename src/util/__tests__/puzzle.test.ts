import { lastSolvedAt, puzzleSource, solvedAtFor } from '../puzzle';
import stockPuzzles from '../../puzzles/top95';
import type { SolvedGame } from '../../types';

describe('puzzleSource', () => {
  it('finds a stock puzzle', () => {
    expect(puzzleSource(stockPuzzles[0])).toBe('stock');
  });

  it('treats 0 blanks the same as dots', () => {
    expect(puzzleSource(stockPuzzles[0].replace(/\./g, '0'))).toBe('stock');
  });

  it('calls any other puzzle custom', () => {
    expect(puzzleSource(`1${stockPuzzles[0].slice(1)}`)).toBe('custom');
  });

  it('calls a puzzle with no given values custom', () => {
    expect(puzzleSource('.'.repeat(81))).toBe('custom');
  });
});

const solvedGame = (puzzle: string, solvedAt: number): SolvedGame => ({ solvedAt, puzzle, source: 'stock', elapsed: 1000 });

describe('lastSolvedAt', () => {
  it('is empty for no solved games', () => {
    expect(solvedAtFor(lastSolvedAt([]), stockPuzzles[0])).toBeUndefined();
  });

  it('finds a solved stock puzzle', () => {
    const latest = lastSolvedAt([solvedGame(stockPuzzles[0], 100)]);
    expect(solvedAtFor(latest, stockPuzzles[0])).toBe(100);
    expect(solvedAtFor(latest, stockPuzzles[1])).toBeUndefined();
  });

  it('keeps the later of two solves in either order', () => {
    expect(solvedAtFor(lastSolvedAt([solvedGame(stockPuzzles[0], 200), solvedGame(stockPuzzles[0], 100)]), stockPuzzles[0])).toBe(200);
    expect(solvedAtFor(lastSolvedAt([solvedGame(stockPuzzles[0], 100), solvedGame(stockPuzzles[0], 200)]), stockPuzzles[0])).toBe(200);
  });

  it('matches a puzzle saved with 0 blanks', () => {
    const latest = lastSolvedAt([solvedGame(stockPuzzles[0].replace(/\./g, '0'), 100)]);
    expect(solvedAtFor(latest, stockPuzzles[0])).toBe(100);
  });
});
