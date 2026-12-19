import { decode } from './decoder';
import stockPuzzles from '../puzzles/top95';
import type { PuzzleSource, SolvedGame } from '../types';

const normalized = (puzzle: string) => decode(puzzle).join('');

const stockSet = new Set(stockPuzzles.map(normalized));

export const puzzleSource = (puzzle: string): PuzzleSource => (stockSet.has(normalized(puzzle)) ? 'stock' : 'custom');

export const lastSolvedAt = (solvedGames: SolvedGame[]) => solvedGames.reduce(
  (latest, { puzzle, solvedAt }) => {
    const key = normalized(puzzle);
    return latest.set(key, Math.max(latest.get(key) ?? solvedAt, solvedAt));
  },
  new Map<string, number>(),
);

export const solvedAtFor = (latest: Map<string, number>, puzzle: string) => latest.get(normalized(puzzle));
