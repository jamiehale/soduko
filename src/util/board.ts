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
import { range } from './range';

export const rowFromCount = (count: number) => Math.floor(count / 9);

export const columnFromCount = (count: number) => count % 9;

export const boxFromCount = (count: number) => Math.floor(rowFromCount(count) / 3) * 3 + Math.floor(columnFromCount(count) / 3);

const sameRow = (i: number, j: number) => rowFromCount(i) === rowFromCount(j);

const sameColumn = (i: number, j: number) => columnFromCount(i) === columnFromCount(j);

const sameBox = (i: number, j: number) => boxFromCount(i) === boxFromCount(j);

const cellFromEntry = (entry: PuzzleEntry): Cell => (entry === '.' ? makeCell('player', []) : makeCell('given', entry));

export const makeBoard = (puzzle: PuzzleEntry[]): Board => puzzle.map(cellFromEntry);

export const resetBoard = (board: Board): Board => board.map((cell) => (isGivenCell(cell) ? cell : makeCell('player', [])));

export const allCellsHaveMark = (mark: number, cells: Cell[]) => cells.every((cell) => cellHasMark(mark, cell));

const isCandidateCell = (cellIndices: number[], cell: Cell, index: number): cell is PlayerCellWithMarks => cellIndices.includes(index) && isPlayerCellWithMarks(cell);

const boardWithCandidateCells = (fn: (cell: PlayerCellWithMarks) => Cell, cellIndices: number[], board: Board): Board => board.map(
  (cell, i) => (isCandidateCell(cellIndices, cell, i) ? fn(cell) : cell),
);

export const boardWithMarkSet = (mark: number, cellIndices: number[], board: Board) => boardWithCandidateCells((cell) => setMark(mark, cell), cellIndices, board);

export const boardWithMarkCleared = (mark: number, cellIndices: number[], board: Board) => boardWithCandidateCells((cell) => clearMark(mark, cell), cellIndices, board);

const shouldClear = (cellIndex: number, i: number) => sameRow(cellIndex, i)
  || sameColumn(cellIndex, i)
  || sameBox(cellIndex, i);

const peerValues = (cellIndex: number, board: Board): number[] => board.flatMap(
  (cell, i) => (i !== cellIndex && shouldClear(cellIndex, i) && isCellWithValue(cell) ? [getCellValue(cell)] : []),
);

const without = (excluded: number[], values: number[]) => values.filter((value) => !excluded.includes(value));

export const possibleMarks = (cellIndex: number, board: Board) => without(peerValues(cellIndex, board), range(1, 10));

export const boardWithFilledMarks = (board: Board): Board => board.map(
  (cell, i) => (isPlayerCellWithMarks(cell) ? { ...cell, value: without(getCellStrikes(cell), possibleMarks(i, board)) } : cell),
);

export const boardWithRelatedMarksCleared = (mark: number, sourceCellIndex: number, board: Board): Board => board.map(
  (cell, i) => ((shouldClear(sourceCellIndex, i) && isPlayerCellWithMarks(cell)) ? clearStrike(mark, clearMark(mark, cell)) : cell),
);

const canTakeMark = (mark: number, board: Board) => (cellIndex: number) => isPlayerCellWithMarks(board[cellIndex])
  && possibleMarks(cellIndex, board).includes(mark);

type MarkEdit = (mark: number, cell: PlayerCellWithMarks) => PlayerCellWithMarks;

// Only cells that can take the mark decide the toggle, but clearing reaches every
// selected cell, so a struck mark a peer has since made redundant can still go
const boardWithToggled = (has: (mark: number, cell: Cell) => boolean, set: MarkEdit, clear: MarkEdit) => (mark: number, cellIndices: number[], board: Board): Board => {
  const takers = cellIndices.filter(canTakeMark(mark, board));
  if (takers.every((i) => has(mark, board[i]))) {
    return boardWithCandidateCells((cell) => clear(mark, cell), cellIndices, board);
  }
  return boardWithCandidateCells((cell) => set(mark, cell), takers, board);
};

export const boardWithToggledMark = boardWithToggled(cellHasMark, setMark, clearMark);

export const boardWithToggledStrike = boardWithToggled(cellHasStrike, setStrike, clearStrike);

export const boardWithToggledValue = (value: number, cellIndex: number, board: Board): Board => {
  const cell = board[cellIndex];
  if (isGivenCell(cell)) {
    return board;
  }
  if (getCellValue(cell) === value) {
    return board.with(cellIndex, clearPlayerValue(cell));
  }
  return board.with(cellIndex, setPlayerValue(value, cell));
};

export const boardWithSetValue = (value: number, cellIndex: number, board: Board): Board => boardWithRelatedMarksCleared(
  value,
  cellIndex,
  boardWithToggledValue(value, cellIndex, board),
);

export const boardWithSetValues = (placements: Placement[], board: Board): Board => placements.reduce(
  (acc, { cellIndex, value }) => boardWithSetValue(value, cellIndex, acc),
  board,
);

const boxIndices = (box: number) => range(0, 81).filter((i) => boxFromCount(i) === box);

const anyCellHasValue = (value: number, indices: number[], board: Board) => indices.some(
  (i) => isCellWithValue(board[i]) && getCellValue(board[i]) === value,
);

const boxSingles = (board: Board, box: number): Placement[] => {
  const indices = boxIndices(box);
  return range(1, 10).flatMap((value): Placement[] => {
    if (anyCellHasValue(value, indices, board)) {
      return [];
    }
    const marked = indices.filter((i) => cellHasMark(value, board[i]));
    return marked.length === 1 ? [{ cellIndex: marked[0], value }] : [];
  });
};

// Digits are visited in ascending order, so a cell that is single for two
// digits keeps the lower one.
export const findBoxSingles = (board: Board): Placement[] => {
  const placements = range(0, 9).flatMap((box) => boxSingles(board, box));
  const firstPerCell = placements.filter(
    (placement, i) => placements.findIndex((other) => other.cellIndex === placement.cellIndex) === i,
  );
  return firstPerCell.toSorted((a, b) => a.cellIndex - b.cellIndex);
};

const inBox = (box: number) => (placement: Placement) => boxFromCount(placement.cellIndex) === box;

export const nextBulkSet = (board: Board, errorCells: number[], box: number) => (
  errorCells.length === 0 ? findBoxSingles(board).filter(inBox(box)) : []
);

const sameNumbers = (a: number[], b: number[]) => a.length === b.length && a.every((n, i) => n === b[i]);

const sameValue = (a: Cell['value'], b: Cell['value']) => (Array.isArray(a) && Array.isArray(b) ? sameNumbers(a, b) : a === b);

export const sameCell = (a: Cell, b: Cell) => a.type === b.type
  && sameValue(a.value, b.value)
  && sameNumbers(getCellStrikes(a), getCellStrikes(b));

export const sameBoard = (a: Board, b: Board) => a.length === b.length && a.every((cell, i) => sameCell(cell, b[i]));

export const puzzleFromBoard = (board: Board) => board.map((cell) => (isGivenCell(cell) ? String(cell.value) : '.')).join('');
