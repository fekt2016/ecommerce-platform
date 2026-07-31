import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { DeliveryZone, StoreSettings } from '@/types';

export function useDeliveryZones() {
  return useQuery({
    queryKey: ['delivery-zones'],
    queryFn: () =>
      api<{ data: DeliveryZone[] }>('/delivery-zones').then((r) => r.data),
    staleTime: 300000,
  });
}

export function useStoreSettings() {
  return useQuery({
    queryKey: ['store-settings'],
    queryFn: () =>
      api<{ data: StoreSettings | null }>('/store-settings').then((r) => r.data),
    staleTime: 300000,
  });
}
