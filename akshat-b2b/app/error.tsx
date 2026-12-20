'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Surfaced to the server/browser console; wire up Sentry here later.
    console.error('[app error]', error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-6 text-center">
      <Link href="/" className="mb-8"><img src="/brand/logo.png" alt="Akshat Fertilizers" className="h-12 w-auto" /></Link>
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700"><AlertTriangle className="h-8 w-8" /></div>
      <h1 className="mt-6 text-2xl font-black text-gray-900">Something went wrong</h1>
      <p className="mt-2 max-w-md text-gray-500">An unexpected error occurred. You can try again, or head back to the home page. If it keeps happening, please contact us.</p>
      {error?.digest && <p className="mt-2 font-mono text-xs text-gray-400">Reference: {error.digest}</p>}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button onClick={reset} className="btn-primary"><RotateCcw className="h-4 w-4" /> Try again</button>
        <Link href="/" className="btn-secondary"><Home className="h-4 w-4" /> Back to home</Link>
      </div>
    </main>
  );
}
