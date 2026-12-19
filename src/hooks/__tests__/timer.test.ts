import { initialTimerState, timerReducer } from '../timer';
import type { TimerState } from '../../types';

const running: TimerState = { elapsed: 5000, stopped: false, paused: false };
const paused: TimerState = { ...running, paused: true };
const stopped: TimerState = { elapsed: 9000, stopped: true, paused: false };

describe('initialTimerState', () => {
  it('runs with no saved time', () => {
    expect(initialTimerState({ elapsed: 0, stopped: false })).toStrictEqual({ elapsed: 0, stopped: false, paused: false });
  });

  it('is paused with saved time on a running timer', () => {
    expect(initialTimerState({ elapsed: 330_000, stopped: false }).paused).toBe(true);
  });

  it('is not paused when the timer was stopped', () => {
    expect(initialTimerState({ elapsed: 581_000, stopped: true }).paused).toBe(false);
  });
});

describe('timerReducer', () => {
  it('adds ticks to the elapsed time', () => {
    expect(timerReducer(running, { type: 'tick', payload: { ms: 1000 } }).elapsed).toBe(6000);
  });

  it('pauses and resumes a running timer', () => {
    expect(timerReducer(running, { type: 'pause' })).toStrictEqual(paused);
    expect(timerReducer(paused, { type: 'resume' })).toStrictEqual(running);
  });

  it('ignores tick, pause, and resume while stopped', () => {
    expect(timerReducer(stopped, { type: 'tick', payload: { ms: 1000 } })).toBe(stopped);
    expect(timerReducer(stopped, { type: 'pause' })).toBe(stopped);
    expect(timerReducer(stopped, { type: 'resume' })).toBe(stopped);
  });

  it('stops and keeps the time', () => {
    expect(timerReducer(running, { type: 'stop' })).toStrictEqual({ elapsed: 5000, stopped: true, paused: false });
  });

  it('restart clears the time, stopped, and paused', () => {
    const expected = { elapsed: 0, stopped: false, paused: false };
    expect(timerReducer(stopped, { type: 'restart' })).toStrictEqual(expected);
    expect(timerReducer(paused, { type: 'restart' })).toStrictEqual(expected);
  });
});
