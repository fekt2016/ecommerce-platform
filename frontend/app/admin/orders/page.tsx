'use client';

import styled from 'styled-components';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import {
  useAdminOrders,
  useUpdateOrderStatus,
  useConfirmCodPayment,
} from '@/hooks/useAdmin';

const statusColors: Record<string, string> = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  processing: '#8b5cf6',
  shipped: '#10b981',
  delivered: '#059669',
  cancelled: '#ef4444',
};

export default function AdminOrdersPage() {
  const { data: orders, isLoading, isError, error, refetch } = useAdminOrders();
  const updateStatus = useUpdateOrderStatus();
  const confirmCod = useConfirmCodPayment();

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
              <Th>Date</Th>
              <Th>Actions</Th>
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
                    {order.orderStatus}
                  </Badge>
                </Td>
                <Td>
                  {new Date(order.createdAt).toLocaleDateString()}
                </Td>
                <Td>
                  <Actions>
                    <select
                      value={order.orderStatus}
                      onChange={(e) =>
                        updateStatus.mutate({ id: order._id, orderStatus: e.target.value })
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    {order.paymentMethod === 'cash_on_delivery' &&
                      order.paymentStatus === 'pending' && (
                        <Button
                          $size="sm"
                          $variant="outline"
                          onClick={() => confirmCod.mutate(order._id)}
                        >
                          Confirm Payment
                        </Button>
                      )}
                  </Actions>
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

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[2]};
  align-items: center;

  select {
    padding: ${({ theme }) => `${theme.spacing[1]} ${theme.spacing[2]}`};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radii.sm};
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
  }
`;

const Empty = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
