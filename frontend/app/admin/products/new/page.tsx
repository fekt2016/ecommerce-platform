'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { useCreateProduct } from '@/hooks/useAdmin';

interface VariantOption {
  label: string;
  price: number;
  salePrice: number;
  stock: number;
  sku: string;
}

interface VariantGroup {
  name: string;
  options: VariantOption[];
}

function emptyOption(): VariantOption {
  return { label: '', price: 0, salePrice: 0, stock: 0, sku: '' };
}

function emptyGroup(): VariantGroup {
  return { name: '', options: [emptyOption()] };
}

export default function NewProductPage() {
  const router = useRouter();
  const createProduct = useCreateProduct();
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    sku: '',
    price: '',
    salePrice: '',
    stock: '',
    category: '',
  });
  const [variants, setVariants] = useState<VariantGroup[]>([]);
  const [error, setError] = useState('');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const addGroup = () => {
    setVariants((prev) => [...prev, emptyGroup()]);
  };

  const removeGroup = (gi: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== gi));
  };

  const updateGroup = (gi: number, name: string) => {
    setVariants((prev) =>
      prev.map((g, i) => (i === gi ? { ...g, name } : g))
    );
  };

  const addOption = (gi: number) => {
    setVariants((prev) =>
      prev.map((g, i) => (i === gi ? { ...g, options: [...g.options, emptyOption()] } : g))
    );
  };

  const removeOption = (gi: number, oi: number) => {
    setVariants((prev) =>
      prev.map((g, i) =>
        i === gi ? { ...g, options: g.options.filter((_, j) => j !== oi) } : g
      )
    );
  };

  const updateOption = (gi: number, oi: number, field: string, value: string | number) => {
    setVariants((prev) =>
      prev.map((g, i) =>
        i === gi
          ? {
              ...g,
              options: g.options.map((o, j) =>
                j === oi ? { ...o, [field]: value } : o
              ),
            }
          : g
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cleanedVariants = variants
        .filter((g) => g.name.trim())
        .map((g) => ({
          ...g,
          options: g.options.filter((o) => o.label.trim()),
        }))
        .filter((g) => g.options.length > 0);

      const res = await createProduct.mutateAsync({
        name: form.name,
        slug: form.slug,
        description: form.description,
        sku: form.sku,
        price: parseFloat(form.price),
        salePrice: form.salePrice ? parseFloat(form.salePrice) : undefined,
        stock: parseInt(form.stock),
        category: form.category || undefined,
        variants: cleanedVariants.length > 0 ? cleanedVariants : undefined,
      });
      router.push(`/admin/products/${res.data._id}/edit`);
    } catch (err: any) {
      setError(err.message || 'Failed to create product');
    }
  };

  return (
    <div>
      <Title>New Product</Title>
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
            <Label>Category ID</Label>
            <Input
              name="category"
              value={form.category}
              onChange={handleChange}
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
        <Row>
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

        <VariantsSection>
          <VariantsHeader>
            <SectionLabel>Variants</SectionLabel>
            <Button type="button" $size="sm" onClick={addGroup}>
              + Add Variant Group
            </Button>
          </VariantsHeader>
          <VariantsHint>
            Add variant groups like Size or Color. Each option has its own price, stock, and SKU.
          </VariantsHint>
          {variants.map((group, gi) => (
            <VariantCard key={gi}>
              <VariantCardHeader>
                <VariantGroupInput
                  placeholder="e.g. Size, Color"
                  value={group.name}
                  onChange={(e) => updateGroup(gi, e.target.value)}
                />
                <SmallButton type="button" onClick={() => removeGroup(gi)}>
                  Remove Group
                </SmallButton>
              </VariantCardHeader>
              {group.options.map((option, oi) => (
                <OptionRow key={oi}>
                  <OptionInput
                    placeholder="e.g. Large, Red"
                    value={option.label}
                    onChange={(e) => updateOption(gi, oi, 'label', e.target.value)}
                  />
                  <OptionInput
                    type="number"
                    step="0.01"
                    placeholder="Price"
                    value={option.price || ''}
                    onChange={(e) => updateOption(gi, oi, 'price', parseFloat(e.target.value) || 0)}
                  />
                  <OptionInput
                    type="number"
                    step="0.01"
                    placeholder="Sale"
                    value={option.salePrice || ''}
                    onChange={(e) => updateOption(gi, oi, 'salePrice', parseFloat(e.target.value) || 0)}
                  />
                  <OptionInput
                    type="number"
                    placeholder="Stock"
                    value={option.stock || ''}
                    onChange={(e) => updateOption(gi, oi, 'stock', parseInt(e.target.value) || 0)}
                  />
                  <OptionInput
                    placeholder="SKU"
                    value={option.sku}
                    onChange={(e) => updateOption(gi, oi, 'sku', e.target.value)}
                  />
                  <SmallButton type="button" onClick={() => removeOption(gi, oi)}>
                    ✕
                  </SmallButton>
                </OptionRow>
              ))}
              <AddOptionBtn type="button" onClick={() => addOption(gi)}>
                + Add Option
              </AddOptionBtn>
            </VariantCard>
          ))}
        </VariantsSection>

        {error && <ErrorState message={error} />}
        <ButtonRow>
          <Button type="submit" disabled={createProduct.isPending}>
            {createProduct.isPending ? 'Creating...' : 'Create Product'}
          </Button>
          <Button
            type="button"
            $variant="outline"
            onClick={() => router.push('/admin/products')}
          >
            Cancel
          </Button>
        </ButtonRow>
      </Form>
    </div>
  );
}

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`;

const Form = styled.form`
  max-width: 720px;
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

const VariantsSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
  padding: ${({ theme }) => theme.spacing[5]};
  border: 2px solid ${({ theme }) => theme.colors.secondary}40;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.secondary}04;
`;

const VariantsHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const SectionLabel = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const VariantsHint = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const VariantCard = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: ${({ theme }) => theme.spacing[4]};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const VariantCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const VariantGroupInput = styled.input`
  flex: 1;
  padding: ${({ theme }) => theme.spacing[2]};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const SmallButton = styled.button`
  background: none;
  border: 1px solid ${({ theme }) => theme.colors.error};
  color: ${({ theme }) => theme.colors.error};
  border-radius: ${({ theme }) => theme.radii.sm};
  padding: ${({ theme }) => theme.spacing[1]} ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  cursor: pointer;
  white-space: nowrap;
`;

const OptionRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const OptionInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: ${({ theme }) => theme.spacing[2]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const AddOptionBtn = styled.button`
  background: none;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  padding: ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const ButtonRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[4]};
`;
