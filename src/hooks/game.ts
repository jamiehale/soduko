import * as R from 'ramda';
import { isCellWithValue, getCellValue } from '../util/cell';
import { columnFromCount, rowFromCount, boxFromCount } from '../util/board';
import type { Board } from '../types';

type Position = { row: number; column: number; box: number };

type Groups = Partial<Record<string, Position[]>>;

type ValueParts = { byRow: Groups; byColumn: Groups; byBox: Groups };

const collect = (board: Board) => board.reduce<Record<string, Position[]>>(
  (acc, cell, i) => {
    if (!isCellWithValue(cell)) {
      return acc;
    }
    return R.assoc(
      String(getCellValue(cell)),
      R.append(
        {
          row: rowFromCount(i),
          column: columnFromCount(i),
          box: boxFromCount(i),
        },
        acc[getCellValue(cell)] ?? [],
      ),
      acc,
    );
  },
  {},
);

const collectValues = (board: Board): Record<string, ValueParts> => R.map(
  (positions: Position[]) => ({
    byRow: R.groupBy((p: Position) => String(p.row), positions),
    byColumn: R.groupBy((p: Position) => String(p.column), positions),
    byBox: R.groupBy((p: Position) => String(p.box), positions),
  }),
  collect(board),
);

const collectConflictingCells = (groups: Groups) => R.values(groups)
  .filter((a): a is Position[] => a !== undefined && R.length(a) > 1)
  .flat()
  .map((d) => d.row * 9 + d.column);

const collectErrorCells = (values: Record<string, ValueParts>) => R.uniq(R.values(values).reduce<number[]>(
  (acc, { byRow, byColumn, byBox }) => ([
    ...acc,
    ...collectConflictingCells(byRow),
    ...collectConflictingCells(byColumn),
    ...collectConflictingCells(byBox),
  ]),
  [],
));

const hasAll = (values: number[], byValue: object) => R.equals(R.sort(R.comparator(R.lt), R.map((n) => parseInt(n, 10), R.keys(byValue))), values);
const hasAllValues = (byValue: object) => hasAll(R.range(1, 10), byValue);

const allPartsComplete = (values: Record<string, ValueParts>) => R.values(values)
  .map(({ byRow, byColumn, byBox }) => hasAll(R.range(0, 9), byRow) && hasAll(R.range(0, 9), byColumn) && hasAll(R.range(0, 9), byBox))
  .reduce(R.and, true);

export const findErrorCells = (board: Board) => collectErrorCells(collectValues(board));

const useGame = (board: Board) => {
  const values = collectValues(board);

  const isSolved = hasAllValues(values) && allPartsComplete(values);

  const errorCells = collectErrorCells(values);

  return {
    isSolved,
    errorCells,
  };
};

export default useGame;
