'use client';

import { usePathname } from 'next/navigation';
import styled from 'styled-components';

const links = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/customers', label: 'Customers' },
  { href: '/admin/delivery-zones', label: 'Delivery Zones' },
  { href: '/admin/settings', label: 'Settings' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <Aside>
      <Nav>
        {links.map((link) => {
          const isActive =
            link.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(link.href);
          return (
            <NavLink key={link.href} href={link.href} $active={isActive}>
              {link.label}
            </NavLink>
          );
        })}
      </Nav>
    </Aside>
  );
}

const Aside = styled.aside`
  width: 240px;
  min-height: calc(100vh - 64px);
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => theme.spacing[6]} 0;
  flex-shrink: 0;
`;

const Nav = styled.nav`
  display: flex;
  flex-direction: column;
`;

const NavLink = styled.a<{ $active: boolean }>`
  padding: ${({ theme }) => `${theme.spacing[3]} ${theme.spacing[6]}`};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.primary : theme.colors.textSecondary};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.backgroundAlt : 'transparent'};
  border-right: 3px solid
    ${({ theme, $active }) => ($active ? theme.colors.primary : 'transparent')};
  transition: color ${({ theme }) => theme.transitions.fast}, background ${({ theme }) => theme.transitions.fast}, border-color ${({ theme }) => theme.transitions.fast};

  @media (hover: hover) {
    &:hover {
      color: ${({ theme }) => theme.colors.primary};
      background: ${({ theme }) => theme.colors.backgroundAlt};
    }
  }
`;
