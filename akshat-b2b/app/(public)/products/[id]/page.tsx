import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, Leaf, Lock, LogIn, MessageCircle, Phone } from 'lucide-react';
import { serviceClient } from '@/lib/supabase-server';
import { UUID_RE } from '@/lib/utils';
import { OFFICIAL_PHONE_DISPLAY, telLink, waLink } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

interface DetailProduct { id: string; name: string; category: string | null; description: string | null; specifications: string | null; unit: string | null; image_url: string | null }

async function getProduct(id: string): Promise<DetailProduct | null> {
  if (!UUID_RE.test(id)) return null;
  try {
    const { data } = await serviceClient().from('v_public_catalog').select('id, name, category, description, specifications, unit, image_url').eq('id', id).maybeSingle();
    return (data as DetailProduct | null) ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: { id: string } }) {
  const p = await getProduct(params.id);
  return { title: p ? `${p.name} — Akshat Fertilizers` : 'Product — Akshat Fertilizers' };
}

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
  const p = await getProduct(params.id);
  if (!p) notFound();

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 md:px-6">
      <Link href="/products" className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-brand-700"><ArrowLeft className="h-4 w-4" /> All products</Link>

      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
          <div className="relative aspect-square overflow-hidden bg-white">
            {p.image_url ? <Image src={p.image_url} alt={p.name} fill sizes="(max-width: 768px) 100vw, 40vw" className="object-contain p-6" /> : <div className="flex h-full items-center justify-center bg-brand-50"><Leaf className="h-20 w-20 text-brand-200" /></div>}
          </div>
        </div>

        <div>
          {p.category && <p className="text-sm font-black uppercase tracking-widest text-brand-700">{p.category}</p>}
          <h1 className="mt-1 text-3xl font-black tracking-tight text-gray-900">{p.name}</h1>
          {p.unit && <p className="mt-1 text-sm font-medium text-gray-500">Sold per {p.unit.toLowerCase()}</p>}

          {p.description && <p className="mt-4 whitespace-pre-line leading-relaxed text-gray-700">{p.description}</p>}

          {p.specifications && (
            <div className="mt-5 rounded-xl border border-gray-100 bg-gray-50 p-4">
              <h2 className="mb-1 text-sm font-black uppercase tracking-wide text-gray-500">Specifications</h2>
              <p className="whitespace-pre-line text-sm text-gray-700">{p.specifications}</p>
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50 p-5">
            <p className="flex items-center gap-1.5 font-black text-brand-800"><Lock className="h-4 w-4" /> Pricing is for registered customers</p>
            <p className="mt-1 text-sm text-brand-700">Dealers and farmers see their own pricing after logging in.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/login" className="btn-primary"><LogIn className="h-4 w-4" /> Log in for price</Link>
              <Link href="/register?type=dealer" className="btn-secondary">Become a dealer</Link>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <a href={telLink()} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-black text-gray-700 hover:bg-gray-50"><Phone className="h-4 w-4" /> {OFFICIAL_PHONE_DISPLAY}</a>
            <a href={waLink(`Hello Akshat Fertilizers, I would like to know about ${p.name}.`)} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-xl border border-brand-300 bg-brand-50 px-4 py-2.5 text-sm font-black text-brand-700 hover:bg-brand-100"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  );
}
