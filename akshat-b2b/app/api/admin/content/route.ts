import { NextResponse } from 'next/server';
import { HttpError, readJson, requireArea, route, unwrap } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const KEYS = new Set(['about', 'leadership', 'agri_facts', 'knowledge', 'stats']);

/**
 * Admin-editable site content. Saves one content block (keyed JSON) via the
 * set_site_content RPC (admin-only, stamps updated_by/at).
 *  { key: 'about'|'leadership'|'agri_facts'|'knowledge', value: object }
 */
export const POST = route(async (req) => {
  const ctx = await requireArea(req, 'catalog');
  const b = await readJson<{ key?: string; value?: unknown }>(req);
  if (!b.key || !KEYS.has(b.key)) throw new HttpError(400, 'INVALID_KEY', 'Unknown content section');
  if (typeof b.value !== 'object' || b.value === null || Array.isArray(b.value)) throw new HttpError(400, 'INVALID_VALUE', 'Content must be an object');
  // Guard against very large payloads.
  if (JSON.stringify(b.value).length > 200_000) throw new HttpError(400, 'TOO_LARGE', 'Content is too large');
  const content = unwrap(await ctx.db.rpc('set_site_content', { p_key: b.key, p_value: b.value }));
  return NextResponse.json({ content });
});
