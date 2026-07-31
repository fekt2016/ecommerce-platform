'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ErrorState } from '@/components/ui/ErrorState';
import { useOrders } from '@/hooks/useOrders';
import { useUser } from '@/hooks/useUser';
import { api } from '@/lib/api';
import type { Order } from '@/types';

const statusColors: Record<string, string> = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  processing: '#8b5cf6',
  shipped: '#10b981',
  delivered: '#059669',
  cancelled: '#ef4444',
};

export default function OrdersPage() {
  const { data: orders, isLoading, isError, error, refetch } = useOrders();
  const { data: user } = useUser();
  const [lookupId, setLookupId] = useState('');
  const [lookupOrders, setLookupOrders] = useState<Order[] | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const handleLookup = async () => {
    if (!lookupId.trim()) return;
    setLookingUp(true);
    setLookupError('');
    setLookupOrders(null);
    try {
      const res = await api<{ data: Order[] }>(`/orders/lookup/${lookupId.trim()}`);
      setLookupOrders(res.data);
    } catch (err: any) {
      setLookupError(err.message || 'Lookup failed');
    } finally {
      setLookingUp(false);
    }
  };

  const displayOrders = lookupOrders ?? orders;

  return (
    <Container>
      <Wrapper>
        <Title>My Orders</Title>

        {!user && (
          <LookupSection>
            <LookupTitle>Look up orders by guest ID</LookupTitle>
            <LookupRow>
              <Input
                placeholder="e.g. guest-abc-123"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
              />
              <Button onClick={handleLookup} disabled={lookingUp}>
                {lookingUp ? 'Searching…' : 'Search'}
              </Button>
            </LookupRow>
            {lookupError && <LookupError>{lookupError}</LookupError>}
          </LookupSection>
        )}

        {isError && !lookupOrders ? (
          <ErrorState message={error?.message} onRetry={refetch} />
        ) : isLoading && !lookupOrders ? (
          <Empty>Loading...</Empty>
        ) : !displayOrders || displayOrders.length === 0 ? (
          <Empty>No orders found</Empty>
        ) : (
          <List>
            {displayOrders.map((order) => (
              <OrderCard
                key={order._id}
                href={`/orders/${order._id}`}
              >
                <TopRow>
                  <OrderNumber>{order.orderNumber}</OrderNumber>
                  <StatusBadge $color={statusColors[order.orderStatus] || '#6b7280'}>
                    {order.orderStatus}
                  </StatusBadge>
                </TopRow>
                <Details>
                  <span>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                  <span>{order.items.length} item(s)</span>
                  <strong>GHS {order.totalAmount.toLocaleString()}</strong>
                  <PaymentStatus $paid={order.paymentStatus === 'paid'}>
                    {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                  </PaymentStatus>
                </Details>
              </OrderCard>
            ))}
          </List>
        )}

        {lookupOrders && (
          <ClearButton>
            <Button $variant="outline" onClick={() => { setLookupOrders(null); setLookupId(''); }}>
              Clear search
            </Button>
          </ClearButton>
        )}
      </Wrapper>
    </Container>
  );
}

const Wrapper = styled.div`
  max-width: 720px;
  margin: ${({ theme }) => `${theme.spacing[8]} auto ${theme.spacing[16]}`};
`;

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
`;

const OrderCard = styled.a`
  display: block;
  padding: ${({ theme }) => theme.spacing[5]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  text-decoration: none;
  color: inherit;
  transition: border-color ${({ theme }) => theme.transitions.fast}, box-shadow ${({ theme }) => theme.transitions.fast};

  @media (hover: hover) {
    &:hover {
      border-color: ${({ theme }) => theme.colors.primary};
      box-shadow: ${({ theme }) => theme.shadows.md};
    }
  }
`;

const TopRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing[3]};
`;

const OrderNumber = styled.span`
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const StatusBadge = styled.span<{ $color: string }>`
  padding: 2px ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ $color }) => $color}20;
  color: ${({ $color }) => $color};
`;

const Details = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[4]};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  align-items: center;
  flex-wrap: wrap;
`;

const PaymentStatus = styled.span<{ $paid: boolean }>`
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme, $paid }) =>
    $paid ? theme.colors.success : theme.colors.warning};
`;

const LookupSection = styled.section`
  margin-bottom: ${({ theme }) => theme.spacing[6]};
  padding: ${({ theme }) => theme.spacing[4]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
`;

const LookupTitle = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin-bottom: ${({ theme }) => theme.spacing[3]};
`;

const LookupRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const LookupError = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.error};
  margin-top: ${({ theme }) => theme.spacing[2]};
`;

const ClearButton = styled.div`
  margin-top: ${({ theme }) => theme.spacing[4]};
  text-align: center;
`;

const Empty = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
