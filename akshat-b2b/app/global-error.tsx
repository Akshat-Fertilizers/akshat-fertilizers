'use client';
import { useEffect } from 'react';

/** Last-resort boundary if the root layout itself fails. Renders its own <html>/<body>,
 *  so styles are inlined (the app stylesheet may not be available here). */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error('[global error]', error); }, [error]);
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#faf8f2', color: '#1a2417', fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif', textAlign: 'center', padding: '0 24px' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>Something went wrong</h1>
        <p style={{ color: '#55634c', maxWidth: '28rem', marginTop: '0.75rem' }}>
          We hit an unexpected error. Please try again — if it continues, contact Akshat Fertilizers.
        </p>
        <button
          onClick={reset}
          style={{ marginTop: '1.5rem', background: '#15803d', color: '#fff', border: 0, borderRadius: '0.75rem', padding: '0.75rem 1.5rem', fontWeight: 700, cursor: 'pointer' }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
