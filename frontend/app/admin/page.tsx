'use client';

import styled from 'styled-components';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAdminDashboard } from '@/hooks/useAdmin';

export default function AdminDashboardPage() {
  const { data, isLoading, isError, error, refetch } = useAdminDashboard();

  return (
    <div>
      <Title>Dashboard</Title>
      {isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : isLoading ? (
        <Empty>Loading...</Empty>
      ) : (
        <Grid>
          <Card>
            <CardLabel>Total Orders</CardLabel>
            <CardValue>{data?.totalOrders ?? '—'}</CardValue>
          </Card>
          <Card>
            <CardLabel>Pending Orders</CardLabel>
            <CardValue>{data?.pendingOrders ?? '—'}</CardValue>
          </Card>
          <Card>
            <CardLabel>Products</CardLabel>
            <CardValue>{data?.totalProducts ?? '—'}</CardValue>
          </Card>
          <Card>
            <CardLabel>Low Stock Items</CardLabel>
            <CardValue $warn>{data?.lowStockProducts ?? '—'}</CardValue>
          </Card>
          <Card $wide>
            <CardLabel>Total Revenue</CardLabel>
            <CardValue>GHS {data?.totalRevenue?.toLocaleString() ?? '—'}</CardValue>
          </Card>
        </Grid>
      )}
    </div>
  );
}

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: ${({ theme }) => theme.spacing[6]};
`;

const Card = styled.div<{ $wide?: boolean }>`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[6]};
  grid-column: ${({ $wide }) => ($wide ? '1 / -1' : undefined)};
`;

const CardLabel = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`;

const CardValue = styled.p<{ $warn?: boolean }>`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme, $warn }) =>
    $warn ? theme.colors.warning : theme.colors.text};
`;

const Empty = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
