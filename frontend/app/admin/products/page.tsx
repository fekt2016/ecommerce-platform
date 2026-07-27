'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ErrorState } from '@/components/ui/ErrorState';
import {
  useAdminProducts,
  useDeleteProduct,
  useCreateProduct,
} from '@/hooks/useAdmin';

function toSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function generateSku(name: string) {
  const prefix = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 4);
  const suffix = Date.now().toString(36).toUpperCase().slice(-4);
  return `${prefix}${suffix}`;
}

export default function AdminProductsPage() {
  const router = useRouter();
  const { data: products, isLoading, isError, error, refetch } = useAdminProducts();
  const deleteProduct = useDeleteProduct();
  const createProduct = useCreateProduct();
  const [showForm, setShowForm] = useState(false);
  const [createError, setCreateError] = useState('');
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    sku: '',
    price: '',
    stock: '',
    category: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'name') {
        if (!prev.slug || prev.slug === toSlug(prev.name)) {
          updated.slug = toSlug(value);
        }
        if (!prev.sku || prev.sku === generateSku(prev.name)) {
          updated.sku = generateSku(value);
        }
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    createProduct.mutate(
      {
        name: form.name,
        slug: form.slug,
        description: form.description,
        sku: form.sku,
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
        category: form.category || undefined,
      },
      {
        onSuccess: () => {
          setForm({ name: '', slug: '', description: '', sku: '', price: '', stock: '', category: '' });
          setShowForm(false);
        },
        onError: (err: Error) => setCreateError(err.message),
      }
    );
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this product?')) return;
    deleteProduct.mutate(id);
  };

  return (
    <div>
      <Header>
        <Title>Products</Title>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add Product'}
        </Button>
      </Header>

      {showForm && (
        <Form onSubmit={handleSubmit}>
          <Row>
            <Field>
              <Label>Name</Label>
              <Input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </Field>
            <Field>
              <Label>Slug</Label>
              <Input
                name="slug"
                value={form.slug}
                onChange={handleChange}
                required
              />
            </Field>
          </Row>
          <Field>
            <Label>Description</Label>
            <Textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              required
            />
          </Field>
          <Row>
            <Field>
              <Label>SKU</Label>
              <Input
                name="sku"
                value={form.sku}
                onChange={handleChange}
                required
              />
            </Field>
            <Field>
              <Label>Category</Label>
              <Input
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="e.g. Electronics"
              />
            </Field>
          </Row>
          <Row>
            <Field>
              <Label>Price (GHS)</Label>
              <Input
                name="price"
                type="number"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
              />
            </Field>
            <Field>
              <Label>Stock</Label>
              <Input
                name="stock"
                type="number"
                value={form.stock}
                onChange={handleChange}
                required
              />
            </Field>
          </Row>
          <Button type="submit" disabled={createProduct.isPending}>
            {createProduct.isPending ? 'Creating...' : 'Create Product'}
          </Button>
          {createError && <ErrorText>{createError}</ErrorText>}
        </Form>
      )}

      {isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : isLoading ? (
        <Empty>Loading...</Empty>
      ) : !products || products.length === 0 ? (
        <Empty>No products yet</Empty>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Price</Th>
              <Th>Stock</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <Tr key={product._id}>
                <Td>
                  <ProductInfo>
                    {product.images?.[0] && (
                      <Thumb src={product.images[0].url} alt="" />
                    )}
                    <span>{product.name}</span>
                  </ProductInfo>
                </Td>
                <Td>GHS {product.salePrice || product.price}</Td>
                <Td>
                  <StockSpan $low={product.stock <= product.lowStockThreshold}>
                    {product.stock}
                  </StockSpan>
                </Td>
                <Td>
                  <StatusBadge $active={product.isPublished}>
                    {product.isPublished ? 'Published' : 'Draft'}
                  </StatusBadge>
                </Td>
                <Td>
                  <Actions>
                    <Button
                      $size="sm"
                      $variant="ghost"
                      onClick={() =>
                        router.push(`/admin/products/${product._id}/edit`)
                      }
                    >
                      Edit
                    </Button>
                    <Button
                      $size="sm"
                      $variant="ghost"
                      onClick={() => router.push(`/admin/products/${product._id}/edit`)}
                    >
                      Images
                    </Button>
                    <Button
                      $size="sm"
                      $variant="ghost"
                      onClick={() => handleDelete(product._id)}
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
  gap: ${({ theme }) => theme.spacing[5]};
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

const Textarea = styled.textarea`
  padding: ${({ theme }) => theme.spacing[3]};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  resize: vertical;
  min-height: 100px;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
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

const ProductInfo = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const Thumb = styled.img`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radii.sm};
  object-fit: cover;
`;

const StockSpan = styled.span<{ $low: boolean }>`
  color: ${({ theme, $low }) =>
    $low ? theme.colors.warning : theme.colors.success};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const StatusBadge = styled.span<{ $active: boolean }>`
  display: inline-block;
  padding: ${({ theme }) => `2px ${theme.spacing[2]}`};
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

const ErrorText = styled.p`
  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  margin-top: ${({ theme }) => theme.spacing[2]};
`;
