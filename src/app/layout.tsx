import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { ProductProvider } from '@/context/ProductContext';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Vibe-to-Market Engine',
  description: 'Chat with AI to refine your product idea, then deploy a validation landing page in one click.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ProductProvider>{children}</ProductProvider>
      </body>
    </html>
  );
}
