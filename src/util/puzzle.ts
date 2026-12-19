import { decode } from './decoder';
import stockPuzzles from '../puzzles/top95';
import type { PuzzleSource } from '../types';

const normalized = (puzzle: string) => decode(puzzle).join('');

const stockSet = new Set(stockPuzzles.map(normalized));

export const puzzleSource = (puzzle: string): PuzzleSource => (stockSet.has(normalized(puzzle)) ? 'stock' : 'custom');
