'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import styled from 'styled-components';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { useProduct } from '@/hooks/useProducts';
import { useAddToCart } from '@/hooks/useCart';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: product, isLoading, isError, error, refetch } = useProduct(slug);
  const addToCart = useAddToCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  if (isError) {
    return <Container><ErrorState message={error?.message} onRetry={refetch} /></Container>;
  }

  if (isLoading) {
    return <Container><LoadingText>Loading...</LoadingText></Container>;
  }

  if (!product) {
    return <Container><LoadingText>Product not found</LoadingText></Container>;
  }

  const handleAddToCart = () => {
    addToCart.mutate({ productId: product._id, quantity });
  };

  return (
    <Container>
      <Layout>
        <ImageSection>
          <MainImage>
            {product.images[selectedImage] && (
              <img
                src={product.images[selectedImage].url}
                alt={product.images[selectedImage].altText || product.name}
              />
            )}
            {product.images.length > 1 && (
              <>
                <PrevButton
                  onClick={() => setSelectedImage((prev) => (prev === 0 ? product.images.length - 1 : prev - 1))}
                  aria-label="Previous image"
                >
                  ‹
                </PrevButton>
                <NextButton
                  onClick={() => setSelectedImage((prev) => (prev === product.images.length - 1 ? 0 : prev + 1))}
                  aria-label="Next image"
                >
                  ›
                </NextButton>
              </>
            )}
          </MainImage>
          {product.images.length > 1 && (
            <Thumbnails>
              {product.images.map((img, i) => (
                <Thumbnail
                  key={i}
                  $active={i === selectedImage}
                  onClick={() => setSelectedImage(i)}
                >
                  <img src={img.url} alt={img.altText || ''} />
                </Thumbnail>
              ))}
            </Thumbnails>
          )}
        </ImageSection>

        <InfoSection>
          <ProductName>{product.name}</ProductName>
          {product.brand && <Brand>{product.brand}</Brand>}

          <PriceRow>
            {product.salePrice ? (
              <>
                <SalePrice>GHS {product.salePrice}</SalePrice>
                <OriginalPrice>GHS {product.price}</OriginalPrice>
              </>
            ) : (
              <SalePrice>GHS {product.price}</SalePrice>
            )}
          </PriceRow>

          <Description>{product.description}</Description>

          {product.stock > 0 ? (
            <StockLabel $inStock>In Stock ({product.stock} available)</StockLabel>
          ) : (
            <StockLabel $inStock={false}>Out of Stock</StockLabel>
          )}

          <QuantityRow>
            <QuantityLabel>Quantity:</QuantityLabel>
            <QuantityInput
              type="number"
              min={1}
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Math.min(product.stock, Math.max(1, parseInt(e.target.value) || 1)))}
            />
          </QuantityRow>

          <Button
            onClick={handleAddToCart}
            $size="lg"
            $fullWidth
            disabled={product.stock === 0 || addToCart.isPending}
          >
            {addToCart.isPending ? 'Adding...' : 'Add to Cart'}
          </Button>

          {product.specifications.length > 0 && (
            <SpecsSection>
              <SpecsTitle>Specifications</SpecsTitle>
              {product.specifications.map((spec, i) => (
                <SpecRow key={i}>
                  <SpecLabel>{spec.label}</SpecLabel>
                  <SpecValue>{spec.value}</SpecValue>
                </SpecRow>
              ))}
            </SpecsSection>
          )}
        </InfoSection>
      </Layout>
    </Container>
  );
}

const Layout = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing[12]};
  padding: ${({ theme }) => `${theme.spacing[8]} 0 ${theme.spacing[16]}`};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr;
  }
`;

const ImageSection = styled.div``;

const NavButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.9);
  color: ${({ theme }) => theme.colors.text};
  font-size: 1.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity ${({ theme }) => theme.transitions.fast};
  z-index: 1;

  &:hover {
    background: ${({ theme }) => theme.colors.white};
  }
`;

const PrevButton = styled(NavButton)`
  left: ${({ theme }) => theme.spacing[3]};
`;

const NextButton = styled(NavButton)`
  right: ${({ theme }) => theme.spacing[3]};
`;

const MainImage = styled.div`
  position: relative;
  aspect-ratio: 1;
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.backgroundAlt};

  &:hover ${NavButton} {
    opacity: 1;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const Thumbnails = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[2]};
  margin-top: ${({ theme }) => theme.spacing[4]};
`;

const Thumbnail = styled.button<{ $active: boolean }>`
  width: 80px;
  height: 80px;
  border-radius: ${({ theme }) => theme.radii.md};
  overflow: hidden;
  border: 2px solid
    ${({ theme, $active }) => ($active ? theme.colors.primary : 'transparent')};
  padding: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const InfoSection = styled.div``;

const ProductName = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`;

const Brand = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const PriceRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const SalePrice = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.secondary};
`;

const OriginalPrice = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  color: ${({ theme }) => theme.colors.textLight};
  text-decoration: line-through;
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const StockLabel = styled.p<{ $inStock: boolean }>`
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme, $inStock }) => ($inStock ? theme.colors.success : theme.colors.error)};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const QuantityRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[4]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const QuantityLabel = styled.span`
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
`;

const QuantityInput = styled.input`
  width: 80px;
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[3]}`};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  text-align: center;
  font-size: ${({ theme }) => theme.typography.fontSize.base};
`;

const SpecsSection = styled.div`
  margin-top: ${({ theme }) => theme.spacing[10]};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  padding-top: ${({ theme }) => theme.spacing[6]};
`;

const SpecsTitle = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const SpecRow = styled.div`
  display: flex;
  padding: ${({ theme }) => `${theme.spacing[3]} 0`};
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderLight};
`;

const SpecLabel = styled.span`
  width: 40%;
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const SpecValue = styled.span`
  width: 60%;
`;

const LoadingText = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
