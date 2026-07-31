'use client';

import { useEffect, useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import styled from 'styled-components';
import { Container } from '../ui/Container';
import { useUser } from '@/hooks/useUser';
import { useCart } from '@/hooks/useCart';
import { useLogout } from '@/hooks/useAuth';

function getGuestIdCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^| )guestId=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function Header() {
  const { data: user } = useUser();
  const queryClient = useQueryClient();
  const logout = useLogout();
  const { data: cart } = useCart();
  const [guestId, setGuestId] = useState<string | null>(null);
  const cartCount = (cart?.items ?? []).reduce((sum, item) => sum + item.quantity, 0);
  const hasCartItems = cart && cart.items.length > 0;

  useEffect(() => {
    if (hasCartItems) setGuestId(getGuestIdCookie());
  }, [hasCartItems]);

  const handleGuestSignOut = useCallback(async () => {
    try {
      await fetch('/api/v1/cart/sign-out', { method: 'POST' });
    } catch {}
    setGuestId(null);
    queryClient.clear();
    window.location.href = '/';
  }, [queryClient]);

  return (
    <StyledHeader>
      <Container>
        <Nav>
          <Logo href="/">Store</Logo>
          <Links>
            {user?.role !== 'admin' && <Link href="/products">Products</Link>}
            {user?.role !== 'admin' && (
              <Link href="/cart">
                Cart
                {cartCount > 0 && <Badge>{cartCount}</Badge>}
              </Link>
            )}
            {user ? (
              <>
                <UserText>
                  {user.role === 'admin' ? (
                    <Link href="/admin">Admin</Link>
                  ) : (
                    <Link href="/orders">{user.name}</Link>
                  )}
                </UserText>
                <Link
                  href="/login"
                  onClick={(e) => {
                    e.preventDefault();
                    logout.mutate();
                  }}
                >
                  Sign Out
                </Link>
              </>
            ) : (
              <>
                {(hasCartItems || guestId) ? (
                  <>
                    <GuestLink href="/orders">My Orders</GuestLink>
                    <GuestLink href="#" onClick={(e) => { e.preventDefault(); handleGuestSignOut(); }}>Sign Out</GuestLink>
                  </>
                ) : (
                  <Link href="/login">Sign In</Link>
                )}
                <AvatarWrap>
                  <Link href="/login" style={{ position: 'relative', display: 'block' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    {cartCount > 0 && <GuestBadge>{cartCount}</GuestBadge>}
                  </Link>
                  {hasCartItems && guestId && <GuestIdBelow>{guestId}</GuestIdBelow>}
                </AvatarWrap>
              </>
            )}
          </Links>
        </Nav>
      </Container>
    </StyledHeader>
  );
}

const StyledHeader = styled.header`
  position: sticky;
  top: 0;
  z-index: ${({ theme }) => theme.zIndex.sticky};
  background: ${({ theme }) => theme.colors.white};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
`;

const Logo = styled.a`
  font-family: ${({ theme }) => theme.typography.fontFamily.display};
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeight.extrabold};
  color: ${({ theme }) => theme.colors.primary};
`;

const Links = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[6]};
`;

const Link = styled.a`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.textSecondary};
  transition: color ${({ theme }) => theme.transitions.fast};
  cursor: pointer;
  display: inline-flex;
  align-items: center;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const GuestLink = styled.a`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  &:hover { color: ${({ theme }) => theme.colors.text}; }
`;

const AvatarWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
`;

const GuestIdBelow = styled.span`
  font-size: 9px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.primary};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  line-height: 1;
  white-space: nowrap;
`;

const GuestBadge = styled.span`
  position: absolute;
  top: -6px;
  right: -6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  font-size: 10px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.white};
  background: ${({ theme }) => theme.colors.secondary};
  border-radius: 50%;
`;

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  font-size: 11px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.white};
  background: ${({ theme }) => theme.colors.secondary};
  border-radius: 50%;
  margin-left: ${({ theme }) => theme.spacing[1]};
`;

const UserText = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text};
`;
