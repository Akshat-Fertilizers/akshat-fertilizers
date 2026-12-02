import 'server-only';
import { serviceClient } from '@/lib/supabase-server';
import type { AboutContent, AgriFactsContent, ContentKey, KnowledgeContent, LeadershipContent, StatsContent } from '@/lib/types';

interface SiteContentMap {
  about: AboutContent; leadership: LeadershipContent; agri_facts: AgriFactsContent; knowledge: KnowledgeContent; stats: StatsContent;
}

/** Built-in fallbacks so public pages render even before the content is edited
 *  (or before migration 005 is applied). Mirror the seed in 005_site_content.sql. */
export const CONTENT_DEFAULTS: SiteContentMap = {
  about: {
    heading: 'About Akshat Fertilizers',
    body: 'Akshat Fertilizers and Chemicals Industries Ltd. manufactures water-soluble fertilizers, micronutrients and bio-stimulants for Indian agriculture, supplying dealers and farmers with dependable, high-quality crop nutrition.',
    vision: 'To make high-quality, affordable crop nutrition accessible to every farmer.',
    mission: 'Deliver scientifically formulated fertilizers and dependable dealer partnerships that improve soil health and farm yields.',
    image_url: null,
  },
  leadership: {
    heading: 'Our Leadership',
    subheading: 'The directors driving Akshat Fertilizers’ commitment to quality crop nutrition and dependable dealer partnerships.',
    members: [
      { name: 'Managing Director', title: 'Managing Director', bio: 'Steering the vision of accessible, high-quality crop nutrition for every farmer.', photo_url: null },
      { name: 'Director — Operations', title: 'Director — Operations', bio: 'Oversees manufacturing, quality control and nationwide dealer distribution.', photo_url: null },
      { name: 'Director — Sales & Agronomy', title: 'Director — Sales & Agronomy', bio: 'Leads field support, dealer partnerships and on-ground agronomy guidance.', photo_url: null },
    ],
  },
  agri_facts: {
    heading: 'Indian agriculture at a glance',
    subheading: 'Why balanced crop nutrition matters.',
    facts: [
      { stat: '54%', label: 'of the Indian workforce depends on agriculture', source: '' },
      { stat: 'Over 50%', label: 'of fertilizer used is urea; balanced nutrition improves yields', source: '' },
      { stat: '4:2:1', label: 'the N:P:K balance recommended for many Indian soils', source: '' },
    ],
  },
  knowledge: {
    heading: 'Crop nutrition knowledge',
    intro: 'Practical, crop-wise fertilizer guidance for dealers and farmers.',
    crops: [
      { crop: 'Wheat', season: 'Rabi', fertilizers: 'NPK 12:32:16 at sowing; urea top-dressing at tillering and jointing.', notes: 'Balanced phosphorus at sowing supports strong root development.', image_url: null },
      { crop: 'Cotton', season: 'Kharif', fertilizers: 'Water-soluble NPK with micronutrients (zinc, boron) through flowering.', notes: 'Foliar micronutrients during squaring reduce flower drop.', image_url: null },
      { crop: 'Soybean', season: 'Kharif', fertilizers: 'Phosphorus-rich base dose; sulphur and micronutrients for oil content.', notes: 'Seed treatment with bio-stimulants improves early vigour.', image_url: null },
    ],
  },
  stats: {
    tagline: 'Dependable crop nutrition for dealers and farmers across India.',
    items: [
      { value: '25+', label: 'Products in the range' },
      { value: '15-day', label: 'Dealer credit terms' },
      { value: 'Dealer & Farmer', label: 'Dual pricing' },
      { value: 'Pan-India', label: 'Dealer network' },
    ],
  },
};

/** Fetch the requested content keys, falling back to the built-in defaults for any that are missing. */
export async function getContent<K extends ContentKey>(keys: K[]): Promise<Pick<SiteContentMap, K>> {
  const out: Record<string, Record<string, unknown>> = {};
  for (const k of keys) out[k] = { ...(CONTENT_DEFAULTS[k] as Record<string, unknown>) };
  try {
    const { data } = await serviceClient().from('site_content').select('key, value').in('key', keys);
    for (const r of (data ?? []) as { key: string; value: Record<string, unknown> | null }[]) {
      if (r.value && Object.keys(r.value).length) out[r.key] = r.value;
    }
  } catch {
    /* table may not exist yet → defaults */
  }
  return out as unknown as Pick<SiteContentMap, K>;
}
