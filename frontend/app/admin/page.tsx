'use client';

import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAdminDashboard } from '@/hooks/useAdmin';

const statusColors: Record<string, string> = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  processing: '#8b5cf6',
  shipped: '#10b981',
  delivered: '#059669',
  cancelled: '#ef4444',
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useAdminDashboard();

  return (
    <div>
      <Title>Dashboard</Title>
      {isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : isLoading ? (
        <Empty>Loading...</Empty>
      ) : (
        <>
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
          <SectionTitle>Recent Orders</SectionTitle>
          {data?.recentOrders && data.recentOrders.length > 0 ? (
            <Table>
              <thead>
                <tr>
                  <Th>Order #</Th>
                  <Th>Customer</Th>
                  <Th>Total</Th>
                  <Th>Payment</Th>
                  <Th>Status</Th>
                  <Th>Date</Th>
                  <Th></Th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order) => (
                  <Tr key={order._id}>
                    <Td>{order.orderNumber}</Td>
                    <Td>{order.customerInformation.fullName}</Td>
                    <Td>GHS {order.totalAmount.toLocaleString()}</Td>
                    <Td>
                      <Badge $color={order.paymentStatus === 'paid' ? '#10b981' : '#f59e0b'}>
                        {order.paymentStatus}
                      </Badge>
                    </Td>
                    <Td>
                      <Badge $color={statusColors[order.orderStatus] || '#6b7280'}>
                        {order.orderStatus}
                      </Badge>
                    </Td>
                    <Td>{new Date(order.createdAt).toLocaleDateString()}</Td>
                    <Td>
                      <Button
                        $size="sm"
                        $variant="outline"
                        onClick={() => router.push(`/admin/orders/${order._id}`)}
                      >
                        View
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <Empty>No orders yet</Empty>
          )}
        </>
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

const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize['xl']};
  margin: ${({ theme }) => theme.spacing[8]} 0 ${({ theme }) => theme.spacing[4]};
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const Th = styled.th`
  text-align: left;
  padding: ${({ theme }) => theme.spacing[3]};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.textSecondary};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Tr = styled.tr`
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundAlt};
  }
`;

const Td = styled.td`
  padding: ${({ theme }) => theme.spacing[3]};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderLight};
`;

const Badge = styled.span<{ $color: string }>`
  display: inline-block;
  padding: 2px ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ $color }) => $color}20;
  color: ${({ $color }) => $color};
`;

const Empty = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
