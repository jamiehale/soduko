import * as R from 'ramda';
import { columnFromCount, rowFromCount } from '../util/board';

export type BorderProps = {
  borderLeft: boolean;
  borderRight: boolean;
  borderTop: boolean;
  borderBottom: boolean;
};

const useBorder = () => {
  const borderPropsFor = (i: number): BorderProps => ({
    borderLeft: R.includes(columnFromCount(i), [0, 3, 6]),
    borderRight: columnFromCount(i) === 8,
    borderTop: R.includes(rowFromCount(i), [0, 3, 6]),
    borderBottom: rowFromCount(i) === 8,
  });

  return {
    borderPropsFor,
  };
};

export default useBorder;
