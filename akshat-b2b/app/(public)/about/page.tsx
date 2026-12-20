import Link from 'next/link';
import Image from 'next/image';
import { Building2, Flag, Target } from 'lucide-react';
import { getContent } from '@/lib/content';
import type { AboutContent, LeadershipContent } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const metadata = {
  title: 'About Us — Akshat Fertilizers',
  description: 'About Akshat Fertilizers & Chemicals Industries — our vision, mission and leadership in crop nutrition.',
};

export default async function AboutPage() {
  const content = await getContent(['about', 'leadership']);
  const about = content.about as AboutContent;
  const leadership = content.leadership as LeadershipContent;
  const members = leadership.members ?? [];

  return (
    <>
      <section className="bg-gradient-to-br from-brand-700 to-brand-900 text-white">
        <div className="mx-auto max-w-5xl px-4 py-14 md:px-6">
          <p className="text-sm font-black uppercase tracking-widest text-brand-200">About us</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight md:text-4xl">{about.heading ?? 'About Akshat Fertilizers'}</h1>
          {about.body && <p className="mt-4 max-w-2xl leading-relaxed text-brand-50">{about.body}</p>}
        </div>
      </section>

      {about.image_url && (
        <div className="mx-auto max-w-5xl px-4 md:px-6">
          <img src={about.image_url} alt="Akshat Fertilizers" className="-mt-8 max-h-96 w-full rounded-2xl object-cover shadow-xl" />
        </div>
      )}

      <section className="mx-auto max-w-5xl px-4 py-12 md:px-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="card p-6">
            <div className="mb-3 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600"><Target className="h-6 w-6" /></div>
            <h2 className="text-xl font-black text-gray-900">Our Vision</h2>
            <p className="mt-2 text-gray-600">{about.vision}</p>
          </div>
          <div className="card p-6">
            <div className="mb-3 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600"><Flag className="h-6 w-6" /></div>
            <h2 className="text-xl font-black text-gray-900">Our Mission</h2>
            <p className="mt-2 text-gray-600">{about.mission}</p>
          </div>
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-black tracking-tight text-gray-900">{leadership.heading ?? 'Our Leadership'}</h2>
            {leadership.subheading && <p className="mx-auto mt-1 max-w-2xl font-medium text-gray-500">{leadership.subheading}</p>}
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m, i) => (
              <div key={i} className="card p-6 text-center">
                {m.photo_url ? (
                  <Image src={m.photo_url} alt={m.name ?? ''} width={96} height={96} className="mx-auto mb-3 h-24 w-24 rounded-2xl object-cover" />
                ) : (
                  <div className="mx-auto mb-3 flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 text-white"><Building2 className="h-8 w-8" /></div>
                )}
                <p className="font-black text-gray-900">{m.name}</p>
                {m.title && m.title !== m.name && <p className="text-sm font-bold text-brand-700">{m.title}</p>}
                {m.bio && <p className="mt-2 text-sm text-gray-500">{m.bio}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-700">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-10 text-center md:flex-row md:px-6 md:text-left">
          <div>
            <h3 className="text-2xl font-black text-white">Partner with Akshat</h3>
            <p className="mt-1 font-medium text-brand-100">Register as a dealer or farmer to unlock pricing and online ordering.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/register?type=dealer" className="rounded-xl bg-white px-6 py-3.5 font-black text-brand-800 hover:bg-brand-50">Become a Dealer</Link>
            <Link href="/products" className="rounded-xl border border-white/40 px-6 py-3.5 font-black text-white hover:bg-white/10">View Products</Link>
          </div>
        </div>
      </section>
    </>
  );
}
