import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import { OdrsProvider } from '@/lib/odrs-context';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PUP ODRS — Online Document Request System',
  description:
    'Polytechnic University of the Philippines Online Document Request System for requesting academic records, uploading registrar requirements, tracking processing stages, and downloading official claim stubs.',

  icons: {
    icon: '/images/favicon.png',
  },

  openGraph: {
    title: 'PUP ODRS — Online Document Request System',
    description:
      'Polytechnic University of the Philippines Online Document Request System for requesting academic records, uploading registrar requirements, and downloading official claim stubs.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PUP ODRS — Online Document Request System',
    description:
      'Polytechnic University of the Philippines Online Document Request System for requesting academic records and tracking registrar clearances.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={poppins.variable}>
      <body
        className="bg-surface-container-lowest text-on-surface font-body antialiased selection:bg-primary-fixed selection:text-on-primary-fixed"
        suppressHydrationWarning
      >
        <OdrsProvider>{children}</OdrsProvider>
      </body>
    </html>
  );
}
