import { range } from '../range';

describe('range', () => {
  it('counts from start up to, but not including, end', () => {
    expect(range(1, 10)).toStrictEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('is empty when start equals end', () => {
    expect(range(0, 0)).toStrictEqual([]);
  });

  it('starts from a non-zero start', () => {
    expect(range(3, 6)).toStrictEqual([3, 4, 5]);
  });
});
