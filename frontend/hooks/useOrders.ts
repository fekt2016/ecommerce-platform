import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Order } from '@/types';

export function useOrders() {
  return useQuery({
    queryKey: ['orders'],
    queryFn: () =>
      api<{ data: Order[] }>('/orders').then((r) => r.data),
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ['order', id],
    queryFn: () =>
      api<{ data: Order }>(`/orders/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}
