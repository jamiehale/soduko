export type GivenCell = { type: 'given'; value: number };

export type PlayerCell = { type: 'player'; value: number | number[]; strikes?: number[] };

export type Cell = GivenCell | PlayerCell;

export type Board = Cell[];

export type Game = { board: Board; history: Board[]; future: Board[] };

export type Placement = { cellIndex: number; value: number };

export type PuzzleEntry = number | '.';

export type BoardAction =
  | { type: 'newGame'; payload: { puzzle: PuzzleEntry[] } }
  | { type: 'reset' }
  | { type: 'toggleMark'; payload: { cells: number[]; mark: number } }
  | { type: 'toggleStrike'; payload: { cells: number[]; mark: number } }
  | { type: 'set'; payload: { cellIndex: number; value: number } }
  | { type: 'setMany'; payload: { placements: Placement[] } }
  | { type: 'fillMarks' }
  | { type: 'undo' }
  | { type: 'redo' };

export type SelectionState = {
  selectedCells: number[];
  draggedCells: number[];
  previouslySelectedCells?: number[];
  isMouseDown?: boolean;
  highlightDigit?: number;
};

export type SelectionAction =
  | { type: 'mouseDown'; payload: { cell: number } }
  | { type: 'mouseUp'; payload: { cell: number } }
  | { type: 'mouseOver'; payload: { cell: number } }
  | { type: 'clearSelection' }
  | { type: 'highlightDigit'; payload: { digit: number } }
  | { type: 'markDigit'; payload: { digit: number } }
  | { type: 'clearHighlightDigit' };

export type Highlight = {
  highlightRows?: number[];
  highlightColumns?: number[];
  highlightBoxes?: number[];
  highlightValue?: number;
};

export type HighlightLevel = 'selected' | 'peer' | 'related';

export type SavedTimer = { elapsed: number; stopped: boolean };

export type TimerState = SavedTimer & { paused: boolean };

export type TimerAction =
  | { type: 'tick'; payload: { ms: number } }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'restart' }
  | { type: 'stop' };

export type PuzzleSource = 'stock' | 'custom';

export type SolvedGame = { solvedAt: number; puzzle: string; source: PuzzleSource; elapsed: number };
