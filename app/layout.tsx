import './globals.css';
import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import { CartProvider } from '@/lib/cart-context';
import { Toaster } from 'sonner';
import 'antd/dist/reset.css'; 

const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://butterflycrackers.com'),
  title: 'Butterfly Crackers - Factory-Direct Fireworks',
  description:
    'Premium factory-direct fireworks for your celebrations. Quality assured, safety tested, and competitively priced. Shop rockets, sparklers, bombs, ground spinners, and flower pots.',
  keywords: [
    'fireworks',
    'crackers',
    'butterfly crackers',
    'factory direct',
    'sivakasi',
    'rockets',
    'sparklers',
    'diwali',
  ],
  authors: [{ name: 'Butterfly Crackers' }],
  openGraph: {
    title: 'Butterfly Crackers - Factory-Direct Fireworks',
    description:
      'Premium factory-direct fireworks for your celebrations. Quality assured and safety tested.',
    type: 'website',
    images: ['/logo.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className={poppins.className}>
        <CartProvider>
          {children}
          <Toaster position="top-center" richColors />
        </CartProvider>
      </body>
    </html>
  );
}
