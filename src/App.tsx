import { useCallback, useState } from 'react';
import { ThemeProvider } from 'styled-components';
import * as R from 'ramda';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import HelpIcon from '@mui/icons-material/Help';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { decode } from './util/decoder';
import useSelection, { mouseDown, mouseUp, mouseOver, clearSelection, highlightDigit, markDigit, clearHighlightDigit } from './hooks/selection';
import useHighlight from './hooks/highlight';
import useBoard, { reset, toggleCellMark, toggleCellStrike, setCellValue, fillCellMarks, undo, redo, newGame } from './hooks/board';
import useGame from './hooks/game';
import useConfirmation from './hooks/confirmation';
import useWindowEvent from './hooks/window-event';
import useAutoSet from './hooks/auto-set';
import { isGivenCell, isValueSet } from './util/cell';
import Board from './Board';
import theme from './theme';
import ConfirmationDialog from './ConfirmationDialog';
import NewGameDialog from './NewGameDialog';
import Header from './Header';
import HelpDialog from './HelpDialog';
import GitHubLink from './GitHubLink';

const App = () => {
  const { dispatch: boardDispatch, board, canUndo, canRedo } = useBoard();
  const { dispatch: selectionDispatch, selectedCells, isMouseDown, highlightDigit: typedDigit } = useSelection();
  const { isSolved, errorCells } = useGame(board);
  const highlight = useHighlight(selectedCells, board, typedDigit);
  const { start: startAutoSet, cancel: cancelAutoSet } = useAutoSet({ board, dispatch: boardDispatch });
  const [showHelp, setShowHelp] = useState(false);
  
  const handleReset = useCallback(() => {
    cancelAutoSet();
    reset(boardDispatch);
    clearSelection(selectionDispatch);
  }, [boardDispatch, selectionDispatch, cancelAutoSet]);

  const {
    confirming: showReset,
    confirm: confirmReset,
    handleConfirm: handleConfirmReset,
    handleCancel: handleCancelReset,
  } = useConfirmation(handleReset);

  const handleNewGame = useCallback((puzzle: string) => {
    cancelAutoSet();
    newGame(boardDispatch, decode(puzzle));
    clearHighlightDigit(selectionDispatch);
  }, [boardDispatch, selectionDispatch, cancelAutoSet]);

  const { confirming: showNewGame, confirm: confirmNewGame, handleConfirm: handleConfirmNewGame, handleCancel: handleCancelNewGame } = useConfirmation(handleNewGame);

  const isPaused = showNewGame || showReset || showHelp;

  const handleMouseDown = (cell: number) => {
    mouseDown(selectionDispatch, cell);
  };

  const handleMouseUp = (cell: number) => {
    mouseUp(selectionDispatch, cell);
  };

  const handleMouseOver = (cell: number) => {
    mouseOver(selectionDispatch, cell);
  };

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (isPaused) {
      return;
    }
    const strikeDigit = event.shiftKey && R.match(/^Digit([1-9])$/, event.code)[1];
    if (strikeDigit) {
      if (R.isEmpty(selectedCells)) {
        return;
      }
      cancelAutoSet();
      const digit = parseInt(strikeDigit, 10);
      toggleCellStrike(boardDispatch, selectedCells, digit);
      markDigit(selectionDispatch, digit);
    } else if (R.includes(event.key, ['1', '2', '3', '4', '5', '6', '7', '8', '9'])) {
      const value = parseInt(event.key, 10);
      if (isMouseDown || R.length(selectedCells) > 1) {
        cancelAutoSet();
        toggleCellMark(boardDispatch, selectedCells, value);
        markDigit(selectionDispatch, value);
      } else if (R.length(selectedCells) === 1) {
        const cellIndex = selectedCells[0];
        if (isGivenCell(board[cellIndex])) {
          return;
        }
        cancelAutoSet();
        setCellValue(boardDispatch, cellIndex, value);
        clearHighlightDigit(selectionDispatch);
        if (isValueSet(value, board[cellIndex])) {
          startAutoSet(cellIndex);
        }
      } else {
        highlightDigit(selectionDispatch, value);
      }
    } else if (event.key === 'Escape') {
      clearSelection(selectionDispatch);
    }
  }, [isPaused, isMouseDown, selectedCells, board, boardDispatch, selectionDispatch, startAutoSet, cancelAutoSet]);

  useWindowEvent('keydown', handleKeyDown);

  const handleFillMarks = useCallback(() => {
    cancelAutoSet();
    fillCellMarks(boardDispatch);
  }, [boardDispatch, cancelAutoSet]);

  const handleUndo = useCallback(() => {
    cancelAutoSet();
    undo(boardDispatch);
  }, [boardDispatch, cancelAutoSet]);

  const handleRedo = useCallback(() => {
    cancelAutoSet();
    redo(boardDispatch);
  }, [boardDispatch, cancelAutoSet]);

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="sm">
        <GitHubLink
          href="https://github.com/jamiehale/soduko"
          target="_new"
        />
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <Stack spacing={1}>
            {/* Header is a fragment; keep title and subtitle in one Stack item */}
            <div>
              <Header />
            </div>
            <Board
              game={board}
              selectedCells={selectedCells}
              highlight={highlight}
              errorCells={errorCells}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseOver={handleMouseOver}
            />
            <Grid container sx={{ alignItems: 'center' }}>
              <Grid size={4}>
                <Button onClick={confirmNewGame}>New</Button>
                <Button onClick={confirmReset}>Reset</Button>
              </Grid>
              <Grid size={4} sx={{ display: 'flex', justifyContent: 'center' }}>
                {isSolved ? (
                  <Typography variant="h5" align="center">Solved</Typography>
                ) : (
                  <Tooltip title="Fill pencil marks">
                    <IconButton data-testid="fill-marks" onClick={handleFillMarks}><EditNoteIcon /></IconButton>
                  </Tooltip>
                )}
              </Grid>
              <Grid size={4}>
                <IconButton data-testid="help" onClick={() => setShowHelp(true)}><HelpIcon /></IconButton>
                <IconButton data-testid="undo" onClick={handleUndo} disabled={!canUndo}><UndoIcon /></IconButton>
                <IconButton data-testid="redo" onClick={handleRedo} disabled={!canRedo}><RedoIcon /></IconButton>
              </Grid>
            </Grid>
          </Stack>
        </Box>
      </Container>
      {showReset && (
        <ConfirmationDialog
          text="This will clear all your progress. Are you sure?"
          confirmText="Reset"
          onConfirm={handleConfirmReset}
          onCancel={handleCancelReset}
        />
      )}
      {showNewGame && (
        <NewGameDialog
          onNewGame={handleConfirmNewGame}
          onCancel={handleCancelNewGame}
        />
      )}
      {showHelp && (
        <HelpDialog
          onClose={() => setShowHelp(false)}
        />
      )}
    </ThemeProvider>
  );
};

export default App;
