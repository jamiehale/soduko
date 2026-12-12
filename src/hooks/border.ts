import { columnFromCount, rowFromCount } from '../util/board';

export type BorderProps = {
  borderLeft: boolean;
  borderRight: boolean;
  borderTop: boolean;
  borderBottom: boolean;
};

const useBorder = () => {
  const borderPropsFor = (i: number): BorderProps => ({
    borderLeft: [0, 3, 6].includes(columnFromCount(i)),
    borderRight: columnFromCount(i) === 8,
    borderTop: [0, 3, 6].includes(rowFromCount(i)),
    borderBottom: rowFromCount(i) === 8,
  });

  return {
    borderPropsFor,
  };
};

export default useBorder;
