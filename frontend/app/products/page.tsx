'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { useProducts, useCategories } from '@/hooks/useProducts';

const SORT_OPTIONS = [
  { value: '', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A-Z' },
  { value: 'name_desc', label: 'Name: Z-A' },
  { value: 'oldest', label: 'Oldest' },
];

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1);

  const { data: result, isLoading, isError, error, refetch } = useProducts({ search, category, sort, minPrice, maxPrice, page });
  const { data: categories } = useCategories();
  const products = result?.data;
  const pagination = result?.pagination;

  return (
    <Container>
      <PageHeader>
        <Title>Products</Title>
        <SearchInput
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </PageHeader>

      <Filters>
        <Select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All Categories</option>
          {categories?.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </Select>

        <Select value={sort} onChange={(e) => setSort(e.target.value)}>
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </Select>

        <PriceGroup>
          <PriceInput
            type="number"
            placeholder="Min price"
            value={minPrice}
            onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
          />
          <PriceSep>—</PriceSep>
          <PriceInput
            type="number"
            placeholder="Max price"
            value={maxPrice}
            onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
          />
        </PriceGroup>
      </Filters>

      {isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : isLoading ? (
        <LoadingText>Loading...</LoadingText>
      ) : !products || products.length === 0 ? (
        <EmptyText>No products found</EmptyText>
      ) : (
        <>
          <Grid>
            {products.map((product) => (
              <Card key={product._id} $hover>
                <ProductLink href={`/products/${product.slug}`}>
                  <ImageWrapper>
                    {product.images?.[0] && (
                      <ProductImage
                        src={product.images[0].url}
                        alt={product.images[0].altText || product.name}
                      />
                    )}
                  </ImageWrapper>
                  <Info>
                    <ProductName>{product.name}</ProductName>
                    <Price>
                      {product.salePrice ? (
                        <>
                          <SalePrice>GHS {product.salePrice}</SalePrice>
                          <OriginalPrice>GHS {product.price}</OriginalPrice>
                        </>
                      ) : (
                        <>GHS {product.price}</>
                      )}
                    </Price>
                  </Info>
                </ProductLink>
              </Card>
            ))}
          </Grid>

          {pagination && pagination.pages > 1 && (
            <Pagination>
              <PageButton
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </PageButton>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <PageNum
                  key={p}
                  $active={p === page}
                  onClick={() => setPage(p)}
                >
                  {p}
                </PageNum>
              ))}
              <PageButton
                disabled={page >= pagination.pages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </PageButton>
            </Pagination>
          )}
        </>
      )}
    </Container>
  );
}

const PageHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => `${theme.spacing[8]} 0`};
  gap: ${({ theme }) => theme.spacing[4]};

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
`;

const SearchInput = styled.input`
  max-width: 320px;
  padding: ${({ theme }) => `${theme.spacing[3]} ${theme.spacing[4]}`};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.typography.fontSize.base};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const Filters = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[3]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
  flex-wrap: wrap;
`;

const Select = styled.select`
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[3]}`};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  background: white;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const PriceGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const PriceInput = styled.input`
  width: 100px;
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[3]}`};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const PriceSep = styled.span`
  color: ${({ theme }) => theme.colors.textLight};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: ${({ theme }) => theme.spacing[6]};
  padding-bottom: ${({ theme }) => theme.spacing[8]};
`;

const ProductLink = styled.a`
  text-decoration: none;
  color: inherit;
`;

const ImageWrapper = styled.div`
  aspect-ratio: 1;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.backgroundAlt};
`;

const ProductImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform ${({ theme }) => theme.transitions.normal};

  ${ProductLink}:hover & {
    transform: scale(1.05);
  }
`;

const Info = styled.div`
  padding: ${({ theme }) => theme.spacing[4]};
`;

const ProductName = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`;

const Price = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const SalePrice = styled.span`
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.secondary};
`;

const OriginalPrice = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textLight};
  text-decoration: line-through;
`;

const Pagination = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => `${theme.spacing[8]} 0 ${theme.spacing[16]}`};
`;

const PageButton = styled.button`
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[4]}`};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: white;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const PageNum = styled.button<{ $active: boolean }>`
  width: 36px;
  height: 36px;
  border: 2px solid ${({ theme, $active }) => $active ? theme.colors.primary : theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $active }) => $active ? theme.colors.primary : 'white'};
  color: ${({ theme, $active }) => $active ? theme.colors.white : theme.colors.text};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme, $active }) => $active ? theme.typography.fontWeight.semibold : theme.typography.fontWeight.normal};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const LoadingText = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const EmptyText = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textLight};
`;
