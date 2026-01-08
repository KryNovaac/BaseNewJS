/* eslint-disable @typescript-eslint/no-explicit-any */
// app/[locale]/layout.tsx
import './globals.css';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/toast';
import { Providers } from '@/components/providers/SessionProvider';

export async function generateMetadata() {
  const locale = await getLocale();
  const messages = await getMessages();
  const t = (key: string) => (messages as any)?.Metadata?.[key] || key;

  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function RootLocaleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <Providers>
              {children}
              <Toaster />
            </Providers>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}