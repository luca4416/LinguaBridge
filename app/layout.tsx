import type { Metadata } from 'next';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import { Toaster } from 'sonner';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-display',
});

const body = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'LinguaBridge — Traduzione istantanea di testi e documenti',
  description:
    'Traduci testo e documenti (PDF, DOCX, PPTX) in oltre 30 lingue, mantenendo la formattazione originale.',
  verification: {
    google: 'ZBLM_M82jeg0Z2PyH-oh--dF7Djrf79RhCMQSPXoCG4',
  },
};

// Script inline per applicare il tema prima dell'idratazione (evita flash)
const themeScript = `
(function() {
  try {
    var stored = localStorage.getItem('lb-theme');
    var theme = stored || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${display.variable} ${body.variable} ${mono.variable} font-body`}>
        {children}
        <Toaster position="bottom-center" richColors closeButton />
        <Analytics />
      </body>
    </html>
  );
}
