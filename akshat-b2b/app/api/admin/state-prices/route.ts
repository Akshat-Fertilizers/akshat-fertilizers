import { NextResponse } from 'next/server';
import { HttpError, readJson, requireArea, route, unwrap } from '@/lib/supabase-server';
import { UUID_RE } from '@/lib/utils';
import { INDIAN_STATES } from '@/lib/states';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const isState = (s: unknown): s is string => typeof s === 'string' && INDIAN_STATES.some((x) => x.name === s.trim());
function price(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > 10_000_000) throw new HttpError(400, 'INVALID_AMOUNT', 'Price must be greater than 0');
  return Math.round(n * 100) / 100;
}

/**
 * Catalogue: manage per-state price overrides for a product. A null column means
 * "use the product's base price in this state". A row with both prices null is
 * pointless, so it's rejected.
 *  { action: 'UPSERT', product_id, state, dealer_price?, farmer_price? }  (keyed by product_id+state)
 *  { action: 'DELETE', id }
 */
export const POST = route(async (req) => {
  const ctx = await requireArea(req, 'catalog');
  const b = await readJson<Record<string, unknown>>(req);

  if (b.action === 'UPSERT') {
    if (!b.product_id || !UUID_RE.test(String(b.product_id))) throw new HttpError(400, 'INVALID_ID', 'product_id is required');
    if (!isState(b.state)) throw new HttpError(400, 'INVALID_STATE', 'Select a valid state');
    const dealer_price = price(b.dealer_price);
    const farmer_price = price(b.farmer_price);
    if (dealer_price == null && farmer_price == null) throw new HttpError(400, 'INVALID_AMOUNT', 'Set at least one of dealer or farmer price');
    const row = { product_id: String(b.product_id), state: String(b.state).trim(), dealer_price, farmer_price };
    const override = unwrap(await ctx.db.from('product_state_prices').upsert(row, { onConflict: 'product_id,state' }).select('*').single());
    return NextResponse.json({ override });
  }

  if (b.action === 'DELETE') {
    if (!b.id || !UUID_RE.test(String(b.id))) throw new HttpError(400, 'INVALID_ID', 'id is required');
    unwrap(await ctx.db.from('product_state_prices').delete().eq('id', String(b.id)));
    return NextResponse.json({ ok: true });
  }

  throw new HttpError(400, 'INVALID_ACTION', 'action must be UPSERT | DELETE');
});
