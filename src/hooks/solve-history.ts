import { useCallback, useState } from 'react';
import type { SolvedGame } from '../types';

const STORAGE_KEY = 'soduko-solve-history';

export const isSolvedGame = (value: unknown): value is SolvedGame => typeof value === 'object'
  && value !== null
  && 'solvedAt' in value
  && typeof value.solvedAt === 'number'
  && 'puzzle' in value
  && typeof value.puzzle === 'string'
  && value.puzzle.length === 81
  && 'source' in value
  && (value.source === 'stock' || value.source === 'custom')
  && 'elapsed' in value
  && typeof value.elapsed === 'number';

export const parseSolveHistory = (raw: string | null): SolvedGame[] => {
  try {
    const parsed: unknown = JSON.parse(raw ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isSolvedGame) : [];
  } catch (e) {
    return [];
  }
};

export const withSolvedGame = (solvedGames: SolvedGame[], solvedGame: SolvedGame) => [solvedGame, ...solvedGames];

const loadSolveHistory = () => {
  try {
    return parseSolveHistory(window.localStorage.getItem(STORAGE_KEY));
  } catch (e) {
    return [];
  }
};

const saveSolveHistory = (solvedGames: SolvedGame[]) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(solvedGames));
  } catch (e) {
  }
};

const useSolveHistory = () => {
  const [solvedGames, setSolvedGames] = useState(loadSolveHistory);

  const addSolvedGame = useCallback((solvedGame: SolvedGame) => {
    // Re-read so a solve saved by another tab since this one loaded is kept
    const next = withSolvedGame(loadSolveHistory(), solvedGame);
    saveSolveHistory(next);
    setSolvedGames(next);
  }, []);

  return { solvedGames, addSolvedGame };
};

export default useSolveHistory;
