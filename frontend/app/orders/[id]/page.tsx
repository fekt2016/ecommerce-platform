'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import styled from 'styled-components';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { useOrder } from '@/hooks/useOrders';
import { TrackingModal } from '@/components/orders/TrackingModal';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, isError, error, refetch } = useOrder(id);
  const [trackingModalOpen, setTrackingModalOpen] = useState(false);

  if (isError) return <Container><ErrorState message={error?.message} onRetry={refetch} /></Container>;
  if (isLoading) return <Container><Loading>Loading...</Loading></Container>;
  if (!order) return <Container><Loading>Order not found</Loading></Container>;

  return (
    <Container>
      <Wrapper>
        <Header>
          <div>
            <Title>Order {order.orderNumber}</Title>
            <DateText>
              Placed on {new Date(order.createdAt).toLocaleDateString()}
            </DateText>
          </div>
          <StatusBadge $status={order.orderStatus}>
            {order.orderStatus}
          </StatusBadge>
        </Header>

        <Section>
          <SectionTitle>Customer</SectionTitle>
          <InfoGrid>
            <div><strong>Name:</strong> {order.customerInformation.fullName}</div>
            <div><strong>Phone:</strong> {order.customerInformation.phone}</div>
            <div><strong>Email:</strong> {order.customerInformation.email}</div>
          </InfoGrid>
        </Section>

        {order.fulfillmentMethod === 'delivery' && order.shippingAddress && (
          <Section>
            <SectionTitle>Delivery Address</SectionTitle>
            <InfoGrid>
              <div><strong>Region:</strong> {order.shippingAddress.region}</div>
              <div><strong>City:</strong> {order.shippingAddress.city}</div>
              <div><strong>Area:</strong> {order.shippingAddress.area}</div>
              {order.shippingAddress.digitalAddress && (
                <div><strong>Digital Address:</strong> {order.shippingAddress.digitalAddress}</div>
              )}
            </InfoGrid>
          </Section>
        )}

        <Section>
          <SectionTitle>Items</SectionTitle>
          <Table>
            <thead>
              <tr>
                <Th>Product</Th>
                <Th>Price</Th>
                <Th>Qty</Th>
                <Th>Subtotal</Th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <Td>{item.name}</Td>
                  <Td>GHS {item.price}</Td>
                  <Td>{item.quantity}</Td>
                  <Td>GHS {item.subtotal.toLocaleString()}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Section>

        <Summary>
          <Row>
            <span>Subtotal</span>
            <span>GHS {order.subtotal.toLocaleString()}</span>
          </Row>
          <Row>
            <span>Delivery</span>
            <span>GHS {order.deliveryFee.toLocaleString()}</span>
          </Row>
          <TotalRow>
            <span>Total</span>
            <span>GHS {order.totalAmount.toLocaleString()}</span>
          </TotalRow>
        </Summary>

        <PaymentInfo>
          <Pill>
            Payment: {order.paymentMethod === 'paystack' ? 'Paystack' : 'Cash on Delivery'}
          </Pill>
          <Pill $status={order.paymentStatus === 'paid' ? 'paid' : 'pending'}>
            {order.paymentStatus === 'paid' ? 'Paid' : 'Payment Pending'}
          </Pill>
          {order.trackingNumber && (
            <TrackingPill onClick={() => setTrackingModalOpen(true)}>
              Tracking: {order.trackingNumber}
            </TrackingPill>
          )}
        </PaymentInfo>

        <Button onClick={() => window.location.href = '/orders'} $variant="outline">
          Back to Orders
        </Button>
      </Wrapper>

      <TrackingModal
        isOpen={trackingModalOpen}
        onClose={() => setTrackingModalOpen(false)}
        trackingNumber={order.trackingNumber || ''}
        history={order.trackingHistory || []}
      />
    </Container>
  );
}

const Wrapper = styled.div`
  max-width: 720px;
  margin: ${({ theme }) => `${theme.spacing[8]} auto ${theme.spacing[16]}`};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[8]};
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`;

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
`;

const DateText = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-top: ${({ theme }) => theme.spacing[1]};
`;

const StatusBadge = styled.span<{ $status: string }>`
  padding: ${({ theme }) => `${theme.spacing[1]} ${theme.spacing[3]}`};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  border-radius: ${({ theme }) => theme.radii.full};
  text-transform: capitalize;
  background: ${({ $status }) =>
    $status === 'delivered' ? '#10b98120' :
    $status === 'cancelled' ? '#ef444420' :
    '#3b82f620'};
  color: ${({ $status }) =>
    $status === 'delivered' ? '#059669' :
    $status === 'cancelled' ? '#ef4444' :
    '#3b82f6'};
`;

const Section = styled.section``;

const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const InfoGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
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

const Td = styled.td`
  padding: ${({ theme }) => theme.spacing[3]};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderLight};
`;

const Summary = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => theme.spacing[4]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
`;

const Row = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const TotalRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  padding-top: ${({ theme }) => theme.spacing[2]};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const PaymentInfo = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const Pill = styled.span<{ $status?: string }>`
  padding: ${({ theme }) => `${theme.spacing[1]} ${theme.spacing[3]}`};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme, $status }) =>
    $status === 'paid' ? theme.colors.success + '20' :
    $status === 'pending' ? theme.colors.warning + '20' :
    theme.colors.backgroundAlt};
  color: ${({ theme, $status }) =>
    $status === 'paid' ? theme.colors.success :
    $status === 'pending' ? theme.colors.warning :
    theme.colors.text};
`;

const TrackingPill = styled.span`
  padding: ${({ theme }) => `${theme.spacing[1]} ${theme.spacing[3]}`};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.backgroundAlt};
  color: ${({ theme }) => theme.colors.primary};
  cursor: pointer;
  transition: opacity 0.2s;
  &:hover { opacity: 0.8; }
`;

const Loading = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
