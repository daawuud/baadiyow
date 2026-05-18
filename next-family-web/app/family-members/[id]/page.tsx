import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import PageShell from '@/components/PageShell';
import type { FamilyMember } from '@/lib/types';

export default async function MemberProfilePage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('family_members').select('*').eq('id', id).single();

  if (!data) notFound();
  const member = data as FamilyMember;

  return (
    <PageShell eyebrow="Profile" title={member.is_living ? member.full_name : `Late ${member.full_name}`} description={member.role || 'Family member'}>
      <article className="grid gap-8 rounded-xl bg-white p-6 shadow-sm lg:grid-cols-[320px_1fr]">
        <div className="flex h-80 items-center justify-center overflow-hidden rounded-xl bg-emerald-950 text-6xl font-bold text-family-gold">
          {member.profile_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={member.profile_image_url} alt={member.full_name} className="h-full w-full object-cover" />
          ) : (
            member.full_name.charAt(0)
          )}
        </div>
        <div>
          <h2 className="text-3xl font-bold">{member.full_name}</h2>
          {member.bio && <p className="mt-5 leading-relaxed text-slate-700">{member.bio}</p>}
        </div>
      </article>
    </PageShell>
  );
}
