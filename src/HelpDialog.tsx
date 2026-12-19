import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import { version } from '../package.json';

const HelpDialog = ({
  onClose,
}: {
  onClose: () => void;
}) => (
  <Dialog
    open
    onClose={onClose}
  >
    <DialogTitle>soduko v{version}</DialogTitle>
    <DialogContent>
      <DialogContentText>
        This is a tool to help solve Sudoku puzzles. Start a new game with a stock puzzle, or enter a custom puzzle.
      </DialogContentText>
      <DialogContentText>
        Click to select a single cell. Click and drag to select multiple cells.
      </DialogContentText>
      <DialogContentText>
        With a single cell selected, type 1-9 to set the cell value. With multiple cells selected, type 1-9 to toggle pencil marks. To toggle pencil marks on a single cell, click and hold on the cell, then type 1-9.
      </DialogContentText>
      <DialogContentText>
        Hold Shift and type 1-9 to strike out that digit in the selected cells.
      </DialogContentText>
      <DialogContentText>
        With nothing selected, type 1-9 to highlight that digit. Toggling a pencil mark or struck mark also highlights that digit.
      </DialogContentText>
      <DialogContentText>
        Click the pencil button to fill every empty cell with the pencil marks its row, column, and box allow.
      </DialogContentText>
      <DialogContentText>
        The timer stops when the puzzle is solved. Click the pause button to pause the game and blur the board. The game also pauses itself when you switch to another tab, window, or app.
      </DialogContentText>
      <DialogContentText>
        Click the history button to see the puzzles you have solved, when you solved each one, and how long each took. The New Game list marks each stock puzzle you have solved, with the day you last solved it.
      </DialogContentText>
      <DialogContentText>
        Custom puzzles should be 81 characters long, using 1-9 and either &quot;.&quot; or &quot;0&quot; for blanks.
      </DialogContentText>
      <DialogContentText>
        Stock puzzles were shamelessly stolen from <Link href="http://norvig.com/top95.txt" target="_new">http://norvig.com/top95.txt</Link>.
      </DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Okay</Button>
    </DialogActions>
  </Dialog>
);

export default HelpDialog;
