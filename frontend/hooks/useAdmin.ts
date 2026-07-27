import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Product, Order, DeliveryZone, StoreSettings, Category } from '@/types';

export interface DashboardData {
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockProducts: number;
  totalRevenue: number;
}

export function useAdminCategories() {
  return useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () =>
      api<{ data: Category[] }>('/categories/all').then((r) => r.data),
  });
}

export function useAdminDashboard() {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () =>
      api<{ data: DashboardData }>('/admin/dashboard').then((r) => r.data),
  });
}

export function useAdminOrders() {
  return useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: () =>
      api<{ data: Order[] }>('/admin/orders').then((r) => r.data),
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      orderStatus,
    }: {
      id: string;
      orderStatus: string;
    }) =>
      api<{ data: Order }>(`/admin/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ orderStatus }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
    },
  });
}

export function useConfirmCodPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api<{ data: Order }>(`/admin/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ paymentStatus: 'paid' }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
    },
  });
}

export function useAdminProducts() {
  return useQuery({
    queryKey: ['admin', 'products'],
    queryFn: () =>
      api<{ data: Product[] }>('/admin/products').then((r) => r.data),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      name: string;
      slug: string;
      description: string;
      sku: string;
      price: number;
      stock: number;
      category?: string;
    }) =>
      api<{ data: { _id: string } }>('/products', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api(`/products/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
    },
  });
}

export function useAdminDeliveryZones() {
  return useQuery({
    queryKey: ['admin', 'delivery-zones'],
    queryFn: () =>
      api<{ data: DeliveryZone[] }>('/delivery-zones/all').then((r) => r.data),
  });
}

export function useCreateDeliveryZone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      name: string;
      areas: string[];
      deliveryFee: number;
      estimatedDeliveryTime: string;
    }) =>
      api('/delivery-zones', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'delivery-zones'] });
    },
  });
}

export function useToggleDeliveryZone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api(`/delivery-zones/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'delivery-zones'] });
    },
  });
}

export function useDeleteDeliveryZone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api(`/delivery-zones/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'delivery-zones'] });
    },
  });
}

export function useAdminStoreSettings() {
  return useQuery({
    queryKey: ['admin', 'store-settings'],
    queryFn: () =>
      api<{ data: StoreSettings }>('/store-settings').then((r) => r.data),
  });
}

interface Customer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
}

export function useAdminCustomers() {
  return useQuery({
    queryKey: ['admin', 'customers'],
    queryFn: () =>
      api<{ data: Customer[] }>('/admin/customers').then((r) => r.data),
  });
}

export function useAdminProduct(id: string) {
  return useQuery({
    queryKey: ['admin', 'product', id],
    queryFn: () =>
      api<{ data: Product }>(`/products/id/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useUpdateStoreSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: StoreSettings) =>
      api<{ data: StoreSettings }>('/store-settings', {
        method: 'PATCH',
        body: JSON.stringify(settings),
      }),
    onSuccess: (res) => {
      queryClient.setQueryData(['admin', 'store-settings'], res.data);
    },
  });
}
