import { useEffect, useReducer, type Dispatch } from 'react';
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
  sameBoard,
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
      if (sameBoard(board, state.board)) {
        return state;
      }
      return {
        board,
        history: [state.board, ...state.history],
        future: [],
      };
    }
    case 'toggleStrike': {
      const { cells, mark } = action.payload;
      const board = boardWithToggledStrike(mark, cells, state.board);
      if (sameBoard(board, state.board)) {
        return state;
      }
      return {
        board,
        history: [state.board, ...state.history],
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
        history: [state.board, ...state.history],
        future: [],
      };
    }
    case 'setMany': {
      const { placements } = action.payload;
      if (placements.length === 0) {
        return state;
      }
      return {
        board: boardWithSetValues(placements, state.board),
        history: [state.board, ...state.history],
        future: [],
      };
    }
    case 'fillMarks': {
      const board = boardWithFilledMarks(state.board);
      if (sameBoard(board, state.board)) {
        return state;
      }
      return {
        board,
        history: [state.board, ...state.history],
        future: [],
      };
    }
    case 'undo': {
      if (state.history.length === 0) {
        return state;
      }
      return {
        board: state.history[0],
        history: state.history.slice(1),
        future: [state.board, ...state.future],
      };
    }
    case 'redo': {
      if (state.future.length === 0) {
        return state;
      }
      return {
        board: state.future[0],
        history: [state.board, ...state.history],
        future: state.future.slice(1),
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
      board: makeBoard(Array(81).fill('.')),
      history: [],
      future: [],
    },
  );

  useEffect(() => {
    setStoredState(state);
  }, [setStoredState, state]);

  const canUndo = state.history.length > 0;
  const canRedo = state.future.length > 0;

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
