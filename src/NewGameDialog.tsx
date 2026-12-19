import { useCallback, useMemo, useState, type ChangeEvent, type ComponentPropsWithoutRef, type SyntheticEvent } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import MiniPuzzle from './MiniPuzzle';
import stockPuzzles from './puzzles/top95';
import { lastSolvedAt, solvedAtFor } from './util/puzzle';
import type { SolvedGame } from './types';

const formatSolvedDay = (solvedAt: number) => new Date(solvedAt).toLocaleDateString(undefined, { dateStyle: 'medium' });

const TabPanel = ({
  children,
  value,
  index,
  ...props
}: ComponentPropsWithoutRef<'div'> & {
  value: number;
  index: number;
}) => (
  <div
    role="tabpanel"
    hidden={value !== index}
    id={`simple-tabpanel-${index}`}
    aria-labelledby={`simple-tab-${index}`}
    {...props}
  >
    {value === index && (
      <Box sx={{ p: 3 }}>
        {children}
      </Box>
    )}
  </div>
);

const NewGameDialog = ({
  solvedGames,
  onNewGame,
  onCancel,
}: {
  solvedGames: SolvedGame[];
  onNewGame: (puzzle: string) => void;
  onCancel: () => void;
}) => {
  const [tab, setTab] = useState(0);
  const [customPuzzle, setCustomPuzzle] = useState('');
  const [stockPuzzle, setStockPuzzle] = useState('');

  const handleNewGame = useCallback(() => {
    if (tab === 0) {
      onNewGame(stockPuzzle);
    } else {
      onNewGame(customPuzzle);
    }
  }, [tab, onNewGame, customPuzzle, stockPuzzle]);

  const handleChangeTab = useCallback((e: SyntheticEvent, newValue: number) => {
    setTab(newValue);
  }, [setTab]);
  
  const handleChangePuzzle = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setCustomPuzzle(e.target.value.replace(/[^0-9.]/g, ''));
  }, [setCustomPuzzle]);

  const handleChangeStockPuzzle = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setStockPuzzle(e.target.value);
  }, [setStockPuzzle]);

  const isValid = (tab === 0 && stockPuzzle.length > 0) || (tab === 1 && customPuzzle.length === 81);

  const latestSolves = useMemo(() => lastSolvedAt(solvedGames), [solvedGames]);

  const stockPuzzleOptions = stockPuzzles.map((stockPuzzle, i) => {
    const solvedAt = solvedAtFor(latestSolves, stockPuzzle);
    return (
      <MenuItem
        key={i + 1}
        value={stockPuzzle}
      >
        <Stack direction="row" sx={{ width: '100%', columnGap: 2, justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            {i + 1}:
            {solvedAt !== undefined && (
              <Typography data-testid="solved-mark" variant="body2" color="textSecondary">
                Solved {formatSolvedDay(solvedAt)}
              </Typography>
            )}
          </div>
          <MiniPuzzle puzzle={stockPuzzle} />
        </Stack>
      </MenuItem>
    );
  });

  return (
    <Dialog
      open
      onClose={onCancel}
    >
      <DialogTitle>New Game</DialogTitle>
      <DialogContent>
        <Tabs value={tab} onChange={handleChangeTab}>
          <Tab label="Stock" />
          <Tab label="Custom" />
        </Tabs>
        <TabPanel value={tab} index={0}>
          <TextField
            label="Puzzle"
            select
            value={stockPuzzle}
            fullWidth
            onChange={handleChangeStockPuzzle}
          >
            {stockPuzzleOptions}
          </TextField>
        </TabPanel>
        <TabPanel value={tab} index={1}>
          <TextField
            label="Puzzle"
            value={customPuzzle}
            slotProps={{ htmlInput: { maxLength: 81 } }}
            placeholder="123456789..."
            fullWidth
            onChange={handleChangePuzzle}
          />
        </TabPanel>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Cancel</Button>
        <Button onClick={handleNewGame} disabled={!isValid}>Start</Button>
      </DialogActions>
    </Dialog>
  );
};

export default NewGameDialog;
