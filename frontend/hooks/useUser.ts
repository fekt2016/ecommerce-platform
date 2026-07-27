import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface User {
  _id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
}

export function useUser() {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () =>
      api<{ data: User }>('/auth/me').then((r) => r.data),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}
