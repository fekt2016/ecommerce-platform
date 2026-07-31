'use client';

import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Container } from '../ui/Container';

export function Footer() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <StyledFooter>
      <Container>
        <Content>
          <p>&copy; {year ?? '2025'} Store. All rights reserved.</p>
        </Content>
      </Container>
    </StyledFooter>
  );
}

const StyledFooter = styled.footer`
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => `${theme.spacing[8]} 0`};
  margin-top: ${({ theme }) => theme.spacing[16]};
`;

const Content = styled.div`
  text-align: center;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;
