'use client';
import { useCallback, useEffect, useState } from 'react';
import { BarChart3, FileText, Leaf, Plus, Save, Sparkles, Trash2, Users } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase';
import { apiFetch } from '@/lib/api';
import type { AboutContent, AgriFact, AgriFactsContent, CropGuide, KnowledgeContent, LeadershipContent, LeadershipMember, StatItem, StatsContent } from '@/lib/types';
import { Alert, Spinner } from '@/components/ui';
import { ImageInput } from '@/components/admin/ImageInput';

type Sections = { about: AboutContent; leadership: LeadershipContent; agri_facts: AgriFactsContent; knowledge: KnowledgeContent; stats: StatsContent };
const EMPTY: Sections = { about: {}, leadership: {}, agri_facts: {}, knowledge: {}, stats: {} };

export function ContentTab() {
  const [c, setC] = useState<Sections>(EMPTY);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: 'red' | 'green'; text: string } | null>(null);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabaseBrowser().from('site_content').select('key, value');
    const map: Record<string, unknown> = {};
    for (const r of (data ?? []) as { key: string; value: unknown }[]) map[r.key] = r.value;
    setC({
      about: (map.about as AboutContent) ?? {},
      leadership: (map.leadership as LeadershipContent) ?? {},
      agri_facts: (map.agri_facts as AgriFactsContent) ?? {},
      knowledge: (map.knowledge as KnowledgeContent) ?? {},
      stats: (map.stats as StatsContent) ?? {},
    });
    setLoaded(true);
  }, []);
  useEffect(() => { load(); }, [load]);

  const set = <K extends keyof Sections>(key: K, patch: Partial<Sections[K]>) => setC((x) => ({ ...x, [key]: { ...x[key], ...patch } }));

  async function save(key: keyof Sections, label: string) {
    setBusy(key); setMsg(null);
    try {
      await apiFetch('/api/admin/content', { method: 'POST', json: { key, value: c[key] } });
      setMsg({ tone: 'green', text: `${label} saved — live on the website.` });
    } catch (e) {
      setMsg({ tone: 'red', text: e instanceof Error ? e.message : 'Save failed' });
    } finally {
      setBusy(null);
    }
  }

  if (!loaded) return <div className="p-10 text-center"><Spinner /></div>;

  const members = c.leadership.members ?? [];
  const facts = c.agri_facts.facts ?? [];
  const crops = c.knowledge.crops ?? [];
  const stats = c.stats.items ?? [];
  const setMembers = (m: LeadershipMember[]) => set('leadership', { members: m });
  const setFacts = (f: AgriFact[]) => set('agri_facts', { facts: f });
  const setCrops = (cr: CropGuide[]) => set('knowledge', { crops: cr });
  const setStats = (s: StatItem[]) => set('stats', { items: s });

  const SaveBtn = ({ k, label }: { k: keyof Sections; label: string }) => (
    <button className="btn-primary ml-auto" disabled={busy === k} onClick={() => save(k, label)}>{busy === k ? <Spinner /> : <Save className="h-4 w-4" />} Save</button>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-black"><FileText className="h-5 w-5 text-brand-600" /> Website Content</h1>
        <p className="mt-1 text-sm text-gray-500">Edit the text and photos shown on the public website. Changes go live as soon as you save. You can upload a photo or paste an image link.</p>
      </div>
      {msg && <Alert tone={msg.tone} onClose={() => setMsg(null)}>{msg.text}</Alert>}

      {/* Stats band */}
      <section className="card space-y-3 p-5">
        <div className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-brand-600" /><h2 className="font-black">Homepage stats band</h2><SaveBtn k="stats" label="Stats" /></div>
        <div><label className="label">Tagline (shown above the numbers)</label><input className="input" value={c.stats.tagline ?? ''} onChange={(e) => set('stats', { tagline: e.target.value })} /></div>
        <div className="space-y-2">
          {stats.map((s, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <input className="input w-40" placeholder="Value (e.g. 25+)" value={s.value ?? ''} onChange={(e) => setStats(stats.map((x, j) => j === i ? { ...x, value: e.target.value } : x))} />
              <input className="input min-w-0 flex-1" placeholder="Label (what it means)" value={s.label ?? ''} onChange={(e) => setStats(stats.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} />
              <button className="px-1 text-gray-300 hover:text-red-600" onClick={() => setStats(stats.filter((_, j) => j !== i))} title="Remove"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <button className="btn-secondary" onClick={() => setStats([...stats, { value: '', label: '' }])}><Plus className="h-4 w-4" /> Add stat</button>
        </div>
      </section>

      {/* About / Vision / Mission */}
      <section className="card space-y-3 p-5">
        <div className="flex items-center gap-2"><h2 className="font-black">About · Vision · Mission</h2><SaveBtn k="about" label="About" /></div>
        <div><label className="label">Heading</label><input className="input" value={c.about.heading ?? ''} onChange={(e) => set('about', { heading: e.target.value })} /></div>
        <div><label className="label">About us</label><textarea className="input" rows={4} value={c.about.body ?? ''} onChange={(e) => set('about', { body: e.target.value })} /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="label">Vision</label><textarea className="input" rows={3} value={c.about.vision ?? ''} onChange={(e) => set('about', { vision: e.target.value })} /></div>
          <div><label className="label">Mission</label><textarea className="input" rows={3} value={c.about.mission ?? ''} onChange={(e) => set('about', { mission: e.target.value })} /></div>
        </div>
        <ImageInput label="About image (optional)" value={c.about.image_url} onChange={(url) => set('about', { image_url: url })} />
      </section>

      {/* Leadership */}
      <section className="card space-y-3 p-5">
        <div className="flex items-center gap-2"><Users className="h-5 w-5 text-brand-600" /><h2 className="font-black">Leadership / Directors</h2><SaveBtn k="leadership" label="Leadership" /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="label">Heading</label><input className="input" value={c.leadership.heading ?? ''} onChange={(e) => set('leadership', { heading: e.target.value })} /></div>
          <div><label className="label">Sub-heading</label><input className="input" value={c.leadership.subheading ?? ''} onChange={(e) => set('leadership', { subheading: e.target.value })} /></div>
        </div>
        <div className="space-y-3">
          {members.map((m, i) => (
            <div key={i} className="rounded-xl border border-gray-100 p-3">
              <div className="flex items-start gap-3">
                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                  <input className="input" placeholder="Name" value={m.name ?? ''} onChange={(e) => setMembers(members.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} />
                  <input className="input" placeholder="Title (e.g. Managing Director)" value={m.title ?? ''} onChange={(e) => setMembers(members.map((x, j) => j === i ? { ...x, title: e.target.value } : x))} />
                  <textarea className="input sm:col-span-2" rows={2} placeholder="Short bio" value={m.bio ?? ''} onChange={(e) => setMembers(members.map((x, j) => j === i ? { ...x, bio: e.target.value } : x))} />
                  <div className="sm:col-span-2"><ImageInput label="Photo" value={m.photo_url} onChange={(url) => setMembers(members.map((x, j) => j === i ? { ...x, photo_url: url } : x))} /></div>
                </div>
                <button className="px-1 text-gray-300 hover:text-red-600" onClick={() => setMembers(members.filter((_, j) => j !== i))} title="Remove"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
          <button className="btn-secondary" onClick={() => setMembers([...members, { name: '', title: '', bio: '', photo_url: null }])}><Plus className="h-4 w-4" /> Add director</button>
        </div>
      </section>

      {/* Agri facts */}
      <section className="card space-y-3 p-5">
        <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-brand-600" /><h2 className="font-black">Agricultural facts</h2><SaveBtn k="agri_facts" label="Facts" /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="label">Heading</label><input className="input" value={c.agri_facts.heading ?? ''} onChange={(e) => set('agri_facts', { heading: e.target.value })} /></div>
          <div><label className="label">Sub-heading</label><input className="input" value={c.agri_facts.subheading ?? ''} onChange={(e) => set('agri_facts', { subheading: e.target.value })} /></div>
        </div>
        <div className="space-y-2">
          {facts.map((f, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <input className="input w-28" placeholder="Stat (54%)" value={f.stat ?? ''} onChange={(e) => setFacts(facts.map((x, j) => j === i ? { ...x, stat: e.target.value } : x))} />
              <input className="input min-w-0 flex-1" placeholder="Label (what it means)" value={f.label ?? ''} onChange={(e) => setFacts(facts.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} />
              <input className="input w-40" placeholder="Source (optional)" value={f.source ?? ''} onChange={(e) => setFacts(facts.map((x, j) => j === i ? { ...x, source: e.target.value } : x))} />
              <button className="px-1 text-gray-300 hover:text-red-600" onClick={() => setFacts(facts.filter((_, j) => j !== i))} title="Remove"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <button className="btn-secondary" onClick={() => setFacts([...facts, { stat: '', label: '', source: '' }])}><Plus className="h-4 w-4" /> Add fact</button>
        </div>
      </section>

      {/* Crop knowledge */}
      <section className="card space-y-3 p-5">
        <div className="flex items-center gap-2"><Leaf className="h-5 w-5 text-brand-600" /><h2 className="font-black">Crop nutrition knowledge</h2><SaveBtn k="knowledge" label="Knowledge" /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="label">Heading</label><input className="input" value={c.knowledge.heading ?? ''} onChange={(e) => set('knowledge', { heading: e.target.value })} /></div>
          <div><label className="label">Intro</label><input className="input" value={c.knowledge.intro ?? ''} onChange={(e) => set('knowledge', { intro: e.target.value })} /></div>
        </div>
        <div className="space-y-3">
          {crops.map((cr, i) => (
            <div key={i} className="rounded-xl border border-gray-100 p-3">
              <div className="flex items-start gap-3">
                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                  <input className="input" placeholder="Crop (e.g. Wheat)" value={cr.crop ?? ''} onChange={(e) => setCrops(crops.map((x, j) => j === i ? { ...x, crop: e.target.value } : x))} />
                  <input className="input" placeholder="Season (e.g. Rabi / Kharif)" value={cr.season ?? ''} onChange={(e) => setCrops(crops.map((x, j) => j === i ? { ...x, season: e.target.value } : x))} />
                  <textarea className="input sm:col-span-2" rows={2} placeholder="Recommended fertilizers / schedule" value={cr.fertilizers ?? ''} onChange={(e) => setCrops(crops.map((x, j) => j === i ? { ...x, fertilizers: e.target.value } : x))} />
                  <textarea className="input sm:col-span-2" rows={2} placeholder="Notes / tips" value={cr.notes ?? ''} onChange={(e) => setCrops(crops.map((x, j) => j === i ? { ...x, notes: e.target.value } : x))} />
                  <div className="sm:col-span-2"><ImageInput label="Crop image (optional)" value={cr.image_url} onChange={(url) => setCrops(crops.map((x, j) => j === i ? { ...x, image_url: url } : x))} /></div>
                </div>
                <button className="px-1 text-gray-300 hover:text-red-600" onClick={() => setCrops(crops.filter((_, j) => j !== i))} title="Remove"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
          <button className="btn-secondary" onClick={() => setCrops([...crops, { crop: '', season: '', fertilizers: '', notes: '', image_url: null }])}><Plus className="h-4 w-4" /> Add crop</button>
        </div>
      </section>
    </div>
  );
}
