import styled from 'styled-components';
import UnstyledCell from './Cell';
import { rowFromCount, columnFromCount, boxFromCount } from './util/board';
import { cellValueEquals, cellHasMark, cellHasStrike, isCellWithValue } from './util/cell';
import useBorder from './hooks/border';
import type { Board as BoardModel, Cell as CellModel, Highlight, HighlightLevel } from './types';

const cellKey = (row: number, column: number) => `${row}|${column}`;

const Cell = styled(UnstyledCell)``;

const Container = styled.div`
  display: grid;
  grid-template-columns: repeat(9, 50px);

  ${Cell} {
    height: 50px;
  }
`;

const highlightLevel = (row: number, column: number, box: number, cell: CellModel, selected: boolean, highlight: Highlight): HighlightLevel | undefined => {
  const { highlightRows = [], highlightColumns = [], highlightBoxes = [], highlightValue } = highlight;
  if ((highlightValue !== undefined && cellValueEquals(highlightValue, cell)) || selected) {
    return 'selected';
  }
  // A selected value can't go in any filled cell, or in a cell where the player struck it out
  if (highlightValue !== undefined && (isCellWithValue(cell) || cellHasStrike(highlightValue, cell))) {
    return 'peer';
  }
  if (highlightRows.includes(row) || highlightColumns.includes(column) || highlightBoxes.includes(box)) {
    return 'peer';
  }
  if (highlightValue !== undefined && cellHasMark(highlightValue, cell)) {
    return 'related';
  }
  return undefined;
};

const Board = ({
  game,
  selectedCells,
  highlight,
  errorCells,
  onMouseDown,
  onMouseUp,
  onMouseOver,
}: {
  game: BoardModel;
  selectedCells: number[];
  highlight: Highlight;
  errorCells: number[];
  onMouseDown: (cell: number) => void;
  onMouseUp: (cell: number) => void;
  onMouseOver: (cell: number) => void;
}) => {
  const { borderPropsFor } = useBorder();

  const cells = game.map((cell, i) => (
    <Cell
      key={cellKey(rowFromCount(i), columnFromCount(i))}
      data-cell={i}
      cell={cell}
      highlight={highlightLevel(rowFromCount(i), columnFromCount(i), boxFromCount(i), cell, selectedCells.includes(i), highlight)}
      error={errorCells.includes(i)}
      onMouseDown={() => onMouseDown(i)}
      onMouseUp={() => onMouseUp(i)}
      onMouseOver={() => onMouseOver(i)}
      {...borderPropsFor(i)}
    />
  ));

  return (
    <Container data-testid="board">
      {cells}
    </Container>
  );
};

export default Board;
