import styled from 'styled-components';
import UnstyledCell from './Cell';
import { rowFromCount, columnFromCount, boxFromCount } from './util/board';
import { cellValueEquals, cellHasMark, cellHasStrike, isCellWithValue } from './util/cell';
import useBorder from './hooks/border';
import type { Board as BoardModel, Cell as CellModel, Highlight, HighlightLevel } from './types';

const cellKey = (row: number, column: number) => `${row}|${column}`;

const Cell = styled(UnstyledCell)``;

const Container = styled.div`
  position: relative;
`;

const Cells = styled.div<{ $paused: boolean }>`
  display: grid;
  grid-template-columns: repeat(9, 50px);
  ${({ $paused }) => $paused && 'filter: blur(12px);'}

  ${Cell} {
    height: 50px;
  }
`;

const ResumeOverlay = styled.div`
  position: absolute;
  inset: 0;
  cursor: pointer;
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
  isPaused,
  onResume,
}: {
  game: BoardModel;
  selectedCells: number[];
  highlight: Highlight;
  errorCells: number[];
  onMouseDown: (cell: number) => void;
  onMouseUp: (cell: number) => void;
  onMouseOver: (cell: number) => void;
  isPaused: boolean;
  onResume: () => void;
}) => {
  const { borderPropsFor } = useBorder();

  const cells = game.map((cell, i) => (
    <Cell
      key={cellKey(rowFromCount(i), columnFromCount(i))}
      data-cell={i}
      cell={cell}
      highlight={isPaused ? undefined : highlightLevel(rowFromCount(i), columnFromCount(i), boxFromCount(i), cell, selectedCells.includes(i), highlight)}
      error={!isPaused && errorCells.includes(i)}
      onMouseDown={() => onMouseDown(i)}
      onMouseUp={() => onMouseUp(i)}
      onMouseOver={() => onMouseOver(i)}
      {...borderPropsFor(i)}
    />
  ));

  return (
    <Container data-testid="board">
      <Cells $paused={isPaused}>
        {cells}
      </Cells>
      {isPaused && <ResumeOverlay data-testid="resume-overlay" onClick={onResume} />}
    </Container>
  );
};

export default Board;
