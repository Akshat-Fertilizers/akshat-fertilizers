import Link from 'next/link';
import { Leaf, Home, PackageSearch } from 'lucide-react';

export const metadata = { title: 'Page not found — Akshat Fertilizers' };

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-6 text-center">
      <Link href="/" className="mb-8"><img src="/brand/logo.png" alt="Akshat Fertilizers" className="h-12 w-auto" /></Link>
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><Leaf className="h-8 w-8" /></div>
      <p className="mt-6 font-display text-5xl font-bold text-brand-700">404</p>
      <h1 className="mt-2 text-2xl font-black text-gray-900">Page not found</h1>
      <p className="mt-2 max-w-md text-gray-500">The page you’re looking for doesn’t exist or may have moved. Let’s get you back on track.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary"><Home className="h-4 w-4" /> Back to home</Link>
        <Link href="/products" className="btn-secondary"><PackageSearch className="h-4 w-4" /> Browse products</Link>
      </div>
    </main>
  );
}
