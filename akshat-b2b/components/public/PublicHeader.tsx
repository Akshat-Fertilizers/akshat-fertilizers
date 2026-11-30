'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, LayoutDashboard, LogIn, LogOut, Mail, Phone, Store } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase';
import { OFFICIAL_PHONE_DISPLAY, telLink } from '@/lib/whatsapp';

/** Public-site nav links. Anchors resolve on the home page; cross-page links work from anywhere. */
const NAV = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Products', href: '/products' },
  { label: 'Knowledge', href: '/knowledge' },
  { label: 'Contact', href: '/#contact' },
];

type SessionState =
  | { status: 'loading' }
  | { status: 'out' }
  | { status: 'in'; isAdmin: boolean };

/**
 * Shared public header: contact bar + logo + nav. Session-aware — logged-out
 * visitors see Login / Become a Dealer; signed-in users see a link to their
 * dashboard + Sign out, so moving between the website and the portal is a
 * round-trip rather than a dead end.
 */
export function PublicHeader() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    const sb = supabaseBrowser();

    async function resolve() {
      const { data } = await sb.auth.getSession();
      if (cancelled) return;
      if (!data.session) {
        setSession({ status: 'out' });
        return;
      }
      let isAdmin = false;
      try {
        const { data: p } = await sb.from('profiles').select('role').eq('id', data.session.user.id).single();
        isAdmin = (p as { role?: string } | null)?.role === 'ADMIN';
      } catch {
        /* default non-admin */
      }
      if (!cancelled) setSession({ status: 'in', isAdmin });
    }

    resolve();
    const { data: sub } = sb.auth.onAuthStateChange(() => resolve());
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    try {
      await supabaseBrowser().auth.signOut();
    } catch {
      /* ignore */
    }
    setSession({ status: 'out' });
    router.push('/');
    router.refresh();
  }

  return (
    <>
      {/* Contact bar */}
      <div className="bg-brand-700 text-white">
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-4 px-4 text-sm font-medium md:px-6">
          <div className="flex items-center gap-4">
            <a href={telLink()} className="flex items-center gap-1.5 hover:text-brand-100"><Phone className="h-3.5 w-3.5" /> {OFFICIAL_PHONE_DISPLAY}</a>
            <a href="mailto:akshatfertilizers@gmail.com" className="hidden items-center gap-1.5 hover:text-brand-100 md:flex"><Mail className="h-3.5 w-3.5" /> akshatfertilizers@gmail.com</a>
          </div>
          <a href="https://www.akshatfertilizer.com" target="_blank" rel="noopener" className="hidden font-semibold text-brand-100 hover:text-white sm:block">www.akshatfertilizer.com ↗</a>
        </div>
      </div>

      {/* Main header */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
          <Link href="/"><img src="/brand/logo.png" alt="Akshat Fertilizers" className="h-11 w-auto md:h-12" /></Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link key={n.label} href={n.href} className="rounded-lg px-3 py-2 text-sm font-bold text-gray-600 hover:bg-brand-50 hover:text-brand-700">{n.label}</Link>
            ))}
          </nav>

          <nav className="flex items-center gap-2">
            {session.status === 'in' ? (
              <>
                <Link href={session.isAdmin ? '/admin/dashboard' : '/portal'} className="btn-primary">
                  {session.isAdmin ? <LayoutDashboard className="h-4 w-4" /> : <Store className="h-4 w-4" />}
                  <span className="hidden sm:inline">{session.isAdmin ? 'Admin' : 'My Portal'}</span>
                </Link>
                <button onClick={signOut} className="btn-secondary" aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
              </>
            ) : (
              <>
                <Link href="/register?type=dealer" className="hidden rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-black text-brand-700 hover:bg-brand-100 sm:flex"><Building2 className="mr-1 h-4 w-4" /> Become a Dealer</Link>
                <Link href="/login" className="btn-primary"><LogIn className="h-4 w-4" /> Login</Link>
              </>
            )}
          </nav>
        </div>
      </header>
    </>
  );
}
