'use client';

import { useEffect, useCallback } from 'react';
import styled from 'styled-components';

interface TrackingEntry {
  status: string;
  timestamp: string;
  note?: string;
  riderName?: string;
  riderPhone?: string;
  estimatedArrival?: string;
}

interface TrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  trackingNumber: string;
  history: TrackingEntry[];
}

const statusLabels: Record<string, string> = {
  pending: 'Order Placed',
  confirmed: 'Confirmed',
  ready_for_shipping: 'Package Ready for Shipping',
  with_rider: 'Package With Rider',
  first_attempt: '1st Delivery Attempt',
  second_attempt: '2nd Delivery Attempt',
  delivered: 'Package Delivered',
  cancelled: 'Cancelled',
};

export function TrackingModal({ isOpen, onClose, trackingNumber, history }: TrackingModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const sortedHistory = [...history].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <Overlay onClick={onClose}>
      <Modal onClick={(e) => e.stopPropagation()}>
        <Header>
          <Title>Tracking Details</Title>
          <CloseButton onClick={onClose}>&times;</CloseButton>
        </Header>

        <TrackingNumberBlock>
          <Label>Tracking Number</Label>
          <Code>{trackingNumber}</Code>
        </TrackingNumberBlock>

        {sortedHistory.length > 0 ? (
          <Timeline>
            {sortedHistory.map((entry, idx) => (
              <TimelineItem key={idx} $isFirst={idx === 0}>
                <Dot $isFirst={idx === 0} />
                <Content>
                  <Status>{statusLabels[entry.status] || entry.status}</Status>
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
        ) : (
          <EmptyMessage>No tracking updates available yet.</EmptyMessage>
        )}
      </Modal>
    </Overlay>
  );
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: ${({ theme }) => theme.spacing[4]};
`;

const Modal = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.radii.lg};
  max-width: 480px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  padding: ${({ theme }) => theme.spacing[6]};
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const Title = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.textSecondary};
  padding: ${({ theme }) => theme.spacing[1]};
  line-height: 1;
  &:hover { color: ${({ theme }) => theme.colors.text}; }
`;

const TrackingNumberBlock = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[4]};
  background: ${({ theme }) => theme.colors.backgroundAlt};
  border-radius: ${({ theme }) => theme.radii.md};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const Label = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 ${({ theme }) => theme.spacing[1]} 0;
`;

const Code = styled.p`
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  margin: 0;
  color: ${({ theme }) => theme.colors.primary};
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

const EmptyMessage = styled.p`
  text-align: center;
  color: ${({ theme }) => theme.colors.textSecondary};
  padding: ${({ theme }) => theme.spacing[8]} 0;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;