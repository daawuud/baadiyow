import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { jsonError, requireApiAdmin } from '@/lib/api';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('family_members')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return jsonError('Member not found', 404);
  return NextResponse.json(data);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, error } = await requireApiAdmin();
  if (error) return error;

  const body = await request.json();
  const { data, error: updateError } = await supabase
    .from('family_members')
    .update({
      full_name: body.full_name,
      role: body.role || null,
      bio: body.bio || null,
      birth_date: body.birth_date || null,
      death_date: body.death_date || null,
      is_living: body.is_living ?? true,
      profile_image_url: body.profile_image_url || null,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (updateError) return jsonError(updateError.message, 500);
  return NextResponse.json(data);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, error } = await requireApiAdmin();
  if (error) return error;

  const { error: deleteError } = await supabase.from('family_members').delete().eq('id', id);
  if (deleteError) return jsonError(deleteError.message, 500);
  return NextResponse.json({ message: 'Member deleted' });
}
