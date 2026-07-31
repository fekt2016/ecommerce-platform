'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styled from 'styled-components';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { useOrder } from '@/hooks/useOrders';
import { useUser } from '@/hooks/useUser';

function getGuestIdCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^| )guestId=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function OrderSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id');
  const { data: order, isError, error, refetch } = useOrder(orderId || '');
  const { data: user } = useUser();
  const [guestId, setGuestId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setGuestId(getGuestIdCookie());
  }, []);

  const handleCopy = async () => {
    if (guestId) {
      await navigator.clipboard.writeText(guestId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isError) {
    return <ErrorState message={error?.message} onRetry={refetch} />;
  }

  return (
    <Wrapper>
      <Icon>✓</Icon>
      <Title>Order Placed Successfully!</Title>
      {order && (
        <Text>
          Your order number is <strong>{order.orderNumber}</strong>.
        </Text>
      )}

      {!user && guestId && (
        <SaveBox>
          <SaveLabel>Save this ID to check your order later:</SaveLabel>
          <IdRow>
            <GuestIdValue>{guestId}</GuestIdValue>
            <Button $variant="outline" onClick={handleCopy}>
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </IdRow>
          <SaveHint>
            Use it on the <strong>My Orders</strong> page to look up your orders.
          </SaveHint>
        </SaveBox>
      )}

      {order?.paymentMethod === 'cash_on_delivery' && (
        <Text>
          You selected Cash on Delivery. Pay GHS{' '}
          {order.totalAmount.toLocaleString()} when you receive your order.
        </Text>
      )}
      <Buttons>
        <Button onClick={() => router.push('/orders')}>
          View My Orders
        </Button>
        <Button $variant="outline" onClick={() => router.push('/')}>
          Continue Shopping
        </Button>
      </Buttons>
    </Wrapper>
  );
}

export default function OrderSuccessPage() {
  return (
    <Container>
      <Suspense fallback={<Loading>Loading...</Loading>}>
        <OrderSuccessContent />
      </Suspense>
    </Container>
  );
}

const Wrapper = styled.div`
  text-align: center;
  max-width: 500px;
  margin: ${({ theme }) => `${theme.spacing[16]} auto`};
`;

const Icon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.success}20;
  color: ${({ theme }) => theme.colors.success};
  font-size: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto ${({ theme }) => theme.spacing[6]};
`;

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const Text = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
  line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
`;

const SaveBox = styled.div`
  background: ${({ theme }) => theme.colors.primary}08;
  border: 1px solid ${({ theme }) => theme.colors.primary}30;
  border-radius: ${({ theme }) => theme.radii.md};
  padding: ${({ theme }) => theme.spacing[5]};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const SaveLabel = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: ${({ theme }) => theme.spacing[3]};
`;

const IdRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const GuestIdValue = styled.span`
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.primary};
  letter-spacing: 0.5px;
`;

const SaveHint = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-top: ${({ theme }) => theme.spacing[2]};
`;

const Buttons = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[4]};
  justify-content: center;
  margin-top: ${({ theme }) => theme.spacing[8]};
`;

const Loading = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
