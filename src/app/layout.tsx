import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from 'next-themes';
import { ProviderProvider } from '@/context/ProviderContext';
import { HistoryProvider } from '@/context/HistoryContext';
import { Navbar } from '@/components/layout/Navbar';
import { PageTransition } from '@/components/layout/PageTransition';
import { Toaster } from 'sonner';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'LogiQuote AI — Email-to-Quote Automation Pipeline',
  description: 'An intelligent Generative AI precursor to shipping ERPs, parsing unstructured emails into quotation forms.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-full flex flex-col antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <ProviderProvider>
            <HistoryProvider>
              <Navbar />
              <PageTransition>
                {children}
              </PageTransition>
              <Toaster position="bottom-right" richColors expand={false} />
            </HistoryProvider>
          </ProviderProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
