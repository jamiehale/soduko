import { isCellWithValue, getCellValue } from '../util/cell';
import { columnFromCount, rowFromCount, boxFromCount } from '../util/board';
import { range } from '../util/range';
import type { Board } from '../types';

const cellIndices = range(0, 81);

const unitsBy = (unitOf: (i: number) => number) => range(0, 9).map(
  (unit) => cellIndices.filter((i) => unitOf(i) === unit),
);

// Each row, column, and box as a list of cell indices
const units = [...unitsBy(rowFromCount), ...unitsBy(columnFromCount), ...unitsBy(boxFromCount)];

const valueAt = (board: Board, i: number) => {
  const cell = board[i];
  return isCellWithValue(cell) ? getCellValue(cell) : undefined;
};

const conflictsIn = (board: Board, unit: number[]) => unit.filter((i) => {
  const value = valueAt(board, i);
  return value !== undefined && unit.some((j) => j !== i && valueAt(board, j) === value);
});

export const findErrorCells = (board: Board) => [...new Set(units.flatMap((unit) => conflictsIn(board, unit)))];

const useGame = (board: Board) => {
  const errorCells = findErrorCells(board);

  // A full board with no conflicts holds each digit once in every row, column, and box
  const isSolved = errorCells.length === 0 && board.every(isCellWithValue);

  return {
    isSolved,
    errorCells,
  };
};

export default useGame;
