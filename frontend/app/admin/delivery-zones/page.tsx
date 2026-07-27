'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ErrorState } from '@/components/ui/ErrorState';
import {
  useAdminDeliveryZones,
  useCreateDeliveryZone,
  useToggleDeliveryZone,
  useDeleteDeliveryZone,
} from '@/hooks/useAdmin';

export default function AdminDeliveryZonesPage() {
  const { data: zones, isLoading, isError, error, refetch } = useAdminDeliveryZones();
  const createZone = useCreateDeliveryZone();
  const toggleZone = useToggleDeliveryZone();
  const deleteZone = useDeleteDeliveryZone();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    areas: '',
    deliveryFee: '',
    estimatedDeliveryTime: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    createZone.mutate(
      {
        ...form,
        deliveryFee: parseFloat(form.deliveryFee),
        areas: form.areas.split(',').map((a) => a.trim()),
      },
      {
        onSuccess: () => {
          setShowForm(false);
          setForm({ name: '', areas: '', deliveryFee: '', estimatedDeliveryTime: '' });
        },
      }
    );
  };

  return (
    <div>
      <Header>
        <Title>Delivery Zones</Title>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add Zone'}
        </Button>
      </Header>

      {showForm && (
        <Form onSubmit={handleSubmit}>
          <Row>
            <Field>
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                required
              />
            </Field>
            <Field>
              <Label>Areas (comma-separated)</Label>
              <Input
                value={form.areas}
                onChange={(e) =>
                  setForm((p) => ({ ...p, areas: e.target.value }))
                }
                required
              />
            </Field>
          </Row>
          <Row>
            <Field>
              <Label>Delivery Fee (GHS)</Label>
              <Input
                type="number"
                step="0.01"
                value={form.deliveryFee}
                onChange={(e) =>
                  setForm((p) => ({ ...p, deliveryFee: e.target.value }))
                }
                required
              />
            </Field>
            <Field>
              <Label>Est. Delivery Time</Label>
              <Input
                value={form.estimatedDeliveryTime}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    estimatedDeliveryTime: e.target.value,
                  }))
                }
              />
            </Field>
          </Row>
          <Button type="submit" disabled={createZone.isPending}>
            {createZone.isPending ? 'Saving...' : 'Save Zone'}
          </Button>
        </Form>
      )}

      {isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : isLoading ? (
        <Empty>Loading...</Empty>
      ) : !zones || zones.length === 0 ? (
        <Empty>No delivery zones</Empty>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Areas</Th>
              <Th>Fee</Th>
              <Th>Est. Time</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {zones.map((zone) => (
              <Tr key={zone._id}>
                <Td>{zone.name}</Td>
                <Td>{zone.areas.join(', ')}</Td>
                <Td>GHS {zone.deliveryFee}</Td>
                <Td>{zone.estimatedDeliveryTime || '—'}</Td>
                <Td>
                  <StatusBadge $active={zone.isActive}>
                    {zone.isActive ? 'Active' : 'Inactive'}
                  </StatusBadge>
                </Td>
                <Td>
                  <Actions>
                    <Button
                      $size="sm"
                      $variant="ghost"
                      onClick={() =>
                        toggleZone.mutate({ id: zone._id, isActive: !zone.isActive })
                      }
                    >
                      {zone.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      $size="sm"
                      $variant="ghost"
                      onClick={() => {
                        if (!confirm('Delete this zone?')) return;
                        deleteZone.mutate(zone._id);
                      }}
                    >
                      Delete
                    </Button>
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

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`;

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
`;

const Form = styled.form`
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
  padding: ${({ theme }) => theme.spacing[6]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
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

const StatusBadge = styled.span<{ $active: boolean }>`
  display: inline-block;
  padding: 2px ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.success + '20' : theme.colors.textLight + '20'};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.success : theme.colors.textSecondary};
`;

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const Empty = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
