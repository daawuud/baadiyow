import { NextResponse } from 'next/server';
import { jsonError, requireApiAdmin } from '@/lib/api';

export async function POST(request: Request) {
  const { supabase, error } = await requireApiAdmin();
  if (error) return error;

  const formData = await request.formData();
  const file = formData.get('file');

  if (!(file instanceof File)) {
    return jsonError('No file uploaded');
  }

  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
  const path = `${crypto.randomUUID()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from('family-media')
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    });

  if (uploadError) return jsonError(uploadError.message, 500);

  const { data } = supabase.storage.from('family-media').getPublicUrl(path);
  return NextResponse.json({ path, url: data.publicUrl }, { status: 201 });
}
