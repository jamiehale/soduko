import { rowFromCount, columnFromCount, boxFromCount } from '../util/board';
import { getCellValue, isCellWithValue, cellValueEquals } from '../util/cell';
import { range } from '../util/range';
import type { Board, Highlight } from '../types';

const allOf = (fn: (i: number) => number, cells: number[]) => [...new Set(cells.map(fn))];

// The row, column, or box all the listed cells share, as a zero- or one-element list
const sharedBy = (fn: (i: number) => number, cells: number[]): number[] => {
  const areas = allOf(fn, cells);
  return areas.length === 1 ? areas : [];
};

const singleValue = (selectedCells: number[], board: Board) => {
  if (selectedCells.length !== 1) {
    return undefined;
  }
  const cell = board[selectedCells[0]];
  return isCellWithValue(cell) ? getCellValue(cell) : undefined;
};

const cellsHolding = (value: number, board: Board) => range(0, board.length).filter(
  (i) => cellValueEquals(value, board[i]),
);

const useHighlight = (selectedCells: number[], board: Board, highlightDigit?: number): Highlight => {
  if (selectedCells.length === 0 && highlightDigit === undefined) {
    return {};
  }

  const highlightValue = highlightDigit === undefined ? singleValue(selectedCells, board) : highlightDigit;

  // A selected value projects the row, column, and box of every cell holding it
  const projected = highlightValue === undefined ? null : cellsHolding(highlightValue, board);
  const areasOf = (fn: (i: number) => number) => (projected ? allOf(fn, projected) : sharedBy(fn, selectedCells));

  return {
    highlightRows: areasOf(rowFromCount),
    highlightColumns: areasOf(columnFromCount),
    highlightBoxes: areasOf(boxFromCount),
    highlightValue,
  };
};

export default useHighlight;
