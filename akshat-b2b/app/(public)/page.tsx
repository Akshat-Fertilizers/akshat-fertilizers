import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Building2, IndianRupee, Layers, Leaf, Lock, ShieldCheck, Sprout } from 'lucide-react';
import { serviceClient } from '@/lib/supabase-server';
import { getContent } from '@/lib/content';
import type { AgriFactsContent, LeadershipContent, StatsContent } from '@/lib/types';
import { HeroCarousel } from '@/components/public/HeroCarousel';
import { EnquiryForm } from '@/components/public/EnquiryForm';

const WHY = [
  { icon: ShieldCheck, t: 'Genuine quality', d: 'Scientifically formulated, consistent crop nutrition.' },
  { icon: IndianRupee, t: '15-day credit', d: 'Approved dealers buy on 15-day credit terms.' },
  { icon: Layers, t: 'Fair dual pricing', d: 'Dedicated dealer and farmer pricing, by state.' },
  { icon: Sprout, t: 'Agronomy support', d: 'Crop-wise guidance from our field team.' },
];

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const metadata = {
  title: 'Akshat Fertilizers — Dealer & Farmer Portal',
  description: 'Akshat Fertilizers & Chemicals — water-soluble NPK, micronutrients, bio-stimulants and crop protection. Register as a dealer or farmer for pricing and online ordering.',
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

export default async function Home() {
  const [products, content] = await Promise.all([getCatalogue(), getContent(['leadership', 'agri_facts', 'stats'])]);
  const leadership = content.leadership as LeadershipContent;
  const agri = content.agri_facts as AgriFactsContent;
  const statsContent = content.stats as StatsContent;
  const members = leadership.members ?? [];
  const facts = agri.facts ?? [];
  const stats = statsContent.items ?? [];
  const cats = Array.from(new Set(products.map((p) => p.category ?? 'Other')));
  const firstLine = (d: string | null) => (d ?? '').split('\n')[0].slice(0, 120);

  return (
    <>
      <div className="px-3 md:px-6"><HeroCarousel /></div>

      {/* CTA row */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="-mt-4 grid gap-4 sm:grid-cols-3">
          {[
            { icon: Building2, t: 'Dealer Login', d: 'Volume pricing, discount slabs & 15-day credit.', href: '/login' },
            { icon: Sprout, t: 'Farmer Registration', d: 'Direct farmer pricing on genuine products.', href: '/register?type=farmer' },
            { icon: Building2, t: 'Become a Dealer', d: 'Partner with Akshat across your region.', href: '/register?type=dealer' },
          ].map(({ icon: Icon, t, d, href }) => (
            <Link key={t} href={href} className="card flex items-center gap-3 p-4 transition hover:shadow-md">
              <div className="shrink-0 rounded-xl bg-brand-50 p-3 text-brand-600"><Icon className="h-5 w-5" /></div>
              <div><p className="font-black text-gray-900">{t}</p><p className="text-sm text-gray-500">{d}</p></div>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats band */}
      {stats.length > 0 && (
        <section className="mx-auto mt-10 max-w-7xl px-4 md:px-6">
          <div className="rounded-3xl bg-gradient-to-br from-brand-700 to-brand-900 px-6 py-9 text-white shadow-lg md:px-10">
            {statsContent.tagline && <p className="mx-auto max-w-3xl text-center text-lg font-medium text-brand-50">{statsContent.tagline}</p>}
            <div className="mt-7 grid grid-cols-2 gap-6 md:grid-cols-4">
              {stats.map((s, i) => (
                <div key={i} className="text-center">
                  <p className="font-display text-3xl font-bold text-gold-200 md:text-4xl">{s.value}</p>
                  <p className="mt-1 text-sm font-medium text-brand-100">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Akshat */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <p className="eyebrow">Why Akshat</p>
        <h2 className="mt-1 text-3xl font-black tracking-tight text-gray-900">Built for dealers and farmers</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map(({ icon: Icon, t, d }) => (
            <div key={t} className="card p-6">
              <div className="mb-3 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600"><Icon className="h-6 w-6" /></div>
              <p className="font-black text-gray-900">{t}</p>
              <p className="mt-1 text-sm text-gray-500">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Leadership / Directors */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <div className="text-center">
          <p className="eyebrow">Our team</p>
          <h2 className="mt-1 text-3xl font-black tracking-tight text-gray-900">{leadership.heading ?? 'Our Leadership'}</h2>
          {leadership.subheading && <p className="mx-auto mt-1 max-w-2xl font-medium text-gray-500">{leadership.subheading}</p>}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {members.map((m, i) => (
            <div key={i} className="card p-6 text-center">
              {m.photo_url ? (
                <Image src={m.photo_url} alt={m.name ?? ''} width={64} height={64} className="mx-auto mb-3 h-16 w-16 rounded-2xl object-cover" />
              ) : (
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 text-white"><Building2 className="h-6 w-6" /></div>
              )}
              <p className="font-black text-gray-900">{m.title || m.name}</p>
              {m.bio && <p className="mt-2 text-sm text-gray-500">{m.bio}</p>}
            </div>
          ))}
        </div>
        <div className="mt-6 text-center"><Link href="/about" className="text-sm font-black text-brand-700 hover:underline">More about Akshat →</Link></div>
      </section>

      {/* Agricultural facts band */}
      {facts.length > 0 && (
        <section className="bg-brand-50/60">
          <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
            <div className="text-center">
              <p className="eyebrow">Did you know</p>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-gray-900">{agri.heading ?? 'Indian agriculture at a glance'}</h2>
              {agri.subheading && <p className="mx-auto mt-1 max-w-2xl font-medium text-gray-500">{agri.subheading}</p>}
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {facts.map((f, i) => (
                <div key={i} className="card p-6 text-center">
                  <p className="text-3xl font-black text-brand-700">{f.stat}</p>
                  <p className="mt-1 text-sm font-medium text-gray-600">{f.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 text-center"><Link href="/knowledge" className="text-sm font-black text-brand-700 hover:underline">Explore crop knowledge →</Link></div>
          </div>
        </section>
      )}

      {/* Catalogue — prices hidden */}
      <section id="products" className="scroll-mt-24 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-2 text-center">
            <p className="eyebrow">Our range</p>
            <h2 className="mt-1 text-3xl font-black tracking-tight text-gray-900">Our Products</h2>
            <p className="mt-1 inline-flex items-center gap-1.5 font-medium text-gray-500"><Lock className="h-3.5 w-3.5" /> {products.length} products · log in to see pricing</p>
          </div>
          {products.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-brand-200 p-12 text-center font-medium text-gray-500">Catalogue is loading — please check back shortly, or call us to order.</div>
          ) : (
            <div className="mt-8 space-y-10">
              {cats.map((cat) => (
                <div key={cat}>
                  <h3 className="mb-4 flex items-center gap-2 text-xl font-black text-gray-900"><Leaf className="h-5 w-5 text-brand-600" /> {cat}</h3>
                  <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                    {products.filter((p) => (p.category ?? 'Other') === cat).map((p) => (
                      <article key={p.id} className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg">
                        <div className="relative aspect-square overflow-hidden bg-white">
                          {p.image_url ? <Image src={p.image_url} alt={p.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-contain p-3 transition-transform duration-300 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center bg-brand-50"><Leaf className="h-12 w-12 text-brand-200" /></div>}
                        </div>
                        <div className="flex flex-1 flex-col border-t border-gray-100 p-4">
                          <h4 className="text-base font-black leading-snug text-gray-900">{p.name}</h4>
                          <p className="mt-1 line-clamp-2 text-sm text-gray-500">{firstLine(p.description)}</p>
                          <Link href="/login" className="mt-3 inline-flex items-center gap-1.5 text-sm font-black text-brand-700"><Lock className="h-3.5 w-3.5" /> View Price <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Enquiry */}
      <section id="contact" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 md:px-6"><EnquiryForm /></section>

      {/* Dealer CTA band */}
      <section className="bg-brand-700">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-10 text-center md:flex-row md:px-6 md:text-left">
          <div>
            <h3 className="text-2xl font-black text-white">Ready to order?</h3>
            <p className="mt-1 font-medium text-brand-100">Register as a dealer or farmer, get approved, and order online with pricing built for you.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/register?type=dealer" className="rounded-xl bg-white px-6 py-3.5 font-black text-brand-800 hover:bg-brand-50">Become a Dealer</Link>
            <Link href="/register?type=farmer" className="rounded-xl border border-white/40 px-6 py-3.5 font-black text-white hover:bg-white/10">Farmer Registration</Link>
          </div>
        </div>
      </section>
    </>
  );
}
