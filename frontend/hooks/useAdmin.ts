import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Product, Order, DeliveryZone, StoreSettings, Category } from '@/types';

export interface DashboardData {
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockProducts: number;
  totalRevenue: number;
  recentOrders: Order[];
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
      riderName,
      riderPhone,
      estimatedArrival,
    }: {
      id: string;
      orderStatus: string;
      riderName?: string;
      riderPhone?: string;
      estimatedArrival?: string;
    }) => {
      const body: Record<string, string> = { orderStatus };
      if (riderName) body.riderName = riderName;
      if (riderPhone) body.riderPhone = riderPhone;
      if (estimatedArrival) body.estimatedArrival = estimatedArrival;
      return api<{ data: Order }>(`/admin/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
    },
  });
}

export function useAddTrackingEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      note,
      riderName,
      riderPhone,
      estimatedArrival,
    }: {
      id: string;
      status: string;
      note?: string;
      riderName?: string;
      riderPhone?: string;
      estimatedArrival?: string;
    }) => {
      const body: Record<string, string> = { status };
      if (note) body.note = note;
      if (status === 'with_rider') {
        if (riderName) body.riderName = riderName;
        if (riderPhone) body.riderPhone = riderPhone;
        if (estimatedArrival) body.estimatedArrival = estimatedArrival;
      }
      return api<{ data: Order }>(`/admin/orders/${id}/tracking`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'order', variables.id] });
    },
  });
}

export function useAdminOrder(id: string) {
  return useQuery({
    queryKey: ['admin', 'order', id],
    queryFn: () =>
      api<{ data: Order }>(`/admin/orders/${id}`).then((r) => r.data),
    enabled: !!id,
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

interface VariantOption {
  label: string;
  price: number;
  salePrice?: number;
  stock: number;
  sku: string;
}

interface VariantGroup {
  name: string;
  options: VariantOption[];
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
      salePrice?: number;
      variants?: VariantGroup[];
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
  role: string;
  isActive: boolean;
  createdAt: string;
}

export function useAdminCustomers(params?: {
  search?: string;
  role?: string;
  isActive?: string;
  sort?: string;
  page?: number;
}) {
  const queryString = new URLSearchParams();
  if (params?.search) queryString.set('search', params.search);
  if (params?.role) queryString.set('role', params.role);
  if (params?.isActive !== undefined && params?.isActive !== '') queryString.set('isActive', params.isActive);
  if (params?.sort) queryString.set('sort', params.sort);
  if (params?.page) queryString.set('page', String(params.page));
  queryString.set('limit', '10');

  const qs = queryString.toString();

  return useQuery({
    queryKey: ['admin', 'customers', qs],
    queryFn: () =>
      api<{ data: Customer[]; pagination: { page: number; limit: number; total: number; pages: number } }>(
        `/admin/customers${qs ? `?${qs}` : ''}`
      ).then((r) => ({ customers: r.data, pagination: r.pagination })),
    placeholderData: keepPreviousData,
  });
}

export function useAdminCustomer(id: string) {
  return useQuery({
    queryKey: ['admin', 'customer', id],
    queryFn: () =>
      api<{ data: { customer: Customer; orders: Order[] } }>(`/admin/customers/${id}`)
        .then((r) => r.data),
    enabled: !!id,
    retry: 1,
    staleTime: 30 * 1000,
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...body
    }: {
      id: string;
      name?: string;
      email?: string;
      phone?: string;
      role?: string;
      isActive?: boolean;
    }) =>
      api<{ data: Customer }>(`/admin/customers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'customer', variables.id] });
    },
    onError: (err) => {
      console.error('Failed to update customer:', err);
    },
  });
}

export function useSendPasswordReset() {
  return useMutation({
    mutationFn: (id: string) =>
      api<{ resetUrl: string }>(`/admin/customers/${id}/send-reset`, {
        method: 'POST',
      }),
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
