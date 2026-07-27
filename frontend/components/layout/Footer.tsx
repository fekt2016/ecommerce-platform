'use client';

import styled from 'styled-components';
import { Container } from '../ui/Container';

export function Footer() {
  return (
    <StyledFooter>
      <Container>
        <Content>
          <p>&copy; {new Date().getFullYear()} Store. All rights reserved.</p>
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
