'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import styled from 'styled-components';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ErrorState } from '@/components/ui/ErrorState';
import { Spinner } from '@/components/ui/Spinner';
import { api } from '@/lib/api';
import {
  useAdminCustomer,
  useUpdateCustomer,
  useSendPasswordReset,
} from '@/hooks/useAdmin';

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

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useAdminCustomer(id);
  const updateCustomer = useUpdateCustomer();
  const sendReset = useSendPasswordReset();
  const toggleActive = useMutation({
    mutationFn: (isActive: boolean) =>
      api(`/admin/customers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'customer', id] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] });
    },
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('customer');

  if (isError) return <ErrorState message={error?.message} onRetry={refetch} />;
  if (isLoading || !data) return <Empty>Loading...</Empty>;

  const { customer, orders } = data;
  if (!name && customer) { setName(customer.name); setEmail(customer.email); setPhone(customer.phone || ''); setRole(customer.role); }

  function handleSave() {
    updateCustomer.mutate(
      { id, name, email, phone, role },
      {
        onSuccess: () => { setMsg('Customer updated'); },
        onError: (err) => setMsg(err instanceof Error ? err.message : 'Update failed'),
      }
    );
  }

  function handleToggleActive() {
    toggleActive.mutate(!customer.isActive, {
      onSuccess: () => setMsg(`Customer ${customer.isActive ? 'deactivated' : 'activated'}`),
    });
  }

  function handleSendReset() {
    sendReset.mutate(id, {
      onSuccess: (res) => setMsg(`Reset link: ${res.resetUrl}`),
      onError: () => setMsg('Failed to send reset link'),
    });
  }

  return (
    <div>
      <BackLink onClick={() => router.push('/admin/customers')}>← Back to Customers</BackLink>
      <Title>{customer.name}</Title>
      {msg && <Message onClick={() => setMsg(null)}>{msg}</Message>}
      <Card>
        <Fields>
          <Field>
            <Label>Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field>
            <Label>Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field>
            <Label>Phone</Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </Field>
          <Field>
            <Label>Role</Label>
            <Select
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </Select>
          </Field>
        </Fields>
        <Actions>
          <Button onClick={handleSave} disabled={updateCustomer.isPending}>
            {updateCustomer.isPending ? <><Spinner /> Saving...</> : 'Save Changes'}
          </Button>
          <Button $variant="outline" onClick={handleToggleActive} disabled={toggleActive.isPending}>
            {toggleActive.isPending ? (
            <>
              <Spinner /> Updating...
            </>
          ) : customer.isActive ? 'Deactivate' : 'Activate'}
          </Button>
          <Button $variant="outline" onClick={handleSendReset} disabled={sendReset.isPending}>
            {sendReset.isPending ? <><Spinner /> Sending...</> : 'Send Reset Link'}
          </Button>
        </Actions>
</Card>

       {orders && orders.length > 0 && (
         <Section>
           <SectionTitle>Orders ({orders.length})</SectionTitle>
           <OrderTable>
             <thead>
               <tr>
                 <OrderTh>Order #</OrderTh>
                 <OrderTh>Date</OrderTh>
                 <OrderTh>Total</OrderTh>
                 <OrderTh>Status</OrderTh>
                 <OrderTh></OrderTh>
               </tr>
             </thead>
             <tbody>
               {orders.map((order) => (
                 <Tr key={order._id}>
                   <Td>{order.orderNumber}</Td>
                   <Td>{new Date(order.createdAt).toLocaleDateString()}</Td>
                   <Td>GHS {order.totalAmount.toLocaleString()}</Td>
                   <Td>
                     <Badge $color={statusColors[order.orderStatus] || '#6b7280'}>
                       {order.orderStatus.replace(/_/g, ' ')}
                     </Badge>
                   </Td>
                   <Td>
                     <StyledLink href={`/admin/orders/${order._id}`}>View</StyledLink>
                   </Td>
                 </Tr>
               ))}
             </tbody>
           </OrderTable>
         </Section>
       )}

       {(!orders || orders.length === 0) && (
         <Section>
           <SectionTitle>Orders</SectionTitle>
           <Empty>No orders yet</Empty>
         </Section>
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

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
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

const Card = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[8]};
  max-width: 560px;
`;

const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[5]};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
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
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[3]}`};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[3]};
  flex-wrap: wrap;
`;

const Empty = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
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

const OrderTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const OrderTh = styled.th`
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
  text-transform: capitalize;
`;

const StyledLink = styled.a`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.primary};
  &:hover { text-decoration: underline; }
`;
