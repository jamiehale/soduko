import styled from 'styled-components';
import UnstyledTypography from '@mui/material/Typography';
import { range } from './util/range';

const Typography = styled(UnstyledTypography)``;

const Container = styled.div`
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-rows: 1fr 1fr 1fr;
  grid-template-columns: 1fr 1fr 1fr;

  ${Typography} {
    margin: 0px;
    padding: 0px;
    font-size: 0.75rem;
    line-height: 1rem;
  }
`;

const Mark = styled(Typography).attrs({
  align: 'center',
})<{ $struck?: boolean }>`
  ${({ $struck, theme }) => ($struck ? `
    color: ${theme.colors.strike.text};
    text-decoration: line-through ${theme.colors.strike.line} 2px;
  ` : `
    color: ${theme.colors.mark.text};
    font-weight: 600;
  `)}
`;

const markFor = (i: number, marks: number[], strikes: number[]) => {
  if (marks.includes(i)) {
    return <Mark key={i}>{i}</Mark>;
  }
  if (strikes.includes(i)) {
    return <Mark key={i} $struck>{i}</Mark>;
  }
  return <div key={i} />;
};

const MarkedCell = ({
  marks,
  strikes,
}: {
  marks: number[];
  strikes: number[];
}) => {
  const items = range(1, 10).map((i) => markFor(i, marks, strikes));

  return (
    <Container>
      {items}
    </Container>
  );
};

export default MarkedCell;
