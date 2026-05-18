import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { jsonError, requireApiAdmin, slugify } from '@/lib/api';

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('family_members')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return jsonError(error.message, 500);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const { supabase, error } = await requireApiAdmin();
  if (error) return error;

  const body = await request.json();
  const payload = {
    full_name: body.full_name,
    slug: body.slug || slugify(body.full_name),
    role: body.role || null,
    bio: body.bio || null,
    birth_date: body.birth_date || null,
    death_date: body.death_date || null,
    is_living: body.is_living ?? true,
    profile_image_url: body.profile_image_url || null
  };

  const { data, error: insertError } = await supabase
    .from('family_members')
    .insert(payload)
    .select()
    .single();

  if (insertError) return jsonError(insertError.message, 500);
  return NextResponse.json(data, { status: 201 });
}
