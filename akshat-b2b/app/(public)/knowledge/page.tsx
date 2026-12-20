import Link from 'next/link';
import Image from 'next/image';
import { Leaf, Sprout } from 'lucide-react';
import { getContent } from '@/lib/content';
import type { AgriFactsContent, KnowledgeContent } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const metadata = {
  title: 'Crop Knowledge — Akshat Fertilizers',
  description: 'Crop-wise fertilizer requirements, seasonal guidance and balanced-nutrition tips for Indian farming.',
  robots: { index: true, follow: true },
};

export default async function KnowledgePage() {
  const content = await getContent(['knowledge', 'agri_facts']);
  const knowledge = content.knowledge as KnowledgeContent;
  const agri = content.agri_facts as AgriFactsContent;
  const crops = knowledge.crops ?? [];
  const facts = agri.facts ?? [];

  return (
    <>
      <section className="bg-gradient-to-br from-brand-700 to-brand-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <p className="text-sm font-black uppercase tracking-widest text-brand-200">Agronomy</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight md:text-4xl">{knowledge.heading ?? 'Crop nutrition knowledge'}</h1>
          {knowledge.intro && <p className="mt-3 max-w-2xl text-brand-50">{knowledge.intro}</p>}
        </div>
      </section>

      {facts.length > 0 && (
        <section className="mx-auto -mt-8 max-w-6xl px-4 md:px-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {facts.map((f, i) => (
              <div key={i} className="card p-5 text-center">
                <p className="text-3xl font-black text-brand-700">{f.stat}</p>
                <p className="mt-1 text-sm font-medium text-gray-600">{f.label}</p>
                {f.source && <p className="mt-1 text-xs text-gray-400">{f.source}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-12 md:px-6">
        <h2 className="mb-6 flex items-center gap-2 text-2xl font-black text-gray-900"><Leaf className="h-6 w-6 text-brand-600" /> Crop-wise fertilizer guidance</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {crops.map((cr, i) => (
            <article key={i} className="card overflow-hidden">
              {cr.image_url && <div className="relative h-40 w-full"><Image src={cr.image_url} alt={cr.crop ?? ''} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /></div>}
              <div className="p-5">
                <div className="flex items-center gap-2">
                  <Sprout className="h-5 w-5 text-brand-600" />
                  <h3 className="text-lg font-black text-gray-900">{cr.crop}</h3>
                  {cr.season && <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-black text-brand-700">{cr.season}</span>}
                </div>
                {cr.fertilizers && <p className="mt-3 text-sm text-gray-700"><span className="font-black text-gray-900">Fertilizers:</span> {cr.fertilizers}</p>}
                {cr.notes && <p className="mt-2 text-sm text-gray-500">{cr.notes}</p>}
              </div>
            </article>
          ))}
          {!crops.length && <p className="text-gray-500">Crop guidance is being added — check back shortly.</p>}
        </div>
      </section>

      <section className="bg-brand-700">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-10 text-center md:flex-row md:px-6 md:text-left">
          <div>
            <h3 className="text-2xl font-black text-white">Need product advice?</h3>
            <p className="mt-1 font-medium text-brand-100">Our agronomy team helps dealers and farmers choose the right nutrition.</p>
          </div>
          <Link href="/#contact" className="rounded-xl bg-white px-6 py-3.5 font-black text-brand-800 hover:bg-brand-50">Contact us</Link>
        </div>
      </section>
    </>
  );
}
