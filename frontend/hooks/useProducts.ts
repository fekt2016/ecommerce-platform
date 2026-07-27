import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Product, Category } from '@/types';

interface ProductFilters {
  search?: string;
  category?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: number;
}

interface ProductsResponse {
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export function useProducts(filters: ProductFilters = {}) {
  const { search, category, sort, minPrice, maxPrice, page = 1 } = filters;

  return useQuery({
    queryKey: ['products', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (sort) params.set('sort', sort);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      params.set('page', String(page));

      const qs = params.toString();
      return api<ProductsResponse>(`/products${qs ? `?${qs}` : ''}`);
    },
  });
}

export function useFeaturedProducts(limit = 8) {
  return useQuery({
    queryKey: ['products', 'featured', limit],
    queryFn: () =>
      api<{ data: Product[] }>(`/products?limit=${limit}`).then((r) => r.data),
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () =>
      api<{ data: Product }>(`/products/${slug}`).then((r) => r.data),
    enabled: !!slug,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () =>
      api<{ data: Category[] }>('/categories').then((r) => r.data),
  });
}
