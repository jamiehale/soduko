import * as R from 'ramda';
import type { Board, Cell, Placement, PuzzleEntry } from '../types';
import {
  makeCell,
  cellHasMark,
  isPlayerCellWithMarks,
  setMark,
  clearMark,
  isGivenCell,
  isCellWithValue,
  getCellValue,
  clearPlayerValue,
  setPlayerValue,
  getCellStrikes,
  cellHasStrike,
  setStrike,
  clearStrike,
  type PlayerCellWithMarks,
} from './cell';

export const rowFromCount = (count: number) => Math.floor(count / 9);

export const columnFromCount = (count: number) => count % 9;

export const boxFromCount = (count: number) => Math.floor(rowFromCount(count) / 3) * 3 + Math.floor(columnFromCount(count) / 3);

const sameRow = (i: number, j: number) => R.eqBy(rowFromCount, i, j);

const sameColumn = (i: number, j: number) => R.eqBy(columnFromCount, i, j);

const sameBox = (i: number, j: number) => R.eqBy(boxFromCount, i, j);

const cellFromEntry = (entry: PuzzleEntry): Cell => (entry === '.' ? makeCell('player', []) : makeCell('given', entry));

export const makeBoard = (puzzle: PuzzleEntry[]): Board => R.map(cellFromEntry, puzzle);

export const resetBoard = (board: Board): Board => R.map((cell) => (isGivenCell(cell) ? cell : makeCell('player', [])), board);

export const allCellsHaveMark = R.curry((mark: number, cells: Cell[]) => R.all(cellHasMark(mark), cells));

const isCandidateCell = (cellIndices: number[], cell: Cell, index: number): cell is PlayerCellWithMarks => R.includes(index, cellIndices) && isPlayerCellWithMarks(cell);

const boardWithCandidateCells = (fn: (cell: PlayerCellWithMarks) => Cell, cellIndices: number[], board: Board): Board => board.map(
  (cell, i) => (isCandidateCell(cellIndices, cell, i) ? fn(cell) : cell),
);

export const boardWithMarkSet = (mark: number, cellIndices: number[], board: Board) => boardWithCandidateCells(setMark(mark), cellIndices, board);

export const boardWithMarkCleared = (mark: number, cellIndices: number[], board: Board) => boardWithCandidateCells(clearMark(mark), cellIndices, board);

const shouldClear = (cellIndex: number, i: number) => sameRow(cellIndex, i)
  || sameColumn(cellIndex, i)
  || sameBox(cellIndex, i);

const peerValues = (cellIndex: number, board: Board): number[] => board.flatMap(
  (cell, i) => (i !== cellIndex && shouldClear(cellIndex, i) && isCellWithValue(cell) ? [getCellValue(cell)] : []),
);

export const possibleMarks = R.curry((cellIndex: number, board: Board) => R.difference(R.range(1, 10), peerValues(cellIndex, board)));

export const boardWithFilledMarks = (board: Board): Board => board.map(
  (cell, i) => (isPlayerCellWithMarks(cell) ? { ...cell, value: R.difference(possibleMarks(i, board), getCellStrikes(cell)) } : cell),
);

export const boardWithRelatedMarksCleared = R.curry((mark: number, sourceCellIndex: number, board: Board): Board => board.map(
  (cell, i) => ((shouldClear(sourceCellIndex, i) && isPlayerCellWithMarks(cell)) ? clearStrike(mark, clearMark(mark, cell)) : cell),
));

const canTakeMark = (mark: number, board: Board) => (cellIndex: number) => isPlayerCellWithMarks(board[cellIndex])
  && R.includes(mark, possibleMarks(cellIndex, board));

type MarkEdit = (mark: number) => (cell: PlayerCellWithMarks) => PlayerCellWithMarks;

// Only cells that can take the mark decide the toggle, but clearing reaches every
// selected cell, so a struck mark a peer has since made redundant can still go
const boardWithToggled = (has: (mark: number, cell: Cell) => boolean, set: MarkEdit, clear: MarkEdit) => R.curry((mark: number, cellIndices: number[], board: Board): Board => {
  const takers = R.filter(canTakeMark(mark, board), cellIndices);
  if (R.all(i => has(mark, board[i]), takers)) {
    return boardWithCandidateCells(clear(mark), cellIndices, board);
  }
  return boardWithCandidateCells(set(mark), takers, board);
});

export const boardWithToggledMark = boardWithToggled(cellHasMark, setMark, clearMark);

export const boardWithToggledStrike = boardWithToggled(cellHasStrike, setStrike, clearStrike);

export const boardWithToggledValue = R.curry((value: number, cellIndex: number, board: Board): Board => {
  const cell = board[cellIndex];
  if (isGivenCell(cell)) {
    return board;
  }
  if (getCellValue(cell) === value) {
    return R.update(cellIndex, clearPlayerValue(cell), board);
  }
  return R.update(cellIndex, setPlayerValue(value, cell), board);
});

export const boardWithSetValue = (value: number, cellIndex: number, board: Board): Board => boardWithRelatedMarksCleared(
  value,
  cellIndex,
  boardWithToggledValue(value, cellIndex, board),
);

export const boardWithSetValues = R.curry((placements: Placement[], board: Board): Board => R.reduce<Placement, Board>(
  (acc, { cellIndex, value }) => boardWithSetValue(value, cellIndex, acc),
  board,
  placements,
));

const boxIndices = (box: number) => R.filter(i => boxFromCount(i) === box, R.range(0, 81));

const anyCellHasValue = (value: number, indices: number[], board: Board) => R.any(
  i => isCellWithValue(board[i]) && getCellValue(board[i]) === value,
  indices,
);

const boxSingles = R.curry((board: Board, box: number): Placement[] => {
  const indices = boxIndices(box);
  return R.chain(
    (value: number): Placement[] => {
      if (anyCellHasValue(value, indices, board)) {
        return [];
      }
      const marked = R.filter(i => cellHasMark(value, board[i]), indices);
      return R.length(marked) === 1 ? [{ cellIndex: marked[0], value }] : [];
    },
    R.range(1, 10),
  );
});

// Digits are visited in ascending order, so a cell that is single for two
// digits keeps the lower one.
const byCellIndex = (placement: Placement) => placement.cellIndex;

export const findBoxSingles = (board: Board): Placement[] => R.sortBy(
  byCellIndex,
  R.uniqBy(byCellIndex, R.chain(boxSingles(board), R.range(0, 9))),
);

const inBox = (box: number) => (placement: Placement) => boxFromCount(placement.cellIndex) === box;

export const nextBulkSet = R.curry((board: Board, errorCells: number[], box: number) => (
  R.isEmpty(errorCells) ? R.filter(inBox(box), findBoxSingles(board)) : []
));
