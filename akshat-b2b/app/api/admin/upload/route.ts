import { NextResponse } from 'next/server';
import { HttpError, requireArea, route } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BUCKET = 'content';
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' };

/**
 * Upload an image to the public `content` storage bucket; returns its public URL.
 * Used by the admin Content editor (alongside pasting a URL). multipart/form-data, field `file`.
 */
export const POST = route(async (req) => {
  const ctx = await requireArea(req, 'catalog');

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    throw new HttpError(400, 'INVALID_FORM', 'Expected a multipart form upload');
  }
  const file = form.get('file');
  if (!(file instanceof File)) throw new HttpError(400, 'NO_FILE', 'No image file was provided');
  if (!OK_TYPES.includes(file.type)) throw new HttpError(400, 'BAD_TYPE', 'Upload a JPG, PNG, WEBP, GIF or AVIF image');
  if (file.size > 5_000_000) throw new HttpError(400, 'TOO_LARGE', 'Image must be 5 MB or smaller');

  const path = `${Date.now()}-${crypto.randomUUID()}.${EXT[file.type] ?? 'jpg'}`;
  const buf = Buffer.from(await file.arrayBuffer());

  // Ensure the public bucket exists (first upload creates it; later calls no-op).
  await ctx.admin.storage.createBucket(BUCKET, { public: true, fileSizeLimit: '5MB' }).catch(() => {});

  const up = await ctx.admin.storage.from(BUCKET).upload(path, buf, { contentType: file.type, upsert: false });
  if (up.error) throw new HttpError(500, 'UPLOAD_FAILED', up.error.message);

  const { data } = ctx.admin.storage.from(BUCKET).getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl }, { status: 201 });
});
