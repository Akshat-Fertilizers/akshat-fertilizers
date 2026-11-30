'use client';
import Link from 'next/link';
import { Globe, LayoutDashboard, LogOut, PackageSearch, Store } from 'lucide-react';
import type { Profile } from '@/lib/types';

export function AppHeader({ profile, onSignOut }: { profile: Profile | null; onSignOut: () => void }) {
  const home = profile?.role === 'ADMIN' ? '/admin/dashboard' : '/portal';
  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-4 px-4 md:px-6">
        <Link href={home}><img src="/brand/logo.png" alt="Akshat Fertilizers" className="h-10 w-auto md:h-11" /></Link>
        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/" className="rounded-lg px-3 py-2 text-sm font-bold text-gray-600 hover:bg-brand-50 hover:text-brand-700"><Globe className="mr-1 inline h-4 w-4" /> Website</Link>
          <Link href="/#products" className="rounded-lg px-3 py-2 text-sm font-bold text-gray-600 hover:bg-brand-50 hover:text-brand-700"><PackageSearch className="mr-1 inline h-4 w-4" /> Products</Link>
        </nav>
        <div className="flex-1" />
        <Link href="/" className="btn-secondary md:hidden" aria-label="Back to website"><Globe className="h-4 w-4" /></Link>
        {profile?.role === 'ADMIN' ? (
          <Link href="/admin/dashboard" className="btn-secondary"><LayoutDashboard className="h-4 w-4" /> Admin</Link>
        ) : (
          <Link href="/portal" className="hidden btn-secondary sm:inline-flex"><Store className="h-4 w-4" /> Portal</Link>
        )}
        {profile && (
          <div className="hidden text-right text-xs leading-tight md:block">
            <p className="font-bold text-gray-800">{profile.entity_name ?? profile.full_name ?? profile.email}</p>
            <p className="font-medium text-gray-400">{profile.role}</p>
          </div>
        )}
        <button onClick={onSignOut} className="btn-secondary" aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
      </div>
    </header>
  );
}
