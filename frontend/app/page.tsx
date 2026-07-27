'use client';

import { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeaturedProducts } from '@/hooks/useProducts';
import { ErrorState } from '@/components/ui/ErrorState';
import { api } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import type { StoreSettings } from '@/types';

export default function HomePage() {
  const { data: featuredProducts, isLoading, isError, error, refetch } = useFeaturedProducts(8);
  const { data: settings } = useQuery({
    queryKey: ['store-settings'],
    queryFn: () =>
      api<{ data: StoreSettings }>('/store-settings').then((r) => r.data),
    staleTime: 300000,
  });

  const slides = (settings?.heroSlides || [])
    .filter((s) => s.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');

  const goTo = useCallback(
    (index: number) => {
      setDirection(index > current ? 'next' : 'prev');
      setCurrent(index);
    },
    [current]
  );

  const next = useCallback(() => {
    if (slides.length === 0) return;
    setDirection('next');
    setCurrent((c) => (c + 1) % slides.length);
  }, [slides.length]);

  const prev = useCallback(() => {
    if (slides.length === 0) return;
    setDirection('prev');
    setCurrent((c) => (c - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next, slides.length]);

  const slide = slides.length > 0 ? slides[current] : null;

  return (
    <>
      {slides.length > 0 && slide ? (
        <HeroSlider>
          {slides.map((s, i) => (
            <Slide
              key={s._id || i}
              $active={i === current}
              $direction={direction}
              $image={s.image.url}
            >
              <SlideOverlay />
              <SlideContent>
                <SlideTitle>{s.title}</SlideTitle>
                <SlideText>{s.subtitle}</SlideText>
                <Button as="a" href={s.link || '/products'} $size="lg">
                  Shop Now
                </Button>
              </SlideContent>
            </Slide>
          ))}
          {slides.length > 1 && (
            <>
              <ArrowLeft onClick={prev}>&#8249;</ArrowLeft>
              <ArrowRight onClick={next}>&#8250;</ArrowRight>
              <Dots>
                {slides.map((s, i) => (
                  <Dot key={i} $active={i === current} onClick={() => goTo(i)} />
                ))}
              </Dots>
            </>
          )}
        </HeroSlider>
      ) : (
        <Hero>
          <HeroContent>
            <HeroTitle>Discover Quality Products</HeroTitle>
            <HeroText>
              Shop our curated collection of premium products
            </HeroText>
            <Button as="a" href="/products" $size="lg">
              Shop Now
            </Button>
          </HeroContent>
        </Hero>
      )}

      <Container>
        <Section>
          <SectionTitle>Featured Products</SectionTitle>
          {isError ? (
            <ErrorState message={error?.message} onRetry={refetch} />
          ) : isLoading ? (
            <LoadingText>Loading...</LoadingText>
          ) : !featuredProducts?.length ? (
            <LoadingText>No featured products yet</LoadingText>
          ) : (
            <Grid>
              {featuredProducts?.map((product) => (
                <Card key={product._id} $hover>
                  <ProductLink href={`/products/${product.slug}`}>
                    <ProductImageWrapper>
                      {product.images?.[0] && (
                        <ProductImage
                          src={product.images[0].url}
                          alt={product.images[0].altText || product.name}
                        />
                      )}
                    </ProductImageWrapper>
                    <ProductInfo>
                      <ProductName>{product.name}</ProductName>
                      <ProductPrice>
                        {product.salePrice ? (
                          <>
                            <SalePrice>GHS {product.salePrice}</SalePrice>
                            <OriginalPrice>GHS {product.price}</OriginalPrice>
                          </>
                        ) : (
                          <>GHS {product.price}</>
                        )}
                      </ProductPrice>
                    </ProductInfo>
                  </ProductLink>
                </Card>
              ))}
            </Grid>
          )}
        </Section>
      </Container>
    </>
  );
}

const Hero = styled.section`
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary}, ${({ theme }) => theme.colors.accent});
  color: ${({ theme }) => theme.colors.white};
  padding: ${({ theme }) => `${theme.spacing[24]} 0`};
  text-align: center;
`;

const HeroContent = styled.div`
  max-width: 640px;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing[4]};
`;

const HeroTitle = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['5xl']};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const HeroText = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
  opacity: 0.9;
`;

const HeroSlider = styled.section`
  position: relative;
  height: 500px;
  overflow: hidden;
`;

const Slide = styled.div<{ $active: boolean; $direction: 'next' | 'prev'; $image: string }>`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-image: url(${({ $image }) => $image});
  background-size: cover;
  background-position: center;
  transition: opacity 0.6s ease, transform 0.6s ease;
  opacity: ${({ $active }) => ($active ? 1 : 0)};
  transform: ${({ $active, $direction }) =>
    $active
      ? 'translateX(0)'
      : $direction === 'next'
      ? 'translateX(100%)'
      : 'translateX(-100%)'};
  z-index: ${({ $active }) => ($active ? 1 : 0)};
`;

const SlideOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(
    rgba(0, 0, 0, 0.5),
    rgba(0, 0, 0, 0.3)
  );
`;

const SlideContent = styled.div`
  position: relative;
  z-index: 2;
  text-align: center;
  color: #fff;
  max-width: 640px;
  padding: 0 ${({ theme }) => theme.spacing[4]};
`;

const SlideTitle = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['5xl']};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  text-shadow: 0 2px 8px rgba(0,0,0,0.3);
`;

const SlideText = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
  opacity: 0.95;
  text-shadow: 0 1px 4px rgba(0,0,0,0.3);
`;

const ArrowLeft = styled.button`
  position: absolute;
  left: ${({ theme }) => theme.spacing[4]};
  top: 50%;
  transform: translateY(-50%);
  z-index: 3;
  background: rgba(255,255,255,0.2);
  border: none;
  color: #fff;
  font-size: 2.5rem;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;

  &:hover {
    background: rgba(255,255,255,0.4);
  }
`;

const ArrowRight = styled(ArrowLeft)`
  left: auto;
  right: ${({ theme }) => theme.spacing[4]};
`;

const Dots = styled.div`
  position: absolute;
  bottom: ${({ theme }) => theme.spacing[6]};
  left: 50%;
  transform: translateX(-50%);
  z-index: 3;
  display: flex;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const Dot = styled.button<{ $active: boolean }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid #fff;
  background: ${({ $active }) => ($active ? '#fff' : 'transparent')};
  cursor: pointer;
  transition: background 0.2s;
`;

const Section = styled.section`
  padding: ${({ theme }) => `${theme.spacing[16]} 0`};
`;

const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
  text-align: center;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: ${({ theme }) => theme.spacing[6]};
`;

const ProductLink = styled.a`
  text-decoration: none;
  color: inherit;
`;

const ProductImageWrapper = styled.div`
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

const ProductInfo = styled.div`
  padding: ${({ theme }) => theme.spacing[4]};
`;

const ProductName = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`;

const ProductPrice = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const SalePrice = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.secondary};
`;

const OriginalPrice = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textLight};
  text-decoration: line-through;
`;

const LoadingText = styled.p`
  text-align: center;
  padding: ${({ theme }) => theme.spacing[16]} 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
