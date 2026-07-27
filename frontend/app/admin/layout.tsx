'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import { Sidebar } from '@/components/admin/Sidebar';
import { useUser } from '@/hooks/useUser';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { data: user, isLoading, refetch } = useUser();

  useEffect(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (isLoading) return;
    if (!user || user.role !== 'admin') {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user || user.role !== 'admin') {
    return <LoadingText>Loading...</LoadingText>;
  }

  return (
    <AdminContainer>
      <Sidebar />
      <Main>{children}</Main>
    </AdminContainer>
  );
}

const AdminContainer = styled.div`
  display: flex;
  min-height: calc(100vh - 64px);
`;

const Main = styled.main`
  flex: 1;
  padding: ${({ theme }) => theme.spacing[8]};
  overflow-x: auto;
`;

const LoadingText = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
