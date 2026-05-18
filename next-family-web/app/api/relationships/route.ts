import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { jsonError, requireApiAdmin } from '@/lib/api';

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('family_relationships')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) return jsonError(error.message, 500);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const { supabase, error } = await requireApiAdmin();
  if (error) return error;

  const body = await request.json();
  const { data, error: insertError } = await supabase
    .from('family_relationships')
    .insert({
      person_id: body.person_id,
      related_person_id: body.related_person_id,
      relationship_type: body.relationship_type
    })
    .select()
    .single();

  if (insertError) return jsonError(insertError.message, 500);
  return NextResponse.json(data, { status: 201 });
}
