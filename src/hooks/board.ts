import { useEffect, useReducer, type Dispatch } from 'react';
import * as R from 'ramda';
import useLocalStorage from './local-storage';
import { migrateSavedGame, type LegacySavedGame } from '../util/saved-game';
import { isGivenCell } from '../util/cell';
import {
  makeBoard,
  resetBoard,
  boardWithToggledMark,
  boardWithToggledStrike,
  boardWithSetValue,
  boardWithSetValues,
  boardWithFilledMarks,
} from '../util/board';
import type { BoardAction, Game, Placement, PuzzleEntry } from '../types';

export const boardReducer = (state: Game, action: BoardAction): Game => {
  switch (action.type) {
    case 'newGame': {
      const { puzzle } = action.payload;
      return {
        board: makeBoard(puzzle),
        history: [],
        future: [],
      };
    }
    case 'reset': {
      return {
        board: resetBoard(state.board),
        history: [],
        future: [],
      };
    }
    case 'toggleMark': {
      const { cells, mark } = action.payload;
      const board = boardWithToggledMark(mark, cells, state.board);
      if (R.equals(board, state.board)) {
        return state;
      }
      return {
        board,
        history: R.prepend(
          state.board,
          state.history,
        ),
        future: [],
      };
    }
    case 'toggleStrike': {
      const { cells, mark } = action.payload;
      const board = boardWithToggledStrike(mark, cells, state.board);
      if (R.equals(board, state.board)) {
        return state;
      }
      return {
        board,
        history: R.prepend(
          state.board,
          state.history,
        ),
        future: [],
      };
    }
    case 'set': {
      const { cellIndex, value } = action.payload;
      if (isGivenCell(state.board[cellIndex])) {
        return state;
      }
      return {
        board: boardWithSetValue(value, cellIndex, state.board),
        history: R.prepend(
          state.board,
          state.history,
        ),
        future: [],
      };
    }
    case 'setMany': {
      const { placements } = action.payload;
      if (R.isEmpty(placements)) {
        return state;
      }
      return {
        board: boardWithSetValues(placements, state.board),
        history: R.prepend(
          state.board,
          state.history,
        ),
        future: [],
      };
    }
    case 'fillMarks': {
      const board = boardWithFilledMarks(state.board);
      if (R.equals(board, state.board)) {
        return state;
      }
      return {
        board,
        history: R.prepend(
          state.board,
          state.history,
        ),
        future: [],
      };
    }
    case 'undo': {
      if (R.isEmpty(state.history)) {
        return state;
      }
      return {
        board: state.history[0],
        history: R.tail(state.history),
        future: R.prepend(
          state.board,
          state.future,
        ),
      };
    }
    case 'redo': {
      if (R.isEmpty(state.future)) {
        return state;
      }
      return {
        board: state.future[0],
        history: R.prepend(
          state.board,
          state.history,
        ),
        future: R.tail(state.future),
      };
    }
    default: {
      return state;
    }
  }
};

const useBoard = () => {
  const [storedState, setStoredState] = useLocalStorage<LegacySavedGame | null>('soduko', null);

  const [state, dispatch] = useReducer(
    boardReducer,
    (storedState && migrateSavedGame(storedState)) || {
      board: makeBoard(R.repeat('.', 81)),
      history: [],
      future: [],
    },
  );

  useEffect(() => {
    setStoredState(state);
  }, [setStoredState, state]);

  const canUndo = !R.isEmpty(state.history);
  const canRedo = !R.isEmpty(state.future);

  return {
    dispatch,
    board: state.board,
    canUndo,
    canRedo,
  };
};

export const newGame = (dispatch: Dispatch<BoardAction>, puzzle: PuzzleEntry[]) => {
  dispatch({ type: 'newGame', payload: { puzzle } });
};

export const reset = (dispatch: Dispatch<BoardAction>) => {
  dispatch({ type: 'reset' });
};

export const toggleCellMark = (dispatch: Dispatch<BoardAction>, cells: number[], mark: number) => {
  dispatch({ type: 'toggleMark', payload: { cells, mark } });
};

export const toggleCellStrike = (dispatch: Dispatch<BoardAction>, cells: number[], mark: number) => {
  dispatch({ type: 'toggleStrike', payload: { cells, mark } });
};

export const setCellValue = (dispatch: Dispatch<BoardAction>, cellIndex: number, value: number) => {
  dispatch({ type: 'set', payload: { cellIndex, value } });
};

export const setCellValues = (dispatch: Dispatch<BoardAction>, placements: Placement[]) => {
  dispatch({ type: 'setMany', payload: { placements } });
};

export const fillCellMarks = (dispatch: Dispatch<BoardAction>) => {
  dispatch({ type: 'fillMarks' });
};

export const undo = (dispatch: Dispatch<BoardAction>) => {
  dispatch({ type: 'undo' });
};

export const redo = (dispatch: Dispatch<BoardAction>) => {
  dispatch({ type: 'redo' });
};

export default useBoard;
