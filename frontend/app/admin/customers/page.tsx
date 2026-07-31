'use client';

import { useState } from 'react';
import styled from 'styled-components';
import Link from 'next/link';
import { ErrorState } from '@/components/ui/ErrorState';
import { Spinner } from '@/components/ui/Spinner';
import { useAdminCustomers } from '@/hooks/useAdmin';

export default function AdminCustomersPage() {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [isActive, setIsActive] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error, refetch, isPlaceholderData } = useAdminCustomers({
    search: search || undefined,
    role: role || undefined,
    isActive,
    sort,
    page,
  });

  const customers = data?.customers;
  const pagination = data?.pagination;

  const totalPages = pagination?.pages ?? 1;

  return (
    <div>
      <Title>Customers</Title>
      <Toolbar>
        <SearchInput
          placeholder="Search name or email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <Select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </Select>
        <Select value={isActive} onChange={(e) => { setIsActive(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </Select>
        <SortButton onClick={() => setSort(sort === '-createdAt' ? 'createdAt' : '-createdAt')}>
          Date {sort === '-createdAt' ? '↓' : '↑'}
        </SortButton>
      </Toolbar>
      {isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : isLoading ? (
        <Empty>Loading...</Empty>
      ) : !customers || customers.length === 0 ? (
        <Empty>No customers found</Empty>
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Email</Th>
                <Th>Phone</Th>
                <Th>Role</Th>
                <Th>Status</Th>
                <Th>Joined</Th>
                <Th></Th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <Tr key={customer._id} $inactive={!customer.isActive}>
                  <Td>{customer.name}</Td>
                  <Td>{customer.email}</Td>
                  <Td>{customer.phone || '—'}</Td>
                  <Td><RoleBadge $isAdmin={customer.role === 'admin'}>{customer.role}</RoleBadge></Td>
                  <Td>
                    <StatusBadge $active={customer.isActive}>
                      {customer.isActive ? 'Active' : 'Inactive'}
                    </StatusBadge>
                  </Td>
                  <Td>
                    {new Date(customer.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                    })}
                  </Td>
                  <Td>
                    <StyledLink href={`/admin/customers/${customer._id}`}>View</StyledLink>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <Pagination>
            <PageBtn onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
              Previous
            </PageBtn>
            <PageInfo>
              Page {page} of {totalPages}
              {isPlaceholderData && <Spinner />}
            </PageInfo>
            <PageBtn onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
              Next
            </PageBtn>
          </Pagination>
        </>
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

const Tr = styled.tr<{ $inactive?: boolean }>`
  opacity: ${({ $inactive }) => ($inactive ? 0.5 : 1)};
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundAlt};
  }
`;

const Td = styled.td`
  padding: ${({ theme }) => theme.spacing[3]};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderLight};
`;

const StyledLink = styled(Link)`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.primary};
  &:hover { text-decoration: underline; }
`;

const RoleBadge = styled.span<{ $isAdmin: boolean }>`
  display: inline-block;
  padding: 2px ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ $isAdmin }) => ($isAdmin ? '#8b5cf620' : '#6b728020')};
  color: ${({ $isAdmin }) => ($isAdmin ? '#8b5cf6' : '#6b7280')};
`;

const StatusBadge = styled.span<{ $active: boolean }>`
  display: inline-block;
  padding: 2px ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ $active }) => ($active ? '#10b98120' : '#ef444420')};
  color: ${({ $active }) => ($active ? '#10b981' : '#ef4444')};
`;

const Toolbar = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[3]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
  flex-wrap: wrap;
  align-items: center;
`;

const SearchInput = styled.input`
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[3]}`};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  min-width: 220px;
  flex: 1;
`;

const Select = styled.select`
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[3]}`};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const SortButton = styled.button`
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[3]}`};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  background: ${({ theme }) => theme.colors.white};
  cursor: pointer;
`;

const Pagination = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing[4]};
  margin-top: ${({ theme }) => theme.spacing[6]};
`;

const PageBtn = styled.button`
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[4]}`};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  background: ${({ theme }) => theme.colors.white};
  cursor: pointer;
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

const PageInfo = styled.span`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Empty = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
