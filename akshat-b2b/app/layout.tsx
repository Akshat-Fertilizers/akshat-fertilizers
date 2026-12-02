import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space', weight: ['500', '600', '700'], display: 'swap' });

export const metadata: Metadata = {
  title: 'Akshat Fertilizers — Dealer & Farmer Portal',
  description: 'Akshat Fertilizers & Chemicals — water-soluble NPK, micronutrients, bio-stimulants and crop protection. Dealer and farmer pricing with online ordering.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen bg-cream-50 font-sans text-gray-800 antialiased">{children}</body>
    </html>
  );
}
