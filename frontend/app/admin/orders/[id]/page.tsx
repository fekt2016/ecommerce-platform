'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import styled from 'styled-components';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Spinner } from '@/components/ui/Spinner';
import { Input } from '@/components/ui/Input';
import {
  useAdminOrder,
  useUpdateOrderStatus,
  useAddTrackingEntry,
  useConfirmCodPayment,
} from '@/hooks/useAdmin';
import { TrackingModal } from '@/components/orders/TrackingModal';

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

const statusOptions = [
  'pending',
  'confirmed',
  'ready_for_shipping',
  'with_rider',
  'first_attempt',
  'second_attempt',
  'delivered',
  'cancelled',
];

function formatStatusLabel(status: string): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: order, isLoading, isError, error, refetch } = useAdminOrder(id);
  const updateStatus = useUpdateOrderStatus();
  const addTracking = useAddTrackingEntry();
  const confirmCod = useConfirmCodPayment();
  const [trackingModalOpen, setTrackingModalOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [riderName, setRiderName] = useState('');
  const [riderPhone, setRiderPhone] = useState('');
  const [estimatedArrival, setEstimatedArrival] = useState('');
  const [trackingStatus, setTrackingStatus] = useState('');
  const [trackingNote, setTrackingNote] = useState('');
  const [trackingRiderName, setTrackingRiderName] = useState('');
  const [trackingRiderPhone, setTrackingRiderPhone] = useState('');
  const [trackingETA, setTrackingETA] = useState('');

  if (isError) return <ErrorState message={error?.message} onRetry={refetch} />;
  if (isLoading || !order) return <Empty>Loading...</Empty>;

  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);

  function handleStatusChange(newStatus: string) {
    const payload: {
      id: string;
      orderStatus: string;
      riderName?: string;
      riderPhone?: string;
      estimatedArrival?: string;
    } = {
      id,
      orderStatus: newStatus,
    };
    if (newStatus === 'with_rider') {
      if (riderName) payload.riderName = riderName;
      if (riderPhone) payload.riderPhone = riderPhone;
      if (estimatedArrival) payload.estimatedArrival = estimatedArrival;
    }
    updateStatus.mutate(
      payload,
      {
        onSuccess: () => setMsg(`Status updated to ${formatStatusLabel(newStatus)}`),
        onError: (err) => setMsg(err instanceof Error ? err.message : 'Update failed'),
      }
    );
  }

  function handleAddTracking() {
    if (!trackingStatus) return;
    addTracking.mutate(
      {
        id,
        status: trackingStatus,
        note: trackingNote || undefined,
        riderName: trackingStatus === 'with_rider' ? trackingRiderName : undefined,
        riderPhone: trackingStatus === 'with_rider' ? trackingRiderPhone : undefined,
        estimatedArrival: trackingStatus === 'with_rider' ? trackingETA : undefined,
      },
      {
        onSuccess: () => {
          setMsg(`Tracking entry added: ${formatStatusLabel(trackingStatus)}`);
          setTrackingStatus('');
          setTrackingNote('');
          setTrackingRiderName('');
          setTrackingRiderPhone('');
          setTrackingETA('');
        },
        onError: (err) =>
          setMsg(err instanceof Error ? err.message : 'Failed to add tracking entry'),
      }
    );
  }

  function handleConfirmCod() {
    confirmCod.mutate(id, {
      onSuccess: () => setMsg('Payment confirmed'),
      onError: (err) => setMsg(err instanceof Error ? err.message : 'Confirmation failed'),
    });
  }

  return (
    <div>
      <BackLink onClick={() => router.push('/admin/orders')}>
        ← Back to Orders
      </BackLink>
      <TitleRow>
        <Title>{order.orderNumber}</Title>
        <Badge $color={statusColors[order.orderStatus] || '#6b7280'}>
          {formatStatusLabel(order.orderStatus)}
        </Badge>
        <Badge $color={order.paymentStatus === 'paid' ? '#10b981' : '#f59e0b'}>
          {order.paymentStatus}
        </Badge>
      </TitleRow>
      {msg && <Message onClick={() => setMsg(null)}>{msg}</Message>}

      <Grid>
        <Section>
          <SectionTitle>Customer Information</SectionTitle>
          <InfoRow>
            <Label>Name</Label>
            <Value>{order.customerInformation.fullName}</Value>
          </InfoRow>
          <InfoRow>
            <Label>Email</Label>
            <Value>{order.customerInformation.email}</Value>
          </InfoRow>
          <InfoRow>
            <Label>Phone</Label>
            <Value>{order.customerInformation.phone}</Value>
          </InfoRow>
        </Section>

        <Section>
          <SectionTitle>Fulfillment</SectionTitle>
          <InfoRow>
            <Label>Method</Label>
            <Value style={{ textTransform: 'capitalize' }}>{order.fulfillmentMethod}</Value>
          </InfoRow>
          {order.fulfillmentMethod === 'delivery' && order.shippingAddress && (
            <>
              <InfoRow>
                <Label>Region</Label>
                <Value>{order.shippingAddress.region}</Value>
              </InfoRow>
              <InfoRow>
                <Label>City</Label>
                <Value>{order.shippingAddress.city}</Value>
              </InfoRow>
              <InfoRow>
                <Label>Area</Label>
                <Value>{order.shippingAddress.area}</Value>
              </InfoRow>
              {order.shippingAddress.digitalAddress && (
                <InfoRow>
                  <Label>Digital Address</Label>
                  <Value>{order.shippingAddress.digitalAddress}</Value>
                </InfoRow>
              )}
            </>
          )}
          {order.trackingNumber && (
            <InfoRow>
              <Label>Tracking #</Label>
              <Clickable onClick={() => setTrackingModalOpen(true)}>
                {order.trackingNumber}
              </Clickable>
            </InfoRow>
          )}
          <InfoRow>
            <Label>Date</Label>
            <Value>{new Date(order.createdAt).toLocaleString()}</Value>
          </InfoRow>
        </Section>
      </Grid>

      <Section>
        <SectionTitle>Items ({totalItems})</SectionTitle>
        <Table>
          <thead>
            <Tr as="tr">
              <Th>Product</Th>
              <Th>SKU</Th>
              <Th>Price</Th>
              <Th>Qty</Th>
              <Th>Subtotal</Th>
            </Tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <Tr key={index}>
                <Td>{item.name}</Td>
                <Td>{item.sku}</Td>
                <Td>GHS {item.price.toLocaleString()}</Td>
                <Td>{item.quantity}</Td>
                <Td>GHS {item.subtotal.toLocaleString()}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </Section>

      <Summary>
        <SummaryRow>
          <SummaryLabel>Subtotal</SummaryLabel>
          <SummaryValue>GHS {order.subtotal.toLocaleString()}</SummaryValue>
        </SummaryRow>
        <SummaryRow>
          <SummaryLabel>Delivery Fee</SummaryLabel>
          <SummaryValue>GHS {order.deliveryFee.toLocaleString()}</SummaryValue>
        </SummaryRow>
        <SummaryRow $bold>
          <SummaryLabel>Total</SummaryLabel>
          <SummaryValue>GHS {order.totalAmount.toLocaleString()}</SummaryValue>
        </SummaryRow>
        <SummaryRow>
          <SummaryLabel>Payment Method</SummaryLabel>
          <SummaryValue style={{ textTransform: 'capitalize' }}>
            {order.paymentMethod === 'cash_on_delivery' ? 'Cash on Delivery' : order.paymentMethod}
          </SummaryValue>
        </SummaryRow>
      </Summary>

      <Section>
        <SectionTitle>Update Order Status</SectionTitle>
        <Actions>
          <ActionGroup>
            <Label>Order Status</Label>
            <Select
              value={order.orderStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {formatStatusLabel(s)}
                </option>
              ))}
            </Select>
          </ActionGroup>
          {order.orderStatus === 'with_rider' && (
            <ActionGroup>
              <Label>Rider Name</Label>
              <Input
                value={riderName}
                onChange={(e) => setRiderName(e.target.value)}
                placeholder="Rider name"
              />
              <Label>Rider Phone</Label>
              <Input
                value={riderPhone}
                onChange={(e) => setRiderPhone(e.target.value)}
                placeholder="Rider phone"
              />
              <Label>Estimated Arrival</Label>
              <Input
                value={estimatedArrival}
                onChange={(e) => setEstimatedArrival(e.target.value)}
                placeholder="e.g. 3:30 PM"
              />
            </ActionGroup>
          )}
          {order.paymentMethod === 'cash_on_delivery' && order.paymentStatus === 'pending' && (
            <Button
              $variant="outline"
              onClick={handleConfirmCod}
              disabled={confirmCod.isPending}
            >
              {confirmCod.isPending ? (
                <>
                  <Spinner /> Confirming...
                </>
              ) : (
                'Confirm Payment'
              )}
            </Button>
          )}
        </Actions>
      </Section>

      <Section>
        <SectionTitle>Add Tracking Entry</SectionTitle>
        <Actions>
          <ActionGroup>
            <Label>Status</Label>
            <Select
              value={trackingStatus}
              onChange={(e) => setTrackingStatus(e.target.value)}
            >
              <option value="">Select status...</option>
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {formatStatusLabel(s)}
                </option>
              ))}
            </Select>
          </ActionGroup>
          <ActionGroup>
            <Label>Note</Label>
            <Input
              value={trackingNote}
              onChange={(e) => setTrackingNote(e.target.value)}
              placeholder="Optional note"
            />
          </ActionGroup>
          {trackingStatus === 'with_rider' && (
            <>
              <ActionGroup>
                <Label>Rider Name</Label>
                <Input
                  value={trackingRiderName}
                  onChange={(e) => setTrackingRiderName(e.target.value)}
                  placeholder="Rider name"
                />
              </ActionGroup>
              <ActionGroup>
                <Label>Rider Phone</Label>
                <Input
                  value={trackingRiderPhone}
                  onChange={(e) => setTrackingRiderPhone(e.target.value)}
                  placeholder="Rider phone"
                />
              </ActionGroup>
              <ActionGroup>
                <Label>ETA</Label>
                <Input
                  value={trackingETA}
                  onChange={(e) => setTrackingETA(e.target.value)}
                  placeholder="e.g. 3:30 PM"
                />
              </ActionGroup>
            </>
          )}
          <ActionGroup>
            <Button
              onClick={handleAddTracking}
              disabled={!trackingStatus || addTracking.isPending}
            >
              {addTracking.isPending ? 'Adding...' : 'Add Entry'}
            </Button>
          </ActionGroup>
        </Actions>
      </Section>

      {order.trackingHistory && order.trackingHistory.length > 0 && (
        <Section>
          <SectionTitle>Tracking History</SectionTitle>
          <Timeline>
            {order.trackingHistory
              .slice()
              .sort(
                (a, b) =>
                  new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
              )
              .map((entry, idx) => (
                <TimelineItem key={idx} $isFirst={idx === 0}>
                  <Dot $isFirst={idx === 0} />
                  <Content>
                    <Status>{formatStatusLabel(entry.status)}</Status>
                    <Time>{new Date(entry.timestamp).toLocaleString()}</Time>
                    {entry.riderName && (
                      <RiderInfo>
                        Rider: {entry.riderName}
                        {entry.riderPhone ? ` (${entry.riderPhone})` : ''}
                      </RiderInfo>
                    )}
                    {entry.estimatedArrival && (
                      <RiderInfo>ETA: {entry.estimatedArrival}</RiderInfo>
                    )}
                    {entry.note && <Note>{entry.note}</Note>}
                  </Content>
                </TimelineItem>
              ))}
          </Timeline>
        </Section>
      )}

      {trackingModalOpen && (
        <TrackingModal
          isOpen={trackingModalOpen}
          onClose={() => setTrackingModalOpen(false)}
          trackingNumber={order.trackingNumber || ''}
          history={order.trackingHistory || []}
        />
      )}
    </div>
  );
}

const BackLink = styled.button`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.primary};
  background: none;
  border: none;
  cursor: pointer;
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  &:hover { text-decoration: underline; }
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
`;

const Message = styled.p`
  padding: ${({ theme }) => theme.spacing[3]};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  background: ${({ theme }) => theme.colors.primary}10;
  border: 1px solid ${({ theme }) => theme.colors.primary}30;
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  word-break: break-all;
  cursor: pointer;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing[6]};
  margin-bottom: ${({ theme }) => theme.spacing[8]};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr;
  }
`;

const Section = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[6]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  padding-bottom: ${({ theme }) => theme.spacing[3]};
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderLight};
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing[2]} 0;
  &:not(:last-child) {
    border-bottom: 1px solid ${({ theme }) => theme.colors.borderLight};
  }
`;

const Label = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Value = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  text-align: right;
`;

const Badge = styled.span<{ $color: string }>`
  display: inline-block;
  padding: 2px ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ $color }) => $color}20;
  color: ${({ $color }) => $color};
  text-transform: capitalize;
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

const Summary = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[6]};
  max-width: 400px;
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const SummaryRow = styled.div<{ $bold?: boolean }>`
  display: flex;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing[2]} 0;
  font-weight: ${({ $bold }) => ($bold ? 700 : 400)};
  &:not(:last-child) {
    border-bottom: 1px solid ${({ theme }) => theme.colors.borderLight};
  }
`;

const SummaryLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const SummaryValue = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[4]};
  align-items: flex-end;
  flex-wrap: wrap;
`;

const ActionGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const Select = styled.select`
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[3]}`};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  min-width: 160px;
`;

const Clickable = styled.span`
  cursor: pointer;
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: underline;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const Empty = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Timeline = styled.div`
  position: relative;
`;

const TimelineItem = styled.div<{ $isFirst: boolean }>`
  display: flex;
  gap: ${({ theme }) => theme.spacing[4]};
  padding-bottom: ${({ theme }) => theme.spacing[4]};
  opacity: ${({ $isFirst }) => ($isFirst ? 1 : 0.6)};
  &:last-child { padding-bottom: 0; }
`;

const Dot = styled.div<{ $isFirst: boolean }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 4px;
  background: ${({ theme, $isFirst }) =>
     $isFirst ? theme.colors.primary : theme.colors.border};
  position: relative;
  &::after {
    content: '';
    position: absolute;
    top: 14px;
    left: 50%;
    transform: translateX(-50%);
    width: 2px;
    height: calc(100% - 2px);
    background: ${({ theme }) => theme.colors.border};
    display: ${({ $isFirst }) => ($isFirst ? 'block' : 'none')};
  }
`;

const Content = styled.div`
  flex: 1;
`;

const Status = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin: 0;
`;

const Time = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: ${({ theme }) => theme.spacing[1]} 0 0 0;
`;

const RiderInfo = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.primary};
  margin: ${({ theme }) => theme.spacing[1]} 0 0 0;
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
`;

const Note = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: ${({ theme }) => theme.spacing[1]} 0 0 0;
  font-style: italic;
`;