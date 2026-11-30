'use client';
import { useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';

/** Image picker for the admin content editor: upload a file OR paste a URL. */
export function ImageInput({ value, onChange, label }: { value?: string | null; onChange: (url: string | null) => void; label?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true); setErr(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiFetch<{ url: string }>('/api/admin/upload', { method: 'POST', body: fd });
      onChange(res.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {label && <label className="label">{label}</label>}
      <div className="mt-1 flex items-center gap-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-5 w-5 text-gray-300" />}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <label className="btn-secondary cursor-pointer px-2 py-1 text-xs">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Upload
              <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ''; }} />
            </label>
            {value && <button type="button" className="text-xs font-bold text-gray-400 hover:text-red-600" onClick={() => onChange(null)}><X className="mr-0.5 inline h-3 w-3" />Remove</button>}
          </div>
          <input className="input px-2 py-1 text-xs" placeholder="…or paste an image URL" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} />
        </div>
      </div>
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}
