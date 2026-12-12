import type { Cell, GivenCell, PlayerCell } from '../types';

export type PlayerCellWithValue = PlayerCell & { value: number };

export type PlayerCellWithMarks = PlayerCell & { value: number[] };

export function makeCell(type: 'given', value: number): GivenCell;
export function makeCell(type: 'player', value: number | number[]): PlayerCell;
export function makeCell(type: Cell['type'], value: number): Cell;
export function makeCell(type: Cell['type'], value: Cell['value']) {
  return { type, value };
}

export const isGivenCell = (cell: Cell): cell is GivenCell => cell.type === 'given';

export const isPlayerCell = (cell: Cell): cell is PlayerCell => !isGivenCell(cell);

export const isPlayerCellWithValue = (cell: Cell): cell is PlayerCellWithValue => isPlayerCell(cell) && typeof cell.value === 'number';

export const isPlayerCellWithMarks = (cell: Cell): cell is PlayerCellWithMarks => isPlayerCell(cell) && !isPlayerCellWithValue(cell);

export const isCellWithValue = (cell: Cell): cell is GivenCell | PlayerCellWithValue => isGivenCell(cell) || isPlayerCellWithValue(cell);

export const getCellValue = <C extends Cell>(cell: C): C['value'] => cell.value;

export const getCellMarksOr = <T>(defaultValue: T, cell: Cell): number[] | T => (isPlayerCellWithMarks(cell) ? cell.value : defaultValue);

export const getCellMarks = (cell: Cell): number[] | undefined => getCellMarksOr(undefined, cell);

export const cellValueEquals = (value: number, cell: Cell) => cell.value === value;

export const cellHasMark = (mark: number, cell: Cell) => (getCellMarks(cell) ?? []).includes(mark);

export const getCellStrikes = (cell: Cell): number[] => (isPlayerCell(cell) ? cell.strikes ?? [] : []);

export const cellHasStrike = (mark: number, cell: Cell) => getCellStrikes(cell).includes(mark);

const withoutStrikes = <C extends PlayerCell>(cell: C): Omit<C, 'strikes'> => {
  const { strikes, ...rest } = cell;
  return rest;
};

const withStrikes = <C extends PlayerCell>(strikes: number[], cell: C): Omit<C, 'strikes'> & { strikes?: number[] } => (strikes.length === 0 ? withoutStrikes(cell) : { ...cell, strikes });

const sortedUnique = (values: number[]) => [...new Set(values)].toSorted((a, b) => a - b);

const without = (value: number, values: number[]) => values.filter((v) => v !== value);

export const setPlayerValue = (value: number, cell: PlayerCell): PlayerCell => ({ ...withoutStrikes(cell), value });

export const clearPlayerValue = (cell: PlayerCell): PlayerCell => ({ ...withoutStrikes(cell), value: [] });

export const clearStrike = (mark: number, cell: PlayerCellWithMarks): PlayerCellWithMarks => withStrikes(without(mark, getCellStrikes(cell)), cell);

export const setMark = (mark: number, cell: PlayerCellWithMarks): PlayerCellWithMarks => clearStrike(mark, { ...cell, value: sortedUnique([...cell.value, mark]) });

export const clearMark = (mark: number, cell: PlayerCellWithMarks): PlayerCellWithMarks => ({ ...cell, value: without(mark, cell.value) });

export const setStrike = (mark: number, cell: PlayerCellWithMarks): PlayerCellWithMarks => withStrikes(sortedUnique([...getCellStrikes(cell), mark]), clearMark(mark, cell));

// Typing `value` on this cell sets a value (rather than clearing it or doing nothing)
export const isValueSet = (value: number, cell: Cell) => isPlayerCell(cell) && !cellValueEquals(value, cell);
