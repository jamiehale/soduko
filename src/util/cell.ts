import * as R from 'ramda';
import type { Cell, GivenCell, PlayerCell } from '../types';

export type PlayerCellWithValue = PlayerCell & { value: number };

export type PlayerCellWithMarks = PlayerCell & { value: number[] };

type MakeCell = {
  (type: 'given', value: number): GivenCell;
  (type: 'player', value: number | number[]): PlayerCell;
  (type: Cell['type'], value: number): Cell;
  (type: 'given'): (value: number) => GivenCell;
  (type: 'player'): (value: number | number[]) => PlayerCell;
};

// R.curry can't carry overloads, and a single signature can't tie `type` to the shape of `value`
export const makeCell = R.curry((type: Cell['type'], value: Cell['value']) => ({ type, value })) as MakeCell;

export const isGivenCell = (cell: Cell): cell is GivenCell => R.propEq('given', 'type', cell);

export const isPlayerCell = (cell: Cell): cell is PlayerCell => !isGivenCell(cell);

export const isPlayerCellWithValue = (cell: Cell): cell is PlayerCellWithValue => isPlayerCell(cell) && R.is(Number, cell.value);

export const isPlayerCellWithMarks = (cell: Cell): cell is PlayerCellWithMarks => isPlayerCell(cell) && !isPlayerCellWithValue(cell);

export const isCellWithValue = (cell: Cell): cell is GivenCell | PlayerCellWithValue => isGivenCell(cell) || isPlayerCellWithValue(cell);

export const getCellValue = <C extends Cell>(cell: C): C['value'] => cell.value;

export const getCellMarksOr = <T>(defaultValue: T, cell: Cell): number[] | T => (isPlayerCellWithMarks(cell) ? cell.value : defaultValue);

export const getCellMarks = (cell: Cell): number[] | undefined => getCellMarksOr(undefined, cell);

export const cellValueEquals = R.curry((value: number, cell: Cell) => R.propEq(value, 'value', cell));

export const cellHasMark = R.curry((mark: number, cell: Cell) => R.includes(mark, getCellMarksOr([], cell)));

export const getCellStrikes = (cell: Cell): number[] => (isPlayerCell(cell) ? cell.strikes ?? [] : []);

export const cellHasStrike = R.curry((mark: number, cell: Cell) => R.includes(mark, getCellStrikes(cell)));

const withoutStrikes = <C extends PlayerCell>(cell: C): Omit<C, 'strikes'> => R.dissoc('strikes', cell);

const withStrikes = <C extends PlayerCell>(strikes: number[], cell: C): Omit<C, 'strikes'> & { strikes?: number[] } => (R.isEmpty(strikes) ? withoutStrikes(cell) : { ...cell, strikes });

const sortedUnique = (values: number[]) => R.sort(R.comparator(R.lt), R.uniq(values));

export const setPlayerValue = R.curry((value: number, cell: PlayerCell): PlayerCell => ({ ...withoutStrikes(cell), value }));

export const clearPlayerValue = (cell: PlayerCell): PlayerCell => ({ ...withoutStrikes(cell), value: [] });

export const clearStrike = R.curry((mark: number, cell: PlayerCellWithMarks): PlayerCellWithMarks => withStrikes(R.without([mark], getCellStrikes(cell)), cell));

export const setMark = R.curry((mark: number, cell: PlayerCellWithMarks): PlayerCellWithMarks => clearStrike(mark, { ...cell, value: sortedUnique(R.append(mark, cell.value)) }));

export const clearMark = R.curry((mark: number, cell: PlayerCellWithMarks): PlayerCellWithMarks => ({ ...cell, value: R.without([mark], cell.value) }));

export const setStrike = R.curry((mark: number, cell: PlayerCellWithMarks): PlayerCellWithMarks => withStrikes(sortedUnique(R.append(mark, getCellStrikes(cell))), clearMark(mark, cell)));

// Typing `value` on this cell sets a value (rather than clearing it or doing nothing)
export const isValueSet = R.curry((value: number, cell: Cell) => isPlayerCell(cell) && !cellValueEquals(value, cell));
