import { parseSolveHistory, withSolvedGame } from '../solve-history';
import type { SolvedGame } from '../../types';

const solvedGame: SolvedGame = { solvedAt: 1_000, puzzle: '.'.repeat(81), source: 'custom', elapsed: 581_000 };
const later: SolvedGame = { ...solvedGame, solvedAt: 2_000, source: 'stock' };

describe('parseSolveHistory', () => {
  it('is empty with nothing saved', () => {
    expect(parseSolveHistory(null)).toStrictEqual([]);
  });

  it('is empty for data that is not JSON', () => {
    expect(parseSolveHistory('{not json')).toStrictEqual([]);
  });

  it('is empty for JSON that is not a list', () => {
    expect(parseSolveHistory('{"solvedAt":1}')).toStrictEqual([]);
  });

  it('keeps valid solved games in order', () => {
    expect(parseSolveHistory(JSON.stringify([later, solvedGame]))).toStrictEqual([later, solvedGame]);
  });

  it('drops entries that are not solved games', () => {
    const bad = [{ ...solvedGame, source: 'other' }, { ...solvedGame, puzzle: '123' }, null, 5];
    expect(parseSolveHistory(JSON.stringify([solvedGame, ...bad]))).toStrictEqual([solvedGame]);
  });
});

describe('withSolvedGame', () => {
  it('puts the new solved game first', () => {
    expect(withSolvedGame([solvedGame], later)).toStrictEqual([later, solvedGame]);
  });
});
