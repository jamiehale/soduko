import { useCallback, useEffect, useRef, type Dispatch } from 'react';
import * as R from 'ramda';
import { nextBulkSet, boardWithSetValues, boxFromCount } from '../util/board';
import { findErrorCells } from './game';
import { setCellValues } from './board';
import type { Board, BoardAction } from '../types';

const DELAY = 500;

const useAutoSet = ({ board, dispatch }: { board: Board; dispatch: Dispatch<BoardAction> }) => {
  const boardRef = useRef(board);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    boardRef.current = board;
  }, [board]);

  const cancel = useCallback(() => {
    clearTimeout(timeoutRef.current ?? undefined);
    timeoutRef.current = null;
  }, []);

  const start = useCallback((cellIndex: number) => {
    const box = boxFromCount(cellIndex);
    const step = () => {
      const current = boardRef.current;
      const placements = nextBulkSet(current, findErrorCells(current), box);
      if (R.isEmpty(placements)) {
        timeoutRef.current = null;
        return;
      }
      setCellValues(dispatch, placements);
      // The next round may fire before React renders this one; without this it would re-apply the same placements.
      boardRef.current = boardWithSetValues(placements, current);
      timeoutRef.current = setTimeout(step, DELAY);
    };
    cancel();
    timeoutRef.current = setTimeout(step, DELAY);
  }, [cancel, dispatch]);

  useEffect(() => cancel, [cancel]);

  return { start, cancel };
};

export default useAutoSet;
