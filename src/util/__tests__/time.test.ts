import { formatTime } from '../time';

describe('formatTime', () => {
  it('shows zero as 0:00', () => {
    expect(formatTime(0)).toBe('0:00');
  });

  it('rounds down to whole seconds', () => {
    expect(formatTime(59_900)).toBe('0:59');
  });

  it('shows minutes and seconds under an hour', () => {
    expect(formatTime(75_000)).toBe('1:15');
  });

  it('shows the last second before an hour as 59:59', () => {
    expect(formatTime((59 * 60 + 59) * 1000)).toBe('59:59');
  });

  it('shows hours from one hour on', () => {
    expect(formatTime((3600 + 2 * 60 + 3) * 1000)).toBe('1:02:03');
  });
});
