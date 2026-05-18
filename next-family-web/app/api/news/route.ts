import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { jsonError, requireApiAdmin, slugify } from '@/lib/api';

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('family_news')
    .select('*')
    .order('published_at', { ascending: false });

  if (error) return jsonError(error.message, 500);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const { supabase, error } = await requireApiAdmin();
  if (error) return error;

  const body = await request.json();
  const { data, error: insertError } = await supabase
    .from('family_news')
    .insert({
      title: body.title,
      slug: body.slug || slugify(body.title),
      body: body.body,
      published_at: body.published_at || new Date().toISOString()
    })
    .select()
    .single();

  if (insertError) return jsonError(insertError.message, 500);
  return NextResponse.json(data, { status: 201 });
}
