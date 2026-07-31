'use client';

import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { useCart, useUpdateCartItem, useRemoveCartItem } from '@/hooks/useCart';

export default function CartPage() {
  const router = useRouter();
  const { data: cart, isLoading, isError, error, refetch } = useCart();
  const updateQuantity = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  const subtotal = (cart?.items ?? []).reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) return;
    updateQuantity.mutate({ productId, quantity });
  };

  return (
    <Container>
      <Wrapper>
        <Title>Shopping Cart</Title>
        {isError ? (
          <ErrorState message={error?.message} onRetry={refetch} />
        ) : isLoading ? (
          <Empty>Loading...</Empty>
        ) : !cart || cart.items.length === 0 ? (
          <Empty>
            <p>Your cart is empty</p>
            <Button onClick={() => router.push('/products')}>
              Continue Shopping
            </Button>
          </Empty>
        ) : (
          <>
            <Items>
              {cart.items.map((item, idx) => (
                <Item key={item.product?._id ? `${item.product._id}-${idx}` : idx}>
                  {item.image && <ItemImage src={item.image} alt="" />}
                  <ItemInfo>
                    <ItemName>{item.name}</ItemName>
                    {item.variant && (
                      <ItemVariant>
                        {item.variant.name}: {item.variant.label}
                      </ItemVariant>
                    )}
                    <ItemPrice>GHS {item.price}</ItemPrice>
                  </ItemInfo>
                  <QuantityRow>
                    <QtyBtn
                      onClick={() =>
                        handleUpdateQuantity(
                          item.product._id,
                          item.quantity - 1
                        )
                      }
                    >
                      −
                    </QtyBtn>
                    <QtyValue>{item.quantity}</QtyValue>
                    <QtyBtn
                      onClick={() =>
                        handleUpdateQuantity(item.product._id, item.quantity + 1)
                      }
                    >
                      +
                    </QtyBtn>
                  </QuantityRow>
                  <ItemTotal>
                    GHS {(item.price * item.quantity).toLocaleString()}
                  </ItemTotal>
                  <RemoveBtn onClick={() => removeItem.mutate(item.product._id)}>
                    ✕
                  </RemoveBtn>
                </Item>
              ))}
            </Items>
            <Summary>
              <SummaryRow>
                <span>Subtotal</span>
                <span>GHS {subtotal.toLocaleString()}</span>
              </SummaryRow>
              <Button
                $fullWidth
                $size="lg"
                onClick={() => router.push('/checkout')}
              >
                Proceed to Checkout
              </Button>
            </Summary>
          </>
        )}
      </Wrapper>
    </Container>
  );
}

const Wrapper = styled.div`
  max-width: 800px;
  margin: ${({ theme }) => `${theme.spacing[8]} auto ${theme.spacing[16]}`};
`;

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`;

const Empty = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[6]};
  align-items: center;
`;

const Items = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
`;

const Item = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[4]};
  padding: ${({ theme }) => theme.spacing[4]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
`;

const ItemImage = styled.img`
  width: 80px;
  height: 80px;
  border-radius: ${({ theme }) => theme.radii.md};
  object-fit: cover;
`;

const ItemInfo = styled.div`
  flex: 1;
`;

const ItemName = styled.p`
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin-bottom: ${({ theme }) => theme.spacing[1]};
`;

const ItemVariant = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing[1]};
`;

const ItemPrice = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const QuantityRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const QtyBtn = styled.button`
  width: 32px;
  height: 32px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  transition: transform ${({ theme }) => theme.transitions.fast}, border-color ${({ theme }) => theme.transitions.fast};

  &:active {
    transform: scale(0.95);
  }
`;

const QtyValue = styled.span`
  width: 32px;
  text-align: center;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const ItemTotal = styled.p`
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  min-width: 80px;
  text-align: right;
`;

const RemoveBtn = styled.button`
  color: ${({ theme }) => theme.colors.textLight};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  padding: ${({ theme }) => theme.spacing[2]};
  transition: color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.error};
  }
`;

const Summary = styled.div`
  margin-top: ${({ theme }) => theme.spacing[8]};
  padding: ${({ theme }) => theme.spacing[6]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[6]};
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;
