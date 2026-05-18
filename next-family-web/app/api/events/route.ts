import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { jsonError, requireApiAdmin } from '@/lib/api';

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('family_events')
    .select('*')
    .order('event_date', { ascending: true });

  if (error) return jsonError(error.message, 500);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const { supabase, error } = await requireApiAdmin();
  if (error) return error;

  const body = await request.json();
  const { data, error: insertError } = await supabase
    .from('family_events')
    .insert({
      title: body.title,
      description: body.description || null,
      event_date: body.event_date,
      location: body.location || null
    })
    .select()
    .single();

  if (insertError) return jsonError(insertError.message, 500);
  return NextResponse.json(data, { status: 201 });
}
