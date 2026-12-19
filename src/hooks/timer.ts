import { useCallback, useEffect, useReducer, type Dispatch } from 'react';
import useWindowEvent, { useEventListener } from './window-event';
import type { SavedTimer, TimerAction, TimerState } from '../types';

const STORAGE_KEY = 'soduko-timer';
const TICK = 1000;

const isSavedTimer = (value: unknown): value is SavedTimer => typeof value === 'object'
  && value !== null
  && 'elapsed' in value
  && typeof value.elapsed === 'number'
  && 'stopped' in value
  && typeof value.stopped === 'boolean';

const loadTimer = (): SavedTimer => {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null');
    return isSavedTimer(saved) ? saved : { elapsed: 0, stopped: false };
  } catch (e) {
    return { elapsed: 0, stopped: false };
  }
};

const saveTimer = (timer: SavedTimer) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(timer));
  } catch (e) {
  }
};

export const initialTimerState = ({ elapsed, stopped }: SavedTimer): TimerState => ({
  elapsed,
  stopped,
  paused: elapsed > 0 && !stopped,
});

export const timerReducer = (state: TimerState, action: TimerAction): TimerState => {
  switch (action.type) {
    case 'tick': {
      if (state.stopped) {
        return state;
      }
      return { ...state, elapsed: state.elapsed + action.payload.ms };
    }
    case 'pause': {
      if (state.stopped || state.paused) {
        return state;
      }
      return { ...state, paused: true };
    }
    case 'resume': {
      if (state.stopped || !state.paused) {
        return state;
      }
      return { ...state, paused: false };
    }
    case 'restart': {
      return { elapsed: 0, stopped: false, paused: false };
    }
    case 'stop': {
      if (state.stopped) {
        return state;
      }
      return { ...state, stopped: true, paused: false };
    }
    default: {
      return state;
    }
  }
};

const useTimer = ({ isSolved, isHeld }: { isSolved: boolean; isHeld: boolean }) => {
  const [state, dispatch] = useReducer(timerReducer, undefined, () => initialTimerState(loadTimer()));
  const { elapsed, stopped, paused } = state;

  useEffect(() => {
    saveTimer({ elapsed, stopped });
  }, [elapsed, stopped]);

  // Not counting once solved lets the cleanup below add the last part-second before `stop` lands
  const isCounting = !stopped && !paused && !isHeld && !isSolved;

  useEffect(() => {
    if (!isCounting) {
      return undefined;
    }
    let mark = Date.now();
    const addTimeSinceMark = () => {
      const now = Date.now();
      tick(dispatch, now - mark);
      mark = now;
    };
    const interval = setInterval(addTimeSinceMark, TICK);
    return () => {
      clearInterval(interval);
      addTimeSinceMark();
    };
  }, [isCounting]);

  useEffect(() => {
    if (isSolved) {
      stop(dispatch);
    }
  }, [isSolved]);

  useWindowEvent('blur', () => pause(dispatch));
  useEventListener(document, 'visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      pause(dispatch);
    }
  });

  return {
    elapsed,
    isStopped: stopped,
    isPaused: paused,
    pause: useCallback(() => pause(dispatch), []),
    resume: useCallback(() => resume(dispatch), []),
    restart: useCallback(() => restart(dispatch), []),
  };
};

export default useTimer;

export const tick = (dispatch: Dispatch<TimerAction>, ms: number) => {
  dispatch({ type: 'tick', payload: { ms } });
};

export const pause = (dispatch: Dispatch<TimerAction>) => {
  dispatch({ type: 'pause' });
};

export const resume = (dispatch: Dispatch<TimerAction>) => {
  dispatch({ type: 'resume' });
};

export const restart = (dispatch: Dispatch<TimerAction>) => {
  dispatch({ type: 'restart' });
};

export const stop = (dispatch: Dispatch<TimerAction>) => {
  dispatch({ type: 'stop' });
};
