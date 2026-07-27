import type { Metadata } from 'next';
import StyledComponentsRegistry from '@/styles/StyledComponentsRegistry';
import Providers from './providers';

export const metadata: Metadata = {
  title: 'E-Commerce Store',
  description: 'Shop our collection',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <StyledComponentsRegistry>
          <Providers>{children}</Providers>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
