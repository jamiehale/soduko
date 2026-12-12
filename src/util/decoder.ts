import type { PuzzleEntry } from '../types';

const parseEntry = (s: string): PuzzleEntry => (s === '.' ? '.' : parseInt(s, 10));

export const decode = (puzzle: string): PuzzleEntry[] => puzzle
  .replace(/[ \t\n]/g, '')
  .replace(/0/g, '.')
  .split('')
  .map(parseEntry);
