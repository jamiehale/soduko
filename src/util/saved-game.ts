import * as R from 'ramda';
import type { Board, Cell, Game } from '../types';

// Cell types used by saves from before v0.4.0
type LegacyCell =
  | Cell
  | { type: 'puzzle'; value: number }
  | { type: 'user'; value: number | number[]; strikes?: number[] };

export type LegacyBoard = LegacyCell[];

export type LegacySavedGame = {
  board: LegacyBoard;
  history: LegacyBoard[];
  future: LegacyBoard[];
  [key: string]: unknown;
};

const migrateCell = (cell: LegacyCell): Cell => {
  switch (cell.type) {
    case 'puzzle':
      return { ...cell, type: 'given' };
    case 'user':
      return { ...cell, type: 'player' };
    default:
      return cell;
  }
};

const migrateBoard = (board: LegacyBoard): Board => R.map(migrateCell, board);

// Converts a saved game to the current format; already-current saves are unchanged
export const migrateSavedGame = (save: LegacySavedGame): Game => ({
  ...save,
  board: migrateBoard(save.board),
  history: R.map(migrateBoard, save.history),
  future: R.map(migrateBoard, save.future),
});
