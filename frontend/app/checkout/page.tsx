'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import styled from 'styled-components';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ErrorState } from '@/components/ui/ErrorState';
import { useCart } from '@/hooks/useCart';
import { useDeliveryZones } from '@/hooks/useStore';
import { useStoreSettings } from '@/hooks/useStore';
import { api } from '@/lib/api';

const GHANA_PHONE_REGEX = /^(?:\+233|0)[1-9]\d{8}$/;

export default function CheckoutPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: cart, isLoading: cartLoading, isError: cartError, error: cartErr, refetch: cartRefetch } = useCart();
  const [deliveryZoneId, setDeliveryZoneId] = useState('');
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const { data: zones } = useDeliveryZones();
  const { data: settings } = useStoreSettings();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    region: '',
    city: '',
    area: '',
    digitalAddress: '',
    additionalInstructions: '',
    fulfillmentMethod: 'delivery' as 'delivery' | 'pickup',
    paymentMethod: 'paystack' as 'paystack' | 'cash_on_delivery',
  });

  const handleZoneChange = (zoneId: string) => {
    setDeliveryZoneId(zoneId);
    const zone = zones?.find((z) => z._id === zoneId);
    setDeliveryFee(zone?.deliveryFee || 0);
  };

  const subtotal = (cart?.items ?? []).reduce(
    (s, i) => s + i.price * i.quantity,
    0
  );
  const total = subtotal + deliveryFee;

  const handlePhoneChange = (value: string) => {
    setForm((p) => ({ ...p, phone: value }));
    if (value && !GHANA_PHONE_REGEX.test(value)) {
      setPhoneError('Enter a valid Ghana phone number (e.g. 024XXX XXXX)');
    } else {
      setPhoneError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!GHANA_PHONE_REGEX.test(form.phone)) {
      setPhoneError('Enter a valid Ghana phone number (e.g. 024XXX XXXX)');
      return;
    }
    setSaving(true);
    try {
      const res = await api<{ data: { _id: string } }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerInformation: {
            fullName: form.fullName,
            phone: form.phone,
            email: form.email,
          },
          fulfillmentMethod: form.fulfillmentMethod,
          shippingAddress:
            form.fulfillmentMethod === 'delivery'
              ? {
                  region: form.region,
                  city: form.city,
                  area: form.area,
                  digitalAddress: form.digitalAddress,
                  additionalInstructions: form.additionalInstructions || undefined,
                }
              : undefined,
          paymentMethod: form.paymentMethod,
          deliveryZoneId: form.fulfillmentMethod === 'delivery' ? deliveryZoneId : undefined,
        }),
      });

      queryClient.setQueryData(['cart'], { items: [] });

      const orderId = res.data?._id;
      if (!orderId) {
        throw new Error('Order was created but no ID was returned');
      }

      if (form.paymentMethod === 'paystack') {
        const payRes = await api<{ data: { authorizationUrl: string } }>(
          '/payments/initialize',
          { method: 'POST', body: JSON.stringify({ orderId }) }
        );
        window.location.href = payRes.data.authorizationUrl;
      } else {
        router.push(`/order-success?id=${orderId}`);
      }
    } catch (err: any) {
      setSubmitError(err.message || 'Checkout failed');
    } finally {
      setSaving(false);
    }
  };

  if (cartError) {
    return (
      <Container>
        <ErrorState message={cartErr?.message} onRetry={cartRefetch} />
      </Container>
    );
  }

  if (cartLoading || !cart) {
    return (
      <Container>
        <Empty>Loading cart...</Empty>
      </Container>
    );
  }

  if (cart.items.length === 0) {
    return (
      <Container>
        <Empty>
          <p>Your cart is empty</p>
          <Button onClick={() => router.push('/products')}>
            Browse Products
          </Button>
        </Empty>
      </Container>
    );
  }

  return (
    <Container>
      <Wrapper>
        <Title>Checkout</Title>
        <Form onSubmit={handleSubmit}>
          <Section>
            <SectionTitle>Contact Information</SectionTitle>
            <Row>
              <Field>
                <Label>Full Name</Label>
                <Input
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, fullName: e.target.value }))
                  }
                  required
                />
              </Field>
              <Field>
                <Label>Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  required
                  type="tel"
                />
                {phoneError && <FieldError>{phoneError}</FieldError>}
              </Field>
            </Row>
            <Field>
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                required
              />
            </Field>
          </Section>

          <Section>
            <SectionTitle>Fulfilment Method</SectionTitle>
            <RadioRow>
              <RadioLabel $active={form.fulfillmentMethod === 'delivery'}>
                <Radio
                  type="radio"
                  name="fulfillment"
                  value="delivery"
                  checked={form.fulfillmentMethod === 'delivery'}
                  onChange={() =>
                    setForm((p) => ({ ...p, fulfillmentMethod: 'delivery' }))
                  }
                />
                Delivery
              </RadioLabel>
              <RadioLabel $active={form.fulfillmentMethod === 'pickup'}>
                <Radio
                  type="radio"
                  name="fulfillment"
                  value="pickup"
                  checked={form.fulfillmentMethod === 'pickup'}
                  onChange={() =>
                    setForm((p) => ({ ...p, fulfillmentMethod: 'pickup' }))
                  }
                />
                Pickup
              </RadioLabel>
            </RadioRow>
          </Section>

          {form.fulfillmentMethod === 'delivery' ? (
            <Section>
              <SectionTitle>Delivery Address</SectionTitle>
              <Row>
                <Field>
                  <Label>Region</Label>
                  <Input
                    value={form.region}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, region: e.target.value }))
                    }
                    required
                  />
                </Field>
                <Field>
                  <Label>City</Label>
                  <Input
                    value={form.city}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, city: e.target.value }))
                    }
                    required
                  />
                </Field>
              </Row>
              <Row>
                <Field>
                  <Label>Area</Label>
                  <Input
                    value={form.area}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, area: e.target.value }))
                    }
                    required
                  />
                </Field>
                <Field>
                  <Label>Digital Address</Label>
                  <Input
                    value={form.digitalAddress}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, digitalAddress: e.target.value }))
                    }
                  />
                </Field>
              </Row>
              {zones && zones.length > 0 && (
                <Field>
                  <Label>Delivery Zone</Label>
                  <Select
                    value={deliveryZoneId}
                    onChange={(e) => handleZoneChange(e.target.value)}
                    required
                  >
                    <option value="">Select zone</option>
                    {zones.map((zone) => (
                      <option key={zone._id} value={zone._id}>
                        {zone.name} — GHS {zone.deliveryFee}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
            </Section>
          ) : (
            settings?.pickupLocation && (
              <Section>
                <SectionTitle>Pickup Details</SectionTitle>
                <InfoBox>
                  <p><strong>Location:</strong> {settings.pickupLocation}</p>
                  {settings.pickupInstructions && (
                    <p><strong>Instructions:</strong> {settings.pickupInstructions}</p>
                  )}
                </InfoBox>
              </Section>
            )
          )}

          <Section>
            <SectionTitle>Payment Method</SectionTitle>
            <RadioRow>
              {settings?.paystackEnabled !== false && (
                <RadioLabel $active={form.paymentMethod === 'paystack'}>
                  <Radio
                    type="radio"
                    name="payment"
                    value="paystack"
                    checked={form.paymentMethod === 'paystack'}
                    onChange={() =>
                      setForm((p) => ({ ...p, paymentMethod: 'paystack' }))
                    }
                  />
                  Pay Online (Card, Mobile Money)
                </RadioLabel>
              )}
              {settings?.cashOnDeliveryEnabled && (
                <RadioLabel $active={form.paymentMethod === 'cash_on_delivery'}>
                  <Radio
                    type="radio"
                    name="payment"
                    value="cash_on_delivery"
                    checked={form.paymentMethod === 'cash_on_delivery'}
                    onChange={() =>
                      setForm((p) => ({
                        ...p,
                        paymentMethod: 'cash_on_delivery',
                      }))
                    }
                  />
                  Cash on Delivery
                </RadioLabel>
              )}
            </RadioRow>
          </Section>

          <SummaryCard>
            <SummaryTitle>Order Summary</SummaryTitle>
            {cart.items.map((item, idx) => (
              <SummaryItem key={idx}>
                <span>
                  {item.name} x{item.quantity}
                </span>
                <span>GHS {(item.price * item.quantity).toLocaleString()}</span>
              </SummaryItem>
            ))}
            <SummaryDivider />
            <SummaryRow>
              <span>Subtotal</span>
              <span>GHS {subtotal.toLocaleString()}</span>
            </SummaryRow>
            <SummaryRow>
              <span>Delivery</span>
              <span>
                {form.fulfillmentMethod === 'delivery'
                  ? `GHS ${deliveryFee.toLocaleString()}`
                  : 'Free'}
              </span>
            </SummaryRow>
            <SummaryDivider />
            <SummaryTotal>
              <span>Total</span>
              <span>GHS {total.toLocaleString()}</span>
            </SummaryTotal>
            {submitError && <ErrorText>{submitError}</ErrorText>}
            <Button type="submit" $fullWidth $size="lg" disabled={saving}>
              {saving
                ? 'Processing...'
                : form.paymentMethod === 'paystack'
                  ? 'Pay Now'
                  : 'Place Order'}
            </Button>
          </SummaryCard>
        </Form>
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

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[8]};
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
`;

const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing[4]};
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const Label = styled.label`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const Select = styled.select`
  padding: ${({ theme }) => theme.spacing[3]};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-family: inherit;
`;

const RadioRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[4]};
`;

const RadioLabel = styled.label<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => theme.spacing[4]};
  border: 2px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.primary : theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  cursor: pointer;
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  transition: border-color ${({ theme }) => theme.transitions.fast};
  flex: 1;
`;

const Radio = styled.input`
  accent-color: ${({ theme }) => theme.colors.primary};
`;

const InfoBox = styled.div`
  padding: ${({ theme }) => theme.spacing[4]};
  background: ${({ theme }) => theme.colors.backgroundAlt};
  border-radius: ${({ theme }) => theme.radii.md};
  line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
`;

const SummaryCard = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[6]};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const SummaryTitle = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`;

const SummaryItem = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const SummaryDivider = styled.hr`
  border: none;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const SummaryTotal = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
`;

const Empty = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[6]};
  align-items: center;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const FieldError = styled.p`
  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
`;

const ErrorText = styled.p`
  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  text-align: center;
`;
