import * as R from 'ramda';
import { rowFromCount, columnFromCount, boxFromCount } from '../util/board';
import { getCellValue, isCellWithValue, cellValueEquals } from '../util/cell';
import type { Board, Highlight } from '../types';

// The row, column, or box all the listed cells share, as a zero- or one-element list
const sharedBy = (fn: (i: number) => number) => (cells: number[]): number[] => {
  const areas = R.uniq(R.map(fn, cells));
  return R.length(areas) === 1 ? areas : [];
};

const allOf = (fn: (i: number) => number) => (cells: number[]) => R.uniq(R.map(fn, cells));

const singleValue = (selectedCells: number[], board: Board) => {
  if (R.length(selectedCells) !== 1) {
    return undefined;
  }
  const cell = board[selectedCells[0]];
  return isCellWithValue(cell) ? getCellValue(cell) : undefined;
};

const cellsHolding = (value: number, board: Board) => R.filter(
  (i: number) => cellValueEquals(value, board[i]),
  R.range(0, R.length(board)),
);

const useHighlight = (selectedCells: number[], board: Board, highlightDigit?: number): Highlight => {
  if (R.isEmpty(selectedCells) && R.isNil(highlightDigit)) {
    return {};
  }

  const highlightValue = R.isNil(highlightDigit) ? singleValue(selectedCells, board) : highlightDigit;

  // A selected value projects the row, column, and box of every cell holding it
  const projected = R.isNil(highlightValue) ? null : cellsHolding(highlightValue, board);
  const areasOf = (fn: (i: number) => number) => (projected ? allOf(fn)(projected) : sharedBy(fn)(selectedCells));

  return {
    highlightRows: areasOf(rowFromCount),
    highlightColumns: areasOf(columnFromCount),
    highlightBoxes: areasOf(boxFromCount),
    highlightValue,
  };
};

export default useHighlight;
