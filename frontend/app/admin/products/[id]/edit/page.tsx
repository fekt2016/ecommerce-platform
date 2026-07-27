'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import styled from 'styled-components';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAdminProduct } from '@/hooks/useAdmin';
import { api } from '@/lib/api';
import Image from 'next/image';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: product, isLoading, refetch } = useAdminProduct(id);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [saveError, setSaveError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    sku: '',
    price: '',
    salePrice: '',
    stock: '',
    isPublished: false,
  });

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        slug: product.slug,
        description: product.description,
        sku: product.sku,
        price: String(product.price),
        salePrice: product.salePrice ? String(product.salePrice) : '',
        stock: String(product.stock),
        isPublished: product.isPublished,
      });
    }
  }, [product]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const value =
      e.target.type === 'checkbox'
        ? (e.target as HTMLInputElement).checked
        : e.target.value;
    setForm((prev) => ({ ...prev, [e.target.name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api(`/products/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...form,
          price: parseFloat(form.price),
          salePrice: form.salePrice ? parseFloat(form.salePrice) : undefined,
          stock: parseInt(form.stock),
        }),
      });
      refetch();
    } catch (err: any) {
      setSaveError(err.message || 'Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const formData = new FormData();
      for (const file of files) {
        formData.append('images', file);
      }
      await api(`/products/${id}/images`, {
        method: 'POST',
        body: formData,
      });
      refetch();
      if (fileRef.current) fileRef.current.value = '';
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (publicId: string) => {
    if (!confirm('Delete this image?')) return;
    setDeleting(publicId);
    try {
      await api(`/products/${id}/images/${publicId}`, {
        method: 'DELETE',
      });
      refetch();
    } catch (err: any) {
      setDeleteError(err.message || 'Failed to delete image');
    } finally {
      setDeleting(null);
    }
  };

  if (isLoading) return <Empty>Loading...</Empty>;
  if (!product) return <Empty>Product not found</Empty>;

  return (
    <div>
      <Title>Edit Product</Title>
      {saveError && <ErrorState message={saveError} />}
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
            <Label>Sale Price (GHS)</Label>
            <Input
              name="salePrice"
              type="number"
              step="0.01"
              value={form.salePrice}
              onChange={handleChange}
            />
          </Field>
        </Row>
        <CheckRow>
          <Checkbox
            name="isPublished"
            checked={form.isPublished}
            onChange={handleChange}
          />
          <Label>Published</Label>
        </CheckRow>
        <ButtonRow>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
          <Button
            type="button"
            $variant="outline"
            onClick={() => router.push('/admin/products')}
          >
            Back
          </Button>
        </ButtonRow>
      </Form>

      <SectionTitle>Images</SectionTitle>
      {deleteError && <ErrorText>{deleteError}</ErrorText>}
      {uploadError && <ErrorText>{uploadError}</ErrorText>}
      <ImageGrid>
        {product?.images && product.images.length > 0 ? (
          product.images.map((img: { url: string; publicId: string; altText: string; sortOrder: number }) => (
            <ImageCard key={img.publicId}>
              <ImageWrapper>
                <Image
                  src={img.url}
                  alt={img.altText || ''}
                  width={200}
                  height={200}
                  style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                />
              </ImageWrapper>
              <ImageActions>
                <Button
                  type="button"
                  $size="sm"
                  $variant="ghost"
                  style={{ color: 'red' }}
                  disabled={deleting === img.publicId}
                  onClick={() => handleDeleteImage(img.publicId)}
                >
                  {deleting === img.publicId ? 'Deleting...' : 'Delete'}
                </Button>
              </ImageActions>
            </ImageCard>
          ))
        ) : (
          <Empty>No images yet.</Empty>
        )}
      </ImageGrid>

      <UploadArea>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleUpload}
          hidden
        />
        <Button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? 'Uploading...' : 'Upload Images'}
        </Button>
      </UploadArea>
    </div>
  );
}

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`;

const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  margin-top: ${({ theme }) => theme.spacing[10]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const Form = styled.form`
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[5]};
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

const CheckRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const Checkbox = styled.input.attrs({ type: 'checkbox' })`
  width: 18px;
  height: 18px;
`;

const ButtonRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[4]};
`;

const ImageGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: ${({ theme }) => theme.spacing[4]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const ImageCard = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  overflow: hidden;
`;

const ImageWrapper = styled.div`
  width: 100%;
  height: 180px;
  position: relative;
  background: ${({ theme }) => theme.colors.backgroundAlt || '#f5f5f5'};
`;

const ImageActions = styled.div`
  padding: ${({ theme }) => theme.spacing[2]};
  display: flex;
  justify-content: center;
`;

const UploadArea = styled.div`
  margin-top: ${({ theme }) => theme.spacing[4]};
`;

const Empty = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ErrorText = styled.p`
  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;
