import { Fragment } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import MiniPuzzle from './MiniPuzzle';
import { formatTime } from './util/time';
import type { SolvedGame } from './types';

const formatSolvedAt = (solvedAt: number) => new Date(solvedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

const sourceLabel = { stock: 'Stock', custom: 'Custom' };

const SolvedGameRow = ({ solvedGame }: { solvedGame: SolvedGame }) => (
  <Stack
    data-testid="solved-game"
    direction="row"
    spacing={3}
    sx={{ py: 2, justifyContent: 'space-between', alignItems: 'center' }}
  >
    <Box>
      <Typography data-testid="solved-at">{formatSolvedAt(solvedGame.solvedAt)}</Typography>
      <Typography data-testid="source" color="textSecondary">{sourceLabel[solvedGame.source]}</Typography>
      <Typography data-testid="elapsed" variant="h6" sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {formatTime(solvedGame.elapsed)}
      </Typography>
    </Box>
    <MiniPuzzle puzzle={solvedGame.puzzle} />
  </Stack>
);

const HistoryDialog = ({
  solvedGames,
  onClose,
}: {
  solvedGames: SolvedGame[];
  onClose: () => void;
}) => (
  <Dialog
    open
    scroll="paper"
    onClose={onClose}
  >
    <DialogTitle>History</DialogTitle>
    <DialogContent dividers={solvedGames.length > 0}>
      {solvedGames.length === 0 ? (
        <DialogContentText>No solved games yet.</DialogContentText>
      ) : (
        solvedGames.map((solvedGame, i) => (
          // Two solves share a millisecond only when a test seeds them
          <Fragment key={`${solvedGame.solvedAt}-${i}`}>
            {i > 0 && <Divider />}
            <SolvedGameRow solvedGame={solvedGame} />
          </Fragment>
        ))
      )}
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Close</Button>
    </DialogActions>
  </Dialog>
);

export default HistoryDialog;
