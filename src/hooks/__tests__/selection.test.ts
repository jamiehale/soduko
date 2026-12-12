import * as R from 'ramda';
import { selectionReducer, selectedCellsOf, initialSelectionState } from '../selection';
import type { SelectionAction, SelectionState } from '../../types';

const apply = (state: SelectionState, ...actions: SelectionAction[]) => R.reduce(selectionReducer, state, actions);

const mouseDown = (cell: number): SelectionAction => ({ type: 'mouseDown', payload: { cell } });
const mouseUp = (cell: number): SelectionAction => ({ type: 'mouseUp', payload: { cell } });
const mouseOver = (cell: number): SelectionAction => ({ type: 'mouseOver', payload: { cell } });
const click = (cell: number) => [mouseDown(cell), mouseUp(cell)];
const clearSelection: SelectionAction = { type: 'clearSelection' };
const highlightDigit = (digit: number): SelectionAction => ({ type: 'highlightDigit', payload: { digit } });
const clearHighlightDigit: SelectionAction = { type: 'clearHighlightDigit' };
const markDigit = (digit: number): SelectionAction => ({ type: 'markDigit', payload: { digit } });

describe('click', () => {
  it('selects a single cell', () => {
    const state = apply(initialSelectionState, ...click(4));
    expect(selectedCellsOf(state)).toStrictEqual([4]);
    expect(state.isMouseDown).toBe(false);
  });

  it('replaces a previous selection', () => {
    const state = apply(initialSelectionState, mouseDown(0), mouseOver(1), mouseUp(2), ...click(10));
    expect(selectedCellsOf(state)).toStrictEqual([10]);
  });

  it('deselects when the only selected cell is clicked again', () => {
    const state = apply(initialSelectionState, ...click(4), ...click(4));
    expect(selectedCellsOf(state)).toStrictEqual([]);
  });

  it('selects a cell that was part of a multi-cell selection', () => {
    const state = apply(initialSelectionState, mouseDown(0), mouseUp(1), ...click(0));
    expect(selectedCellsOf(state)).toStrictEqual([0]);
  });
});

describe('drag', () => {
  it('selects every cell passed over, start and end included', () => {
    const state = apply(initialSelectionState, mouseDown(0), mouseOver(1), mouseUp(2));
    expect(selectedCellsOf(state)).toStrictEqual([0, 1, 2]);
  });

  it('does not repeat cells passed over twice', () => {
    const state = apply(initialSelectionState, mouseDown(0), mouseOver(1), mouseOver(0), mouseOver(1), mouseUp(1));
    expect(selectedCellsOf(state)).toStrictEqual([0, 1]);
  });

  it('reports dragged cells as selected before the mouse is released', () => {
    const state = apply(initialSelectionState, ...click(40), mouseDown(0), mouseOver(1));
    expect(selectedCellsOf(state)).toStrictEqual([0, 1]);
    expect(state.isMouseDown).toBe(true);
  });
});

describe('mouseOver without a drag', () => {
  it('leaves the selection unchanged', () => {
    const state = apply(initialSelectionState, ...click(4));
    expect(selectionReducer(state, mouseOver(5))).toBe(state);
  });
});

describe('clearSelection', () => {
  it('clears the selection', () => {
    const state = apply(initialSelectionState, mouseDown(0), mouseUp(1), clearSelection);
    expect(selectedCellsOf(state)).toStrictEqual([]);
  });
});

describe('highlightDigit', () => {
  it('sets the digit', () => {
    expect(apply(initialSelectionState, highlightDigit(7)).highlightDigit).toBe(7);
  });

  it('clears it when the same digit is typed again', () => {
    expect(apply(initialSelectionState, highlightDigit(7), highlightDigit(7)).highlightDigit).toBeUndefined();
  });

  it('switches to a different digit', () => {
    expect(apply(initialSelectionState, highlightDigit(7), highlightDigit(4)).highlightDigit).toBe(4);
  });

  it('is cleared by pressing on a cell', () => {
    const state = apply(initialSelectionState, highlightDigit(7), mouseDown(3));
    expect(state.highlightDigit).toBeUndefined();
    expect(apply(state, mouseUp(3), ...click(3)).highlightDigit).toBeUndefined();
  });

  it('is cleared by clearSelection', () => {
    expect(apply(initialSelectionState, highlightDigit(7), clearSelection).highlightDigit).toBeUndefined();
  });

  it('is cleared by clearHighlightDigit, which keeps the selection', () => {
    const state = apply(initialSelectionState, ...click(4), highlightDigit(7), clearHighlightDigit);
    expect(state.highlightDigit).toBeUndefined();
    expect(selectedCellsOf(state)).toStrictEqual([4]);
  });
});

describe('markDigit', () => {
  it('sets the digit', () => {
    expect(apply(initialSelectionState, mouseDown(0), mouseUp(1), markDigit(7)).highlightDigit).toBe(7);
  });

  it('keeps the digit when the same digit is marked again', () => {
    expect(apply(initialSelectionState, mouseDown(0), mouseUp(1), markDigit(7), markDigit(7)).highlightDigit).toBe(7);
  });

  it('switches to a different digit', () => {
    expect(apply(initialSelectionState, mouseDown(0), mouseUp(1), markDigit(7), markDigit(4)).highlightDigit).toBe(4);
  });

  it('survives the mouse release that ends the drag', () => {
    const state = apply(initialSelectionState, mouseDown(0), mouseOver(1), markDigit(7), mouseUp(1));
    expect(state.highlightDigit).toBe(7);
    expect(selectedCellsOf(state)).toStrictEqual([0, 1]);
  });

  it('is cleared by pressing on a cell', () => {
    expect(apply(initialSelectionState, mouseDown(0), mouseUp(1), markDigit(7), mouseDown(5)).highlightDigit).toBeUndefined();
  });

  it('is cleared by clearSelection', () => {
    expect(apply(initialSelectionState, mouseDown(0), mouseUp(1), markDigit(7), clearSelection).highlightDigit).toBeUndefined();
  });
});
