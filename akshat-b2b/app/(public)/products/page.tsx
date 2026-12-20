import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Leaf, Lock } from 'lucide-react';
import { serviceClient } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const metadata = {
  title: 'Products — Akshat Fertilizers',
  description: 'Browse Akshat’s range of water-soluble fertilizers, micronutrients, bio-stimulants and crop protection. Log in for dealer and farmer pricing.',
  robots: { index: true, follow: true },
};

interface PublicProduct { id: string; name: string; category: string | null; description: string | null; image_url: string | null }

async function getCatalogue(): Promise<PublicProduct[]> {
  try {
    const { data } = await serviceClient().from('v_public_catalog').select('id, name, category, description, image_url').order('category');
    return (data as PublicProduct[]) ?? [];
  } catch {
    return [];
  }
}

export default async function ProductsPage() {
  const products = await getCatalogue();
  const cats = Array.from(new Set(products.map((p) => p.category ?? 'Other')));
  const firstLine = (d: string | null) => (d ?? '').split('\n')[0].slice(0, 140);

  return (
    <>
      <section className="bg-gradient-to-br from-brand-700 to-brand-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <p className="text-sm font-black uppercase tracking-widest text-brand-200">Our range</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight md:text-4xl">Products</h1>
          <p className="mt-3 inline-flex items-center gap-1.5 text-brand-50"><Lock className="h-4 w-4" /> {products.length} products · log in to see dealer &amp; farmer pricing</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 md:px-6">
        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-brand-200 p-12 text-center font-medium text-gray-500">Catalogue is loading — please check back shortly, or call us to order.</div>
        ) : (
          <div className="space-y-10">
            {cats.map((cat) => (
              <div key={cat}>
                <h2 className="mb-4 flex items-center gap-2 text-xl font-black text-gray-900"><Leaf className="h-5 w-5 text-brand-600" /> {cat}</h2>
                <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                  {products.filter((p) => (p.category ?? 'Other') === cat).map((p) => (
                    <Link key={p.id} href={`/products/${p.id}`} className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg">
                      <div className="relative aspect-square overflow-hidden bg-white">
                        {p.image_url ? <Image src={p.image_url} alt={p.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-contain p-3 transition-transform duration-300 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center bg-brand-50"><Leaf className="h-12 w-12 text-brand-200" /></div>}
                      </div>
                      <div className="flex flex-1 flex-col border-t border-gray-100 p-4">
                        <h3 className="text-base font-black leading-snug text-gray-900">{p.name}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-gray-500">{firstLine(p.description)}</p>
                        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-black text-brand-700">View details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
