import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import HistoryIcon from '@mui/icons-material/History';
import { formatTime } from './util/time';

const Timer = ({
  elapsed,
  isPaused,
  isStopped,
  onPause,
  onResume,
  onHistory,
}: {
  elapsed: number;
  isPaused: boolean;
  isStopped: boolean;
  onPause: () => void;
  onResume: () => void;
  onHistory: () => void;
}) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <IconButton data-testid="history" aria-label="History" onClick={onHistory}>
      <HistoryIcon />
    </IconButton>
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Typography data-testid="timer" variant="h6" sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {formatTime(elapsed)}
      </Typography>
      <IconButton
        data-testid="pause"
        aria-label={isPaused ? 'Resume' : 'Pause'}
        onClick={isPaused ? onResume : onPause}
        disabled={isStopped}
      >
        {isPaused ? <PlayArrowIcon /> : <PauseIcon />}
      </IconButton>
    </Box>
  </Box>
);

export default Timer;
