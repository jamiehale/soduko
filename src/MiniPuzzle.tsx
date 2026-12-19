import type { ComponentPropsWithoutRef } from 'react';
import styled from 'styled-components';
import { decode } from './util/decoder';
import useBorder, { type BorderProps } from './hooks/border';

const Cell = styled(({ borderLeft, borderRight, borderTop, borderBottom, ...props }: BorderProps & ComponentPropsWithoutRef<'div'>) => <div {...props} />)`
  border-left: ${({ borderLeft }) => (borderLeft ? '1px solid black' : '1px solid lightgrey')};
  border-right: ${({ borderRight }) => (borderRight ? '1px solid black' : '1px solid lightgrey')};
  border-top: ${({ borderTop }) => (borderTop ? '1px solid black' : '1px solid lightgrey')};
  border-bottom: ${({ borderBottom }) => (borderBottom ? '1px solid black' : '1px solid lightgrey')};
  display: flex;
  justify-content: center;
  align-items: center;
`;

const Container = styled.div`
  display: grid;
  grid-template-columns: repeat(9, 20px);
  grid-template-rows: repeat(9, 20px);
`;


const MiniPuzzle = ({
  puzzle,
}: {
  puzzle: string;
}) => {
  const { borderPropsFor } = useBorder();

  return (
    <Container data-testid="mini-puzzle">
      {decode(puzzle).map((value, i) => (
        <Cell
          key={i}
          {...borderPropsFor(i)}
        >
          {value === '.' ? '' : value}
        </Cell>
      ))}
    </Container>
  );
};

export default MiniPuzzle;
