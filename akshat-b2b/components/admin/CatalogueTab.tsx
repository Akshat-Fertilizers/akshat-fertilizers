'use client';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, Eye, EyeOff, MapPin, PackageSearch, Plus, Save, Search, Trash2 } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase';
import { apiFetch } from '@/lib/api';
import type { Product, ProductStatePrice } from '@/lib/types';
import { INDIAN_STATES } from '@/lib/states';
import { cn, formatINR } from '@/lib/utils';
import { Alert, Badge, Empty, Spinner } from '@/components/ui';

type Draft = { name: string; category: string; dealer_price: string; farmer_price: string; unit: string };
const toDraft = (p: Product): Draft => ({ name: p.name, category: p.category ?? '', dealer_price: p.dealer_price == null ? '' : String(p.dealer_price), farmer_price: p.farmer_price == null ? '' : String(p.farmer_price), unit: p.unit ?? 'BAG' });

export function CatalogueTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [overrides, setOverrides] = useState<Record<string, ProductStatePrice[]>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [onlyUnpriced, setOnlyUnpriced] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: 'red' | 'green'; text: string } | null>(null);

  const load = useCallback(async () => {
    const sb = supabaseBrowser();
    const [{ data }, { data: ov }] = await Promise.all([
      sb.from('products').select('*').order('category').order('name'),
      sb.from('product_state_prices').select('*').order('state'),
    ]);
    const rows = (data as Product[]) ?? [];
    setProducts(rows);
    setDrafts(Object.fromEntries(rows.map((p) => [p.id, toDraft(p)])));
    const grouped: Record<string, ProductStatePrice[]> = {};
    for (const o of (ov as ProductStatePrice[]) ?? []) (grouped[o.product_id] ??= []).push(o);
    setOverrides(grouped);
  }, []);
  useEffect(() => { load(); }, [load]);

  const field = (id: string, patch: Partial<Draft>) => setDrafts((d) => ({ ...d, [id]: { ...d[id], ...patch } }));
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => (!q || `${p.name} ${p.category ?? ''}`.toLowerCase().includes(q)) && (!onlyUnpriced || p.dealer_price == null || p.farmer_price == null));
  }, [products, query, onlyUnpriced]);
  const counts = useMemo(() => ({ total: products.length, live: products.filter((p) => p.is_active).length, unpriced: products.filter((p) => p.dealer_price == null || p.farmer_price == null).length }), [products]);

  async function save(p: Product, activate?: boolean) {
    const d = drafts[p.id];
    setBusy(p.id); setMsg(null);
    try {
      const body: Record<string, unknown> = { action: 'UPDATE', id: p.id, name: d.name, category: d.category, unit: d.unit,
        dealer_price: d.dealer_price === '' ? null : Number(d.dealer_price), farmer_price: d.farmer_price === '' ? null : Number(d.farmer_price) };
      if (activate !== undefined) body.is_active = activate;
      await apiFetch('/api/admin/products', { method: 'POST', json: body });
      setMsg({ tone: 'green', text: `${d.name} saved${activate === true ? ' and shown to customers' : activate === false ? ' and hidden' : ''}` });
      await load();
    } catch (e) {
      setMsg({ tone: 'red', text: e instanceof Error ? e.message : 'Save failed' });
    } finally { setBusy(null); }
  }

  async function create() {
    const name = prompt('New product name?'); if (!name) return;
    setBusy('new');
    try { await apiFetch('/api/admin/products', { method: 'POST', json: { action: 'CREATE', name } }); await load(); }
    catch (e) { setMsg({ tone: 'red', text: e instanceof Error ? e.message : 'Create failed' }); }
    finally { setBusy(null); }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="flex items-center gap-2 text-xl font-black"><PackageSearch className="h-5 w-5 text-brand-600" /> Products &amp; Dual Pricing</h1>
        <div className="ml-auto flex items-center gap-2 text-sm text-gray-500">
          <Badge tone="green">{counts.live} live</Badge><Badge tone="amber">{counts.unpriced} un-priced</Badge><Badge>{counts.total} total</Badge>
          <button onClick={create} className="btn-primary" disabled={busy === 'new'}>{busy === 'new' ? <Spinner /> : <Plus className="h-4 w-4" />} New</button>
        </div>
      </div>
      <p className="text-sm text-gray-500">Set a dealer price and a farmer price for each product. A product shows to customers only once both prices are set and it’s switched on.</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72"><Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" /><input className="input pl-9" placeholder="Search product / category" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <label className="flex items-center gap-2 text-sm text-gray-600"><input type="checkbox" checked={onlyUnpriced} onChange={(e) => setOnlyUnpriced(e.target.checked)} /> Only un-priced</label>
      </div>
      {msg && <Alert tone={msg.tone} onClose={() => setMsg(null)}>{msg.text}</Alert>}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50"><tr className="text-left text-[11px] font-black uppercase tracking-widest text-gray-500">
            <th className="px-3 py-2">Product</th><th className="px-3 py-2 w-28">Category</th><th className="px-3 py-2 w-20">Unit</th><th className="px-3 py-2 w-28">Dealer ₹</th><th className="px-3 py-2 w-28">Farmer ₹</th><th className="px-3 py-2 w-24">Per-state</th><th className="px-3 py-2 w-40">Status</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-100">
            {shown.map((p) => {
              const d = drafts[p.id]; if (!d) return null; const saving = busy === p.id; const ovs = overrides[p.id] ?? [];
              return (
                <Fragment key={p.id}>
                <tr className={cn(!p.is_active && 'bg-amber-50/30')}>
                  <td className="px-3 py-2"><div className="flex items-center gap-2">{p.image_url && <img src={p.image_url} alt="" className="h-9 w-9 shrink-0 rounded border border-gray-200 object-contain" />}<input className="input px-2 py-1 font-bold" value={d.name} onChange={(e) => field(p.id, { name: e.target.value })} /></div></td>
                  <td className="px-3 py-2"><input className="input px-2 py-1" value={d.category} onChange={(e) => field(p.id, { category: e.target.value })} /></td>
                  <td className="px-3 py-2"><input className="input px-2 py-1" value={d.unit} onChange={(e) => field(p.id, { unit: e.target.value })} /></td>
                  <td className="px-3 py-2"><input className="input px-2 py-1" inputMode="decimal" placeholder="—" value={d.dealer_price} onChange={(e) => field(p.id, { dealer_price: e.target.value })} /></td>
                  <td className="px-3 py-2"><input className="input px-2 py-1" inputMode="decimal" placeholder="—" value={d.farmer_price} onChange={(e) => field(p.id, { farmer_price: e.target.value })} /></td>
                  <td className="px-3 py-2">
                    <button className={cn('btn-secondary px-2 py-1 text-xs', expanded === p.id && 'border-brand-300 bg-brand-50 text-brand-700')} onClick={() => setExpanded(expanded === p.id ? null : p.id)} title="Per-state price overrides">
                      <MapPin className="h-3.5 w-3.5" /> {ovs.length || '—'} <ChevronDown className={cn('h-3.5 w-3.5 transition', expanded === p.id && 'rotate-180')} />
                    </button>
                  </td>
                  <td className="px-3 py-2"><div className="flex items-center gap-1.5">
                    <button className="btn-secondary px-2 py-1" disabled={saving} onClick={() => save(p)} title="Save">{saving ? <Spinner /> : <Save className="h-4 w-4" />}</button>
                    {p.is_active
                      ? <button className="btn-secondary px-2 py-1 text-red-600" disabled={saving} onClick={() => save(p, false)} title="Hide"><EyeOff className="h-4 w-4" /></button>
                      : <button className="btn-primary px-2 py-1" disabled={saving || d.dealer_price === '' || d.farmer_price === ''} onClick={() => save(p, true)} title={d.dealer_price === '' || d.farmer_price === '' ? 'Set both prices first' : 'Show to customers'}><Eye className="h-4 w-4" /></button>}
                    {p.is_active ? <Badge tone="green">Live</Badge> : (p.dealer_price == null || p.farmer_price == null) ? <Badge tone="amber">No price</Badge> : <Badge>Hidden</Badge>}
                  </div></td>
                </tr>
                {expanded === p.id && (
                  <tr className="bg-brand-50/20">
                    <td colSpan={7} className="px-3 py-3">
                      <StatePriceEditor product={p} rows={ovs} onChanged={load} setMsg={setMsg} />
                    </td>
                  </tr>
                )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
        {!shown.length && <Empty>No products match.</Empty>}
      </div>
    </div>
  );
}

/** Per-state price overrides for one product. A blank field means "use the base price in that state". */
function StatePriceEditor({ product, rows, onChanged, setMsg }: {
  product: Product;
  rows: ProductStatePrice[];
  onChanged: () => Promise<void> | void;
  setMsg: (m: { tone: 'red' | 'green'; text: string }) => void;
}) {
  const mk = () => Object.fromEntries(rows.map((r) => [r.id, { dealer: r.dealer_price == null ? '' : String(r.dealer_price), farmer: r.farmer_price == null ? '' : String(r.farmer_price) }]));
  const [drafts, setDrafts] = useState<Record<string, { dealer: string; farmer: string }>>(mk);
  const [add, setAdd] = useState({ state: '', dealer: '', farmer: '' });
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => { setDrafts(mk()); /* re-sync after reload */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);

  async function run(key: string, fn: () => Promise<unknown>, okText: string) {
    setBusy(key); setMsg({ tone: 'green', text: '' });
    try { await fn(); setMsg({ tone: 'green', text: okText }); await onChanged(); }
    catch (e) { setMsg({ tone: 'red', text: e instanceof Error ? e.message : 'Failed' }); }
    finally { setBusy(null); }
  }
  const upsert = (state: string, dealer: string, farmer: string, key: string, okText: string) =>
    run(key, () => apiFetch('/api/admin/state-prices', { method: 'POST', json: { action: 'UPSERT', product_id: product.id, state, dealer_price: dealer === '' ? null : Number(dealer), farmer_price: farmer === '' ? null : Number(farmer) } }), okText);

  const used = new Set(rows.map((r) => r.state));
  const available = INDIAN_STATES.filter((s) => !used.has(s.name));
  const basD = product.dealer_price == null ? 'base —' : `base ${formatINR(product.dealer_price)}`;
  const basF = product.farmer_price == null ? 'base —' : `base ${formatINR(product.farmer_price)}`;

  return (
    <div className="rounded-xl border border-brand-100 bg-white p-4">
      <p className="mb-3 text-sm font-bold text-gray-700"><MapPin className="mr-1 inline h-4 w-4 text-brand-600" /> State price overrides for {product.name}</p>
      <p className="mb-3 text-xs text-gray-500">Customers see the override price for their registered state; everyone else gets the base price ({basD} dealer · {basF} farmer). Leave a field blank to use the base price in that state.</p>

      <div className="space-y-2">
        {rows.map((r) => {
          const d = drafts[r.id] ?? { dealer: '', farmer: '' };
          return (
            <div key={r.id} className="flex flex-wrap items-center gap-2 text-sm">
              <span className="w-40 shrink-0 font-bold">{r.state}</span>
              <label className="text-xs text-gray-400">Dealer</label>
              <input className="input w-28 px-2 py-1" inputMode="decimal" placeholder={basD} value={d.dealer} onChange={(e) => setDrafts((x) => ({ ...x, [r.id]: { ...d, dealer: e.target.value } }))} />
              <label className="text-xs text-gray-400">Farmer</label>
              <input className="input w-28 px-2 py-1" inputMode="decimal" placeholder={basF} value={d.farmer} onChange={(e) => setDrafts((x) => ({ ...x, [r.id]: { ...d, farmer: e.target.value } }))} />
              <button className="btn-secondary px-2 py-1" disabled={busy === 'row' + r.id} onClick={() => upsert(r.state, d.dealer, d.farmer, 'row' + r.id, `${r.state} updated`)} title="Save">{busy === 'row' + r.id ? <Spinner /> : <Save className="h-4 w-4" />}</button>
              <button className="px-1 text-gray-300 hover:text-red-600" disabled={busy === 'del' + r.id} onClick={() => run('del' + r.id, () => apiFetch('/api/admin/state-prices', { method: 'POST', json: { action: 'DELETE', id: r.id } }), `${r.state} removed`)} title="Remove override"><Trash2 className="h-4 w-4" /></button>
            </div>
          );
        })}
        {!rows.length && <p className="text-xs text-gray-400">No state overrides yet — this product uses its base price everywhere.</p>}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 text-sm">
        <select className="input w-48 py-1.5" value={add.state} onChange={(e) => setAdd((a) => ({ ...a, state: e.target.value }))}>
          <option value="">Add a state…</option>
          {available.map((s) => <option key={s.code} value={s.name}>{s.name}</option>)}
        </select>
        <input className="input w-28 px-2 py-1" inputMode="decimal" placeholder="Dealer ₹" value={add.dealer} onChange={(e) => setAdd((a) => ({ ...a, dealer: e.target.value }))} />
        <input className="input w-28 px-2 py-1" inputMode="decimal" placeholder="Farmer ₹" value={add.farmer} onChange={(e) => setAdd((a) => ({ ...a, farmer: e.target.value }))} />
        <button className="btn-primary px-3 py-1.5" disabled={!add.state || busy === 'add'} onClick={() => upsert(add.state, add.dealer, add.farmer, 'add', `${add.state} added`).then(() => setAdd({ state: '', dealer: '', farmer: '' }))}>{busy === 'add' ? <Spinner /> : <Plus className="h-4 w-4" />} Add</button>
      </div>
    </div>
  );
}
