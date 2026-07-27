import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Cart } from '@/types';

export function useCart() {
  return useQuery({
    queryKey: ['cart'],
    queryFn: () =>
      api<{ data: Cart }>('/cart').then((r) => r.data),
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      productId: string;
      quantity?: number;
      variant?: { name: string; label: string };
    }) =>
      api<{ data: Cart }>('/cart/items', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: (res) => {
      queryClient.setQueryData(['cart'], res.data);
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      productId,
      quantity,
    }: {
      productId: string;
      quantity: number;
    }) =>
      api<{ data: Cart }>(`/cart/items/${productId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity }),
      }),
    onSuccess: (res) => {
      queryClient.setQueryData(['cart'], res.data);
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) =>
      api<{ data: Cart }>(`/cart/items/${productId}`, { method: 'DELETE' }),
    onSuccess: (res) => {
      queryClient.setQueryData(['cart'], res.data);
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      api<{ data: Cart }>('/cart', { method: 'DELETE' }),
    onSuccess: (res) => {
      queryClient.setQueryData(['cart'], res.data);
    },
  });
}
