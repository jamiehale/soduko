import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { formatTime } from './util/time';

const Timer = ({
  elapsed,
  isPaused,
  isStopped,
  onPause,
  onResume,
}: {
  elapsed: number;
  isPaused: boolean;
  isStopped: boolean;
  onPause: () => void;
  onResume: () => void;
}) => (
  <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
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
);

export default Timer;
