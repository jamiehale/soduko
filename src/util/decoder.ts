import * as R from 'ramda';
import type { PuzzleEntry } from '../types';

const parseEntry = (s: string): PuzzleEntry => (s === '.' ? '.' : parseInt(s, 10));

export const decode = (puzzle: string): PuzzleEntry[] => R.compose(
  R.map(parseEntry),
  R.split(''),
  R.replace(/0/g, '.'),
  R.replace(/[ \t\n]/g, ''),
)(puzzle);
