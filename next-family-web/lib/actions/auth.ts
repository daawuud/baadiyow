'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseConfig } from '@/lib/env';

export async function signIn(formData: FormData) {
  if (!hasSupabaseConfig()) redirect('/setup');

  const email = String(formData.get('email') || '');
  const password = String(formData.get('password') || '');
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect('/auth/login?error=Invalid email or password');

  redirect('/admin/dashboard');
}

export async function signUp(formData: FormData) {
  if (!hasSupabaseConfig()) redirect('/setup');

  const email = String(formData.get('email') || '');
  const password = String(formData.get('password') || '');
  const fullName = String(formData.get('full_name') || '');
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName }
    }
  });

  if (error) redirect('/auth/signup?error=Could not create account');
  redirect('/auth/login?message=Check your email to confirm your account');
}

export async function signOut() {
  if (!hasSupabaseConfig()) redirect('/');

  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}
