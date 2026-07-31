'use client';

import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAdminOrders } from '@/hooks/useAdmin';

const statusColors: Record<string, string> = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  ready_for_shipping: '#6366f1',
  with_rider: '#f97316',
  first_attempt: '#eab308',
  second_attempt: '#ef4444',
  delivered: '#059669',
  cancelled: '#ef4444',
};

export default function AdminOrdersPage() {
  const router = useRouter();
  const { data: orders, isLoading, isError, error, refetch } = useAdminOrders();

  return (
    <div>
      <Title>Orders</Title>
      {isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : isLoading ? (
        <Empty>Loading...</Empty>
      ) : !orders || orders.length === 0 ? (
        <Empty>No orders yet</Empty>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Order #</Th>
              <Th>Customer</Th>
              <Th>Total</Th>
              <Th>Payment</Th>
              <Th>Status</Th>
              <Th>Tracking #</Th>
              <Th>Date</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <Tr key={order._id}>
                <Td>{order.orderNumber}</Td>
                <Td>{order.customerInformation.fullName}</Td>
                <Td>
                  GHS {order.totalAmount.toLocaleString()}
                </Td>
                <Td>
                  <Badge $color={
                    order.paymentStatus === 'paid' ? '#10b981' : '#f59e0b'
                  }>
                    {order.paymentStatus}
                  </Badge>
                </Td>
                <Td>
                  <Badge $color={statusColors[order.orderStatus] || '#6b7280'}>
                    {order.orderStatus.replace(/_/g, ' ')}
                  </Badge>
                </Td>
                <Td>
                  {order.trackingNumber ? (
                    <Track onClick={() => router.push(`/admin/orders/${order._id}`)}>
                      {order.trackingNumber}
                    </Track>
                  ) : (
                    <span style={{ color: 'var(--color-text-secondary)' }}>—</span>
                  )}
                </Td>
                <Td>
                  {new Date(order.createdAt).toLocaleDateString()}
                </Td>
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
      )}
    </div>
  );
}

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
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

const Track = styled.span`
  cursor: pointer;
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: underline;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
`;
