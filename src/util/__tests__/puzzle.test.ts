import { puzzleSource } from '../puzzle';
import stockPuzzles from '../../puzzles/top95';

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
