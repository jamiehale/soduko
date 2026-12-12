import { useReducer } from 'react';
import type { Dispatch } from 'react';
import type { SelectionAction, SelectionState } from '../types';

const withCell = (cell: number, cells: number[]) => [...new Set([...cells, cell])];

const withoutHighlightDigit = (state: SelectionState): SelectionState => {
  const { highlightDigit, ...rest } = state;
  return rest;
};

// Keeps the key absent, not undefined, when no digit is highlighted
const highlightDigitOf = (state: SelectionState) => (state.highlightDigit === undefined ? {} : { highlightDigit: state.highlightDigit });

export const selectionReducer = (state: SelectionState, action: SelectionAction): SelectionState => {
  switch (action.type) {
    case 'mouseDown': {
      const { cell } = action.payload;
      return {
        selectedCells: [],
        previouslySelectedCells: state.selectedCells,
        draggedCells: [cell],
        isMouseDown: true,
      };
    }
    case 'mouseUp': {
      const { cell } = action.payload;
      const draggedCells = withCell(cell, state.draggedCells);
      const previous = state.previouslySelectedCells ?? [];
      const isDeselect = previous.length === 1 && draggedCells.length === 1 && previous[0] === draggedCells[0];
      return {
        ...highlightDigitOf(state),
        selectedCells: isDeselect ? [] : draggedCells,
        draggedCells: [],
        isMouseDown: false,
      };
    }
    case 'mouseOver': {
      const { cell } = action.payload;
      if (state.draggedCells.length === 0) {
        return state;
      }
      return {
        ...state,
        draggedCells: withCell(cell, state.draggedCells),
      };
    }
    case 'clearSelection': {
      return {
        ...withoutHighlightDigit(state),
        selectedCells: [],
      };
    }
    case 'highlightDigit': {
      const { digit } = action.payload;
      if (state.highlightDigit === digit) {
        return withoutHighlightDigit(state);
      }
      return {
        ...state,
        highlightDigit: digit,
      };
    }
    case 'markDigit': {
      const { digit } = action.payload;
      return {
        ...state,
        highlightDigit: digit,
      };
    }
    case 'clearHighlightDigit': {
      return withoutHighlightDigit(state);
    }
    default: {
      return state;
    }
  }
};

export const initialSelectionState: SelectionState = { selectedCells: [], draggedCells: [] };

export const selectedCellsOf = (state: SelectionState) => (state.selectedCells.length === 0 ? state.draggedCells : state.selectedCells);

const useSelection = () => {
  const [state, dispatch] = useReducer(selectionReducer, initialSelectionState);

  return {
    dispatch,
    selectedCells: selectedCellsOf(state),
    isMouseDown: state.isMouseDown,
    highlightDigit: state.highlightDigit,
  };
};

export const mouseDown = (dispatch: Dispatch<SelectionAction>, cell: number) => {
  dispatch({ type: 'mouseDown', payload: { cell } });
};

export const mouseUp = (dispatch: Dispatch<SelectionAction>, cell: number) => {
  dispatch({ type: 'mouseUp', payload: { cell } });
};

export const mouseOver = (dispatch: Dispatch<SelectionAction>, cell: number) => {
  dispatch({ type: 'mouseOver', payload: { cell } });
};

export const clearSelection = (dispatch: Dispatch<SelectionAction>) => {
  dispatch({ type: 'clearSelection' });
};

export const highlightDigit = (dispatch: Dispatch<SelectionAction>, digit: number) => {
  dispatch({ type: 'highlightDigit', payload: { digit } });
};

export const markDigit = (dispatch: Dispatch<SelectionAction>, digit: number) => {
  dispatch({ type: 'markDigit', payload: { digit } });
};

export const clearHighlightDigit = (dispatch: Dispatch<SelectionAction>) => {
  dispatch({ type: 'clearHighlightDigit' });
};

export default useSelection;
