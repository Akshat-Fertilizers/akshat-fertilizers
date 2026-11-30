import { NextResponse } from 'next/server';
import { HttpError, readJson, requireArea, route, unwrap } from '@/lib/supabase-server';
import { UUID_RE } from '@/lib/utils';
import { INDIAN_STATES } from '@/lib/states';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const isState = (s: unknown): s is string => typeof s === 'string' && INDIAN_STATES.some((x) => x.name === s.trim());
function amount(v: unknown): number {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 10_000_000) throw new HttpError(400, 'INVALID_AMOUNT', 'Amount must be 0 or more');
  return Math.round(n * 100) / 100;
}

/**
 * Finance: manage per-state transport charges (dealer + farmer rates).
 *  { action: 'UPSERT', state, dealer_amount, farmer_amount, is_active? }  (keyed by state)
 *  { action: 'DELETE', id }
 */
export const POST = route(async (req) => {
  const ctx = await requireArea(req, 'finance');
  const b = await readJson<Record<string, unknown>>(req);

  if (b.action === 'UPSERT') {
    if (!isState(b.state)) throw new HttpError(400, 'INVALID_STATE', 'Select a valid state');
    const row = {
      state: String(b.state).trim(),
      dealer_amount: amount(b.dealer_amount),
      farmer_amount: amount(b.farmer_amount),
      is_active: b.is_active !== false,
    };
    const charge = unwrap(await ctx.db.from('transport_charges').upsert(row, { onConflict: 'state' }).select('*').single());
    return NextResponse.json({ charge });
  }

  if (b.action === 'DELETE') {
    if (!b.id || !UUID_RE.test(String(b.id))) throw new HttpError(400, 'INVALID_ID', 'id is required');
    unwrap(await ctx.db.from('transport_charges').delete().eq('id', String(b.id)));
    return NextResponse.json({ ok: true });
  }

  throw new HttpError(400, 'INVALID_ACTION', 'action must be UPSERT | DELETE');
});
